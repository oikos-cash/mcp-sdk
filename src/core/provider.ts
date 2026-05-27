import {
  ethers,
  JsonRpcProvider,
  Wallet,
  Contract,
  formatEther,
  formatUnits,
  parseEther,
  parseUnits,
  type Signer,
  type Provider,
  type TransactionResponse,
  type TransactionReceipt,
  type ContractTransactionResponse,
} from 'ethers';
import { ERC20ABI } from '../abis/index.js';
import type { OikosSDKConfig, TransactionResult, TransactionReceiptData } from '../types.js';
import { OikosError, OikosErrorCode, ContractError, decodeRevertReason } from '../errors.js';
import { DEFAULTS } from '../config.js';
import { remoteSignerFromEnv } from './remote-signer.js';

export class OikosProvider {
  public readonly provider: Provider;
  public readonly signer: Signer | null;
  public readonly chainId: number;
  public readonly gasMultiplier: number;
  public readonly simulateBeforeWrite: boolean;

  constructor(config: OikosSDKConfig) {
    this.chainId = config.chainId;
    this.gasMultiplier = config.gasMultiplier ?? DEFAULTS.gasMultiplier;
    this.simulateBeforeWrite = config.simulateBeforeWrite ?? true;

    this.provider = new JsonRpcProvider(config.rpcUrl, config.chainId, {
      staticNetwork: true,
    });

    // Signer precedence:
    //   1. Caller-supplied `signer` (typed, in-process — wins outright)
    //   2. `privateKey` (local hot wallet — historical default)
    //   3. OIKOS_REMOTE_SIGNER_URL env (bridge to a host-page wallet —
    //      used by the in-browser /terminal agent)
    //   4. null (read-only)
    if (config.signer) {
      this.signer = config.signer;
    } else if (config.privateKey) {
      this.signer = new Wallet(config.privateKey, this.provider as JsonRpcProvider);
    } else {
      const remote = remoteSignerFromEnv();
      this.signer = remote ? remote.connect(this.provider) : null;
    }
  }

  requireSigner(): Signer {
    if (!this.signer) {
      throw new OikosError(
        'Signer required for write operations. Provide privateKey or signer in SDK config.',
        OikosErrorCode.INVALID_PARAMS,
      );
    }
    return this.signer;
  }

  async getAddress(): Promise<string> {
    return this.requireSigner().getAddress();
  }

  async getChainId(): Promise<number> {
    const network = await this.provider.getNetwork();
    return Number(network.chainId);
  }

  async getNativeBalance(address?: string): Promise<string> {
    const addr = address ?? (await this.getAddress());
    const balance = await this.provider.getBalance(addr);
    return formatEther(balance);
  }

  async getTokenBalance(tokenAddress: string, owner?: string): Promise<string> {
    const addr = owner ?? (await this.getAddress());
    const token = new Contract(tokenAddress, ERC20ABI, this.provider);
    const [balance, decimals] = await Promise.all([
      token.balanceOf(addr),
      token.decimals(),
    ]);
    return formatUnits(balance, decimals);
  }

  async getTokenBalanceRaw(tokenAddress: string, owner?: string): Promise<bigint> {
    const addr = owner ?? (await this.getAddress());
    const token = new Contract(tokenAddress, ERC20ABI, this.provider);
    return token.balanceOf(addr);
  }

  async getAllowance(tokenAddress: string, spender: string, owner?: string): Promise<bigint> {
    const addr = owner ?? (await this.getAddress());
    const token = new Contract(tokenAddress, ERC20ABI, this.provider);
    return token.allowance(addr, spender);
  }

  async approve(tokenAddress: string, spender: string, amount: bigint): Promise<TransactionResult> {
    const signer = this.requireSigner();
    const token = new Contract(tokenAddress, ERC20ABI, signer);
    const tx: ContractTransactionResponse = await token.approve(spender, amount);
    return this.wrapTx(tx);
  }

  async ensureAllowance(tokenAddress: string, spender: string, amount: bigint): Promise<void> {
    const current = await this.getAllowance(tokenAddress, spender);
    if (current < amount) {
      const result = await this.approve(tokenAddress, spender, amount);
      await result.wait();
    }
  }

  async getTokenDecimals(tokenAddress: string): Promise<number> {
    const token = new Contract(tokenAddress, ERC20ABI, this.provider);
    return Number(await token.decimals());
  }

  async waitForTransaction(txHash: string, confirmations?: number): Promise<TransactionReceiptData> {
    const receipt = await this.provider.waitForTransaction(txHash, confirmations ?? 1);
    if (!receipt) {
      throw new OikosError('Transaction not found', OikosErrorCode.TX_REVERTED);
    }
    return {
      hash: receipt.hash,
      blockNumber: receipt.blockNumber,
      blockHash: receipt.blockHash,
      gasUsed: receipt.gasUsed,
      status: receipt.status as 0 | 1,
      logs: receipt.logs as any,
    };
  }

  getContract(address: string, abi: any, useSigner = false): Contract {
    const signerOrProvider = useSigner ? this.requireSigner() : this.provider;
    return new Contract(address, abi, signerOrProvider);
  }

  wrapTx(tx: TransactionResponse): TransactionResult {
    return {
      hash: tx.hash,
      wait: async (confirmations?: number) => {
        const receipt = await tx.wait(confirmations ?? 1);
        if (!receipt) {
          throw new OikosError('Transaction receipt not found', OikosErrorCode.TX_REVERTED);
        }
        return {
          hash: receipt.hash,
          blockNumber: receipt.blockNumber,
          blockHash: receipt.blockHash,
          gasUsed: receipt.gasUsed,
          status: receipt.status as 0 | 1,
          logs: receipt.logs as any,
        };
      },
    };
  }

  async estimateGas(contract: Contract, method: string, args: any[], value?: bigint): Promise<bigint> {
    try {
      const gas = await contract[method].estimateGas(...args, value != null ? { value } : {});
      return BigInt(Math.ceil(Number(gas) * this.gasMultiplier));
    } catch (error: any) {
      throw new OikosError(
        `Gas estimation failed for ${method}: ${error.message}`,
        OikosErrorCode.GAS_ESTIMATION_FAILED,
        { method, error: error.message },
      );
    }
  }

  async simulate<T = any>(contract: Contract, method: string, args: any[], value?: bigint, gasLimit?: bigint): Promise<{
    success: boolean;
    result?: T;
    error?: string;
    gasEstimate?: bigint;
  }> {
    try {
      const overrides: Record<string, any> = {};
      if (value != null) overrides.value = value;
      if (gasLimit != null) overrides.gasLimit = gasLimit;
      const result = await contract[method].staticCall(...args, Object.keys(overrides).length > 0 ? overrides : {});
      const gas = await this.estimateGas(contract, method, args, value);
      return { success: true, result: result as T, gasEstimate: gas };
    } catch (error: any) {
      const revertInfo = error.data ? decodeRevertReason(error.data) : null;
      return {
        success: false,
        error: revertInfo?.message ?? error.reason ?? error.message,
        gasEstimate: undefined,
      };
    }
  }

  async executeWrite(
    contract: Contract,
    method: string,
    args: any[],
    opts?: { value?: bigint; gasLimit?: bigint; skipSimulate?: boolean },
  ): Promise<TransactionResult> {
    if (this.simulateBeforeWrite && !opts?.skipSimulate) {
      const sim = await this.simulate(contract, method, args, opts?.value, opts?.gasLimit);
      if (!sim.success) {
        throw new ContractError(
          `Transaction would revert: ${sim.error}`,
          OikosErrorCode.SIMULATION_FAILED,
          { revertReason: sim.error },
        );
      }
    }

    const txOpts: any = {};
    if (opts?.value != null) txOpts.value = opts.value;
    if (opts?.gasLimit != null) {
      txOpts.gasLimit = opts.gasLimit;
    } else {
      try {
        const gas = await this.estimateGas(contract, method, args, opts?.value);
        txOpts.gasLimit = gas;
      } catch {
        // Fall through without gas limit; let the node estimate
      }
    }

    try {
      const tx: ContractTransactionResponse = await contract[method](...args, txOpts);
      return this.wrapTx(tx);
    } catch (error: any) {
      const revertInfo = error.data ? decodeRevertReason(error.data) : null;
      const message = revertInfo?.message ?? error.reason ?? error.message;
      throw new ContractError(
        `Transaction failed: ${message}`,
        revertInfo?.code ?? OikosErrorCode.TX_REVERTED,
        { revertReason: message, transactionHash: error.hash },
      );
    }
  }
}
