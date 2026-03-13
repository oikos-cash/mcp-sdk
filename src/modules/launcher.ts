import { parseEther, ZeroAddress, Contract } from 'ethers';
import { OikosProvider } from '../core/provider.js';
import { OikosFactoryABI, BaseVaultABI } from '../abis/index.js';
import { getProtocolAddresses, DEFAULTS } from '../config.js';
import { ValidationError, OikosErrorCode } from '../errors.js';
import type {
  DeployTokenParams,
  DeployTokenResult,
  DeploymentCostEstimate,
  DeployedToken,
  TransactionResult,
  SimulationResult,
} from '../types.js';

export class LauncherModule {
  private core: OikosProvider;
  private apiBaseUrl: string;
  private factoryAddress: string;

  constructor(core: OikosProvider, apiBaseUrl: string) {
    this.core = core;
    this.apiBaseUrl = apiBaseUrl;
    const addresses = getProtocolAddresses(core.chainId);
    this.factoryAddress = addresses.factory;
  }

  private validate(params: DeployTokenParams): void {
    if (!params.name || params.name.trim().length === 0) {
      throw new ValidationError('Token name is required', { field: 'name' });
    }
    if (!params.symbol || params.symbol.trim().length === 0) {
      throw new ValidationError('Token symbol is required', { field: 'symbol' });
    }
    if (params.decimals < 6 || params.decimals > 18) {
      throw new ValidationError('Decimals must be between 6 and 18', {
        field: 'decimals',
        constraint: '6-18',
      });
    }
    if (parseFloat(params.initialSupply) <= 0) {
      throw new ValidationError('Initial supply must be positive', { field: 'initialSupply' });
    }
    if (parseFloat(params.floorPrice) <= 0) {
      throw new ValidationError('Floor price must be positive', { field: 'floorPrice' });
    }
    const idoPrice = params.idoPrice ?? params.floorPrice;
    if (parseFloat(idoPrice) <= 0) {
      throw new ValidationError('IDO price must be positive', { field: 'idoPrice' });
    }
    if (parseFloat(idoPrice) < parseFloat(params.floorPrice)) {
      throw new ValidationError('IDO price must be >= floor price', { field: 'idoPrice' });
    }
    if (params.feeTier && !DEFAULTS.feeTiers.includes(params.feeTier as any)) {
      throw new ValidationError(`Invalid fee tier. Must be one of: ${DEFAULTS.feeTiers.join(', ')}`, {
        field: 'feeTier',
      });
    }
    if (params.presale && !params.presaleConfig) {
      throw new ValidationError('presaleConfig is required when presale is enabled', {
        field: 'presaleConfig',
      });
    }
  }

  private buildArgs(params: DeployTokenParams) {
    const addresses = getProtocolAddresses(this.core.chainId);
    const reserveToken = params.reserveToken ?? addresses.wbnb;
    const feeTier = params.feeTier ?? (params.dex === 'pancakeswap' ? 2500 : 3000);
    const useUniswap = params.dex !== 'pancakeswap';
    const supply = params.maxTotalSupply ?? params.initialSupply;
    const idoPrice = params.idoPrice ?? params.floorPrice;

    const presaleParams = {
      softCap: params.presale && params.presaleConfig
        ? parseEther(params.presaleConfig.softCap)
        : 0n,
      deadline: params.presale && params.presaleConfig
        ? BigInt(params.presaleConfig.duration)
        : 0n,
    };

    const vaultParams = {
      name: params.name,
      symbol: params.symbol,
      decimals: params.decimals,
      initialSupply: parseEther(params.initialSupply),
      maxTotalSupply: parseEther(supply),
      IDOPrice: parseEther(idoPrice),
      floorPrice: parseEther(params.floorPrice),
      token1: reserveToken,
      feeTier,
      presale: params.presale ? 1 : 0,
      isFreshDeploy: true,
      useUniswap,
    };

    const existingData = {
      token0: ZeroAddress,
      pool: ZeroAddress,
      vaultAddress: ZeroAddress,
    };

    return { presaleParams, vaultParams, existingData };
  }

  async deployToken(params: DeployTokenParams): Promise<DeployTokenResult> {
    this.validate(params);
    const { presaleParams, vaultParams, existingData } = this.buildArgs(params);

    const factory = this.core.getContract(this.factoryAddress, OikosFactoryABI, true);
    const value = params.presale ? parseEther(DEFAULTS.deploymentFee) : 0n;

    // Skip simulation for deploy — BSC RPC providers often fail staticCall
    // on complex operations that deploy multiple contracts
    const result = await this.core.executeWrite(
      factory,
      'deployVault',
      [presaleParams, vaultParams, existingData],
      { value, gasLimit: DEFAULTS.deployGasLimit, skipSimulate: true },
    );

    const receipt = await result.wait();

    // Parse deployed addresses from factory state
    let vaultAddress = '';
    let tokenAddress = '';
    let poolAddress = '';
    let presaleAddr: string | undefined;

    try {
      const signerAddress = await this.core.getAddress();
      const factoryRead = this.core.getContract(this.factoryAddress, OikosFactoryABI);
      const vaults: string[] = await factoryRead.getVaults(signerAddress);
      if (vaults.length > 0) {
        vaultAddress = vaults[vaults.length - 1];
        const vaultDesc = await factoryRead.getVaultsRepository(vaultAddress);
        if (vaultDesc) {
          tokenAddress = vaultDesc.token0 || '';
          if (vaultDesc.presaleContract && vaultDesc.presaleContract !== ZeroAddress) {
            presaleAddr = vaultDesc.presaleContract;
          }
        }
        // Get pool address from the vault's on-chain protocol addresses
        const vaultContract = this.core.getContract(vaultAddress, BaseVaultABI);
        const protoAddrs = await vaultContract.getProtocolAddresses();
        poolAddress = protoAddrs.pool || '';
      }
    } catch {
      // Best-effort address extraction
    }

    return {
      transactionHash: receipt.hash,
      vaultAddress,
      tokenAddress,
      poolAddress,
      deployerAddress: await this.core.getAddress(),
      presaleAddress: presaleAddr,
    };
  }

  async simulate(params: DeployTokenParams): Promise<SimulationResult> {
    this.validate(params);
    const { presaleParams, vaultParams, existingData } = this.buildArgs(params);

    const factory = this.core.getContract(this.factoryAddress, OikosFactoryABI, true);
    const value = params.presale ? parseEther(DEFAULTS.deploymentFee) : 0n;

    const sim = await this.core.simulate(
      factory,
      'deployVault',
      [presaleParams, vaultParams, existingData],
      value,
      DEFAULTS.deployGasLimit,
    );

    return {
      success: sim.success,
      gasEstimate: sim.gasEstimate ?? 0n,
      returnValue: sim.result,
      error: sim.error ? { reason: sim.error, code: 'SIMULATION_FAILED' } : undefined,
    };
  }

  async estimateDeploymentCost(params: DeployTokenParams): Promise<DeploymentCostEstimate> {
    const deploymentFee = parseEther(DEFAULTS.deploymentFee);
    const sim = await this.simulate(params);
    const gasEstimate = sim.gasEstimate;

    const feeData = await this.core.provider.getFeeData();
    const gasPrice = feeData.gasPrice ?? 5_000_000_000n; // 5 gwei fallback
    const gasCost = gasEstimate * gasPrice;

    return {
      deploymentFee,
      estimatedGas: gasEstimate,
      estimatedGasCost: gasCost,
      totalCost: deploymentFee + gasCost,
    };
  }

  async getDeployedTokens(deployerAddress?: string): Promise<DeployedToken[]> {
    const addr = deployerAddress ?? (await this.core.getAddress());
    try {
      const url = `${this.apiBaseUrl}/api/tokens/deployer/${addr}`;
      const res = await fetch(url);
      if (!res.ok) return [];
      const data: any = await res.json();
      return Array.isArray(data) ? data : data.tokens ?? [];
    } catch {
      return [];
    }
  }

  async getDeployedVaults(deployerAddress?: string): Promise<string[]> {
    const addr = deployerAddress ?? (await this.core.getAddress());
    const factory = this.core.getContract(this.factoryAddress, OikosFactoryABI);
    return factory.getVaults(addr);
  }

  async getProtocolParameters() {
    const factory = this.core.getContract(this.factoryAddress, OikosFactoryABI);
    return factory.getProtocolParameters();
  }

  async getPresaleProtocolParams() {
    const factory = this.core.getContract(this.factoryAddress, OikosFactoryABI);
    return factory.getPresaleProtocolParams();
  }
}
