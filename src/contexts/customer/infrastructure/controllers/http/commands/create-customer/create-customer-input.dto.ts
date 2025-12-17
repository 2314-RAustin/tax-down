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
} from 'class-validator';
import { Name } from '@customer/domain/value-objects/customer-name.vo';
import { LastName } from '@customer/domain/value-objects/customer-last-name.vo';
import { PhoneNumberValueObject } from '@common/domain/value-object/compounds/phone-number.vo';
import EmailValueObject from '@common/domain/value-object/compounds/email.vo';

export class CreateCustomerInputDto {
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
  readonly names: string[];

  @IsString({ message: 'Last name must be a string' })
  @IsNotEmpty({ message: 'Last name cannot be empty' })
  @Length(LastName.MIN_LENGTH, LastName.MAX_LENGTH, {
    message: `Last name must be between ${LastName.MIN_LENGTH} and ${LastName.MAX_LENGTH} characters`,
  })
  readonly lastName: string;

  @IsString({ message: 'Email must be a string' })
  @IsNotEmpty({ message: 'Email cannot be empty' })
  @Length(EmailValueObject.MIN_LENGTH, EmailValueObject.MAX_LENGTH, {
    message: `Email must be between ${EmailValueObject.MIN_LENGTH} and ${EmailValueObject.MAX_LENGTH} characters`,
  })
  @IsEmail({}, { message: 'Email must be a valid email address' })
  readonly email: string;

  @IsString({ message: 'Phone number must be a string' })
  @IsNotEmpty({ message: 'Phone number cannot be empty' })
  @Matches(PhoneNumberValueObject.PHONE_REGEX, {
    message:
      'Phone number must be in format: +[country code] [area code] [local number] [ext. extension] (e.g., +1 415 5551234 or +34 912345678)',
  })
  readonly phoneNumber: string;
}
