import { IListCustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

export class ListAllCustomersOutputDto {
  private readonly items: IListCustomerPrimitiveSchema['items'];
  private readonly total: number;

  constructor(root: IListCustomerPrimitiveSchema) {
    this.items = root.items;
    this.total = root.total;
  }
}
