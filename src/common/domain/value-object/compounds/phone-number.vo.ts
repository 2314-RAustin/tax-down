import { StringValueObject } from '../types/string-value-object';
import InvalidOperationDomainException from '@common/domain/exceptions/invalid-operation.exception';

export interface IPhoneNumberComponents {
  countryCode: string;
  areaCode?: string;
  localNumber: string;
  extension?: string;
}

export class PhoneNumberValueObject extends StringValueObject {
  public static readonly PHONE_REGEX = /^\+\d{1,4}(\s+\d+)+(\s+ext\.\s+\d+)?$/i;
  public static readonly MIN_LOCAL_NUMBER_LENGTH = 4;
  public static readonly MAX_LOCAL_NUMBER_LENGTH = 15;

  private readonly components: IPhoneNumberComponents;

  constructor(value: string);
  constructor(components: IPhoneNumberComponents);
  constructor(valueOrComponents: string | IPhoneNumberComponents) {
    let components: IPhoneNumberComponents;
    let formattedValue: string;

    if (typeof valueOrComponents === 'string') {
      components = PhoneNumberValueObject.parsePhoneNumber(valueOrComponents);
      formattedValue = valueOrComponents;
    } else {
      components = valueOrComponents;
      formattedValue = PhoneNumberValueObject.formatPhoneNumber(components);
    }

    super(formattedValue);
    this.components = components;
    this.ensureIsValid();
  }

  private static parsePhoneNumber(value: string): IPhoneNumberComponents {
    const cleaned = value.trim();
    const extensionMatch = cleaned.match(/ext\.?\s*(\d+)$/i);
    const extension = extensionMatch ? extensionMatch[1] : undefined;
    const withoutExtension = extension
      ? cleaned.substring(0, extensionMatch!.index).trim()
      : cleaned;
    const parts = withoutExtension.split(/\s+/);

    if (parts.length < 2) {
      throw new InvalidOperationDomainException(
        'Phone number must include at least country code and local number',
      );
    }

    const countryCode = parts[0];
    if (!countryCode.startsWith('+')) {
      throw new InvalidOperationDomainException('Country code must start with +');
    }

    const areaCode = parts.length >= 3 ? parts[1] : undefined;
    const localNumber = parts.length >= 3 ? parts.slice(2).join('') : parts[1];

    return {
      countryCode,
      areaCode,
      localNumber,
      extension,
    };
  }

  private static formatPhoneNumber(components: IPhoneNumberComponents): string {
    let formatted = `${components.countryCode}`;

    if (components.areaCode) {
      formatted += ` ${components.areaCode}`;
    }

    formatted += ` ${components.localNumber}`;

    if (components.extension) {
      formatted += ` ext. ${components.extension}`;
    }

    return formatted;
  }

  private ensureIsValid(): void {
    this.ensureCountryCodeIsValid();
    this.ensureLocalNumberIsValid();
  }

  private ensureCountryCodeIsValid(): void {
    const countryCodePattern = /^\+\d{1,4}$/;
    if (!countryCodePattern.test(this.components.countryCode)) {
      throw new InvalidOperationDomainException('Country code must be + followed by 1-4 digits');
    }
  }

  private ensureLocalNumberIsValid(): void {
    const numberPattern = /^\d+$/;

    if (!numberPattern.test(this.components.localNumber)) {
      throw new InvalidOperationDomainException('Local number must contain only digits');
    }

    if (
      this.components.localNumber.length < PhoneNumberValueObject.MIN_LOCAL_NUMBER_LENGTH ||
      this.components.localNumber.length > PhoneNumberValueObject.MAX_LOCAL_NUMBER_LENGTH
    ) {
      throw new InvalidOperationDomainException(
        `Local number must be between ${PhoneNumberValueObject.MIN_LOCAL_NUMBER_LENGTH} and ${PhoneNumberValueObject.MAX_LOCAL_NUMBER_LENGTH} digits`,
      );
    }

    if (this.components.areaCode && !numberPattern.test(this.components.areaCode)) {
      throw new InvalidOperationDomainException('Area code must contain only digits');
    }

    if (this.components.extension && !numberPattern.test(this.components.extension)) {
      throw new InvalidOperationDomainException('Extension must contain only digits');
    }
  }

  public getCountryCode(): string {
    return this.components.countryCode;
  }

  public getAreaCode(): string | undefined {
    return this.components.areaCode;
  }

  public getLocalNumber(): string {
    return this.components.localNumber;
  }

  public static isValidFormat(value: string): boolean {
    return PhoneNumberValueObject.PHONE_REGEX.test(value);
  }

  public getExtension(): string | undefined {
    return this.components.extension;
  }

  public getComponents(): IPhoneNumberComponents {
    return { ...this.components };
  }
}

// example usage:
// const phone1 = new PhoneNumberValueObject('+1 415 5551234 ext. 123');
// or:
// const phone2 = new PhoneNumberValueObject({ countryCode: '+1', areaCode: '415', localNumber: '5551234', extension: '123' });
