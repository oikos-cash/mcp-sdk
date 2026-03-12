import { formatEther, formatUnits, Contract } from 'ethers';
import { OikosProvider } from '../core/provider.js';
import { BaseVaultABI, ExtVaultABI, ModelHelperABI, IUniswapV3PoolABI, ERC20ABI } from '../abis/index.js';
import { getProtocolAddresses, DEFAULTS } from '../config.js';
import type {
  VaultInfo,
  VaultSummary,
  LiquidityPosition,
  ShiftEligibility,
  ShiftResult,
  TransactionResult,
} from '../types.js';

export class VaultModule {
  private core: OikosProvider;
  private modelHelperAddress: string;
  private apiBaseUrl: string;

  constructor(core: OikosProvider, apiBaseUrl: string) {
    this.core = core;
    this.apiBaseUrl = apiBaseUrl;
    const addresses = getProtocolAddresses(core.chainId);
    this.modelHelperAddress = addresses.modelHelper;
  }

  async getInfo(vaultAddress: string): Promise<VaultInfo> {
    const vault = this.core.getContract(vaultAddress, BaseVaultABI);
    const modelHelper = this.core.getContract(this.modelHelperAddress, ModelHelperABI);

    // Get vault info from BaseVault
    const vaultInfoRaw = await vault.getVaultInfo();

    // Get pool address from vault positions
    const positions = await vault.getPositions();

    // Get staking info
    let stakingContract: string | null = null;
    let sTokenAddress: string | null = null;
    try {
      stakingContract = await vault.getStakingContract();
      if (stakingContract === '0x0000000000000000000000000000000000000000') {
        stakingContract = null;
      }
    } catch {
      stakingContract = null;
    }

    // Parse positions
    const floorPos = this.parsePosition(positions[0], 'floor');
    const anchorPos = this.parsePosition(positions[1], 'anchor');
    const discoveryPos = this.parsePosition(positions[2], 'discovery');

    // Get token info from vaultInfo
    const token0 = vaultInfoRaw.token0 ?? '';
    const token1 = vaultInfoRaw.token1 ?? '';
    const poolAddress = vaultInfoRaw.poolAddress ?? '';

    // Get token metadata
    let tokenName = '';
    let tokenSymbol = '';
    let tokenDecimals = 18;
    if (token0 && token0 !== '0x0000000000000000000000000000000000000000') {
      try {
        const tokenContract = this.core.getContract(token0, ERC20ABI);
        [tokenName, tokenSymbol, tokenDecimals] = await Promise.all([
          tokenContract.name(),
          tokenContract.symbol(),
          tokenContract.decimals().then(Number),
        ]);
      } catch { /* use defaults */ }
    }

    return {
      address: vaultAddress,
      deployer: '',
      tokenAddress: token0,
      tokenName,
      tokenSymbol,
      tokenDecimals,
      token0,
      token1,
      poolAddress,
      presaleContract: null,
      stakingContract,
      sTokenAddress,
      imv: await this.getIMV(vaultAddress).catch(() => '0'),
      spotPrice: this.sqrtPriceX96ToPrice(vaultInfoRaw.spotPriceX96 ?? 0n),
      liquidityRatio: formatEther(vaultInfoRaw.liquidityRatio ?? 0n),
      circulatingSupply: formatEther(vaultInfoRaw.circulatingSupply ?? 0n),
      anchorCapacity: formatEther(vaultInfoRaw.anchorCapacity ?? 0n),
      floorCapacity: formatEther(vaultInfoRaw.floorCapacity ?? 0n),
      totalInterest: formatEther(vaultInfoRaw.totalInterest ?? 0n),
      stakingEnabled: stakingContract !== null,
      positions: {
        floor: floorPos,
        anchor: anchorPos,
        discovery: discoveryPos,
      },
    };
  }

  async getPositions(vaultAddress: string): Promise<{
    floor: LiquidityPosition;
    anchor: LiquidityPosition;
    discovery: LiquidityPosition;
  }> {
    const vault = this.core.getContract(vaultAddress, BaseVaultABI);
    const positions = await vault.getPositions();
    return {
      floor: this.parsePosition(positions[0], 'floor'),
      anchor: this.parsePosition(positions[1], 'anchor'),
      discovery: this.parsePosition(positions[2], 'discovery'),
    };
  }

  async shift(vaultAddress: string): Promise<ShiftResult> {
    const vault = this.core.getContract(vaultAddress, ExtVaultABI, true);
    const result = await this.core.executeWrite(vault, 'shift', []);
    const receipt = await result.wait();
    return {
      transactionHash: receipt.hash,
      gasUsed: receipt.gasUsed,
    };
  }

  async slide(vaultAddress: string): Promise<ShiftResult> {
    const vault = this.core.getContract(vaultAddress, ExtVaultABI, true);
    const result = await this.core.executeWrite(vault, 'slide', []);
    const receipt = await result.wait();
    return {
      transactionHash: receipt.hash,
      gasUsed: receipt.gasUsed,
    };
  }

  async canShift(vaultAddress: string): Promise<ShiftEligibility> {
    const modelHelper = this.core.getContract(this.modelHelperAddress, ModelHelperABI);
    const vault = this.core.getContract(vaultAddress, BaseVaultABI);

    // Get vault info for pool address
    const vaultInfoRaw = await vault.getVaultInfo();
    const poolAddress = vaultInfoRaw.poolAddress ?? '';

    const [ratioRaw, paramsRaw] = await Promise.all([
      modelHelper.getLiquidityRatio(poolAddress, vaultAddress),
      vault.getProtocolParameters(),
    ]);

    const ratio = Number(formatEther(ratioRaw));
    const shiftRatio = Number(formatEther(paramsRaw.shiftRatio ?? paramsRaw[5] ?? 1500000000000000000n));

    // Try to simulate shift to check cooldown
    let cooldownRemaining = 0;
    try {
      const extVault = this.core.getContract(vaultAddress, ExtVaultABI, true);
      await extVault.shift.staticCall();
    } catch (error: any) {
      const msg = error.reason || error.message || '';
      if (msg.includes('cooldown') || msg.includes('0x37218288')) {
        cooldownRemaining = DEFAULTS.shiftCooldown; // Approximate
      }
    }

    const ratioMet = ratio <= shiftRatio;
    const eligible = ratioMet && cooldownRemaining === 0;

    return {
      eligible,
      currentRatio: ratio.toString(),
      requiredRatio: shiftRatio.toString(),
      cooldownRemaining,
      reason: !ratioMet
        ? `Liquidity ratio (${ratio.toFixed(4)}) above shift threshold (${shiftRatio.toFixed(4)})`
        : cooldownRemaining > 0
          ? `Shift cooldown active (${cooldownRemaining}s remaining)`
          : undefined,
    };
  }

  async getLiquidityRatio(vaultAddress: string, poolAddress: string): Promise<string> {
    const modelHelper = this.core.getContract(this.modelHelperAddress, ModelHelperABI);
    const ratio = await modelHelper.getLiquidityRatio(poolAddress, vaultAddress);
    return formatEther(ratio);
  }

  async getIMV(vaultAddress: string): Promise<string> {
    const modelHelper = this.core.getContract(this.modelHelperAddress, ModelHelperABI);
    const imv = await modelHelper.getIntrinsicMinimumValue(vaultAddress);
    return formatEther(imv);
  }

  async getCirculatingSupply(vaultAddress: string, poolAddress: string): Promise<string> {
    const modelHelper = this.core.getContract(this.modelHelperAddress, ModelHelperABI);
    const supply = await modelHelper.getCirculatingSupply(poolAddress, vaultAddress);
    return formatEther(supply);
  }

  async list(): Promise<VaultSummary[]> {
    try {
      const res = await fetch(`${this.apiBaseUrl}/vaults`);
      if (!res.ok) return [];
      return res.json() as Promise<VaultSummary[]>;
    } catch {
      return [];
    }
  }

  private parsePosition(raw: any, type: 'floor' | 'anchor' | 'discovery'): LiquidityPosition {
    return {
      lowerTick: Number(raw.lowerTick ?? raw[0] ?? 0),
      upperTick: Number(raw.upperTick ?? raw[1] ?? 0),
      liquidity: (raw.liquidity ?? raw[2] ?? 0n).toString(),
      price: (raw.price ?? raw[3] ?? 0n).toString(),
      type,
    };
  }

  private sqrtPriceX96ToPrice(sqrtPriceX96: bigint): string {
    if (sqrtPriceX96 === 0n) return '0';
    // Use bigint math to avoid precision loss on large sqrtPriceX96 values
    const Q192 = 1n << 192n;
    const PRECISION = 10n ** 18n;
    const price = (sqrtPriceX96 * sqrtPriceX96 * PRECISION) / Q192;
    return formatEther(price);
  }
}
