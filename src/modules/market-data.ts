import { formatEther } from 'ethers';
import type {
  OHLCParams,
  OHLCCandle,
  PoolStats,
  MarketSummary,
  VaultSummary,
} from '../types.js';
import { NetworkError, OikosErrorCode } from '../errors.js';
import { OikosProvider } from '../core/provider.js';
import { ModelHelperABI } from '../abis/index.js';
import { getProtocolAddresses } from '../config.js';

export class MarketDataModule {
  private apiBaseUrl: string;
  private ohlcApiUrl: string;
  private core?: OikosProvider;

  constructor(apiBaseUrl: string, ohlcApiUrl?: string, core?: OikosProvider) {
    this.apiBaseUrl = apiBaseUrl;
    this.ohlcApiUrl = ohlcApiUrl ?? apiBaseUrl;
    this.core = core;
  }

  async getOHLC(params: OHLCParams): Promise<OHLCCandle[]> {
    const searchParams = new URLSearchParams({
      pool: params.poolAddress,
      interval: params.interval,
    });
    if (params.from) searchParams.set('from', params.from.toString());
    if (params.to) searchParams.set('to', params.to.toString());
    if (params.limit) searchParams.set('limit', params.limit.toString());

    return this.fetchJson<OHLCCandle[]>(
      `${this.ohlcApiUrl}/api/price/ohlc?${searchParams}`,
    );
  }

  async getSpotOHLC(params: OHLCParams): Promise<OHLCCandle[]> {
    const searchParams = new URLSearchParams({
      pool: params.poolAddress,
      interval: params.interval,
    });
    if (params.from) searchParams.set('from', params.from.toString());
    if (params.to) searchParams.set('to', params.to.toString());
    if (params.limit) searchParams.set('limit', params.limit.toString());

    return this.fetchJson<OHLCCandle[]>(
      `${this.ohlcApiUrl}/api/spot/ohlc?${searchParams}`,
    );
  }

  async getPoolStats(poolAddress: string): Promise<PoolStats | null> {
    try {
      return await this.fetchJson<PoolStats>(
        `${this.ohlcApiUrl}/stats/${poolAddress}`,
      );
    } catch {
      return null;
    }
  }

  async getBNBPrice(): Promise<number> {
    try {
      const data = await this.fetchJson<{ price: number }>(
        `${this.apiBaseUrl}/api/price/BNB`,
      );
      return data.price;
    } catch {
      return 0;
    }
  }

  async getAllMarkets(): Promise<MarketSummary[]> {
    try {
      const vaults = await this.fetchJson<VaultSummary[]>(
        `${this.apiBaseUrl}/vaults`,
      );
      const markets = vaults.map((v) => ({
        vaultAddress: v.address,
        tokenSymbol: v.tokenSymbol,
        tokenName: v.tokenName,
        poolAddress: v.poolAddress,
        spotPrice: v.spotPriceX96 ?? '0',
        imv: '0',
        liquidityRatio: v.liquidityRatio ?? '0',
        circulatingSupply: v.circulatingSupply ?? '0',
      }));

      // Fetch real IMV on-chain for each vault if provider is available
      if (this.core) {
        const addresses = getProtocolAddresses(this.core.chainId);
        const modelHelper = this.core.getContract(addresses.modelHelper, ModelHelperABI);
        await Promise.all(
          markets.map(async (m) => {
            try {
              const imv = await modelHelper.getIntrinsicMinimumValue(m.vaultAddress);
              m.imv = formatEther(imv);
            } catch {
              // Vault may have no liquidity deployed yet
            }
          }),
        );
      }

      return markets;
    } catch {
      return [];
    }
  }

  async getTokens(): Promise<any[]> {
    try {
      return await this.fetchJson<any[]>(`${this.apiBaseUrl}/api/tokens`);
    } catch {
      return [];
    }
  }

  async searchTokens(query: string): Promise<any[]> {
    const tokens = await this.getTokens();
    if (!query) return tokens;
    const q = query.toLowerCase();
    return tokens.filter((t: any) => {
      const symbol = (t.tokenSymbol || t.symbol || '').toLowerCase();
      const name = (t.tokenName || t.name || '').toLowerCase();
      const address = (t.contractAddress || t.address || '').toLowerCase();
      return symbol.includes(q) || name.includes(q) || address.includes(q);
    });
  }

  async getTokenStats(): Promise<any> {
    try {
      return await this.fetchJson(`${this.apiBaseUrl}/api/tokens/stats`);
    } catch {
      return null;
    }
  }

  private async fetchJson<T>(url: string): Promise<T> {
    const res = await fetch(url);
    if (!res.ok) {
      throw new NetworkError(
        `API request failed: ${res.statusText}`,
        OikosErrorCode.API_ERROR,
        { statusCode: res.status, endpoint: url },
      );
    }
    return res.json() as Promise<T>;
  }
}
