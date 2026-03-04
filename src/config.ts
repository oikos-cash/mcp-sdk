import type { NetworkConfig, DeploymentAddresses, ProtocolAddresses } from './types.js';

// ============================================================================
// Deployment Addresses per Chain
// ============================================================================

export const DEPLOYMENTS: Record<number, DeploymentAddresses> = {
  56: {
    Factory: '0x9F5973EC7E5f0781E0fCE71Dd949c997c38508Fc',
    Vault: '0x6D77a715d2047a69DFdf922876712c4ef17d1788',
    Pool: '0x104bab30b2983df47dd504114353B0A73bF663CE',
    Proxy: '0x614da16Af43A8Ad0b9F419Ab78d14D163DEa6488',
    ExchangeHelper: '0xe9490B6AA9e3847636CD491f9962Ab2658E589F6',
    ModelHelper: '0x0b94E3c636C967e1e169faeb268C2ca741E9987A',
    AdaptiveSupply: '0xd0581Ba58A5970F83ac1F2f23be09202db96303d',
    RewardsCalculator: '0x88F83ab63ccf9129Cbb681145F879790d29cC4e6',
    Resolver: '0xa78142B2A829AbA5D737af86a14d2BeEE82dDcF9',
  },
  97: {
    Factory: '0x9F5973EC7E5f0781E0fCE71Dd949c997c38508Fc',
    Vault: '0x6D77a715d2047a69DFdf922876712c4ef17d1788',
    Pool: '0x104bab30b2983df47dd504114353B0A73bF663CE',
    Proxy: '0x614da16Af43A8Ad0b9F419Ab78d14D163DEa6488',
    ExchangeHelper: '0xe9490B6AA9e3847636CD491f9962Ab2658E589F6',
    ModelHelper: '0x0b94E3c636C967e1e169faeb268C2ca741E9987A',
    AdaptiveSupply: '0xd0581Ba58A5970F83ac1F2f23be09202db96303d',
    RewardsCalculator: '0x88F83ab63ccf9129Cbb681145F879790d29cC4e6',
    Resolver: '0xa78142B2A829AbA5D737af86a14d2BeEE82dDcF9',
  },
  1337: {
    Factory: '0x9F5973EC7E5f0781E0fCE71Dd949c997c38508Fc',
    Vault: '0x6D77a715d2047a69DFdf922876712c4ef17d1788',
    Pool: '0x104bab30b2983df47dd504114353B0A73bF663CE',
    Proxy: '0x614da16Af43A8Ad0b9F419Ab78d14D163DEa6488',
    ExchangeHelper: '0xe9490B6AA9e3847636CD491f9962Ab2658E589F6',
    ModelHelper: '0x0b94E3c636C967e1e169faeb268C2ca741E9987A',
    AdaptiveSupply: '0xd0581Ba58A5970F83ac1F2f23be09202db96303d',
    RewardsCalculator: '0x88F83ab63ccf9129Cbb681145F879790d29cC4e6',
    Resolver: '0xa78142B2A829AbA5D737af86a14d2BeEE82dDcF9',
  },
};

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
    OKS: '0x614da16Af43A8Ad0b9F419Ab78d14D163DEa6488',
    sOKS: '0x6a26974ce348113b57a3fab9ad9fe2975ccde13b',
    WBNB: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c',
  },
  97: {
    WBNB: '0xae13d989daC2f0dEbFf460aC112a837C89BAa7cd',
  },
  1337: {
    OKS: '0x614da16Af43A8Ad0b9F419Ab78d14D163DEa6488',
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
      vault: '0x10229DC66ac45b6Ecd2c71ca480EDD013dE701aD',
      pool: '0x104bab30b2983df47dd504114353B0A73bF663CE',
    },
  },
};
