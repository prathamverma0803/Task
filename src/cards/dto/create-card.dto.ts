import {
  IsString,
  IsInt,
  Min,
  Max,
  Length,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsValidCardNumber } from '../../common/validators/luhn.validator.js';

export class CreateCardDto {
  @ApiProperty({ example: '4111111111111111', description: 'Full card PAN (Luhn validated)' })
  @IsString()
  @Matches(/^\d{13,19}$/, { message: 'cardNumber must contain 13-19 digits' })
  @IsValidCardNumber()
  cardNumber!: string;

  @ApiProperty({ example: 12 })
  @IsInt()
  @Min(1)
  @Max(12)
  expiryMonth!: number;

  @ApiProperty({ example: 2028 })
  @IsInt()
  @Min(2024)
  @Max(2050)
  expiryYear!: number;

  @ApiProperty({ example: 'JOHN DOE' })
  @IsString()
  @Length(2, 100)
  cardholderName!: string;
}
