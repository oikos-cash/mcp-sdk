import type { TransactionReceipt as EthersReceipt, Log } from 'ethers';

// ============================================================================
// Core Primitives
// ============================================================================

export type Address = string;
export type TxHash = string;
export type HumanAmount = string;
export type LiquidityType = 'floor' | 'anchor' | 'discovery';
export type DexProtocol = 'uniswap' | 'pancakeswap';
export type FeeTier = 500 | 2500 | 3000 | 10000;
export type LoanEventType = 'Borrow' | 'Payback' | 'RollLoan' | 'DefaultLoans';
export type TokenStatus = 'pending' | 'active' | 'archived' | 'deployed';

// ============================================================================
// SDK Configuration
// ============================================================================

export interface OikosSDKConfig {
  chainId: number;
  rpcUrl: string;
  privateKey?: string;
  signer?: any; // ethers.Signer
  apiBaseUrl?: string;
  wsUrl?: string;
  ohlcApiUrl?: string;
  ohlcWsUrl?: string;
  gasMultiplier?: number;
  simulateBeforeWrite?: boolean;
  maxRetries?: number;
  timeout?: number;
}

export interface NetworkConfig {
  chainId: number;
  name: string;
  displayName: string;
  rpcUrl: string;
  blockExplorer: string;
  isTestnet: boolean;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
  protocolAddresses: ProtocolAddresses;
}

export interface ProtocolAddresses {
  factory: string;
  exchangeHelper: string;
  modelHelper: string;
  resolver: string;
  wbnb: string;
  uniswapV3Factory: string;
  pancakeV3Factory: string;
  uniswapQuoterV2: string;
  pancakeQuoterV2: string;
}

export interface DeploymentAddresses {
  Factory: string;
  Vault: string;
  Pool: string;
  Proxy: string;
  ExchangeHelper: string;
  ModelHelper: string;
  AdaptiveSupply: string;
  RewardsCalculator: string;
  Resolver: string;
}

// ============================================================================
// Transaction Results
// ============================================================================

export interface TransactionResult {
  hash: TxHash;
  wait(confirmations?: number): Promise<TransactionReceiptData>;
}

export interface TransactionReceiptData {
  hash: TxHash;
  blockNumber: number;
  blockHash: string;
  gasUsed: bigint;
  status: 0 | 1;
  logs: Log[];
}

export interface SimulationResult<T = any> {
  success: boolean;
  gasEstimate: bigint;
  returnValue?: T;
  error?: {
    reason: string;
    code: string;
    data?: string;
  };
}

// ============================================================================
// Token Launcher
// ============================================================================

export interface DeployTokenParams {
  name: string;
  symbol: string;
  decimals: number;
  initialSupply: HumanAmount;
  maxTotalSupply?: HumanAmount;
  floorPrice: HumanAmount;
  idoPrice?: HumanAmount;
  reserveToken?: Address;
  feeTier?: FeeTier;
  dex?: DexProtocol;
  presale?: boolean;
  presaleConfig?: {
    softCap: HumanAmount;
    duration: number; // seconds
  };
}

export interface DeployTokenResult {
  transactionHash: TxHash;
  vaultAddress: Address;
  tokenAddress: Address;
  poolAddress: Address;
  deployerAddress: Address;
  presaleAddress?: Address;
}

export interface DeploymentCostEstimate {
  deploymentFee: bigint;
  estimatedGas: bigint;
  estimatedGasCost: bigint;
  totalCost: bigint;
}

export interface DeployedToken {
  id: string;
  tokenSymbol: string;
  tokenName: string;
  tokenDescription: string;
  contractAddress: Address;
  poolAddress: Address;
  vaultAddress: Address;
  deployerAddress: Address;
  status: TokenStatus;
  timestamp: string;
  transactionHash: TxHash;
}

// ============================================================================
// Trading
// ============================================================================

export interface QuoteParams {
  tokenIn: Address;
  tokenOut: Address;
  amountIn: HumanAmount;
  feeTier?: FeeTier;
}

export interface QuoteResult {
  amountOut: HumanAmount;
  amountOutMin: HumanAmount;
  priceImpact: number;
  executionPrice: HumanAmount;
  gasEstimate: bigint;
}

export interface SwapParams {
  tokenIn: Address;
  tokenOut: Address;
  amountIn: HumanAmount;
  slippage?: number; // percentage, default 0.5
  minAmountOut?: HumanAmount;
  deadline?: number; // seconds from now
  recipient?: Address;
  vaultAddress: Address;
  poolAddress: Address;
  referralCode?: string;
  useWeth?: boolean; // true = WETH, false/undefined = native BNB
}

export interface SwapResult {
  transactionHash: TxHash;
  amountIn: HumanAmount;
  amountOut: HumanAmount;
  effectivePrice: HumanAmount;
  gasUsed: bigint;
}

export interface SpotPrice {
  price: HumanAmount;
  sqrtPriceX96: string;
  tick: number;
  token0: Address;
  token1: Address;
}

// ============================================================================
// Vault
// ============================================================================

export interface VaultInfo {
  address: Address;
  deployer: Address;
  tokenAddress: Address;
  tokenName: string;
  tokenSymbol: string;
  tokenDecimals: number;
  token0: Address;
  token1: Address;
  poolAddress: Address;
  presaleContract: Address | null;
  stakingContract: Address | null;
  sTokenAddress: Address | null;
  imv: HumanAmount;
  spotPrice: HumanAmount;
  liquidityRatio: HumanAmount;
  circulatingSupply: HumanAmount;
  anchorCapacity: HumanAmount;
  floorCapacity: HumanAmount;
  totalInterest: HumanAmount;
  stakingEnabled: boolean;
  positions: {
    floor: LiquidityPosition;
    anchor: LiquidityPosition;
    discovery: LiquidityPosition;
  };
}

export interface LiquidityPosition {
  lowerTick: number;
  upperTick: number;
  liquidity: string;
  price: string;
  type: LiquidityType;
}

export interface VaultSummary {
  address: Address;
  tokenSymbol: string;
  tokenName: string;
  tokenDecimals: string;
  token0: Address;
  token1: Address;
  poolAddress: Address;
  presaleContract: Address;
  stakingContract: Address;
  sToken: Address;
  liquidityRatio: string;
  circulatingSupply: string;
  spotPriceX96: string;
  anchorCapacity: string;
  floorCapacity: string;
  newFloor: string;
  totalInterest: string;
}

export interface ShiftEligibility {
  eligible: boolean;
  currentRatio: HumanAmount;
  requiredRatio: HumanAmount;
  cooldownRemaining: number;
  reason?: string;
}

export interface ShiftResult {
  transactionHash: TxHash;
  gasUsed: bigint;
}

// ============================================================================
// Lending
// ============================================================================

export interface BorrowParams {
  vaultAddress: Address;
  borrowAmount: HumanAmount;
  durationDays: number;
}

export interface BorrowResult {
  transactionHash: TxHash;
  borrowAmount: HumanAmount;
  collateralRequired: HumanAmount;
  fees: HumanAmount;
  expiryTimestamp: number;
}

export interface RepayParams {
  vaultAddress: Address;
  amount: HumanAmount;
  /**
   * If true and the borrower's WBNB balance is below `amount`, wrap the
   * shortfall from native BNB by calling WBNB.deposit{value: gap}() before
   * repaying. Only valid when the vault's quote token (token1) is WBNB.
   */
  wrapNative?: boolean;
}

export interface RepayResult {
  transactionHash: TxHash;
  amountRepaid: HumanAmount;
}

export interface RollParams {
  vaultAddress: Address;
  newDurationDays: number;
}

export interface RollResult {
  transactionHash: TxHash;
}

export interface AddCollateralParams {
  vaultAddress: Address;
  amount: HumanAmount;
}

export interface LoanPosition {
  borrowAmount: HumanAmount;
  collateralAmount: HumanAmount;
  fees: HumanAmount;
  expiryTimestamp: number;
  durationDays: number;
  isExpired: boolean;
  daysRemaining: number;
}

export interface LoanFeeEstimate {
  fees: HumanAmount;
  dailyRate: HumanAmount;
  effectiveAPR: HumanAmount;
}

export interface LoanEvent {
  id: string;
  vaultAddress: Address;
  eventName: LoanEventType;
  blockNumber: number;
  transactionHash: TxHash;
  logIndex: number;
  args: {
    who?: Address;
    borrowAmount?: string;
    duration?: string;
    amount?: string;
  };
  timestamp: number;
  vaultSymbol?: string;
  vaultName?: string;
}

export interface LoanHistoryQuery {
  userAddress?: Address;
  vaultAddress?: Address;
  eventType?: LoanEventType;
  limit?: number;
}

export interface DefaultLoansResult {
  transactionHash: TxHash;
  gasUsed: bigint;
}

// ============================================================================
// Staking
// ============================================================================

export interface StakeParams {
  vaultAddress: Address;
  amount: HumanAmount;
}

export interface StakeResult {
  transactionHash: TxHash;
  amountStaked: HumanAmount;
}

export interface UnstakeResult {
  transactionHash: TxHash;
}

export interface StakeInfo {
  stakedBalance: HumanAmount;
  totalStaked: HumanAmount;
  totalRewards: HumanAmount;
  stakingContract: Address;
  sTokenAddress: Address;
  oksTokenAddress: Address;
  epoch: {
    number: number;
    end: number;
    distribute: HumanAmount;
  };
  cooldownRemaining: number;
  lockInEpochs: number;
}

// ============================================================================
// Presale
// ============================================================================

export interface PresaleDepositParams {
  presaleAddress: Address;
  amount: HumanAmount;
  referralCode?: string;
}

export interface PresaleDepositResult {
  transactionHash: TxHash;
  amountDeposited: HumanAmount;
}

export interface PresaleInfo {
  address: Address;
  vaultAddress: Address;
  softCap: HumanAmount;
  hardCap: HumanAmount;
  totalRaised: HumanAmount;
  totalDeposited: HumanAmount;
  initialPrice: HumanAmount;
  launchSupply: HumanAmount;
  deadline: number;
  finalized: boolean;
  softCapReached: boolean;
  timeRemaining: number;
  userContribution: HumanAmount;
  participantCount: number;
  referralPercentage: HumanAmount;
  teamFeePercentage: HumanAmount;
}

// ============================================================================
// Market Data
// ============================================================================

export interface OHLCParams {
  poolAddress: Address;
  interval: '1m' | '5m' | '15m' | '30m' | '1h' | '6h' | '12h' | '24h' | '1w' | '1M';
  from?: number;
  to?: number;
  limit?: number;
}

export interface OHLCCandle {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volumeQuote: number;
  volumeUSD: number;
  swapCount: number;
  isFinal: boolean;
}

export interface PoolStats {
  poolAddress: Address;
  token0Symbol: string;
  token1Symbol: string;
  feeTier: number;
  currentPrice: number;
  volume24h: number;
  swapCount24h: number;
  high24h: number;
  low24h: number;
}

export interface MarketSummary {
  vaultAddress: Address;
  tokenSymbol: string;
  tokenName: string;
  poolAddress: Address;
  spotPrice: HumanAmount;
  imv: HumanAmount;
  liquidityRatio: HumanAmount;
  circulatingSupply: HumanAmount;
}

// ============================================================================
// Referral
// ============================================================================

export interface CreateReferralCodeParams {
  code: string;
  poolAddress: Address;
  maxUses?: number;
}

export interface ReferralStats {
  totalEarnings: HumanAmount;
  totalTrades: number;
  referredUsers: number;
  codes: {
    code: string;
    uses: number;
    maxUses: number;
    earnings: HumanAmount;
  }[];
}

// ============================================================================
// WebSocket Events
// ============================================================================

export interface EventSubscription {
  unsubscribe(): void;
}

export interface SwapEvent {
  poolAddress: Address;
  sender: Address;
  recipient: Address;
  amount0: string;
  amount1: string;
  sqrtPriceX96: string;
  liquidity: string;
  tick: number;
  transactionHash: TxHash;
  blockNumber: number;
  timestamp: number;
}

export interface RebalanceEvent {
  vaultAddress: Address;
  type: 'shift' | 'slide';
  transactionHash: TxHash;
  timestamp: number;
}

export interface TradeEvent {
  poolAddress: Address;
  tokenSymbol: string;
  type: 'buy' | 'sell';
  amountIn: HumanAmount;
  amountOut: HumanAmount;
  traderAddress: Address;
  transactionHash: TxHash;
  timestamp: number;
}

// ============================================================================
// Protocol Parameters (on-chain)
// ============================================================================

export interface ProtocolParameters {
  floorPercentage: number;
  anchorPercentage: number;
  idoPriceMultiplier: number;
  shiftRatio: string;
  slideRatio: string;
  loanFee: number;
  maxLoanUtilization: string;
  deployFee: string;
  twapPeriod: number;
  maxTwapDeviation: number;
  shiftCooldown: number;
}

// ============================================================================
// Agent View (aggregated)
// ============================================================================

export interface AgentPortfolioView {
  address: Address;
  balances: {
    native: HumanAmount;
    tokens: Record<Address, HumanAmount>;
  };
  positions: {
    loans: (LoanPosition & { vaultAddress: Address })[];
    stakes: (StakeInfo & { vaultAddress: Address })[];
  };
  markets: MarketSummary[];
}
