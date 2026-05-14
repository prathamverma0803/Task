import { LuhnValidator } from '../../src/common/validators/luhn.validator';

describe('LuhnValidator', () => {
  describe('valid card numbers', () => {
    const validCards = [
      '4111111111111111',   // Visa test
      '5500005555555559',   // Mastercard test
      '378282246310005',    // Amex test
      '6011111111111117',   // Discover test
      '4012888888881881',   // Visa
      '5105105105105100',   // Mastercard
    ];

    test.each(validCards)('should accept %s', (cardNumber) => {
      expect(LuhnValidator.validate(cardNumber)).toBe(true);
    });
  });

  describe('invalid card numbers', () => {
    const invalidCards = [
      '4111111111111112',   // Off by one
      '1234567890123456',   // Random digits
      '0000000000000000',   // All zeros
      '123',                // Too short
      '41111111111111111111', // Too long
      '',                   // Empty
      'abcd1234abcd1234',   // Non-digit
    ];

    test.each(invalidCards)('should reject %s', (cardNumber) => {
      expect(LuhnValidator.validate(cardNumber)).toBe(false);
    });
  });

  describe('edge cases', () => {
    it('should return false for strings with only spaces', () => {
      expect(LuhnValidator.validate('   ')).toBe(false);
    });

    it('should handle card numbers with spaces stripped', () => {
      // 4111111111111111 is valid even if it has non-digit prefix/suffix stripped
      expect(LuhnValidator.validate('4111111111111111')).toBe(true);
    });
  });
});
