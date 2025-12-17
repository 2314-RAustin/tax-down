import { StringValueObject } from '@common/domain/value-object/types/string-value-object';
import { NameInvalidException } from '@customer/domain/exceptions/name-invalid.exception';

export class Name extends StringValueObject {
  public static readonly MAX_LENGTH = 100;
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
    if (this._value.length > Name.MAX_LENGTH) {
      throw new NameInvalidException(
        `Name cannot exceed ${Name.MAX_LENGTH} characters and received ${this._value.length} characters.`,
      );
    }
  }

  private ensureDoesNotGoBelowMinLength(): void {
    if (this._value.length < Name.MIN_LENGTH) {
      throw new NameInvalidException(
        `Name must be at least ${Name.MIN_LENGTH} characters and received ${this._value.length} characters.`,
      );
    }
  }

  public static fromMultiple(names: string[]): Name[] {
    return names.map((name) => new Name(name));
  }
}
