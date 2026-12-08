const { calculateFee, calculateTotal } = require('../src/utils/fee');

describe('calculateFee (Task 2)', () => {
  test.each([
    [10.0, 2.0],
    [50.0, 2.0],
    [66.67, 2.0],
    [100.0, 3.0],
    [1000.0, 30.0],
  ])('returns expected fee for USD %s -> USD %s', (amount, expectedFee) => {
    expect(calculateFee(amount)).toBe(expectedFee);
  });

  test('rounds 3% fees cleanly to 2 decimal places above the $2.00 threshold', () => {
    expect(calculateFee(66.84)).toBe(2.01);
    expect(calculateFee(125.5)).toBe(3.77);
  });

  test('calculates total as amount + fee rounded to 2 decimal places', () => {
    expect(calculateTotal(10.0)).toBe(12.0);
    expect(calculateTotal(66.67)).toBe(68.67);
    expect(calculateTotal(100.0)).toBe(103.0);
    expect(calculateTotal(1000.0)).toBe(1030.0);
  });

  test('rejects amounts outside USD 10.00 to USD 1,000.00', () => {
    expect(() => calculateFee(9.99)).toThrow(RangeError);
    expect(() => calculateFee(0)).toThrow(RangeError);
    expect(() => calculateFee(-50)).toThrow(RangeError);
    expect(() => calculateFee(1000.01)).toThrow(RangeError);
  });

  test('rejects non-numeric or non-finite inputs', () => {
    expect(() => calculateFee(NaN)).toThrow(TypeError);
    expect(() => calculateFee(Infinity)).toThrow(TypeError);
    expect(() => calculateFee('100')).toThrow(TypeError);
    expect(() => calculateFee(null)).toThrow(TypeError);
  });
});
