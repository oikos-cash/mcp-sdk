import { parseEther, formatEther, Contract } from 'ethers';
import { OikosProvider } from '../core/provider.js';
import { PresaleABI } from '../abis/index.js';
import { ValidationError } from '../errors.js';
import { encodeReferralBytes } from '../utils.js';
import type {
  PresaleDepositParams,
  PresaleDepositResult,
  PresaleInfo,
  TransactionResult,
} from '../types.js';

export class PresaleModule {
  private core: OikosProvider;

  constructor(core: OikosProvider) {
    this.core = core;
  }

  async deposit(params: PresaleDepositParams): Promise<PresaleDepositResult> {
    if (parseFloat(params.amount) <= 0) {
      throw new ValidationError('Deposit amount must be positive', { field: 'amount' });
    }

    const presale = this.core.getContract(params.presaleAddress, PresaleABI, true);
    const value = parseEther(params.amount);

    const referralBytes = encodeReferralBytes(params.referralCode);

    const result = await this.core.executeWrite(
      presale,
      'deposit',
      [referralBytes],
      { value },
    );
    const receipt = await result.wait();

    return {
      transactionHash: receipt.hash,
      amountDeposited: params.amount,
    };
  }

  async claim(presaleAddress: string): Promise<TransactionResult> {
    const presale = this.core.getContract(presaleAddress, PresaleABI, true);
    return this.core.executeWrite(presale, 'withdraw', []);
  }

  async finalize(presaleAddress: string): Promise<TransactionResult> {
    const presale = this.core.getContract(presaleAddress, PresaleABI, true);
    return this.core.executeWrite(presale, 'finalize', []);
  }

  async emergencyWithdraw(presaleAddress: string): Promise<TransactionResult> {
    const presale = this.core.getContract(presaleAddress, PresaleABI, true);
    return this.core.executeWrite(presale, 'emergencyWithdrawal', []);
  }

  async getInfo(presaleAddress: string, userAddress?: string): Promise<PresaleInfo> {
    const presale = this.core.getContract(presaleAddress, PresaleABI);
    const addr = userAddress ?? (this.core.signer ? await this.core.getAddress() : '0x0000000000000000000000000000000000000000');

    const [
      vaultAddr,
      softCap,
      hardCap,
      totalRaised,
      totalDeposited,
      initialPrice,
      launchSupply,
      deadline,
      finalized,
      softCapReached,
      timeLeft,
      participantCount,
      referralPercentage,
      teamFee,
      userContribution,
    ] = await Promise.all([
      presale.vaultAddress(),
      presale.softCap(),
      presale.hardCap(),
      presale.totalRaised(),
      presale.totalDeposited(),
      presale.initialPrice(),
      presale.launchSupply(),
      presale.deadline(),
      presale.finalized(),
      presale.softCapReached(),
      presale.getTimeLeft(),
      presale.getParticipantCount(),
      presale.referralPercentage(),
      presale.teamFeePct(),
      presale.contributions(addr),
    ]);

    return {
      address: presaleAddress,
      vaultAddress: vaultAddr,
      softCap: formatEther(softCap),
      hardCap: formatEther(hardCap),
      totalRaised: formatEther(totalRaised),
      totalDeposited: formatEther(totalDeposited),
      initialPrice: formatEther(initialPrice),
      launchSupply: formatEther(launchSupply),
      deadline: Number(deadline),
      finalized,
      softCapReached,
      timeRemaining: Number(timeLeft),
      userContribution: formatEther(userContribution),
      participantCount: Number(participantCount),
      referralPercentage: referralPercentage.toString(),
      teamFeePercentage: teamFee.toString(),
    };
  }
}
