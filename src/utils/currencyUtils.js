const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Converts a rupee amount to integer paise to prevent binary floating-point drift.
 */
export function toPaise(amount) {
  const numeric =
    typeof amount === 'string' ? Number(amount.trim()) : Number(amount);
  if (!Number.isFinite(numeric)) return 0;
  return Math.round((numeric + Math.sign(numeric) * Number.EPSILON) * 100);
}

/**
 * Converts integer paise back to a rupee amount rounded to 2 decimal places.
 */
export function fromPaise(paise) {
  if (!Number.isFinite(paise)) return 0;
  return Math.round(paise) / 100;
}

/**
 * Normalizes a monetary value to an exact 2-decimal rupee number.
 */
export function normalizeCurrencyAmount(amount) {
  return fromPaise(toPaise(amount));
}

/**
 * Accurately sums an array of rupee amounts using integer paise arithmetic.
 */
export function sumAmounts(amounts) {
  if (!Array.isArray(amounts) || amounts.length === 0) return 0;
  const totalPaise = amounts.reduce((sum, value) => sum + toPaise(value), 0);
  return fromPaise(totalPaise);
}

/**
 * Formats a numeric amount in Indian Rupees (₹).
 */
export function formatINR(amount) {
  const safeAmount = Number.isFinite(amount) ? normalizeCurrencyAmount(amount) : 0;
  return inrFormatter.format(safeAmount);
}
