import { ICustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

export class CustomerUpdatedEvent {
  public static readonly EVENT_NAME = 'customer.updated';

  constructor(public readonly payload: ICustomerPrimitiveSchema) {}
}
