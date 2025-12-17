import { ICustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

export class CustomerCreatedEvent {
  public static readonly EVENT_NAME = 'customer.created';

  constructor(public readonly payload: ICustomerPrimitiveSchema) {}
}
