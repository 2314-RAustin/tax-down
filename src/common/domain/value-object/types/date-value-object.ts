import InvalidOperationDomainException from '@common/domain/exceptions/invalid-operation.exception';
import { ValueObject } from '@common/domain/value-object/types/value-object';

export abstract class DateValueObject extends ValueObject<Date> {
  constructor(value: Date) {
    super(value);
    this.ensureIsDate();
  }

  private isValid(): boolean {
    return this._value instanceof Date;
  }

  ensureIsDate(): boolean {
    if (!this.isValid()) {
      throw new InvalidOperationDomainException('Invalid date');
    }

    return true;
  }
}
