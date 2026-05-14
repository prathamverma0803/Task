import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'luhn', async: false })
export class LuhnConstraint implements ValidatorConstraintInterface {
  validate(cardNumber: string): boolean {
    return LuhnValidator.validate(cardNumber);
  }

  defaultMessage(): string {
    return 'Card number is invalid (Luhn check failed)';
  }
}

export class LuhnValidator {
  static validate(cardNumber: string): boolean {
    const digits = cardNumber.replace(/\D/g, '');
    if (!digits || digits.length < 13 || digits.length > 19) return false;
    
    // Reject all-zero card numbers
    if (/^0+$/.test(digits)) return false;

    let sum = 0;
    let shouldDouble = false;

    for (let i = digits.length - 1; i >= 0; i--) {
      let d = parseInt(digits[i], 10);
      if (shouldDouble) {
        d *= 2;
        if (d > 9) d -= 9;
      }
      sum += d;
      shouldDouble = !shouldDouble;
    }

    return sum % 10 === 0;
  }
}

export function IsValidCardNumber(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string): void {
    registerDecorator({
      name: 'luhn',
      target: (object as { constructor: Function }).constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: LuhnConstraint,
    });
  };
}
