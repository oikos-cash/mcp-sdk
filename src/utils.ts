/**
 * Encode a referral code string as a bytes8 hex string for on-chain calls.
 * Returns '0x0000000000000000' if no code provided.
 */
export function encodeReferralBytes(code?: string): string {
  if (!code) return '0x' + '00'.repeat(8);
  return '0x' + Buffer.from(code.padEnd(8, '\0')).toString('hex').slice(0, 16);
}
