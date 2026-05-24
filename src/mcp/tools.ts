import type { OikosSDK } from '../index.js';
import { checkAmount, dryRunResult, type GuardrailConfig } from './guardrails.js';

export interface ToolDef {
  name: string;
  description: string;
  inputSchema: Record<string, any>;
  category: 'read' | 'write';
  handler: (sdk: OikosSDK, args: Record<string, any>, guardrails: GuardrailConfig) => Promise<any>;
}

// ============================================================================
// Read Tools — Market Data
// ============================================================================

const oikos_get_all_markets: ToolDef = {
  name: 'oikos_get_all_markets',
  description: 'List all Oikos token markets with spot prices, IMV (floor price), liquidity ratios, and circulating supply. Use this first to discover available tokens and their vault/pool addresses.',
  inputSchema: { type: 'object', properties: {} },
  category: 'read',
  handler: async (sdk) => sdk.marketData.getAllMarkets(),
};

const oikos_get_bnb_price: ToolDef = {
  name: 'oikos_get_bnb_price',
  description: 'Get the current BNB/USD price. Useful for converting BNB-denominated values to USD.',
  inputSchema: { type: 'object', properties: {} },
  category: 'read',
  handler: async (sdk) => sdk.marketData.getBNBPrice(),
};

const oikos_get_pool_stats: ToolDef = {
  name: 'oikos_get_pool_stats',
  description: 'Get 24h trading statistics for a pool: volume, swap count, high/low prices.',
  inputSchema: {
    type: 'object',
    properties: {
      poolAddress: { type: 'string', description: 'Uniswap V3 pool address' },
    },
    required: ['poolAddress'],
  },
  category: 'read',
  handler: async (sdk, args) => sdk.marketData.getPoolStats(args.poolAddress),
};

const oikos_get_ohlc: ToolDef = {
  name: 'oikos_get_ohlc',
  description: 'Get OHLC candlestick data for a pool. Intervals: 1m, 5m, 15m, 30m, 1h, 6h, 12h, 24h, 1w, 1M.',
  inputSchema: {
    type: 'object',
    properties: {
      poolAddress: { type: 'string', description: 'Pool address' },
      interval: { type: 'string', description: 'Candle interval (e.g. "1h", "24h")' },
      limit: { type: 'number', description: 'Max candles to return (default 100)' },
    },
    required: ['poolAddress', 'interval'],
  },
  category: 'read',
  handler: async (sdk, args) => sdk.marketData.getOHLC({
    poolAddress: args.poolAddress,
    interval: args.interval,
    limit: args.limit,
  }),
};

const oikos_get_spot_ohlc: ToolDef = {
  name: 'oikos_get_spot_ohlc',
  description: 'Get spot-price-based OHLC candles (from on-chain sqrtPriceX96, not swap-based). Better for assessing true price movement.',
  inputSchema: {
    type: 'object',
    properties: {
      poolAddress: { type: 'string', description: 'Pool address' },
      interval: { type: 'string', description: 'Candle interval (e.g. "1h")' },
      limit: { type: 'number', description: 'Max candles' },
    },
    required: ['poolAddress', 'interval'],
  },
  category: 'read',
  handler: async (sdk, args) => sdk.marketData.getSpotOHLC({
    poolAddress: args.poolAddress,
    interval: args.interval,
    limit: args.limit,
  }),
};

const oikos_search_tokens: ToolDef = {
  name: 'oikos_search_tokens',
  description: 'Search for tokens by symbol, name, or contract address. Use this to find a token\'s address when you only know its name or ticker.',
  inputSchema: {
    type: 'object',
    properties: {
      query: { type: 'string', description: 'Search query — token symbol (e.g. "OKS"), name, or address' },
    },
    required: ['query'],
  },
  category: 'read',
  handler: async (sdk, args) => sdk.marketData.searchTokens(args.query),
};

// ============================================================================
// Read Tools — Vault
// ============================================================================

const oikos_get_vault_info: ToolDef = {
  name: 'oikos_get_vault_info',
  description: 'Get comprehensive vault info: token details, liquidity positions (floor/anchor/discovery), IMV, spot price, staking status. This is the primary tool for understanding a token\'s state. Call oikos_can_shift to check rebalancing eligibility.',
  inputSchema: {
    type: 'object',
    properties: {
      vaultAddress: { type: 'string', description: 'Vault contract address' },
    },
    required: ['vaultAddress'],
  },
  category: 'read',
  handler: async (sdk, args) => sdk.vault.getInfo(args.vaultAddress),
};

const oikos_get_vault_positions: ToolDef = {
  name: 'oikos_get_vault_positions',
  description: 'Get the three concentrated liquidity positions (floor, anchor, discovery) with tick ranges and liquidity amounts.',
  inputSchema: {
    type: 'object',
    properties: {
      vaultAddress: { type: 'string', description: 'Vault contract address' },
    },
    required: ['vaultAddress'],
  },
  category: 'read',
  handler: async (sdk, args) => sdk.vault.getPositions(args.vaultAddress),
};

const oikos_can_shift: ToolDef = {
  name: 'oikos_can_shift',
  description: 'Check if a vault is eligible for a shift (liquidity rebalance upward). Returns eligibility, current vs required liquidity ratio, cooldown status, and reason if ineligible. Call this before oikos_shift.',
  inputSchema: {
    type: 'object',
    properties: {
      vaultAddress: { type: 'string', description: 'Vault contract address' },
    },
    required: ['vaultAddress'],
  },
  category: 'read',
  handler: async (sdk, args) => sdk.vault.canShift(args.vaultAddress),
};

const oikos_get_liquidity_ratio: ToolDef = {
  name: 'oikos_get_liquidity_ratio',
  description: 'Get current liquidity ratio for a vault. Below 1.5 = shift possible, below 1.2 = slide possible.',
  inputSchema: {
    type: 'object',
    properties: {
      vaultAddress: { type: 'string', description: 'Vault contract address' },
      poolAddress: { type: 'string', description: 'Pool address' },
    },
    required: ['vaultAddress', 'poolAddress'],
  },
  category: 'read',
  handler: async (sdk, args) => sdk.vault.getLiquidityRatio(args.vaultAddress, args.poolAddress),
};

const oikos_get_imv: ToolDef = {
  name: 'oikos_get_imv',
  description: 'Get the Intrinsic Minimum Value (floor price) for a vault\'s token. IMV only increases over time — it is the guaranteed buyback price.',
  inputSchema: {
    type: 'object',
    properties: {
      vaultAddress: { type: 'string', description: 'Vault contract address' },
    },
    required: ['vaultAddress'],
  },
  category: 'read',
  handler: async (sdk, args) => sdk.vault.getIMV(args.vaultAddress),
};

const oikos_list_vaults: ToolDef = {
  name: 'oikos_list_vaults',
  description: 'List all vaults from the API with summary data (lighter than getInfo for each).',
  inputSchema: { type: 'object', properties: {} },
  category: 'read',
  handler: async (sdk) => sdk.vault.list(),
};

const oikos_get_spot_price: ToolDef = {
  name: 'oikos_get_spot_price',
  description: 'Get the current spot price from a Uniswap V3 pool. Returns price, tick, sqrtPriceX96, and token addresses.',
  inputSchema: {
    type: 'object',
    properties: {
      poolAddress: { type: 'string', description: 'Uniswap V3 pool address' },
    },
    required: ['poolAddress'],
  },
  category: 'read',
  handler: async (sdk, args) => sdk.trading.getSpotPrice(args.poolAddress),
};

// ============================================================================
// Read Tools — Wallet & Portfolio
// ============================================================================

const oikos_get_agent_view: ToolDef = {
  name: 'oikos_get_agent_view',
  description: 'Get aggregated portfolio view: BNB balance, token balances, active loans, stakes, and all markets. Best starting point for understanding a wallet\'s position in the protocol.',
  inputSchema: {
    type: 'object',
    properties: {
      walletAddress: { type: 'string', description: 'Wallet address to query (uses connected signer if omitted)' },
    },
  },
  category: 'read',
  handler: async (sdk, args) => sdk.getAgentView(args.walletAddress),
};

const oikos_get_native_balance: ToolDef = {
  name: 'oikos_get_native_balance',
  description: 'Get BNB balance for an address.',
  inputSchema: {
    type: 'object',
    properties: {
      address: { type: 'string', description: 'Wallet address' },
    },
    required: ['address'],
  },
  category: 'read',
  handler: async (sdk, args) => sdk.getNativeBalance(args.address),
};

const oikos_get_token_balance: ToolDef = {
  name: 'oikos_get_token_balance',
  description: 'Get ERC20 token balance (human-readable) for an address.',
  inputSchema: {
    type: 'object',
    properties: {
      tokenAddress: { type: 'string', description: 'ERC20 token contract address' },
      owner: { type: 'string', description: 'Wallet address to check' },
    },
    required: ['tokenAddress', 'owner'],
  },
  category: 'read',
  handler: async (sdk, args) => sdk.getTokenBalance(args.tokenAddress, args.owner),
};

const oikos_get_quote: ToolDef = {
  name: 'oikos_get_quote',
  description: 'Get a swap quote without executing. Returns expected output, minimum output (with slippage), execution price, and gas estimate.',
  inputSchema: {
    type: 'object',
    properties: {
      tokenIn: { type: 'string', description: 'Input token address' },
      tokenOut: { type: 'string', description: 'Output token address' },
      amountIn: { type: 'string', description: 'Amount to swap (human-readable, e.g. "1.0")' },
      feeTier: { type: 'number', description: 'Pool fee tier: 500, 2500, 3000, or 10000 (default 3000)' },
    },
    required: ['tokenIn', 'tokenOut', 'amountIn'],
  },
  category: 'read',
  handler: async (sdk, args) => sdk.trading.getQuote({
    tokenIn: args.tokenIn,
    tokenOut: args.tokenOut,
    amountIn: args.amountIn,
    feeTier: args.feeTier,
  }),
};

const oikos_calculate_loan_fees: ToolDef = {
  name: 'oikos_calculate_loan_fees',
  description: 'Calculate loan fees locally (no RPC needed). Returns total fees, daily rate (0.057%/day), and effective APR (~20.8%). Use before borrowing to understand costs.',
  inputSchema: {
    type: 'object',
    properties: {
      borrowAmount: { type: 'string', description: 'Amount to borrow in BNB (e.g. "1.0")' },
      durationDays: { type: 'number', description: 'Loan duration in days (30-365)' },
    },
    required: ['borrowAmount', 'durationDays'],
  },
  category: 'read',
  handler: async (sdk, args) => {
    return sdk.lending.calculateFees(
      String(args.borrowAmount ?? '0'),
      Number(args.durationDays ?? 0),
    );
  },
};

// ============================================================================
// Read Tools — Lending
// ============================================================================

const oikos_get_loan: ToolDef = {
  name: 'oikos_get_loan',
  description: 'Get active loan position for a user in a vault. Returns borrow amount, collateral, fees, expiry, and days remaining. Returns null if no active loan.',
  inputSchema: {
    type: 'object',
    properties: {
      vaultAddress: { type: 'string', description: 'Vault contract address' },
      userAddress: { type: 'string', description: 'Borrower address' },
    },
    required: ['vaultAddress', 'userAddress'],
  },
  category: 'read',
  handler: async (sdk, args) => sdk.lending.getLoan(args.vaultAddress, args.userAddress),
};

const oikos_get_collateral_required: ToolDef = {
  name: 'oikos_get_collateral_required',
  description: 'Calculate how much token collateral is needed to borrow a given BNB amount from a vault.',
  inputSchema: {
    type: 'object',
    properties: {
      vaultAddress: { type: 'string', description: 'Vault contract address' },
      borrowAmount: { type: 'string', description: 'BNB amount to borrow' },
    },
    required: ['vaultAddress', 'borrowAmount'],
  },
  category: 'read',
  handler: async (sdk, args) => sdk.lending.getCollateralRequired(args.vaultAddress, args.borrowAmount),
};

const oikos_get_loan_history: ToolDef = {
  name: 'oikos_get_loan_history',
  description: 'Query loan event history. Filter by user address, vault address, or event type (Borrow, Payback, RollLoan, DefaultLoans).',
  inputSchema: {
    type: 'object',
    properties: {
      userAddress: { type: 'string', description: 'Filter by borrower address' },
      vaultAddress: { type: 'string', description: 'Filter by vault address' },
      eventType: { type: 'string', description: 'Filter by event: Borrow, Payback, RollLoan, DefaultLoans' },
      limit: { type: 'number', description: 'Max results (default 100)' },
    },
  },
  category: 'read',
  handler: async (sdk, args) => sdk.lending.getLoanHistory({
    userAddress: args.userAddress,
    vaultAddress: args.vaultAddress,
    eventType: args.eventType,
    limit: args.limit,
  }),
};

// ============================================================================
// Read Tools — Staking & Presale
// ============================================================================

const oikos_get_stake_info: ToolDef = {
  name: 'oikos_get_stake_info',
  description: 'Get staking info: staked balance, total staked, rewards, epoch data, cooldown remaining. Check before staking or unstaking.',
  inputSchema: {
    type: 'object',
    properties: {
      vaultAddress: { type: 'string', description: 'Vault contract address' },
      userAddress: { type: 'string', description: 'Staker address' },
    },
    required: ['vaultAddress'],
  },
  category: 'read',
  handler: async (sdk, args) => sdk.staking.getStakeInfo(args.vaultAddress, args.userAddress),
};

const oikos_get_presale_info: ToolDef = {
  name: 'oikos_get_presale_info',
  description: 'Get presale status: soft/hard caps, total raised, deadline, user contribution, participant count.',
  inputSchema: {
    type: 'object',
    properties: {
      presaleAddress: { type: 'string', description: 'Presale contract address' },
      userAddress: { type: 'string', description: 'Optional: check this user\'s contribution' },
    },
    required: ['presaleAddress'],
  },
  category: 'read',
  handler: async (sdk, args) => sdk.presale.getInfo(args.presaleAddress, args.userAddress),
};

// ============================================================================
// Write Tools
// ============================================================================

const oikos_swap: ToolDef = {
  name: 'oikos_swap',
  description: 'Execute a token swap. WRITES TO BLOCKCHAIN. Use native BNB address (0x0000...0000) for tokenIn to buy with BNB. Requires vaultAddress and poolAddress (get from oikos_get_all_markets). Default 0.5% slippage.',
  inputSchema: {
    type: 'object',
    properties: {
      vaultAddress: { type: 'string', description: 'Vault address for the token pair' },
      poolAddress: { type: 'string', description: 'Uniswap V3 pool address' },
      tokenIn: { type: 'string', description: 'Token to sell (0x0000...0000 for native BNB)' },
      tokenOut: { type: 'string', description: 'Token to buy' },
      amountIn: { type: 'string', description: 'Amount to swap (e.g. "0.5")' },
      slippage: { type: 'number', description: 'Slippage % (default 0.5)' },
      referralCode: { type: 'string', description: 'Optional referral code' },
    },
    required: ['vaultAddress', 'poolAddress', 'tokenIn', 'tokenOut', 'amountIn'],
  },
  category: 'write',
  handler: async (sdk, args, guardrails) => {
    const blocked = checkAmount(args.amountIn, guardrails.maxSwapAmount, 'swap amount');
    if (blocked) return blocked;
    if (guardrails.dryRun) {
      try {
        const quote = await sdk.trading.getQuote({
          tokenIn: args.tokenIn,
          tokenOut: args.tokenOut,
          amountIn: args.amountIn,
        });
        return dryRunResult('oikos_swap', quote, true);
      } catch (e: any) {
        return dryRunResult('oikos_swap', null, false, e.message);
      }
    }
    return sdk.trading.swap({
      vaultAddress: args.vaultAddress,
      poolAddress: args.poolAddress,
      tokenIn: args.tokenIn,
      tokenOut: args.tokenOut,
      amountIn: args.amountIn,
      slippage: args.slippage,
      referralCode: args.referralCode,
    });
  },
};

const oikos_borrow: ToolDef = {
  name: 'oikos_borrow',
  description: 'Borrow BNB against token collateral. WRITES TO BLOCKCHAIN. Duration 30-365 days. Interest (0.057%/day) is charged upfront. Use oikos_calculate_loan_fees first to estimate costs.',
  inputSchema: {
    type: 'object',
    properties: {
      vaultAddress: { type: 'string', description: 'Vault contract address' },
      borrowAmount: { type: 'string', description: 'BNB amount to borrow (e.g. "1.0")' },
      durationDays: { type: 'number', description: 'Loan duration in days (30-365)' },
    },
    required: ['vaultAddress', 'borrowAmount', 'durationDays'],
  },
  category: 'write',
  handler: async (sdk, args, guardrails) => {
    const blocked = checkAmount(args.borrowAmount, guardrails.maxBorrowAmount, 'borrow amount');
    if (blocked) return blocked;
    if (guardrails.dryRun) {
      const fees = sdk.lending.calculateFees(args.borrowAmount, args.durationDays);
      return dryRunResult('oikos_borrow', { fees, borrowAmount: args.borrowAmount, durationDays: args.durationDays }, true);
    }
    return sdk.lending.borrow({
      vaultAddress: args.vaultAddress,
      borrowAmount: args.borrowAmount,
      durationDays: args.durationDays,
    });
  },
};

const oikos_repay: ToolDef = {
  name: 'oikos_repay',
  description: 'Repay an active loan to unlock collateral proportionally. WRITES TO BLOCKCHAIN. The vault pulls WBNB (token1) from the borrower via transferFrom, so the SDK auto-approves WBNB allowance to the vault. If the borrower lacks WBNB, set wrapNative=true to wrap native BNB on the fly.',
  inputSchema: {
    type: 'object',
    properties: {
      vaultAddress: { type: 'string', description: 'Vault contract address' },
      amount: { type: 'string', description: 'WBNB amount to repay (human-readable, e.g. "0.5")' },
      wrapNative: {
        type: 'boolean',
        description: 'When true, wrap any WBNB shortfall from native BNB via WBNB.deposit() before repaying. Only valid for WBNB-quoted vaults.',
      },
    },
    required: ['vaultAddress', 'amount'],
  },
  category: 'write',
  handler: async (sdk, args, guardrails) => {
    if (guardrails.dryRun) {
      return dryRunResult('oikos_repay', { amount: args.amount, wrapNative: args.wrapNative }, true);
    }
    return sdk.lending.repay({
      vaultAddress: args.vaultAddress,
      amount: args.amount,
      wrapNative: args.wrapNative,
    });
  },
};

const oikos_roll_loan: ToolDef = {
  name: 'oikos_roll_loan',
  description: 'Extend an active loan\'s duration. WRITES TO BLOCKCHAIN. Pays additional interest for the new period.',
  inputSchema: {
    type: 'object',
    properties: {
      vaultAddress: { type: 'string', description: 'Vault contract address' },
      newDurationDays: { type: 'number', description: 'New total duration in days (30-365)' },
    },
    required: ['vaultAddress', 'newDurationDays'],
  },
  category: 'write',
  handler: async (sdk, args, guardrails) => {
    if (guardrails.dryRun) {
      return dryRunResult('oikos_roll_loan', { newDurationDays: args.newDurationDays }, true);
    }
    return sdk.lending.roll({ vaultAddress: args.vaultAddress, newDurationDays: args.newDurationDays });
  },
};

const oikos_add_collateral: ToolDef = {
  name: 'oikos_add_collateral',
  description: 'Add more token collateral to an existing loan. WRITES TO BLOCKCHAIN.',
  inputSchema: {
    type: 'object',
    properties: {
      vaultAddress: { type: 'string', description: 'Vault contract address' },
      amount: { type: 'string', description: 'Token amount to add as collateral' },
    },
    required: ['vaultAddress', 'amount'],
  },
  category: 'write',
  handler: async (sdk, args, guardrails) => {
    if (guardrails.dryRun) {
      return dryRunResult('oikos_add_collateral', { amount: args.amount }, true);
    }
    return sdk.lending.addCollateral({ vaultAddress: args.vaultAddress, amount: args.amount });
  },
};

const oikos_default_expired_loans: ToolDef = {
  name: 'oikos_default_expired_loans',
  description: 'Trigger liquidation of expired loans in a vault. WRITES TO BLOCKCHAIN. Anyone can call this — it earns a small bounty.',
  inputSchema: {
    type: 'object',
    properties: {
      vaultAddress: { type: 'string', description: 'Vault contract address' },
    },
    required: ['vaultAddress'],
  },
  category: 'write',
  handler: async (sdk, args, guardrails) => {
    if (guardrails.dryRun) {
      return dryRunResult('oikos_default_expired_loans', null, true);
    }
    return sdk.lending.defaultExpiredLoans(args.vaultAddress);
  },
};

const oikos_shift: ToolDef = {
  name: 'oikos_shift',
  description: 'Trigger a vault shift — redistributes liquidity upward, increasing floor price. WRITES TO BLOCKCHAIN. Only works when liquidity ratio is below threshold. Check with oikos_can_shift first. Rewards: 90% stakers, 5% creator, 5% protocol.',
  inputSchema: {
    type: 'object',
    properties: {
      vaultAddress: { type: 'string', description: 'Vault contract address' },
    },
    required: ['vaultAddress'],
  },
  category: 'write',
  handler: async (sdk, args, guardrails) => {
    if (guardrails.dryRun) {
      const eligibility = await sdk.vault.canShift(args.vaultAddress);
      return dryRunResult('oikos_shift', eligibility, eligibility.eligible,
        eligibility.eligible ? undefined : eligibility.reason);
    }
    return sdk.vault.shift(args.vaultAddress);
  },
};

const oikos_slide: ToolDef = {
  name: 'oikos_slide',
  description: 'Trigger a vault slide — consolidates discovery liquidity. WRITES TO BLOCKCHAIN. Only adjusts discovery position, no reward distribution.',
  inputSchema: {
    type: 'object',
    properties: {
      vaultAddress: { type: 'string', description: 'Vault contract address' },
    },
    required: ['vaultAddress'],
  },
  category: 'write',
  handler: async (sdk, args, guardrails) => {
    if (guardrails.dryRun) {
      return dryRunResult('oikos_slide', null, true);
    }
    return sdk.vault.slide(args.vaultAddress);
  },
};

const oikos_stake: ToolDef = {
  name: 'oikos_stake',
  description: 'Stake OKS tokens to earn sOKS rebase rewards. WRITES TO BLOCKCHAIN. Auto-approves OKS spending. Subject to 3-day cooldown after staking.',
  inputSchema: {
    type: 'object',
    properties: {
      vaultAddress: { type: 'string', description: 'Vault contract address' },
      amount: { type: 'string', description: 'OKS amount to stake (e.g. "1000")' },
    },
    required: ['vaultAddress', 'amount'],
  },
  category: 'write',
  handler: async (sdk, args, guardrails) => {
    if (guardrails.dryRun) {
      return dryRunResult('oikos_stake', { amount: args.amount }, true);
    }
    return sdk.staking.stake({ vaultAddress: args.vaultAddress, amount: args.amount });
  },
};

const oikos_unstake: ToolDef = {
  name: 'oikos_unstake',
  description: 'Unstake sOKS tokens. WRITES TO BLOCKCHAIN. Subject to 3-day cooldown period.',
  inputSchema: {
    type: 'object',
    properties: {
      vaultAddress: { type: 'string', description: 'Vault contract address' },
    },
    required: ['vaultAddress'],
  },
  category: 'write',
  handler: async (sdk, args, guardrails) => {
    if (guardrails.dryRun) {
      return dryRunResult('oikos_unstake', null, true);
    }
    return sdk.staking.unstake(args.vaultAddress);
  },
};

const oikos_deploy_token: ToolDef = {
  name: 'oikos_deploy_token',
  description: 'Deploy a new token with protocol-owned liquidity on Oikos. WRITES TO BLOCKCHAIN. Costs 1 BNB fee (presale only) + gas. This is a HIGH-VALUE, IRREVERSIBLE operation.',
  inputSchema: {
    type: 'object',
    properties: {
      name: { type: 'string', description: 'Token name (e.g. "My Token")' },
      symbol: { type: 'string', description: 'Token ticker symbol (e.g. "MTK")' },
      decimals: { type: 'number', description: 'Token decimals (6-18, usually 18)' },
      initialSupply: { type: 'string', description: 'Initial token supply (e.g. "1000000")' },
      floorPrice: { type: 'string', description: 'Floor/IMV price in BNB (e.g. "0.0001")' },
      idoPrice: { type: 'string', description: 'Launch price in BNB (defaults to floorPrice if omitted)' },
      dex: { type: 'string', description: '"uniswap" or "pancakeswap" (default "uniswap")' },
      feeTier: { type: 'number', description: 'Pool fee tier: 500, 2500, 3000, 10000 (default 3000)' },
      presale: { type: 'boolean', description: 'Enable presale (default false)' },
      presaleSoftCap: { type: 'string', description: 'Presale soft cap in BNB (required if presale=true)' },
      presaleDuration: { type: 'number', description: 'Presale duration in seconds (required if presale=true)' },
    },
    required: ['name', 'symbol', 'decimals', 'initialSupply', 'floorPrice'],
  },
  category: 'write',
  handler: async (sdk, args, guardrails) => {
    if (guardrails.dryRun) {
      try {
        const sim = await sdk.launcher.simulate({
          name: args.name,
          symbol: args.symbol,
          decimals: args.decimals,
          initialSupply: args.initialSupply,
          floorPrice: args.floorPrice,
          idoPrice: args.idoPrice,
          dex: args.dex,
          feeTier: args.feeTier,
          presale: args.presale,
          presaleConfig: args.presale ? { softCap: args.presaleSoftCap, duration: args.presaleDuration } : undefined,
        });
        return dryRunResult('oikos_deploy_token', sim, sim.success, sim.error?.reason);
      } catch (e: any) {
        return dryRunResult('oikos_deploy_token', null, false, e.message);
      }
    }
    return sdk.launcher.deployToken({
      name: args.name,
      symbol: args.symbol,
      decimals: args.decimals,
      initialSupply: args.initialSupply,
      floorPrice: args.floorPrice,
      idoPrice: args.idoPrice,
      dex: args.dex,
      feeTier: args.feeTier,
      presale: args.presale,
      presaleConfig: args.presale ? { softCap: args.presaleSoftCap, duration: args.presaleDuration } : undefined,
    });
  },
};

const oikos_presale_deposit: ToolDef = {
  name: 'oikos_presale_deposit',
  description: 'Deposit BNB into a token presale. WRITES TO BLOCKCHAIN. Check presale status with oikos_get_presale_info first.',
  inputSchema: {
    type: 'object',
    properties: {
      presaleAddress: { type: 'string', description: 'Presale contract address' },
      amount: { type: 'string', description: 'BNB amount to deposit' },
      referralCode: { type: 'string', description: 'Optional referral code' },
    },
    required: ['presaleAddress', 'amount'],
  },
  category: 'write',
  handler: async (sdk, args, guardrails) => {
    const blocked = checkAmount(args.amount, guardrails.maxSwapAmount, 'deposit amount');
    if (blocked) return blocked;
    if (guardrails.dryRun) {
      return dryRunResult('oikos_presale_deposit', { amount: args.amount }, true);
    }
    return sdk.presale.deposit({
      presaleAddress: args.presaleAddress,
      amount: args.amount,
      referralCode: args.referralCode,
    });
  },
};

// ============================================================================
// Export all tools
// ============================================================================

export const toolDefinitions: ToolDef[] = [
  // Read — Market
  oikos_get_all_markets,
  oikos_get_bnb_price,
  oikos_get_pool_stats,
  oikos_get_ohlc,
  oikos_get_spot_ohlc,
  oikos_search_tokens,
  // Read — Vault
  oikos_get_vault_info,
  oikos_get_vault_positions,
  oikos_can_shift,
  oikos_get_liquidity_ratio,
  oikos_get_imv,
  oikos_list_vaults,
  oikos_get_spot_price,
  // Read — Wallet
  oikos_get_agent_view,
  oikos_get_native_balance,
  oikos_get_token_balance,
  oikos_get_quote,
  oikos_calculate_loan_fees,
  // Read — Lending
  oikos_get_loan,
  oikos_get_collateral_required,
  oikos_get_loan_history,
  // Read — Staking/Presale
  oikos_get_stake_info,
  oikos_get_presale_info,
  // Write
  oikos_swap,
  oikos_borrow,
  oikos_repay,
  oikos_roll_loan,
  oikos_add_collateral,
  oikos_default_expired_loans,
  oikos_shift,
  oikos_slide,
  oikos_stake,
  oikos_unstake,
  oikos_deploy_token,
  oikos_presale_deposit,
];
