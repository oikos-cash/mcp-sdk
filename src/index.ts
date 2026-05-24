import { formatEther } from 'ethers';
import { OikosProvider } from './core/provider.js';
import { LauncherModule } from './modules/launcher.js';
import { TradingModule } from './modules/trading.js';
import { VaultModule } from './modules/vault.js';
import { LendingModule } from './modules/lending.js';
import { StakingModule } from './modules/staking.js';
import { PresaleModule } from './modules/presale.js';
import { MarketDataModule } from './modules/market-data.js';
import { ReferralModule } from './modules/referral.js';
import { EventsModule } from './realtime/events.js';
import { getProtocolAddresses, DEFAULTS, NETWORKS, DEPLOYMENTS, KNOWN_TOKENS, KNOWN_VAULTS } from './config.js';
import type { OikosSDKConfig, AgentPortfolioView, ProtocolAddresses } from './types.js';

export class OikosSDK {
  public readonly launcher: LauncherModule;
  public readonly trading: TradingModule;
  public readonly vault: VaultModule;
  public readonly lending: LendingModule;
  public readonly staking: StakingModule;
  public readonly presale: PresaleModule;
  public readonly marketData: MarketDataModule;
  public readonly referral: ReferralModule;
  public readonly events: EventsModule;

  public readonly provider: OikosProvider;
  public readonly chainId: number;

  private apiBaseUrl: string;

  constructor(config: OikosSDKConfig) {
    this.chainId = config.chainId;
    this.apiBaseUrl = config.apiBaseUrl ?? DEFAULTS.apiBaseUrl;
    const wsUrl = config.wsUrl ?? DEFAULTS.wsUrl;
    const ohlcApiUrl = config.ohlcApiUrl ?? config.apiBaseUrl ?? DEFAULTS.ohlcApiUrl;

    // Core provider
    this.provider = new OikosProvider(config);

    // Modules
    this.launcher = new LauncherModule(this.provider, this.apiBaseUrl);
    this.trading = new TradingModule(this.provider);
    this.vault = new VaultModule(this.provider, this.apiBaseUrl);
    this.lending = new LendingModule(this.provider, this.apiBaseUrl);
    this.staking = new StakingModule(this.provider);
    this.presale = new PresaleModule(this.provider);
    this.marketData = new MarketDataModule(this.apiBaseUrl, ohlcApiUrl, this.provider);
    this.referral = new ReferralModule(this.apiBaseUrl, this.provider);
    this.events = new EventsModule(wsUrl);
  }

  /** Get all protocol contract addresses for the configured chain */
  get addresses(): ProtocolAddresses {
    return getProtocolAddresses(this.chainId);
  }

  /** Get the connected signer's address */
  async getAddress(): Promise<string> {
    return this.provider.getAddress();
  }

  /** Get native token balance (BNB) */
  async getNativeBalance(address?: string): Promise<string> {
    return this.provider.getNativeBalance(address);
  }

  /** Get ERC20 token balance (human-readable) */
  async getTokenBalance(tokenAddress: string, owner?: string): Promise<string> {
    return this.provider.getTokenBalance(tokenAddress, owner);
  }

  /**
   * Get an aggregated portfolio view for AI agent decision-making.
   * Combines balances, active positions, and market data.
   */
  async getAgentView(walletAddress?: string): Promise<AgentPortfolioView> {
    const address = walletAddress ?? (await this.provider.getAddress());

    // Fetch balances
    const nativeBalance = await this.provider.getNativeBalance(address);

    // Get all markets
    const markets = await this.marketData.getAllMarkets();

    // Get token balances for all known tokens
    const tokens: Record<string, string> = {};
    const knownTokens = KNOWN_TOKENS[this.chainId] ?? {};
    for (const [symbol, tokenAddr] of Object.entries(knownTokens)) {
      try {
        tokens[tokenAddr] = await this.provider.getTokenBalance(tokenAddr, address);
      } catch {
        tokens[tokenAddr] = '0';
      }
    }

    // Get active loans and stakes across vaults
    const loans: (any & { vaultAddress: string })[] = [];
    const stakes: (any & { vaultAddress: string })[] = [];

    for (const market of markets) {
      // Check for active loan
      try {
        const loan = await this.lending.getLoan(market.vaultAddress, address);
        if (loan) {
          loans.push({ ...loan, vaultAddress: market.vaultAddress });
        }
      } catch { /* no loan */ }

      // Check for stake
      try {
        const stakeInfo = await this.staking.getStakeInfo(market.vaultAddress, address);
        if (parseFloat(stakeInfo.stakedBalance) > 0) {
          stakes.push({ ...stakeInfo, vaultAddress: market.vaultAddress });
        }
      } catch { /* no stake or staking not enabled */ }
    }

    return {
      address,
      balances: {
        native: nativeBalance,
        tokens,
      },
      positions: {
        loans,
        stakes,
      },
      markets,
    };
  }
}

// ============================================================================
// Re-exports
// ============================================================================

// Types
export type {
  OikosSDKConfig,
  NetworkConfig,
  ProtocolAddresses,
  DeploymentAddresses,
  TransactionResult,
  TransactionReceiptData,
  SimulationResult,
  DeployTokenParams,
  DeployTokenResult,
  DeploymentCostEstimate,
  DeployedToken,
  QuoteParams,
  QuoteResult,
  SwapParams,
  SwapResult,
  SpotPrice,
  VaultInfo,
  VaultSummary,
  LiquidityPosition,
  ShiftEligibility,
  ShiftResult,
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
  StakeParams,
  StakeResult,
  UnstakeResult,
  StakeInfo,
  PresaleDepositParams,
  PresaleDepositResult,
  PresaleInfo,
  OHLCParams,
  OHLCCandle,
  PoolStats,
  MarketSummary,
  CreateReferralCodeParams,
  ReferralStats,
  EventSubscription,
  SwapEvent,
  RebalanceEvent,
  TradeEvent,
  AgentPortfolioView,
  ProtocolParameters,
  Address,
  TxHash,
  HumanAmount,
  LiquidityType,
  DexProtocol,
  FeeTier,
  LoanEventType,
  TokenStatus,
} from './types.js';

// Errors
export {
  OikosError,
  ContractError,
  SimulationError,
  ValidationError,
  NetworkError,
  OikosErrorCode,
} from './errors.js';

// Config
export {
  DEFAULTS,
  NETWORKS,
  DEPLOYMENTS,
  KNOWN_TOKENS,
  KNOWN_VAULTS,
  getProtocolAddresses,
  CORE_ADDRESSES_TAG,
} from './config.js';

// ABIs (for advanced users who want direct contract access)
export {
  OikosFactoryABI,
  ExtVaultABI,
  BaseVaultABI,
  ExchangeHelperABI,
  ModelHelperABI,
  PresaleABI,
  StakingABI,
  IUniswapV3PoolABI,
  ERC20ABI,
  QuoterV2ABI,
  CORE_ABI_REF,
} from './abis/index.js';

// Utilities
export { encodeReferralBytes } from './utils.js';
export { sqrtPriceX96ToPriceBigInt } from './modules/trading.js';

// MCP Server
export { createOikosMCPServer } from './mcp/server.js';
export type { OikosMCPServerConfig } from './mcp/server.js';
