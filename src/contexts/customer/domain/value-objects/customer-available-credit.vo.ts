import InvalidOperationDomainException from '@common/domain/exceptions/invalid-operation.exception';
import { NumberValueObject } from '@common/domain/value-object/types/number-value-object';

export class AvailableCredit extends NumberValueObject {
  public static readonly MIN_VALUE = 0;

  constructor(value: number) {
    super(value);
    this.ensureIsValid();
  }

  private ensureIsValid(): void {
    if (this._value < AvailableCredit.MIN_VALUE) {
      throw new InvalidOperationDomainException(
        `Available credit cannot be negative. Received: ${this._value}`,
      );
    }
  }
}
