// ABIs sourced from @oikos/core-addresses (pinned upstream)
// ----------------------------------------------------------
// The 3 ABIs below come from the published @oikos/core-addresses package
// at its ABI pin (see ABI_SOURCE_REF). Bumping that package is the only
// way to move them.
import { getAbi, ABI_SOURCE_REF } from '@oikos/core-addresses';

export const OikosFactoryABI = getAbi('Factory');
export const ExchangeHelperABI = getAbi('ExchangeHelper');
export const ModelHelperABI = getAbi('ModelHelper');

/** Commit/tag from oikos-cash/core that the upstream ABIs are pinned to. */
export const CORE_ABI_REF = ABI_SOURCE_REF;

// ABIs maintained locally
// -----------------------
// Either not bundled in @oikos/core-addresses (vault Diamond facets,
// Presale, Staking) or standard external interfaces (ERC20, Uniswap V3).
// Regenerate from the contracts in core_contracts/ when needed.
export { ExtVaultABI } from './ExtVault.js';
export { BaseVaultABI } from './BaseVault.js';
export { PresaleABI } from './Presale.js';
export { StakingABI } from './Staking.js';
export { IUniswapV3PoolABI } from './IUniswapV3Pool.js';
export { ERC20ABI } from './ERC20.js';
export { QuoterV2ABI } from './QuoterV2.js';
