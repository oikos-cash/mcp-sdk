import { parseEther, formatEther, Contract } from 'ethers';
import { OikosProvider } from '../core/provider.js';
import { StakingABI, BaseVaultABI, ERC20ABI } from '../abis/index.js';
import { DEFAULTS } from '../config.js';
import { ValidationError, OikosError, OikosErrorCode } from '../errors.js';
import type {
  StakeParams,
  StakeResult,
  UnstakeResult,
  StakeInfo,
  TransactionResult,
} from '../types.js';

export class StakingModule {
  private core: OikosProvider;

  constructor(core: OikosProvider) {
    this.core = core;
  }

  private async getStakingContract(vaultAddress: string): Promise<string> {
    const vault = this.core.getContract(vaultAddress, BaseVaultABI);
    const addr = await vault.getStakingContract();
    if (!addr || addr === '0x0000000000000000000000000000000000000000') {
      throw new OikosError(
        'Staking not enabled for this vault',
        OikosErrorCode.STAKING_NOT_ENABLED,
      );
    }
    return addr;
  }

  async stake(params: StakeParams): Promise<StakeResult> {
    if (parseFloat(params.amount) <= 0) {
      throw new ValidationError('Stake amount must be positive', { field: 'amount' });
    }

    const stakingAddr = await this.getStakingContract(params.vaultAddress);
    const staking = this.core.getContract(stakingAddr, StakingABI, true);

    // Get the OKS token address and approve
    const oksAddress = await staking.OKS();
    const amountWei = parseEther(params.amount);
    await this.core.ensureAllowance(oksAddress, stakingAddr, amountWei);

    const result = await this.core.executeWrite(staking, 'stake', [amountWei]);
    const receipt = await result.wait();

    return {
      transactionHash: receipt.hash,
      amountStaked: params.amount,
    };
  }

  async unstake(vaultAddress: string): Promise<UnstakeResult> {
    const stakingAddr = await this.getStakingContract(vaultAddress);
    const staking = this.core.getContract(stakingAddr, StakingABI, true);

    const result = await this.core.executeWrite(staking, 'unstake', []);
    const receipt = await result.wait();

    return { transactionHash: receipt.hash };
  }

  async getStakeInfo(vaultAddress: string, userAddress?: string): Promise<StakeInfo> {
    const stakingAddr = await this.getStakingContract(vaultAddress);
    const staking = this.core.getContract(stakingAddr, StakingABI);

    const addr = userAddress ?? (this.core.signer ? await this.core.getAddress() : '0x0000000000000000000000000000000000000000');

    const [
      stakedBalance,
      totalStaked,
      totalRewards,
      epoch,
      lockInEpochs,
      oksAddress,
      sOksAddress,
      lastOp,
    ] = await Promise.all([
      staking.stakedBalance(addr),
      staking.totalStaked(),
      staking.totalRewards(),
      staking.epoch(),
      staking.lockInEpochs(),
      staking.OKS(),
      staking.sOKS(),
      addr !== '0x0000000000000000000000000000000000000000'
        ? staking.lastOperationTimestamp(addr)
        : Promise.resolve(0n),
    ]);

    const now = Math.floor(Date.now() / 1000);
    const lastOpTime = Number(lastOp);
    const cooldownEnd = lastOpTime + DEFAULTS.stakingCooldown;
    const cooldownRemaining = Math.max(0, cooldownEnd - now);

    return {
      stakedBalance: formatEther(stakedBalance),
      totalStaked: formatEther(totalStaked),
      totalRewards: formatEther(totalRewards),
      stakingContract: stakingAddr,
      sTokenAddress: sOksAddress,
      oksTokenAddress: oksAddress,
      epoch: {
        number: Number(epoch.number ?? epoch[0] ?? 0),
        end: Number(epoch.end ?? epoch[1] ?? 0),
        distribute: formatEther(epoch.distribute ?? epoch[2] ?? 0n),
      },
      cooldownRemaining,
      lockInEpochs: Number(lockInEpochs),
    };
  }
}
