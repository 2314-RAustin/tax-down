import { ICustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

export class CustomerUnarchivedEvent {
  public static readonly EVENT_NAME = 'customer.unarchived';

  constructor(public readonly payload: ICustomerPrimitiveSchema) {}
}
