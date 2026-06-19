import {
  hasSufficientFunds,
  isPositiveAmount,
  normalizeAmount,
  toCents,
} from './money.util';

describe('money.util', () => {
  describe('toCents', () => {
    it('converts decimal strings to integer cents without float error', () => {
      expect(toCents('0.10')).toBe(10n);
      expect(toCents('0.20')).toBe(20n);
      // The classic 0.1 + 0.2 float trap, proven exact in the cents domain.
      expect(toCents('0.10') + toCents('0.20')).toBe(30n);
      expect(toCents('12.30')).toBe(1230n);
      expect(toCents('100')).toBe(10000n);
    });

    it('handles numbers and ragged fractions', () => {
      expect(toCents(5)).toBe(500n);
      expect(toCents('5.5')).toBe(550n);
      expect(toCents('5')).toBe(500n);
    });

    it('handles negatives', () => {
      expect(toCents('-1.50')).toBe(-150n);
    });

    it('stays exact for very large balances (beyond Number precision)', () => {
      expect(toCents('99999999999999.99')).toBe(9999999999999999n);
    });
  });

  describe('hasSufficientFunds', () => {
    it('is true when balance covers amount, false otherwise', () => {
      expect(hasSufficientFunds('50.00', '50.00')).toBe(true);
      expect(hasSufficientFunds('50.00', '49.99')).toBe(true);
      expect(hasSufficientFunds('50.00', '50.01')).toBe(false);
      expect(hasSufficientFunds('0.00', '0.01')).toBe(false);
    });
  });

  describe('isPositiveAmount', () => {
    it('rejects zero and negatives', () => {
      expect(isPositiveAmount('0.01')).toBe(true);
      expect(isPositiveAmount('0.00')).toBe(false);
      expect(isPositiveAmount('-1.00')).toBe(false);
    });
  });

  describe('normalizeAmount', () => {
    it('canonicalises to DECIMAL(20,2) string form', () => {
      expect(normalizeAmount(5)).toBe('5.00');
      expect(normalizeAmount('5.5')).toBe('5.50');
      expect(normalizeAmount('12.3')).toBe('12.30');
      expect(normalizeAmount('0')).toBe('0.00');
    });
  });
});
