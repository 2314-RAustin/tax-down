import { StringValueObject } from '@common/domain/value-object/types/string-value-object';
import { LastNameInvalidException } from '@customer/domain/exceptions/last-name-invalid.exception';

export class LastName extends StringValueObject {
  public static readonly MAX_LENGTH = 50;
  public static readonly MIN_LENGTH = 2;

  constructor(value: string) {
    super(value);
    this.ensureIsValid();
  }

  private ensureIsValid(): void {
    this.ensureDoesNotExceedMaxLength();
    this.ensureDoesNotGoBelowMinLength();
  }

  private ensureDoesNotExceedMaxLength(): void {
    if (this._value.length > LastName.MAX_LENGTH) {
      throw new LastNameInvalidException(
        `Last name cannot exceed ${LastName.MAX_LENGTH} characters and received ${this._value.length} characters.`,
      );
    }
  }

  private ensureDoesNotGoBelowMinLength(): void {
    if (this._value.length < LastName.MIN_LENGTH) {
      throw new LastNameInvalidException(
        `Last name must be at least ${LastName.MIN_LENGTH} characters and received ${this._value.length} characters.`,
      );
    }
  }
}
