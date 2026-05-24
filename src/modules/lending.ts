import { parseEther, formatEther, Contract } from 'ethers';
import { OikosProvider } from '../core/provider.js';
import { ExtVaultABI, BaseVaultABI, ModelHelperABI, IUniswapV3PoolABI } from '../abis/index.js';
import { getProtocolAddresses, DEFAULTS, KNOWN_TOKENS } from '../config.js';
import { ValidationError, OikosErrorCode } from '../errors.js';

// Minimal WETH9-style ABI for wrapping native BNB into WBNB.
const WRAPPED_NATIVE_ABI = [
  {
    type: 'function',
    name: 'deposit',
    stateMutability: 'payable',
    inputs: [],
    outputs: [],
  },
] as const;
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

    // The vault pulls token1 from msg.sender via safeTransferFrom inside
    // paybackLoan, so we need both ERC20 allowance and the funds themselves.
    const vault = this.core.getContract(params.vaultAddress, BaseVaultABI);
    const poolAddress: string = await vault.pool();
    const pool = this.core.getContract(poolAddress, IUniswapV3PoolABI);
    const token1: string = await pool.token1();
    const borrower = await this.core.getAddress();

    if (params.wrapNative) {
      const knownWbnb = KNOWN_TOKENS[this.core.chainId]?.WBNB;
      if (!knownWbnb || token1.toLowerCase() !== knownWbnb.toLowerCase()) {
        throw new ValidationError(
          `wrapNative is only valid when the vault's quote token is WBNB (got ${token1})`,
          { field: 'wrapNative' },
        );
      }
      const wbnbBalance = await this.core.getTokenBalanceRaw(token1, borrower);
      if (wbnbBalance < amountWei) {
        const gap = amountWei - wbnbBalance;
        const wbnb = this.core.getContract(token1, WRAPPED_NATIVE_ABI, true);
        const wrap = await this.core.executeWrite(wbnb, 'deposit', [], { value: gap });
        await wrap.wait();
      }
    }

    await this.core.ensureAllowance(token1, params.vaultAddress, amountWei);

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

    // LendingVault.addCollateral pulls token0 (the vault token) from
    // msg.sender via safeTransferFrom, so we need allowance to the vault.
    const vault = this.core.getContract(params.vaultAddress, BaseVaultABI);
    const poolAddress: string = await vault.pool();
    const pool = this.core.getContract(poolAddress, IUniswapV3PoolABI);
    const token0: string = await pool.token0();
    await this.core.ensureAllowance(token0, params.vaultAddress, amountWei);

    const extVault = this.core.getContract(params.vaultAddress, ExtVaultABI, true);
    return this.core.executeWrite(extVault, 'addCollateral', [amountWei]);
  }

  async getLoan(vaultAddress: string, userAddress?: string): Promise<LoanPosition | null> {
    // Read canonical loan state directly from the vault. The contract returns
    // (borrowAmount, collateralAmount, fees, expiry, duration) and signals
    // "no active loan" by returning all zeros (LendingVault.getActiveLoan).
    const addr = userAddress ?? (await this.core.getAddress());
    const vault = this.core.getContract(vaultAddress, BaseVaultABI);
    const [borrowAmountWei, collateralAmountWei, feesWei, expiry, duration]:
      [bigint, bigint, bigint, bigint, bigint] = await vault.getActiveLoan(addr);

    if (borrowAmountWei === 0n) return null;

    const expiryTimestamp = Number(expiry);
    const durationDays = Math.max(1, Math.ceil(Number(duration) / 86400));
    const now = Math.floor(Date.now() / 1000);

    return {
      borrowAmount: formatEther(borrowAmountWei),
      collateralAmount: formatEther(collateralAmountWei),
      fees: formatEther(feesWei),
      expiryTimestamp,
      durationDays,
      isExpired: now > expiryTimestamp,
      daysRemaining: Math.max(0, Math.ceil((expiryTimestamp - now) / 86400)),
    };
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
