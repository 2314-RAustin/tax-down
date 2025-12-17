import { IListCustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

export class ListCustomersByAvailableCreditOutputDto {
  readonly items: IListCustomerPrimitiveSchema['items'];
  readonly total: number;

  constructor(root: IListCustomerPrimitiveSchema) {
    this.items = root.items;
    this.total = root.total;
  }
}
