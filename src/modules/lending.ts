import { parseEther, formatEther, Contract } from 'ethers';
import { OikosProvider } from '../core/provider.js';
import { ExtVaultABI, BaseVaultABI, ModelHelperABI } from '../abis/index.js';
import { getProtocolAddresses, DEFAULTS } from '../config.js';
import { ValidationError, OikosErrorCode } from '../errors.js';
import type {
  BorrowParams,
  BorrowResult,
  RepayParams,
  RepayResult,
  RollParams,
  RollResult,
  AddCollateralParams,
  LoanPosition,
  LoanFeeEstimate,
  LoanEvent,
  LoanHistoryQuery,
  DefaultLoansResult,
  TransactionResult,
} from '../types.js';

export class LendingModule {
  private core: OikosProvider;
  private modelHelperAddress: string;
  private apiBaseUrl: string;

  constructor(core: OikosProvider, apiBaseUrl: string) {
    this.core = core;
    this.apiBaseUrl = apiBaseUrl;
    const addresses = getProtocolAddresses(core.chainId);
    this.modelHelperAddress = addresses.modelHelper;
  }

  async borrow(params: BorrowParams): Promise<BorrowResult> {
    if (params.durationDays < DEFAULTS.minLoanDuration || params.durationDays > DEFAULTS.maxLoanDuration) {
      throw new ValidationError(
        `Duration must be between ${DEFAULTS.minLoanDuration} and ${DEFAULTS.maxLoanDuration} days`,
        { field: 'durationDays', constraint: `${DEFAULTS.minLoanDuration}-${DEFAULTS.maxLoanDuration}` },
      );
    }
    if (parseFloat(params.borrowAmount) <= 0) {
      throw new ValidationError('Borrow amount must be positive', { field: 'borrowAmount' });
    }

    const borrowAmountWei = parseEther(params.borrowAmount);
    const durationSeconds = BigInt(params.durationDays * 86400);

    const extVault = this.core.getContract(params.vaultAddress, ExtVaultABI, true);

    // Token collateral approval may be needed — get vault token and approve
    let collateralRequired = '0';
    try {
      const vault = this.core.getContract(params.vaultAddress, BaseVaultABI);
      const vaultInfo = await vault.getVaultInfo();
      const token0 = vaultInfo.token0;
      if (token0) {
        // Estimate collateral needed and approve
        collateralRequired = await this.getCollateralRequired(params.vaultAddress, params.borrowAmount);
        const collateralWei = parseEther(collateralRequired);
        await this.core.ensureAllowance(token0, params.vaultAddress, collateralWei);
      }
    } catch (error: any) {
      throw new ValidationError(
        `Collateral preparation failed: ${error.reason ?? error.message ?? error}`,
        { field: 'collateral' },
      );
    }

    const result = await this.core.executeWrite(extVault, 'borrow', [
      borrowAmountWei,
      durationSeconds,
    ]);
    const receipt = await result.wait();

    const fees = this.calculateFeesLocal(params.borrowAmount, params.durationDays);

    return {
      transactionHash: receipt.hash,
      borrowAmount: params.borrowAmount,
      collateralRequired,
      fees: fees.fees,
      expiryTimestamp: Math.floor(Date.now() / 1000) + params.durationDays * 86400,
    };
  }

  async repay(params: RepayParams): Promise<RepayResult> {
    if (parseFloat(params.amount) <= 0) {
      throw new ValidationError('Repay amount must be positive', { field: 'amount' });
    }

    const amountWei = parseEther(params.amount);
    const extVault = this.core.getContract(params.vaultAddress, ExtVaultABI, true);

    const result = await this.core.executeWrite(extVault, 'payback', [amountWei], {
      gasLimit: 1_300_000n,
    });
    const receipt = await result.wait();

    return {
      transactionHash: receipt.hash,
      amountRepaid: params.amount,
    };
  }

  async roll(params: RollParams): Promise<RollResult> {
    if (params.newDurationDays < DEFAULTS.minLoanDuration || params.newDurationDays > DEFAULTS.maxLoanDuration) {
      throw new ValidationError(
        `Duration must be between ${DEFAULTS.minLoanDuration} and ${DEFAULTS.maxLoanDuration} days`,
        { field: 'newDurationDays' },
      );
    }

    const newDurationSeconds = BigInt(params.newDurationDays * 86400);
    const extVault = this.core.getContract(params.vaultAddress, ExtVaultABI, true);
    const result = await this.core.executeWrite(extVault, 'roll', [newDurationSeconds]);
    const receipt = await result.wait();

    return { transactionHash: receipt.hash };
  }

  async addCollateral(params: AddCollateralParams): Promise<TransactionResult> {
    if (parseFloat(params.amount) <= 0) {
      throw new ValidationError('Collateral amount must be positive', { field: 'amount' });
    }

    const amountWei = parseEther(params.amount);
    const extVault = this.core.getContract(params.vaultAddress, ExtVaultABI, true);
    return this.core.executeWrite(extVault, 'addCollateral', [amountWei]);
  }

  async getLoan(vaultAddress: string, userAddress?: string): Promise<LoanPosition | null> {
    // Loans are stored per-user in the vault. Query via API.
    const addr = userAddress ?? (await this.core.getAddress());
    try {
      const res = await fetch(`${this.apiBaseUrl}/api/loans/user/${addr}`);
      if (!res.ok) return null;
      const data: any = await res.json();
      const events: LoanEvent[] = data.loans ?? [];

      // Find the most recent borrow for this vault without a matching payback
      const vaultEvents = events.filter(
        (e) => e.vaultAddress?.toLowerCase() === vaultAddress.toLowerCase(),
      );

      const borrows = vaultEvents.filter((e) => e.eventName === 'Borrow');
      const paybacks = vaultEvents.filter((e) => e.eventName === 'Payback');

      if (borrows.length <= paybacks.length) return null;

      const latestBorrow = borrows[borrows.length - 1];
      const borrowAmount = latestBorrow.args.borrowAmount ?? '0';
      const duration = Number(latestBorrow.args.duration ?? 0);
      const durationDays = Math.ceil(duration / 86400);
      const expiryTimestamp = latestBorrow.timestamp + duration;
      const now = Math.floor(Date.now() / 1000);

      return {
        borrowAmount: formatEther(BigInt(borrowAmount)),
        collateralAmount: '0',
        fees: this.calculateFeesLocal(formatEther(BigInt(borrowAmount)), durationDays).fees,
        expiryTimestamp,
        durationDays,
        isExpired: now > expiryTimestamp,
        daysRemaining: Math.max(0, Math.ceil((expiryTimestamp - now) / 86400)),
      };
    } catch {
      return null;
    }
  }

  async getCollateralRequired(vaultAddress: string, borrowAmount: string): Promise<string> {
    const modelHelper = this.core.getContract(this.modelHelperAddress, ModelHelperABI);
    const imv = await modelHelper.getIntrinsicMinimumValue(vaultAddress);
    if (imv === 0n) return '0';
    const borrowWei = parseEther(borrowAmount);
    const collateral = (borrowWei * 10n ** 18n) / imv;
    return formatEther(collateral);
  }

  calculateFees(borrowAmount: string, durationDays: number): LoanFeeEstimate {
    return this.calculateFeesLocal(borrowAmount, durationDays);
  }

  private calculateFeesLocal(borrowAmount: string, durationDays: number): LoanFeeEstimate {
    const amount = parseFloat(borrowAmount);
    const durationSeconds = durationDays * 86400;
    const fees = (amount * DEFAULTS.loanFeePerDay * durationSeconds) /
      (86400 * DEFAULTS.loanFeeDenominator);
    const dailyRate = (DEFAULTS.loanFeePerDay / DEFAULTS.loanFeeDenominator) * 100;
    const apr = dailyRate * 365;

    return {
      fees: fees.toFixed(18),
      dailyRate: `${dailyRate.toFixed(4)}%`,
      effectiveAPR: `${apr.toFixed(2)}%`,
    };
  }

  async defaultExpiredLoans(vaultAddress: string): Promise<DefaultLoansResult> {
    const extVault = this.core.getContract(vaultAddress, ExtVaultABI, true);
    const result = await this.core.executeWrite(extVault, 'defaultLoans', [0, 100]);
    const receipt = await result.wait();
    return {
      transactionHash: receipt.hash,
      gasUsed: receipt.gasUsed,
    };
  }

  async getLoanHistory(query: LoanHistoryQuery = {}): Promise<LoanEvent[]> {
    try {
      let url: string;
      if (query.userAddress) {
        url = `${this.apiBaseUrl}/api/loans/user/${query.userAddress}`;
      } else if (query.vaultAddress) {
        url = `${this.apiBaseUrl}/api/loans/vault/${query.vaultAddress}`;
      } else if (query.eventType) {
        url = `${this.apiBaseUrl}/api/loans/type/${query.eventType}`;
      } else {
        url = `${this.apiBaseUrl}/api/loans/latest?limit=${query.limit ?? 100}`;
      }
      const res = await fetch(url);
      if (!res.ok) return [];
      const data: any = await res.json();
      return data.loans ?? [];
    } catch {
      return [];
    }
  }
}
