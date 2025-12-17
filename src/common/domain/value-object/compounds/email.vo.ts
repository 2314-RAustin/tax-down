import InvalidOperationDomainException from '@common/domain/exceptions/invalid-operation.exception';
import { StringValueObject } from '@common/domain/value-object/types/string-value-object';

export default class EmailValueObject extends StringValueObject {
  public static readonly MIN_LENGTH = 5;
  public static readonly MAX_LENGTH = 255;
  constructor(value: string) {
    super(value.toLowerCase());
  }

  public assureIsValid(): void {
    this.ensureFormatIsValid(this._value);
  }

  private ensureFormatIsValid(value: string): void {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const result = emailRegex.test(value);
    if (!result) {
      throw new InvalidOperationDomainException(`The email ${value} don't have a valid format`);
    }
  }

  private ensureDoesNotExceedMaxLength(): void {
    if (this._value.length > EmailValueObject.MAX_LENGTH) {
      throw new InvalidOperationDomainException(
        `Email cannot exceed ${EmailValueObject.MAX_LENGTH} characters and received ${this._value.length} characters.`,
      );
    }
  }

  private ensureDoesNotGoBelowMinLength(): void {
    if (this._value.length < EmailValueObject.MIN_LENGTH) {
      throw new InvalidOperationDomainException(
        `Email must be at least ${EmailValueObject.MIN_LENGTH} characters and received ${this._value.length} characters.`,
      );
    }
  }
}
