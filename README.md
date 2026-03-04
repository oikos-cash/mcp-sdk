# mcp-sdk

TypeScript SDK for AI agents to interact with the [Oikos Protocol](https://oikos.cash) on BSC. Launch tokens, trade, lend, stake, and manage protocol-owned liquidity programmatically.

## Install

```bash
npm install oikos-sdk
```

## MCP Server (for AI Agents)

The SDK includes a built-in [Model Context Protocol](https://modelcontextprotocol.io) server that exposes 34 tools for LLMs like Claude to interact with Oikos directly.

### Claude Desktop / Claude Code

Add to your MCP config:

```json
{
  "mcpServers": {
    "oikos": {
      "command": "npx",
      "args": ["oikos-mcp-server"],
      "env": {
        "OIKOS_CHAIN_ID": "56",
        "OIKOS_RPC_URL": "https://bsc-dataseed.bnbchain.org",
        "OIKOS_DRY_RUN": "true"
      }
    }
  }
}
```

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `OIKOS_CHAIN_ID` | `56` | BSC chain (56=mainnet, 97=testnet) |
| `OIKOS_RPC_URL` | Public BSC RPC | BSC RPC endpoint |
| `OIKOS_PRIVATE_KEY` | none | Private key for write operations |
| `OIKOS_DRY_RUN` | `true` | Simulate writes instead of executing |
| `OIKOS_MAX_SWAP_AMOUNT` | `1.0` | Max BNB per swap (safety guardrail) |
| `OIKOS_MAX_BORROW_AMOUNT` | `5.0` | Max BNB per borrow (safety guardrail) |

### Safety Guardrails

- **Dry-run by default**: All write operations simulate instead of executing. Set `OIKOS_DRY_RUN=false` to go live.
- **Amount limits**: Swaps and borrows are capped at configurable maximums.
- **Structured summaries**: Every tool returns natural language alongside raw data so the LLM can reason about results.

### Available Tools (34)

**Read (22 tools)**: `oikos_get_all_markets`, `oikos_get_bnb_price`, `oikos_get_pool_stats`, `oikos_get_ohlc`, `oikos_get_spot_ohlc`, `oikos_get_vault_info`, `oikos_get_vault_positions`, `oikos_can_shift`, `oikos_get_liquidity_ratio`, `oikos_get_imv`, `oikos_list_vaults`, `oikos_get_spot_price`, `oikos_get_agent_view`, `oikos_get_native_balance`, `oikos_get_token_balance`, `oikos_get_quote`, `oikos_calculate_loan_fees`, `oikos_get_loan`, `oikos_get_collateral_required`, `oikos_get_loan_history`, `oikos_get_stake_info`, `oikos_get_presale_info`

**Write (12 tools)**: `oikos_swap`, `oikos_borrow`, `oikos_repay`, `oikos_roll_loan`, `oikos_add_collateral`, `oikos_default_expired_loans`, `oikos_shift`, `oikos_slide`, `oikos_stake`, `oikos_unstake`, `oikos_deploy_token`, `oikos_presale_deposit`

### Programmatic Usage

```typescript
import { createOikosMCPServer } from 'oikos-sdk';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

const server = createOikosMCPServer({
  chainId: 56,
  rpcUrl: 'https://bsc-dataseed.bnbchain.org',
  privateKey: process.env.PRIVATE_KEY,
  dryRun: false,
});

const transport = new StdioServerTransport();
await server.connect(transport);
```

---

## Quick Start

```typescript
import { OikosSDK } from 'oikos-sdk';

// Read-only (no signer needed)
const sdk = new OikosSDK({
  chainId: 56,
  rpcUrl: 'https://bsc-dataseed.bnbchain.org',
});

// Get spot price for OKS/WBNB
const price = await sdk.trading.getSpotPrice('0x104bab30b2983df47dd504114353B0A73bF663CE');
console.log('OKS price:', price.price);

// Get all markets
const markets = await sdk.marketData.getAllMarkets();

// Get BNB/USD price
const bnbPrice = await sdk.marketData.getBNBPrice();
```

### With a Signer (for write operations)

```typescript
const sdk = new OikosSDK({
  chainId: 56,
  rpcUrl: 'https://bsc-dataseed.bnbchain.org',
  privateKey: process.env.PRIVATE_KEY,
});

// Buy tokens with BNB
await sdk.trading.swap({
  tokenIn: '0x0000000000000000000000000000000000000000', // native BNB
  tokenOut: '0x614da16Af43A8Ad0b9F419Ab78d14D163DEa6488', // OKS
  amountIn: '0.1',
  vaultAddress: '0x10229DC66ac45b6Ecd2c71ca480EDD013dE701aD',
  poolAddress: '0x104bab30b2983df47dd504114353B0A73bF663CE',
});
```

## Configuration

```typescript
interface OikosSDKConfig {
  chainId: number;              // 56 (mainnet), 97 (testnet), 1337 (local)
  rpcUrl: string;               // BSC RPC endpoint
  privateKey?: string;          // For write operations
  signer?: any;                 // ethers.js v6 Signer (alternative to privateKey)
  apiBaseUrl?: string;          // Default: https://trollbox.oikos.cash
  wsUrl?: string;               // Default: wss://trollbox-ws.oikos.cash
  ohlcApiUrl?: string;          // Default: https://trollbox.oikos.cash
  gasMultiplier?: number;       // Default: 1.2
  simulateBeforeWrite?: boolean; // Dry-run before sending tx
}
```

## Modules

### Token Launcher

Deploy new tokens with protocol-owned liquidity on Uniswap V3 or PancakeSwap V3.

```typescript
const result = await sdk.launcher.deployToken({
  name: 'My Token',
  symbol: 'MTK',
  decimals: 18,
  initialSupply: '1000000',
  floorPrice: '0.0001',
  idoPrice: '0.001',
  dex: 'uniswap',          // or 'pancakeswap'
  feeTier: 3000,            // 0.3%
  presale: true,
  presaleConfig: {
    softCap: '10',          // 10 BNB
    duration: 604800,       // 7 days in seconds
  },
});

console.log('Vault:', result.vaultAddress);
console.log('Token:', result.tokenAddress);
console.log('Pool:', result.poolAddress);

// Simulate before deploying (dry-run)
const sim = await sdk.launcher.simulate(params);

// Estimate deployment cost
const cost = await sdk.launcher.estimateDeploymentCost(params);

// Get previously deployed tokens
const tokens = await sdk.launcher.getDeployedTokens('0x...');
```

> Deployment costs 1 BNB (protocol fee) plus gas (~30M gas limit).

### Trading

Swap tokens via the ExchangeHelper contract. Handles native BNB and WETH paths automatically.

```typescript
// Get a quote
const quote = await sdk.trading.getQuote({
  tokenIn: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c', // WBNB
  tokenOut: '0x614da16Af43A8Ad0b9F419Ab78d14D163DEa6488',  // OKS
  amountIn: '1.0',
  feeTier: 3000,
});
console.log('Expected out:', quote.amountOut);

// Execute a swap (buy with native BNB)
const swap = await sdk.trading.swap({
  tokenIn: '0x0000000000000000000000000000000000000000',
  tokenOut: '0x614da16Af43A8Ad0b9F419Ab78d14D163DEa6488',
  amountIn: '0.5',
  slippage: 0.5,            // 0.5%
  vaultAddress: '0x10229DC66ac45b6Ecd2c71ca480EDD013dE701aD',
  poolAddress: '0x104bab30b2983df47dd504114353B0A73bF663CE',
  referralCode: 'MYCODE',   // optional
});

// Get spot price from pool
const price = await sdk.trading.getSpotPrice(poolAddress);
```

### Vault Management

Query vault state, liquidity positions, and trigger rebalancing.

```typescript
// Full vault info
const info = await sdk.vault.getInfo(vaultAddress);
console.log('IMV:', info.imv);
console.log('Spot price:', info.spotPrice);
console.log('Liquidity ratio:', info.liquidityRatio);
console.log('Floor position:', info.positions.floor);

// Individual reads
const imv = await sdk.vault.getIMV(vaultAddress);
const ratio = await sdk.vault.getLiquidityRatio(vaultAddress, poolAddress);
const positions = await sdk.vault.getPositions(vaultAddress);

// Check if shift is eligible
const eligibility = await sdk.vault.canShift(vaultAddress);
if (eligibility.eligible) {
  await sdk.vault.shift(vaultAddress);
}

// Slide (raise floor)
await sdk.vault.slide(vaultAddress);

// List all vaults from API
const vaults = await sdk.vault.list();
```

**Liquidity positions** are concentrated Uniswap V3 ranges:
- **Floor** (20-40%): Guaranteed minimum value
- **Anchor** (40-60%): Main trading range
- **Discovery** (10-30%): Price discovery / upside

### Lending

No-liquidation lending against vault-managed tokens. Interest is charged upfront.

```typescript
// Calculate fees before borrowing
const fees = sdk.lending.calculateFees('1.0', 90); // 1 BNB for 90 days
console.log('Fees:', fees.fees);        // "0.051300000000000000"
console.log('Daily rate:', fees.dailyRate); // "0.0570%"
console.log('APR:', fees.effectiveAPR);     // "20.81%"

// Borrow (requires signer)
const borrow = await sdk.lending.borrow({
  vaultAddress: '0x...',
  borrowAmount: '1.0',
  durationDays: 90,        // 30-365 days
});

// Repay
await sdk.lending.repay({
  vaultAddress: '0x...',
  amount: '1.051',
});

// Roll (extend) a loan
await sdk.lending.roll({
  vaultAddress: '0x...',
  newDurationDays: 180,
});

// Add collateral to existing loan
await sdk.lending.addCollateral({
  vaultAddress: '0x...',
  amount: '100',
});

// Check collateral required
const collateral = await sdk.lending.getCollateralRequired(vaultAddress, '1.0');

// Get active loan position
const loan = await sdk.lending.getLoan(vaultAddress, userAddress);

// Default expired loans (anyone can call, earns bounty)
await sdk.lending.defaultExpiredLoans(vaultAddress);

// Loan history from API
const history = await sdk.lending.getLoanHistory({ userAddress: '0x...' });
```

### Staking

Epoch-based staking with rebasing rewards via sOKS token.

```typescript
// Get stake info
const stakeInfo = await sdk.staking.getStakeInfo(vaultAddress, userAddress);
console.log('Staked:', stakeInfo.stakedBalance);
console.log('Total staked:', stakeInfo.totalStaked);
console.log('Rewards:', stakeInfo.totalRewards);
console.log('Epoch:', stakeInfo.epoch.number);
console.log('Cooldown:', stakeInfo.cooldownRemaining, 'seconds');

// Stake tokens (auto-approves OKS)
await sdk.staking.stake({
  vaultAddress: '0x...',
  amount: '1000',
});

// Unstake (subject to 3-day cooldown)
await sdk.staking.unstake(vaultAddress);
```

### Presale

Participate in token presales with BNB.

```typescript
// Get presale info
const info = await sdk.presale.getInfo(presaleAddress, userAddress);
console.log('Total raised:', info.totalRaised);
console.log('Soft cap:', info.softCap);
console.log('Time remaining:', info.timeRemaining, 'seconds');
console.log('Your contribution:', info.userContribution);

// Deposit BNB into presale
await sdk.presale.deposit({
  presaleAddress: '0x...',
  amount: '1.0',
  referralCode: 'MYCODE', // optional
});

// Claim tokens after presale finalized
await sdk.presale.claim(presaleAddress);

// Finalize presale (deployer only, after soft cap reached)
await sdk.presale.finalize(presaleAddress);

// Emergency withdraw (if soft cap not reached after deadline)
await sdk.presale.emergencyWithdraw(presaleAddress);
```

### Market Data

REST API wrappers for OHLC candles, pool stats, and price feeds.

```typescript
// OHLC candles
const candles = await sdk.marketData.getOHLC({
  poolAddress: '0x...',
  interval: '1h',
  limit: 100,
});

// Spot price OHLC (from on-chain sqrtPriceX96)
const spotCandles = await sdk.marketData.getSpotOHLC({
  poolAddress: '0x...',
  interval: '5m',
});

// Pool statistics
const stats = await sdk.marketData.getPoolStats(poolAddress);

// BNB/USD price
const bnbPrice = await sdk.marketData.getBNBPrice();

// All markets overview
const markets = await sdk.marketData.getAllMarkets();
```

### Referral System

Manage referral codes and track earnings.

```typescript
// Create a referral code
await sdk.referral.createCode({
  code: 'MYCODE',
  poolAddress: '0x...',
  maxUses: 100,
});

// Get referral stats
const stats = await sdk.referral.getStats(userAddress);

// Check if user was referred
const ref = await sdk.referral.checkReferral(userAddress, poolAddress);

// List all codes
const codes = await sdk.referral.getAllCodes();
```

### Real-Time Events (WebSocket)

Subscribe to live protocol events.

```typescript
// Connect to WebSocket
await sdk.events.connect();

// Subscribe to swaps on a pool
const sub = sdk.events.onSwap(poolAddress, (event) => {
  console.log('Swap:', event.amount0, event.amount1);
  console.log('New price tick:', event.tick);
});

// Subscribe to loan events on a vault
sdk.events.onLoanEvent(vaultAddress, (event) => {
  console.log('Loan event:', event.eventName, event.args);
});

// Subscribe to rebalance events (shift/slide)
sdk.events.onRebalance(vaultAddress, (event) => {
  console.log('Rebalance:', event.type); // 'shift' or 'slide'
});

// Global trade feed
sdk.events.onGlobalTrades((trade) => {
  console.log(`${trade.type} ${trade.tokenSymbol}: ${trade.amountIn} -> ${trade.amountOut}`);
});

// Price updates
sdk.events.onPrice(poolAddress, (price) => {
  console.log('Price update:', price);
});

// New vault deployments
sdk.events.onNewVault((event) => {
  console.log('New vault deployed:', event);
});

// Unsubscribe
sub.unsubscribe();

// Disconnect
sdk.events.disconnect();
```

Features: auto-reconnect with exponential backoff, pool subscription management, event filtering.

## Agent Portfolio View

Get an aggregated view of a wallet's positions across the protocol. Designed for AI agent decision-making.

```typescript
const view = await sdk.getAgentView('0x...');

console.log('BNB balance:', view.balances.native);
console.log('Token balances:', view.balances.tokens);
console.log('Active loans:', view.positions.loans);
console.log('Active stakes:', view.positions.stakes);
console.log('Available markets:', view.markets.length);
```

## Constants & Config

```typescript
import {
  NETWORKS,       // Network configurations (56, 97, 1337)
  DEPLOYMENTS,    // Contract addresses per chain
  KNOWN_TOKENS,   // Known token addresses (OKS, sOKS, WBNB)
  KNOWN_VAULTS,   // Known vault/pool pairs
  DEFAULTS,       // Default SDK parameters
  getProtocolAddresses, // Get all protocol addresses for a chain
} from 'oikos-sdk';

// Example
DEFAULTS.slippage;          // 0.5 (%)
DEFAULTS.loanFeePerDay;     // 57 (per 100,000 = 0.057%/day)
DEFAULTS.deploymentFee;     // '1' (BNB)
DEFAULTS.minLoanDuration;   // 30 (days)
DEFAULTS.maxLoanDuration;   // 365 (days)
DEFAULTS.shiftCooldown;     // 300 (seconds)
DEFAULTS.stakingCooldown;   // 259200 (3 days in seconds)
```

## Error Handling

All SDK errors extend `OikosError` with typed error codes.

```typescript
import { OikosError, OikosErrorCode, ContractError, ValidationError } from 'oikos-sdk';

try {
  await sdk.lending.borrow({ ... });
} catch (error) {
  if (error instanceof ValidationError) {
    console.log('Validation failed:', error.message, error.details);
  } else if (error instanceof ContractError) {
    console.log('Contract reverted:', error.code, error.details);
  } else if (error instanceof OikosError) {
    console.log('SDK error:', error.code);
  }
}

// Error codes include:
OikosErrorCode.SLIPPAGE_EXCEEDED
OikosErrorCode.LOAN_ALREADY_EXISTS
OikosErrorCode.INSUFFICIENT_COLLATERAL
OikosErrorCode.SHIFT_COOLDOWN_ACTIVE
OikosErrorCode.STAKING_NOT_ENABLED
OikosErrorCode.PRESALE_ENDED
OikosErrorCode.NO_SIGNER
// ... and more
```

## Advanced: Direct Contract Access

The SDK exports all ABIs for direct ethers.js contract interaction.

```typescript
import { ethers } from 'ethers';
import {
  NomaFactoryABI,
  ExtVaultABI,
  BaseVaultABI,
  ExchangeHelperABI,
  ModelHelperABI,
  PresaleABI,
  StakingABI,
  IUniswapV3PoolABI,
  ERC20ABI,
  QuoterV2ABI,
} from 'oikos-sdk';

const provider = new ethers.JsonRpcProvider('https://bsc-dataseed.bnbchain.org');
const vault = new ethers.Contract(vaultAddress, BaseVaultABI, provider);
const info = await vault.getVaultInfo();
```

## Supported Chains

| Chain | ID | Status |
|-------|-----|--------|
| BSC Mainnet | 56 | Production |
| BSC Testnet | 97 | Development |
| Localhost | 1337 | Development |

## Requirements

- Node.js >= 18.0.0
- ethers.js v6 (peer dependency included)

## License

MIT
