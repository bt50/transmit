const FEE_RATE_PERCENT = 3;
const FEE_RATE = 0.03;
const MIN_FEE = 2.00;
const MIN_FEE_CENTS = 200;
const MIN_AMOUNT = 10.00;
const MAX_AMOUNT = 1000.00;

/**
 * Rounds a monetary number to 2 decimal places using integer cent conversion.
 * @param {number} value
 * @returns {number}
 */
function roundToCents(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Calculates the Transmit transfer fee in USD:
 * 3% of the transfer amount, with a minimum fee of USD 2.00.
 * Valid amounts must be between USD 10.00 and USD 1,000.00 inclusive.
 *
 * Uses integer-cent arithmetic so decimal inputs like 125.50 * 0.03
 * (3.765 exact, 3.7649999999999997 in IEEE 754) round accurately to 3.77.
 *
 * Fixes from the original Python draft:
 * 1. Uses 3% (0.03) instead of 30% (0.3).
 * 2. Assigns the minimum fee (= 2) instead of using comparison (== 2).
 * 3. Rounds to 2 decimal places instead of nearest integer.
 * 4. Validates numeric range [10.00, 1000.00].
 *
 * @param {number} amount
 * @returns {number}
 */
function calculateFee(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    throw new TypeError('Amount must be a finite number');
  }
  if (amount < MIN_AMOUNT || amount > MAX_AMOUNT) {
    throw new RangeError(`Amount must be between ${MIN_AMOUNT} and ${MAX_AMOUNT} USD`);
  }

  const amountCents = Math.round(amount * 100);
  const rawFeeCents = Math.round((amountCents * FEE_RATE_PERCENT) / 100);
  return Math.max(rawFeeCents, MIN_FEE_CENTS) / 100;
}

/**
 * Calculates the total amount the customer pays (amount + fee).
 * @param {number} amount
 * @returns {number}
 */
function calculateTotal(amount) {
  const fee = calculateFee(amount);
  const totalCents = Math.round(amount * 100) + Math.round(fee * 100);
  return totalCents / 100;
}

module.exports = {
  FEE_RATE,
  MIN_FEE,
  MIN_AMOUNT,
  MAX_AMOUNT,
  roundToCents,
  calculateFee,
  calculateTotal,
};
