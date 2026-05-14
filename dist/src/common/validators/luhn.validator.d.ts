import { ValidationOptions, ValidatorConstraintInterface } from 'class-validator';
export declare class LuhnConstraint implements ValidatorConstraintInterface {
    validate(cardNumber: string): boolean;
    defaultMessage(): string;
}
export declare class LuhnValidator {
    static validate(cardNumber: string): boolean;
}
export declare function IsValidCardNumber(validationOptions?: ValidationOptions): (object: object, propertyName: string) => void;
