export interface GuardrailConfig {
  dryRun: boolean;
  maxSwapAmount: string;
  maxBorrowAmount: string;
  maxDeploymentFee: string;
}

export const DEFAULT_GUARDRAILS: GuardrailConfig = {
  dryRun: true,
  maxSwapAmount: '1.0',
  maxBorrowAmount: '5.0',
  maxDeploymentFee: '1.5',
};

export interface GuardrailResult {
  blocked: true;
  reason: string;
}

/**
 * Check if a write operation's amount exceeds the configured maximum.
 * Returns null if OK, or a GuardrailResult if blocked.
 */
export function checkAmount(
  amount: string | undefined,
  maxAmount: string,
  label: string,
): GuardrailResult | null {
  if (!amount) return null;
  const value = parseFloat(amount);
  const max = parseFloat(maxAmount);
  if (isNaN(value) || isNaN(max)) return null;
  if (value > max) {
    return {
      blocked: true,
      reason: `Amount ${amount} exceeds maximum allowed ${label} of ${maxAmount}. ` +
        `Set OIKOS_MAX_${label.toUpperCase().replace(/ /g, '_')} to allow larger amounts.`,
    };
  }
  return null;
}

/**
 * Wrap a dry-run simulation result into a standard shape.
 */
export function dryRunResult(
  toolName: string,
  simulationResult: any,
  wouldSucceed: boolean,
  error?: string,
) {
  return {
    dryRun: true,
    wouldSucceed,
    estimatedGas: simulationResult?.gasEstimate?.toString() ?? 'unknown',
    error,
    note: 'Set OIKOS_DRY_RUN=false to execute real transactions.',
    ...(simulationResult ?? {}),
  };
}
