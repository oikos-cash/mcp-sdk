import { getAddresses, isSupported, SOURCE_TAG } from '@oikos/core-addresses';
import type { NetworkConfig, DeploymentAddresses, ProtocolAddresses } from './types.js';

// ============================================================================
// Deployment Addresses per Chain
// ============================================================================
//
// Mainnet (chain 56) addresses come from @oikos/core-addresses, which is
// pinned to a specific protocol release tag (see SOURCE_TAG). This package
// no longer hardcodes mainnet addresses — bumping @oikos/core-addresses is
// the only way to move them.
//
// Chains 97 (BSC testnet) and 1337 (localhost) currently mirror mainnet
// addresses; they were never real and should be treated as best-effort.
// Override via the SDK config if you run your own deployment.

function loadCoreAddresses(): DeploymentAddresses {
  if (!isSupported(56)) {
    throw new Error('@oikos/core-addresses has no deployment for chain 56');
  }
  const a = getAddresses(56);
  return {
    Factory: a.Factory,
    Vault: a.Vault,
    Pool: a.Pool,
    Proxy: a.Proxy,
    ExchangeHelper: a.ExchangeHelper,
    ModelHelper: a.ModelHelper,
    AdaptiveSupply: a.AdaptiveSupply,
    RewardsCalculator: a.RewardsCalculator,
    Resolver: a.Resolver,
  };
}

const MAINNET_ADDRESSES = loadCoreAddresses();

export const DEPLOYMENTS: Record<number, DeploymentAddresses> = {
  56: MAINNET_ADDRESSES,
  97: MAINNET_ADDRESSES,
  1337: MAINNET_ADDRESSES,
};

/** The pinned upstream tag from @oikos/core-addresses (e.g. "v0.1"). */
export const CORE_ADDRESSES_TAG = SOURCE_TAG;

// ============================================================================
// Protocol Addresses (DEX infra) per Chain
// ============================================================================

const COMMON_PROTOCOL_ADDRESSES = {
  uniswapV3Factory: '0xdB1d10011AD0Ff90774D0C6Bb92e5C5c8b4461F7',
  pancakeV3Factory: '0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865',
  pancakeQuoterV2: '0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997',
  uniswapQuoterV2: '0x78D78E420Da98ad378D7799bE8f4AF69033EB077',
};

export function getProtocolAddresses(chainId: number): ProtocolAddresses {
  const deploy = DEPLOYMENTS[chainId];
  if (!deploy) {
    throw new Error(`Unsupported chain ID: ${chainId}. Supported: ${Object.keys(DEPLOYMENTS).join(', ')}`);
  }

  const wbnb = chainId === 97
    ? '0xae13d989daC2f0dEbFf460aC112a837C89BAa7cd'
    : '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c';

  return {
    factory: deploy.Factory,
    exchangeHelper: deploy.ExchangeHelper,
    modelHelper: deploy.ModelHelper,
    resolver: deploy.Resolver,
    wbnb,
    ...COMMON_PROTOCOL_ADDRESSES,
  };
}

// ============================================================================
// Network Configurations
// ============================================================================

export const NETWORKS: Record<number, NetworkConfig> = {
  56: {
    chainId: 56,
    name: 'bscMainnet',
    displayName: 'BSC Mainnet',
    rpcUrl: 'https://bsc-dataseed.bnbchain.org',
    blockExplorer: 'https://bscscan.com',
    isTestnet: false,
    nativeCurrency: { name: 'BNB', symbol: 'BNB', decimals: 18 },
    protocolAddresses: getProtocolAddresses(56),
  },
  97: {
    chainId: 97,
    name: 'bscTestnet',
    displayName: 'BSC Testnet',
    rpcUrl: 'https://data-seed-prebsc-1-s1.binance.org:8545/',
    blockExplorer: 'https://testnet.bscscan.com',
    isTestnet: true,
    nativeCurrency: { name: 'tBNB', symbol: 'tBNB', decimals: 18 },
    protocolAddresses: getProtocolAddresses(97),
  },
  1337: {
    chainId: 1337,
    name: 'localhost',
    displayName: 'Localhost',
    rpcUrl: 'http://localhost:8545',
    blockExplorer: '',
    isTestnet: true,
    nativeCurrency: { name: 'BNB', symbol: 'BNB', decimals: 18 },
    protocolAddresses: getProtocolAddresses(1337),
  },
};

// ============================================================================
// Default SDK Constants
// ============================================================================

export const DEFAULTS = {
  gasMultiplier: 1.2,
  slippage: 0.5,                   // 0.5%
  swapDeadline: 300,               // 5 minutes
  maxRetries: 3,
  timeout: 30_000,                 // 30 seconds
  deploymentFee: '1',              // 1 BNB
  deployGasLimit: 30_000_000n,
  loanFeePerDay: 57,               // 0.057% per day (per 100,000)
  loanFeeDenominator: 100_000,
  minLoanDuration: 30,             // days
  maxLoanDuration: 365,            // days
  shiftCooldown: 300,              // seconds
  twapPeriod: 120,                 // seconds
  maxTwapDeviation: 200,           // ticks
  stakingCooldown: 3 * 86400,      // 3 days in seconds
  presalePremium: 1.25,            // 25% markup
  feeTiers: [500, 2500, 3000, 10000] as const,

  // API defaults
  apiBaseUrl: 'https://trollbox.oikos.cash',
  wsUrl: 'wss://trollbox-ws.oikos.cash',
  ohlcApiUrl: 'https://trollbox.oikos.cash',
} as const;

// ============================================================================
// Known Token Addresses
// ============================================================================

export const KNOWN_TOKENS: Record<number, Record<string, string>> = {
  56: {
    OKS: MAINNET_ADDRESSES.Proxy,
    sOKS: '0x6a26974ce348113b57a3fab9ad9fe2975ccde13b',
    WBNB: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c',
  },
  97: {
    WBNB: '0xae13d989daC2f0dEbFf460aC112a837C89BAa7cd',
  },
  1337: {
    OKS: MAINNET_ADDRESSES.Proxy,
    sOKS: '0x6a26974ce348113b57a3fab9ad9fe2975ccde13b',
    WBNB: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c',
  },
};

// ============================================================================
// Known Vaults
// ============================================================================

export const KNOWN_VAULTS: Record<number, Record<string, { vault: string; pool: string }>> = {
  56: {
    'OKS/WBNB': {
      vault: MAINNET_ADDRESSES.Vault,
      pool: MAINNET_ADDRESSES.Pool,
    },
  },
};
