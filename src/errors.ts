export enum OikosErrorCode {
  // Validation
  INVALID_ADDRESS = 'INVALID_ADDRESS',
  INVALID_AMOUNT = 'INVALID_AMOUNT',
  INVALID_DURATION = 'INVALID_DURATION',
  INVALID_DECIMALS = 'INVALID_DECIMALS',
  DUPLICATE_SYMBOL = 'DUPLICATE_SYMBOL',
  INVALID_PARAMS = 'INVALID_PARAMS',

  // Insufficient funds
  INSUFFICIENT_BALANCE = 'INSUFFICIENT_BALANCE',
  INSUFFICIENT_ALLOWANCE = 'INSUFFICIENT_ALLOWANCE',
  INSUFFICIENT_COLLATERAL = 'INSUFFICIENT_COLLATERAL',

  // Trading
  SLIPPAGE_EXCEEDED = 'SLIPPAGE_EXCEEDED',
  PRICE_IMPACT_TOO_HIGH = 'PRICE_IMPACT_TOO_HIGH',
  DEADLINE_EXPIRED = 'DEADLINE_EXPIRED',
  NO_LIQUIDITY = 'NO_LIQUIDITY',

  // Lending
  LOAN_ALREADY_EXISTS = 'LOAN_ALREADY_EXISTS',
  NO_ACTIVE_LOAN = 'NO_ACTIVE_LOAN',
  LOAN_NOT_EXPIRED = 'LOAN_NOT_EXPIRED',
  DURATION_OUT_OF_RANGE = 'DURATION_OUT_OF_RANGE',

  // Vault
  SHIFT_COOLDOWN = 'SHIFT_COOLDOWN',
  SHIFT_RATIO_NOT_MET = 'SHIFT_RATIO_NOT_MET',
  TWAP_MANIPULATION_DETECTED = 'TWAP_MANIPULATION_DETECTED',
  VAULT_NOT_INITIALIZED = 'VAULT_NOT_INITIALIZED',

  // Staking
  STAKING_COOLDOWN = 'STAKING_COOLDOWN',
  STAKING_LOCKED = 'STAKING_LOCKED',
  STAKING_NOT_ENABLED = 'STAKING_NOT_ENABLED',

  // Presale
  PRESALE_NOT_ACTIVE = 'PRESALE_NOT_ACTIVE',
  PRESALE_HARD_CAP_REACHED = 'PRESALE_HARD_CAP_REACHED',
  PRESALE_NOT_FINALIZED = 'PRESALE_NOT_FINALIZED',
  SOFT_CAP_NOT_MET = 'SOFT_CAP_NOT_MET',
  CONTRIBUTION_BELOW_MINIMUM = 'CONTRIBUTION_BELOW_MINIMUM',
  CONTRIBUTION_ABOVE_MAXIMUM = 'CONTRIBUTION_ABOVE_MAXIMUM',

  // Network
  RPC_ERROR = 'RPC_ERROR',
  TIMEOUT = 'TIMEOUT',
  CHAIN_MISMATCH = 'CHAIN_MISMATCH',
  API_ERROR = 'API_ERROR',
  WEBSOCKET_DISCONNECTED = 'WEBSOCKET_DISCONNECTED',

  // Transaction
  TX_REVERTED = 'TX_REVERTED',
  TX_UNDERPRICED = 'TX_UNDERPRICED',
  NONCE_ERROR = 'NONCE_ERROR',
  GAS_ESTIMATION_FAILED = 'GAS_ESTIMATION_FAILED',
  SIMULATION_FAILED = 'SIMULATION_FAILED',
}

export class OikosError extends Error {
  public readonly code: OikosErrorCode;
  public readonly details?: Record<string, any>;

  constructor(message: string, code: OikosErrorCode, details?: Record<string, any>) {
    super(message);
    this.name = 'OikosError';
    this.code = code;
    this.details = details;
  }
}

export class ContractError extends OikosError {
  public readonly transactionHash?: string;
  public readonly revertReason?: string;

  constructor(message: string, code: OikosErrorCode, opts?: {
    transactionHash?: string;
    revertReason?: string;
    details?: Record<string, any>;
  }) {
    super(message, code, opts?.details);
    this.name = 'ContractError';
    this.transactionHash = opts?.transactionHash;
    this.revertReason = opts?.revertReason;
  }
}

export class SimulationError extends OikosError {
  public readonly gasEstimate?: bigint;

  constructor(message: string, code: OikosErrorCode, opts?: {
    gasEstimate?: bigint;
    details?: Record<string, any>;
  }) {
    super(message, code, opts?.details);
    this.name = 'SimulationError';
    this.gasEstimate = opts?.gasEstimate;
  }
}

export class ValidationError extends OikosError {
  public readonly field?: string;
  public readonly constraint?: string;

  constructor(message: string, opts?: {
    field?: string;
    constraint?: string;
    details?: Record<string, any>;
  }) {
    super(message, OikosErrorCode.INVALID_PARAMS, opts?.details);
    this.name = 'ValidationError';
    this.field = opts?.field;
    this.constraint = opts?.constraint;
  }
}

export class NetworkError extends OikosError {
  public readonly statusCode?: number;
  public readonly endpoint?: string;

  constructor(message: string, code: OikosErrorCode, opts?: {
    statusCode?: number;
    endpoint?: string;
    details?: Record<string, any>;
  }) {
    super(message, code, opts?.details);
    this.name = 'NetworkError';
    this.statusCode = opts?.statusCode;
    this.endpoint = opts?.endpoint;
  }
}

interface RevertInfo {
  code: OikosErrorCode;
  name: string;
  message: string;
}

const REVERT_SELECTORS: Record<string, RevertInfo> = {
  // Lending
  '0x3a23d825': { code: OikosErrorCode.INSUFFICIENT_COLLATERAL, name: 'InsufficientCollateral', message: 'Insufficient token collateral — check your token balance and approval' },
  '0xf16664fd': { code: OikosErrorCode.LOAN_ALREADY_EXISTS, name: 'ActiveLoan', message: 'You already have an active loan on this vault' },
  '0x0722f1dc': { code: OikosErrorCode.NO_ACTIVE_LOAN, name: 'NoActiveLoan', message: 'No active loan found for your address' },
  '0x76166401': { code: OikosErrorCode.INVALID_DURATION, name: 'InvalidDuration', message: 'Loan duration out of allowed range (1-30 days)' },
  '0x9c730837': { code: OikosErrorCode.INVALID_AMOUNT, name: 'InsufficientLoanAmount', message: 'Borrow amount is too small' },
  '0x3d56fe34': { code: OikosErrorCode.INVALID_AMOUNT, name: 'InvalidRepayAmount', message: 'Repay amount is invalid' },
  '0x5dc919ca': { code: OikosErrorCode.LOAN_NOT_EXPIRED, name: 'LoanExpired', message: 'Loan has expired — repay or add collateral' },
  '0x30a15b09': { code: OikosErrorCode.NO_ACTIVE_LOAN, name: 'CantRollLoan', message: 'Cannot roll this loan' },
  '0x31eed5fe': { code: OikosErrorCode.NO_LIQUIDITY, name: 'InsufficientFloorBalance', message: 'Not enough floor liquidity to borrow from' },
  '0xc301e07e': { code: OikosErrorCode.NO_LIQUIDITY, name: 'NoLiquidity', message: 'No liquidity available' },
  '0x6cfd31ce': { code: OikosErrorCode.NO_LIQUIDITY, name: 'ZeroLiquidty', message: 'Vault has zero liquidity' },

  // Trading / ExchangeHelper
  '0x8199f5f3': { code: OikosErrorCode.SLIPPAGE_EXCEEDED, name: 'SlippageExceeded', message: 'Slippage exceeded — try a smaller amount or increase slippage tolerance' },
  '0x2c5211c6': { code: OikosErrorCode.INVALID_AMOUNT, name: 'InvalidAmount', message: 'Invalid swap amount' },
  '0x11157667': { code: OikosErrorCode.TX_REVERTED, name: 'InvalidSwap', message: 'Invalid swap parameters' },
  '0x16f98f86': { code: OikosErrorCode.INVALID_AMOUNT, name: 'NoETHSent', message: 'No BNB sent with the transaction — use native BNB for buyTokens' },
  '0xb09ae400': { code: OikosErrorCode.TX_REVERTED, name: 'NoToken0Received', message: 'No tokens received from swap' },
  '0x4ecdfb30': { code: OikosErrorCode.TX_REVERTED, name: 'NoTokensExchanged', message: 'No tokens were exchanged — swap produced zero output' },

  // Vault
  '0xe40aeaf5': { code: OikosErrorCode.SHIFT_RATIO_NOT_MET, name: 'AboveThreshold', message: 'Liquidity ratio is above the shift threshold' },
  '0xae274200': { code: OikosErrorCode.SHIFT_RATIO_NOT_MET, name: 'BelowThreshold', message: 'Liquidity ratio is below the required threshold' },
  '0x87138d5c': { code: OikosErrorCode.VAULT_NOT_INITIALIZED, name: 'NotInitialized', message: 'Vault is not initialized yet' },
  '0x0dc149f0': { code: OikosErrorCode.VAULT_NOT_INITIALIZED, name: 'AlreadyInitialized', message: 'Vault is already initialized' },
  '0xce8ef7fc': { code: OikosErrorCode.INVALID_PARAMS, name: 'InvalidTick', message: 'Invalid tick value' },
  '0x1434ed7f': { code: OikosErrorCode.INVALID_PARAMS, name: 'InvalidTicks', message: 'Invalid tick range' },
  '0xce7e065e': { code: OikosErrorCode.INVALID_PARAMS, name: 'InvalidPosition', message: 'Invalid liquidity position' },
  '0x7db3aba7': { code: OikosErrorCode.INVALID_PARAMS, name: 'OutOfRange', message: 'Value out of allowed range' },
  '0xd25598a0': { code: OikosErrorCode.INVALID_DECIMALS, name: 'InvalidDecimals', message: 'Invalid token decimals' },
  '0x801e0854': { code: OikosErrorCode.INVALID_PARAMS, name: 'PositionsLength', message: 'Invalid positions array length' },
  '0x37218288': { code: OikosErrorCode.TX_REVERTED, name: 'InsolvencyInvariant', message: 'Insolvency invariant violated — vault cannot process this operation' },

  // Access control
  '0xea8e4eb5': { code: OikosErrorCode.TX_REVERTED, name: 'NotAuthorized', message: 'Not authorized to perform this action' },
  '0x618bbdd5': { code: OikosErrorCode.TX_REVERTED, name: 'OnlyDeployer', message: 'Only the vault deployer can call this' },
  '0x0c6d42ae': { code: OikosErrorCode.TX_REVERTED, name: 'OnlyFactory', message: 'Only the factory contract can call this' },
  '0x9cfb4b08': { code: OikosErrorCode.TX_REVERTED, name: 'OnlyInternalCalls', message: 'Only internal calls allowed' },
  '0x916efb22': { code: OikosErrorCode.TX_REVERTED, name: 'CallbackCaller', message: 'Invalid callback caller' },
  '0xd0911750': { code: OikosErrorCode.TX_REVERTED, name: 'ResolverNotSet', message: 'Resolver contract not configured' },

  // Staking
  '0xa3df9bcf': { code: OikosErrorCode.STAKING_NOT_ENABLED, name: 'StakingNotEnabled', message: 'Staking is not enabled on this vault' },
  '0xa22b745e': { code: OikosErrorCode.STAKING_COOLDOWN, name: 'CooldownNotElapsed', message: 'Staking cooldown period has not elapsed' },
  '0x90d6ae8a': { code: OikosErrorCode.STAKING_LOCKED, name: 'LockInPeriodNotElapsed', message: 'Staking lock-in period has not elapsed' },
  '0x74e0caad': { code: OikosErrorCode.INSUFFICIENT_BALANCE, name: 'NotEnoughBalance', message: 'Insufficient staked balance' },
  '0x8d1af8bd': { code: OikosErrorCode.TX_REVERTED, name: 'OnlyVault', message: 'Only the vault can call this function' },
  '0x28829e82': { code: OikosErrorCode.INVALID_PARAMS, name: 'InvalidReward', message: 'Invalid reward parameters' },

  // Factory
  '0x3733548a': { code: OikosErrorCode.INVALID_PARAMS, name: 'InvalidFeeTier', message: 'Invalid fee tier — use 500, 2500, 3000, or 10000' },
  '0x04119bc4': { code: OikosErrorCode.INVALID_PARAMS, name: 'InvalidSymbol', message: 'Invalid token symbol' },
  '0xe5239090': { code: OikosErrorCode.INVALID_PARAMS, name: 'InvalidParameters', message: 'Invalid deployment parameters' },
  '0xe92b0f0e': { code: OikosErrorCode.DUPLICATE_SYMBOL, name: 'TokenAlreadyExistsError', message: 'A token with this symbol already exists' },
  '0x82b42900': { code: OikosErrorCode.TX_REVERTED, name: 'Unauthorized', message: 'Unauthorized' },
  '0x3efa09af': { code: OikosErrorCode.INVALID_PARAMS, name: 'ZeroAddressError', message: 'Zero address not allowed' },

  // Presale
  '0x475a2535': { code: OikosErrorCode.TX_REVERTED, name: 'AlreadyFinalized', message: 'Presale has already been finalized' },
  '0x3895e792': { code: OikosErrorCode.PRESALE_HARD_CAP_REACHED, name: 'HardCapExceeded', message: 'Presale hard cap exceeded' },
  '0x1eb1561f': { code: OikosErrorCode.PRESALE_NOT_ACTIVE, name: 'PresaleEnded', message: 'Presale has ended' },
  '0xdaf751b4': { code: OikosErrorCode.PRESALE_NOT_FINALIZED, name: 'PresaleOngoing', message: 'Presale is still ongoing' },
  '0x46c21a55': { code: OikosErrorCode.SOFT_CAP_NOT_MET, name: 'SoftCapNotMet', message: 'Presale soft cap not met' },
  '0x1bee0d5a': { code: OikosErrorCode.PRESALE_NOT_FINALIZED, name: 'NotFinalized', message: 'Presale has not been finalized yet' },
  '0x969bf728': { code: OikosErrorCode.TX_REVERTED, name: 'NothingToClaim', message: 'Nothing to claim' },
  '0x7fa8a987': { code: OikosErrorCode.TX_REVERTED, name: 'NoReentrantCalls', message: 'Reentrant call detected' },

  // ERC20
  '0x5274afe7': { code: OikosErrorCode.INSUFFICIENT_ALLOWANCE, name: 'SafeERC20FailedOperation', message: 'Token transfer failed — check balance and approval' },
  '0xfb8f41b2': { code: OikosErrorCode.INSUFFICIENT_ALLOWANCE, name: 'ERC20InsufficientAllowance', message: 'Insufficient token allowance — approve the contract to spend your tokens' },
  '0xe450d38c': { code: OikosErrorCode.INSUFFICIENT_BALANCE, name: 'ERC20InsufficientBalance', message: 'Insufficient token balance' },
};

/** Map contract revert data to a structured error with human-readable message */
export function mapRevertToErrorCode(revertData: string): OikosErrorCode {
  const info = decodeRevertReason(revertData);
  return info.code;
}

/** Decode revert data into a human-readable error name and message */
export function decodeRevertReason(revertData: string): RevertInfo {
  if (!revertData || revertData.length < 10) {
    return { code: OikosErrorCode.TX_REVERTED, name: 'Unknown', message: 'Transaction reverted' };
  }
  const selector = revertData.slice(0, 10);
  return REVERT_SELECTORS[selector] ?? {
    code: OikosErrorCode.TX_REVERTED,
    name: `Unknown(${selector})`,
    message: `Transaction reverted with unknown error ${selector}`,
  };
}
