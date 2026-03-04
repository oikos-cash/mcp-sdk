import { NetworkError, OikosErrorCode } from '../errors.js';
import type { OikosProvider } from '../core/provider.js';
import type {
  CreateReferralCodeParams,
  ReferralStats,
  Address,
} from '../types.js';

export class ReferralModule {
  private apiBaseUrl: string;
  private provider: OikosProvider | null;

  constructor(apiBaseUrl: string, provider?: OikosProvider) {
    this.apiBaseUrl = apiBaseUrl;
    this.provider = provider ?? null;
  }

  async createCode(params: CreateReferralCodeParams): Promise<{ code: string; createdAt: number }> {
    // Include signer address for server-side authorization
    const signerAddress = this.provider?.signer ? await this.provider.getAddress() : undefined;
    const res = await fetch(`${this.apiBaseUrl}/api/referrals/register-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: params.code,
        pool: params.poolAddress,
        maxUses: params.maxUses,
        ...(signerAddress ? { walletAddress: signerAddress } : {}),
      }),
    });
    if (!res.ok) {
      const err: any = await res.json().catch(() => ({}));
      throw new NetworkError(
        err.error || 'Failed to create referral code',
        OikosErrorCode.API_ERROR,
        { statusCode: res.status },
      );
    }
    return res.json() as Promise<{ code: string; createdAt: number }>;
  }

  async getStats(userAddress: Address): Promise<ReferralStats | null> {
    try {
      const res = await fetch(`${this.apiBaseUrl}/api/referrals/stats/${userAddress}`);
      if (!res.ok) return null;
      return res.json() as Promise<ReferralStats>;
    } catch {
      return null;
    }
  }

  async checkReferral(userAddress: Address, poolAddress: Address): Promise<any> {
    try {
      const res = await fetch(
        `${this.apiBaseUrl}/api/referrals/check/${userAddress}/${poolAddress}`,
      );
      if (!res.ok) return null;
      return res.json();
    } catch {
      return null;
    }
  }

  async getCodeInfo(code: string): Promise<any> {
    try {
      const res = await fetch(`${this.apiBaseUrl}/api/referrals/code/${code}`);
      if (!res.ok) return null;
      return res.json();
    } catch {
      return null;
    }
  }

  async getAllCodes(): Promise<any[]> {
    try {
      const res = await fetch(`${this.apiBaseUrl}/api/referrals/codes`);
      if (!res.ok) return [];
      const data: any = await res.json();
      return Array.isArray(data) ? data : data.codes ?? [];
    } catch {
      return [];
    }
  }

  async getRecentTrades(): Promise<any[]> {
    try {
      const res = await fetch(`${this.apiBaseUrl}/api/referrals/trades/recent`);
      if (!res.ok) return [];
      const data: any = await res.json();
      return Array.isArray(data) ? data : data.trades ?? [];
    } catch {
      return [];
    }
  }

  async registerReferral(userAddress: Address, referrerAddress: Address): Promise<boolean> {
    // Include signer address for server-side authorization
    const signerAddress = this.provider?.signer ? await this.provider.getAddress() : undefined;
    try {
      const res = await fetch(`${this.apiBaseUrl}/api/referrals/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userAddress,
          referrerAddress,
          ...(signerAddress ? { walletAddress: signerAddress } : {}),
        }),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
