import InvalidOperationDomainException from '@common/domain/exceptions/invalid-operation.exception';
import { ValueObject } from '@common/domain/value-object/types/value-object';

export abstract class NumberValueObject extends ValueObject<number> {
  constructor(value: number) {
    super(value);
    this.ensureIsNumber(value);
  }
  isBiggerThan(other: NumberValueObject): boolean {
    return this._value > other._value;
  }

  private ensureIsNumber(value: number): void {
    if (typeof value !== 'number' || Number.isNaN(value)) {
      throw new InvalidOperationDomainException(`Value must be a valid number, received: ${value}`);
    }
  }
}
