import { ICustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

export class CustomerArchivedEvent {
  public static readonly EVENT_NAME = 'customer.archived';

  constructor(public readonly payload: ICustomerPrimitiveSchema) {}
}
