/**
 * RemoteSigner — an ethers v6 Signer that delegates each signing call
 * over HTTP to a remote bridge endpoint. Used when the agent runs in a
 * sandboxed environment (e.g. an in-browser WebContainer) without
 * direct access to the user's wallet; the bridge is hosted by the page
 * that holds the wallet connection (wagmi + MetaMask).
 *
 * Wire protocol (kept close to MetaMask's provider RPC):
 *
 *   POST <baseUrl>/request
 *   { method: "eth_accounts" | "eth_signTypedData_v4" | ..., params: [...] }
 *   → { result: <method-specific> } | { error: { code, message } }
 *
 * The page-side bridge enqueues each request, prompts the user via
 * wagmi, and POSTs the result to <baseUrl>/respond, which unblocks the
 * agent's long-poll.
 *
 * v1 surface: only getAddress + signTypedData are wired. signMessage /
 * signTransaction / sendTransaction throw a clear NotImplemented so
 * callers fail loudly until those slices land.
 */
import {
  AbstractSigner,
  type Provider,
  type Signer,
  type TransactionRequest,
  type TransactionResponse,
  type TypedDataDomain,
  type TypedDataField,
  type TransactionLike,
} from 'ethers';

import { OikosError, OikosErrorCode } from '../errors.js';

export interface RemoteSignerConfig {
  /** Bridge base URL, e.g. https://oikos-dev.dyspel.xyz/api/wallet-bridge/<sessionId> */
  baseUrl: string;
  /** Per-call timeout. The bridge has its own server-side timeout; this
   *  is a belt-and-suspenders client-side fallback. */
  timeoutMs?: number;
  /** Optional ethers provider for read calls / tx broadcasting. The
   *  signer itself never reads the provider — it's only attached so
   *  `.connect()` returns a usable instance and consumers can call
   *  `signer.provider` if they need to. */
  provider?: Provider | null;
}

interface RpcResponse {
  result?: unknown;
  error?: { code: number; message: string };
}

export class RemoteSigner extends AbstractSigner {
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  /** Cached after the first getAddress() to avoid extra round-trips
   *  (and to keep the prompt count down — every getAddress() that goes
   *  to the wire would otherwise burden the page). */
  private cachedAddress: string | null = null;

  constructor(config: RemoteSignerConfig) {
    super(config.provider ?? null);
    this.baseUrl = config.baseUrl.replace(/\/$/, '');
    // Long timeout to absorb: MetaMask popup → user reading the tx →
    // user approving → network broadcast → wagmi resolving the hash.
    // The bridge route has its own 2-minute server-side cap by default
    // (see wallet-bridge.ts enqueueRequest), so this is the upper bound
    // on what the client will wait. Bumped to 5 min to match the
    // oikos-agent MCP tool-call timeout.
    this.timeoutMs = config.timeoutMs ?? 5 * 60_000;
  }

  connect(provider: Provider | null): Signer {
    return new RemoteSigner({
      baseUrl: this.baseUrl,
      timeoutMs: this.timeoutMs,
      provider,
    });
  }

  async getAddress(): Promise<string> {
    if (this.cachedAddress) return this.cachedAddress;
    const accounts = await this.rpc<string[]>('eth_accounts', []);
    if (!Array.isArray(accounts) || accounts.length === 0 || typeof accounts[0] !== 'string') {
      throw new OikosError(
        'wallet bridge returned no accounts — connect a wallet to /terminal',
        OikosErrorCode.INVALID_PARAMS,
      );
    }
    this.cachedAddress = accounts[0];
    return accounts[0];
  }

  async signTypedData(
    domain: TypedDataDomain,
    types: Record<string, Array<TypedDataField>>,
    value: Record<string, unknown>,
  ): Promise<string> {
    const address = await this.getAddress();
    // EIP-712 primaryType is the first non-EIP712Domain key in `types`.
    const primaryType = Object.keys(types).find((k) => k !== 'EIP712Domain') ?? '';
    // wagmi / MetaMask want eth_signTypedData_v4 with the JSON-stringified
    // typed data payload as the *second* param (address is first).
    const payload = {
      domain,
      types: { ...types },
      primaryType,
      message: value,
    };
    const sig = await this.rpc<string>('eth_signTypedData_v4', [
      address,
      JSON.stringify(payload, (_key, val) =>
        typeof val === 'bigint' ? val.toString() : val,
      ),
    ]);
    if (typeof sig !== 'string') {
      throw new OikosError(
        `wallet bridge returned non-string signature: ${typeof sig}`,
        OikosErrorCode.INVALID_PARAMS,
      );
    }
    return sig;
  }

  signMessage(_message: string | Uint8Array): Promise<string> {
    return Promise.reject(
      new OikosError(
        'RemoteSigner.signMessage is not implemented yet.',
        OikosErrorCode.INVALID_PARAMS,
      ),
    );
  }

  signTransaction(_tx: TransactionRequest | TransactionLike<string>): Promise<string> {
    // MetaMask only exposes `eth_sendTransaction` (which signs + broadcasts
    // atomically), not `eth_signTransaction` (sign-only). For raw signing
    // we'd need a different wallet — until then surface the limitation.
    return Promise.reject(
      new OikosError(
        'RemoteSigner.signTransaction not supported — MetaMask only signs+broadcasts via sendTransaction. Use sendTransaction directly.',
        OikosErrorCode.INVALID_PARAMS,
      ),
    );
  }

  /**
   * Send a transaction via the remote wallet. The page receives the
   * full populated tx, MetaMask pops a confirmation, and on approval
   * the wallet signs + broadcasts in one shot.
   *
   * Ethers' AbstractSigner default would call `signTransaction` then
   * `provider.broadcastTransaction`, but MetaMask doesn't expose
   * `eth_signTransaction` — overriding here so we go through MetaMask's
   * atomic `eth_sendTransaction` instead.
   */
  override async sendTransaction(tx: TransactionRequest): Promise<TransactionResponse> {
    // Populate the request (chainId, nonce, gas, etc.) so the wallet
    // gets a fully-specified tx it can sign — same as AbstractSigner
    // would do under the hood. populateTransaction needs a provider.
    const populated = await this.populateTransaction(tx);
    const from = await this.getAddress();
    const txParam: Record<string, string> = {
      from,
      // Hexify each numeric field the way MetaMask's eth_sendTransaction
      // expects. Skip undefined fields so the wallet uses its own
      // defaults (gas estimation, fee market params).
      ...(populated.to ? { to: populated.to as string } : {}),
      ...(populated.value != null ? { value: toHex(populated.value) } : {}),
      ...(populated.data ? { data: populated.data as string } : {}),
      ...(populated.gasLimit != null ? { gas: toHex(populated.gasLimit) } : {}),
      ...(populated.nonce != null ? { nonce: toHex(populated.nonce) } : {}),
      ...(populated.maxFeePerGas != null
        ? { maxFeePerGas: toHex(populated.maxFeePerGas) }
        : {}),
      ...(populated.maxPriorityFeePerGas != null
        ? { maxPriorityFeePerGas: toHex(populated.maxPriorityFeePerGas) }
        : {}),
      ...(populated.gasPrice != null ? { gasPrice: toHex(populated.gasPrice) } : {}),
      ...(populated.chainId != null ? { chainId: toHex(populated.chainId) } : {}),
    };

    const hash = await this.rpc<string>('eth_sendTransaction', [txParam]);
    if (typeof hash !== 'string' || !hash.startsWith('0x')) {
      throw new OikosError(
        `wallet bridge returned non-hash from eth_sendTransaction: ${typeof hash}`,
        OikosErrorCode.INVALID_PARAMS,
      );
    }

    // Hand back a TransactionResponse so callers (Contract methods,
    // wrapTx in OikosProvider, etc.) can `await tx.wait()` normally.
    // The provider must be attached for getTransaction to work; if it
    // isn't, fall back to a minimal stub.
    if (this.provider) {
      const resp = await this.provider.getTransaction(hash);
      if (resp) return resp;
    }
    return synthesizeTransactionResponse(this.provider, hash, from, populated);
  }

  /**
   * Low-level: POST a JSON-RPC-shaped request to the bridge and await
   * the response. Translates bridge-side errors into OikosError so the
   * SDK's error surface stays uniform.
   */
  private async rpc<T>(method: string, params: unknown[]): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    const url = `${this.baseUrl}/request`;
    // Optional tracing for development. Toggle with OIKOS_REMOTE_SIGNER_DEBUG=1.
    const debug = process.env.OIKOS_REMOTE_SIGNER_DEBUG === '1';
    if (debug) process.stderr.write(`[remote-signer] → ${method}\n`);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ method, params }),
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new OikosError(
          `wallet bridge HTTP ${res.status}: ${await res.text().catch(() => '')}`.slice(0, 500),
          OikosErrorCode.INVALID_PARAMS,
        );
      }
      const body = (await res.json()) as RpcResponse;
      if (body?.error) {
        throw new OikosError(
          `wallet bridge: ${body.error.message} (code ${body.error.code})`,
          OikosErrorCode.INVALID_PARAMS,
        );
      }
      if (debug) process.stderr.write(`[remote-signer] ← ${method} ok\n`);
      return body.result as T;
    } catch (err) {
      if (err instanceof OikosError) throw err;
      const message = err instanceof Error ? err.message : String(err);
      throw new OikosError(
        `wallet bridge request failed: ${message}`,
        OikosErrorCode.INVALID_PARAMS,
      );
    } finally {
      clearTimeout(timer);
    }
  }
}

/**
 * Convenience: build a RemoteSigner from env vars. Returns null if the
 * env doesn't request the remote-signer mode, so callers can fall
 * through to the privateKey / null branch unchanged.
 */
export function remoteSignerFromEnv(env: NodeJS.ProcessEnv = process.env): RemoteSigner | null {
  const baseUrl = env.OIKOS_REMOTE_SIGNER_URL;
  if (!baseUrl) return null;
  return new RemoteSigner({ baseUrl });
}

function toHex(value: bigint | number | string): string {
  if (typeof value === 'string') {
    return value.startsWith('0x') ? value : `0x${BigInt(value).toString(16)}`;
  }
  return `0x${BigInt(value).toString(16)}`;
}

/**
 * Best-effort fallback for getTransaction failing right after broadcast
 * (some nodes haven't seen the tx yet). Wraps the data in a
 * TransactionResponse with a wait() that polls for the receipt.
 */
function synthesizeTransactionResponse(
  provider: Provider | null | undefined,
  hash: string,
  from: string,
  populated: TransactionRequest,
): TransactionResponse {
  // Minimal shape — most callers only use hash + wait().
  const stub = {
    hash,
    from,
    to: populated.to ?? null,
    value: typeof populated.value === 'bigint' ? populated.value : 0n,
    data: (populated.data as string | undefined) ?? '0x',
    chainId: typeof populated.chainId === 'bigint' ? populated.chainId : 0n,
    nonce: typeof populated.nonce === 'number' ? populated.nonce : 0,
    gasLimit:
      typeof populated.gasLimit === 'bigint' ? populated.gasLimit : 0n,
    gasPrice: null,
    maxFeePerGas: null,
    maxPriorityFeePerGas: null,
    type: 0,
    blockHash: null,
    blockNumber: null,
    index: 0,
    signature: { r: '0x', s: '0x', v: 0, networkV: null },
    async wait(confirmations?: number) {
      if (!provider) {
        throw new OikosError(
          'cannot wait() for tx confirmation — RemoteSigner has no provider attached',
          OikosErrorCode.INVALID_PARAMS,
        );
      }
      return provider.waitForTransaction(hash, confirmations ?? 1);
    },
  } as unknown as TransactionResponse;
  return stub;
}
