import {
  ArrayMinSize,
  ArrayNotEmpty,
  IsArray,
  IsString,
  IsNotEmpty,
  Length,
  IsEmail,
  Matches,
  ArrayMaxSize,
  IsOptional,
} from 'class-validator';
import { Name } from '@customer/domain/value-objects/customer-name.vo';
import { LastName } from '@customer/domain/value-objects/customer-last-name.vo';
import { PhoneNumberValueObject } from '@common/domain/value-object/compounds/phone-number.vo';

export class UpdateCustomerInputDto {
  @IsOptional()
  @IsArray()
  @ArrayNotEmpty({ message: 'Names array cannot be empty' })
  @ArrayMinSize(1, { message: 'At least one name is required' })
  @ArrayMaxSize(5, { message: 'Cannot exceed 5 names' })
  @IsString({ each: true, message: 'Each name must be a string' })
  @IsNotEmpty({ each: true, message: 'Each name cannot be empty' })
  @Length(Name.MIN_LENGTH, Name.MAX_LENGTH, {
    each: true,
    message: `Each name must be between ${Name.MIN_LENGTH} and ${Name.MAX_LENGTH} characters`,
  })
  readonly names?: string[];

  @IsOptional()
  @IsString({ message: 'Last name must be a string' })
  @IsNotEmpty({ message: 'Last name cannot be empty' })
  @Length(LastName.MIN_LENGTH, LastName.MAX_LENGTH, {
    message: `Last name must be between ${LastName.MIN_LENGTH} and ${LastName.MAX_LENGTH} characters`,
  })
  readonly lastName?: string;

  @IsOptional()
  @IsString({ message: 'Email must be a string' })
  @IsNotEmpty({ message: 'Email cannot be empty' })
  @IsEmail({}, { message: 'Email must be a valid email address' })
  readonly email?: string;

  @IsOptional()
  @IsString({ message: 'Phone number must be a string' })
  @IsNotEmpty({ message: 'Phone number cannot be empty' })
  @Length(
    PhoneNumberValueObject.MIN_LOCAL_NUMBER_LENGTH,
    PhoneNumberValueObject.MAX_LOCAL_NUMBER_LENGTH,
    {
      message: `Phone number must be between ${PhoneNumberValueObject.MIN_LOCAL_NUMBER_LENGTH} and ${PhoneNumberValueObject.MAX_LOCAL_NUMBER_LENGTH} characters`,
    },
  )
  @Matches(PhoneNumberValueObject.PHONE_REGEX, {
    message:
      'Phone number must be in format: +[country code] [area code] [local number] [ext. extension] (e.g., +1 415 5551234 or +34 912345678)',
  })
  readonly phoneNumber?: string;
}
