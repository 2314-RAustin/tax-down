import { ICustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

export class CustomerDestroyedEvent {
  public static readonly EVENT_NAME = 'customer.destroyed';

  constructor(public readonly payload: ICustomerPrimitiveSchema) {}
}
