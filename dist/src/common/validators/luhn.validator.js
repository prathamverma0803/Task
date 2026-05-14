"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LuhnValidator = exports.LuhnConstraint = void 0;
exports.IsValidCardNumber = IsValidCardNumber;
const class_validator_1 = require("class-validator");
let LuhnConstraint = class LuhnConstraint {
    validate(cardNumber) {
        return LuhnValidator.validate(cardNumber);
    }
    defaultMessage() {
        return 'Card number is invalid (Luhn check failed)';
    }
};
exports.LuhnConstraint = LuhnConstraint;
exports.LuhnConstraint = LuhnConstraint = __decorate([
    (0, class_validator_1.ValidatorConstraint)({ name: 'luhn', async: false })
], LuhnConstraint);
class LuhnValidator {
    static validate(cardNumber) {
        const digits = cardNumber.replace(/\D/g, '');
        if (!digits || digits.length < 13 || digits.length > 19)
            return false;
        if (/^0+$/.test(digits))
            return false;
        let sum = 0;
        let shouldDouble = false;
        for (let i = digits.length - 1; i >= 0; i--) {
            let d = parseInt(digits[i], 10);
            if (shouldDouble) {
                d *= 2;
                if (d > 9)
                    d -= 9;
            }
            sum += d;
            shouldDouble = !shouldDouble;
        }
        return sum % 10 === 0;
    }
}
exports.LuhnValidator = LuhnValidator;
function IsValidCardNumber(validationOptions) {
    return function (object, propertyName) {
        (0, class_validator_1.registerDecorator)({
            name: 'luhn',
            target: object.constructor,
            propertyName,
            options: validationOptions,
            constraints: [],
            validator: LuhnConstraint,
        });
    };
}
//# sourceMappingURL=luhn.validator.js.map