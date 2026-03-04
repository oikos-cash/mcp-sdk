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

/** Map common contract revert error selectors to OikosErrorCode */
export function mapRevertToErrorCode(revertData: string): OikosErrorCode {
  const selector = revertData.slice(0, 10);
  const selectorMap: Record<string, OikosErrorCode> = {
    '0xa86b6512': OikosErrorCode.INSUFFICIENT_COLLATERAL,   // Reduce loan amount
    '0xfb8f41b2': OikosErrorCode.INSUFFICIENT_ALLOWANCE,
    '0x76166401': OikosErrorCode.INVALID_DURATION,
    '0x39218f3b': OikosErrorCode.VAULT_NOT_INITIALIZED,     // Not permitted before first shift
    '0x31eed5fe': OikosErrorCode.NO_LIQUIDITY,              // Not enough floor liquidity
    '0xf16664fd': OikosErrorCode.LOAN_ALREADY_EXISTS,       // Only one loan per address
    '0x37218288': OikosErrorCode.SHIFT_COOLDOWN,            // Try again later
  };
  return selectorMap[selector] || OikosErrorCode.TX_REVERTED;
}
