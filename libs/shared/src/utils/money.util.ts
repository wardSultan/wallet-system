
const SCALE = 2;

/** Convert a decimal string/number ("12.30") into integer cents (1230n). */
export function toCents(value: string | number): bigint {
  const str = typeof value === 'number' ? value.toFixed(SCALE) : value.trim();
  const negative = str.startsWith('-');
  const unsigned = negative ? str.slice(1) : str;
  const [whole, fraction = ''] = unsigned.split('.');
  const fractionPadded = (fraction + '00').slice(0, SCALE);
  const cents = BigInt(whole || '0') * 100n + BigInt(fractionPadded || '0');
  return negative ? -cents : cents;
}

/** True when `amount` is a positive, finite monetary value. */
export function isPositiveAmount(value: string | number): boolean {
  return toCents(value) > 0n;
}

/** True when `balance` can cover `amount`. */
export function hasSufficientFunds(
  balance: string | number,
  amount: string | number,
): boolean {
  return toCents(balance) >= toCents(amount);
}

/** Normalise an amount to a canonical DECIMAL(20,2) string ("5" -> "5.00"). */
export function normalizeAmount(value: string | number): string {
  const cents = toCents(value);
  const negative = cents < 0n;
  const abs = negative ? -cents : cents;
  const whole = abs / 100n;
  const frac = (abs % 100n).toString().padStart(SCALE, '0');
  return `${negative ? '-' : ''}${whole}.${frac}`;
}
