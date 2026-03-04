/**
 * Structured summaries for MCP tool results.
 * Each function produces natural language that helps an AI agent reason about the data.
 */

export function summarize(toolName: string, result: any): string {
  const fn = summaryMap[toolName];
  if (fn) return fn(result);
  return defaultSummary(toolName, result);
}

function defaultSummary(_toolName: string, result: any): string {
  if (result?.dryRun) {
    return `DRY RUN: ${result.wouldSucceed ? 'Would succeed' : 'Would fail'}. ` +
      (result.error ? `Error: ${result.error}. ` : '') +
      result.note;
  }
  if (Array.isArray(result)) return `Returned ${result.length} items.`;
  if (result === null || result === undefined) return 'No data found.';
  return '';
}

const summaryMap: Record<string, (r: any) => string> = {

  oikos_search_tokens(tokens: any[]) {
    if (!tokens?.length) return 'No tokens found matching query.';
    const lines = tokens.slice(0, 10).map((t: any) =>
      `  ${t.tokenSymbol || t.symbol || '?'} (${t.tokenName || t.name || '?'}): ${t.contractAddress || t.address || '?'}`
    );
    return `Found ${tokens.length} token(s):\n${lines.join('\n')}${tokens.length > 10 ? `\n  ...and ${tokens.length - 10} more` : ''}`;
  },

  oikos_get_all_markets(markets: any[]) {
    if (!markets?.length) return 'No markets found.';
    const lines = markets.map((m: any) =>
      `  ${m.tokenSymbol}: vault=${m.vaultAddress?.slice(0, 10)}... pool=${m.poolAddress?.slice(0, 10)}...`
    );
    return `Found ${markets.length} market(s):\n${lines.join('\n')}`;
  },

  oikos_get_bnb_price(price: number) {
    return price ? `BNB/USD: $${price.toFixed(2)}` : 'BNB price unavailable.';
  },

  oikos_get_vault_info(info: any) {
    if (!info) return 'Vault not found.';
    const spot = parseFloat(info.spotPrice || '0');
    const imv = parseFloat(info.imv || '0');
    const ratio = parseFloat(info.liquidityRatio || '0');
    const aboveFloor = imv > 0 ? (((spot - imv) / imv) * 100).toFixed(1) : '?';
    const shiftable = ratio > 0 && ratio < 1.5;
    return [
      `Vault ${info.tokenSymbol || info.address}:`,
      `  Spot price: ${info.spotPrice} (IMV floor: ${info.imv})`,
      `  Price is ${aboveFloor}% ${spot >= imv ? 'above' : 'below'} floor`,
      `  Liquidity ratio: ${ratio.toFixed(4)}${shiftable ? ' (below 1.5 threshold — shift may be possible)' : ''}`,
      `  Circulating supply: ${info.circulatingSupply}`,
      `  Staking: ${info.stakingEnabled ? 'enabled' : 'disabled'}`,
    ].join('\n');
  },

  oikos_can_shift(eligibility: any) {
    if (!eligibility) return 'Could not check shift eligibility.';
    if (eligibility.eligible) {
      return `ELIGIBLE for shift. Ratio ${eligibility.currentRatio} is below threshold ${eligibility.requiredRatio}. ` +
        `Cooldown clear. Call oikos_shift to trigger rebalance and earn rewards.`;
    }
    return `NOT ELIGIBLE for shift. ${eligibility.reason || 'Unknown reason.'}`;
  },

  oikos_get_liquidity_ratio(ratio: string) {
    const r = parseFloat(ratio || '0');
    const status = r < 1.2 ? 'slide range' : r < 1.5 ? 'shift range' : 'healthy';
    return `Liquidity ratio: ${r.toFixed(4)} (${status})`;
  },

  oikos_get_imv(imv: string) {
    return `Intrinsic Minimum Value (floor): ${imv} BNB. This value only increases over time.`;
  },

  oikos_get_spot_price(price: any) {
    if (!price) return 'Could not read spot price.';
    return `Spot price: ${price.price} (tick: ${price.tick}, sqrtPriceX96: ${price.sqrtPriceX96})`;
  },

  oikos_get_quote(quote: any) {
    if (!quote) return 'Quote failed.';
    return [
      `Quote: ${quote.amountOut} tokens out (min: ${quote.amountOutMin})`,
      `  Execution price: ${quote.executionPrice}`,
      `  Gas estimate: ${quote.gasEstimate}`,
    ].join('\n');
  },

  oikos_calculate_loan_fees(result: any) {
    if (!result) return 'Fee calculation failed.';
    const fees = typeof result.fees === 'string' ? parseFloat(result.fees) : result.fees;
    return [
      `Loan fees: ${isNaN(fees) ? result.fees : fees.toFixed(6)} BNB`,
      `  Daily rate: ${result.dailyRate}`,
      `  Effective APR: ${result.effectiveAPR}`,
      `  Note: Interest is charged upfront and locked with collateral.`,
    ].join('\n');
  },

  oikos_get_loan(loan: any) {
    if (!loan) return 'No active loan found for this vault/user.';
    return [
      `Active loan:`,
      `  Borrowed: ${loan.borrowAmount} BNB`,
      `  Fees: ${loan.fees} BNB`,
      `  Duration: ${loan.durationDays} days`,
      `  ${loan.isExpired ? 'EXPIRED' : `${loan.daysRemaining} days remaining`}`,
      loan.isExpired ? '  Action: This loan can be defaulted by anyone (oikos_default_expired_loans).' : '',
    ].filter(Boolean).join('\n');
  },

  oikos_get_stake_info(info: any) {
    if (!info) return 'Staking info unavailable.';
    return [
      `Staking info:`,
      `  Your stake: ${info.stakedBalance}`,
      `  Total staked: ${info.totalStaked}`,
      `  Total rewards: ${info.totalRewards}`,
      `  Epoch: #${info.epoch?.number}`,
      info.cooldownRemaining > 0
        ? `  Cooldown: ${info.cooldownRemaining}s remaining (cannot unstake yet)`
        : `  Cooldown: clear`,
    ].join('\n');
  },

  oikos_get_presale_info(info: any) {
    if (!info) return 'Presale info unavailable.';
    return [
      `Presale ${info.address?.slice(0, 10)}...:`,
      `  Raised: ${info.totalRaised} / ${info.softCap} BNB (soft cap)`,
      `  ${info.finalized ? 'FINALIZED' : info.timeRemaining > 0 ? `${Math.ceil(info.timeRemaining / 3600)}h remaining` : 'ENDED'}`,
      `  Participants: ${info.participantCount}`,
      info.userContribution !== '0.0' ? `  Your contribution: ${info.userContribution} BNB` : '',
    ].filter(Boolean).join('\n');
  },

  oikos_get_agent_view(view: any) {
    if (!view) return 'Could not build agent view.';
    const lines = [
      `Portfolio for ${view.address}:`,
      `  BNB: ${view.balances?.native}`,
    ];

    const tokenEntries = Object.entries(view.balances?.tokens || {});
    if (tokenEntries.length > 0) {
      for (const [addr, bal] of tokenEntries) {
        if (parseFloat(bal as string) > 0) {
          lines.push(`  ${addr.slice(0, 10)}...: ${bal}`);
        }
      }
    }

    const loans = view.positions?.loans || [];
    const stakes = view.positions?.stakes || [];
    if (loans.length) lines.push(`  Active loans: ${loans.length}`);
    if (stakes.length) lines.push(`  Active stakes: ${stakes.length}`);
    lines.push(`  Markets available: ${view.markets?.length || 0}`);

    // Observations
    const obs: string[] = [];
    for (const loan of loans) {
      if (loan.isExpired) {
        obs.push(`Your loan on ${loan.vaultAddress?.slice(0, 10)}... is EXPIRED. Repay with oikos_repay to avoid default.`);
      } else if (loan.daysRemaining <= 7) {
        obs.push(`Loan on ${loan.vaultAddress?.slice(0, 10)}... expires in ${loan.daysRemaining} days. Consider repaying or rolling.`);
      }
    }
    if (obs.length) {
      lines.push('');
      lines.push('Observations:');
      for (const o of obs) lines.push(`  - ${o}`);
    }

    return lines.join('\n');
  },

  oikos_swap(result: any) {
    if (result?.dryRun) {
      return `DRY RUN swap: ${result.wouldSucceed ? 'would succeed' : 'would fail'}. ` +
        (result.amountOut ? `Expected output: ${result.amountOut}. ` : '') +
        (result.error || '') +
        ` ${result.note}`;
    }
    return `Swap executed. TX: ${result?.transactionHash}. Gas used: ${result?.gasUsed}`;
  },

  oikos_borrow(result: any) {
    if (result?.dryRun) {
      return `DRY RUN borrow: ${result.wouldSucceed ? 'would succeed' : 'would fail'}. ${result.note}`;
    }
    return `Borrow executed. TX: ${result?.transactionHash}. Amount: ${result?.borrowAmount} BNB, fees: ${result?.fees}`;
  },

  oikos_deploy_token(result: any) {
    if (result?.dryRun) {
      return `DRY RUN deploy: ${result.wouldSucceed ? 'would succeed' : 'would fail'}. Gas: ${result.estimatedGas}. ${result.note}`;
    }
    return [
      `Token deployed!`,
      `  TX: ${result?.transactionHash}`,
      `  Vault: ${result?.vaultAddress}`,
      `  Token: ${result?.tokenAddress}`,
      `  Pool: ${result?.poolAddress}`,
    ].join('\n');
  },

  oikos_shift(result: any) {
    if (result?.dryRun) {
      return `DRY RUN shift: ${result.wouldSucceed ? 'would succeed' : 'would fail'}. ${result.note}`;
    }
    return `Shift executed. TX: ${result?.transactionHash}. Gas: ${result?.gasUsed}`;
  },

  oikos_slide(result: any) {
    if (result?.dryRun) {
      return `DRY RUN slide: ${result.wouldSucceed ? 'would succeed' : 'would fail'}. ${result.note}`;
    }
    return `Slide executed. TX: ${result?.transactionHash}. Gas: ${result?.gasUsed}`;
  },

  oikos_stake(result: any) {
    if (result?.dryRun) {
      return `DRY RUN stake: ${result.wouldSucceed ? 'would succeed' : 'would fail'}. ${result.note}`;
    }
    return `Staked ${result?.amountStaked}. TX: ${result?.transactionHash}`;
  },

  oikos_unstake(result: any) {
    if (result?.dryRun) {
      return `DRY RUN unstake: ${result.wouldSucceed ? 'would succeed' : 'would fail'}. ${result.note}`;
    }
    return `Unstaked. TX: ${result?.transactionHash}`;
  },

  oikos_repay(result: any) {
    if (result?.dryRun) {
      return `DRY RUN repay: ${result.wouldSucceed ? 'would succeed' : 'would fail'}. ${result.note}`;
    }
    return `Repaid ${result?.amountRepaid} BNB. TX: ${result?.transactionHash}`;
  },

  oikos_presale_deposit(result: any) {
    if (result?.dryRun) {
      return `DRY RUN deposit: ${result.wouldSucceed ? 'would succeed' : 'would fail'}. ${result.note}`;
    }
    return `Deposited ${result?.amountDeposited} BNB. TX: ${result?.transactionHash}`;
  },
};
