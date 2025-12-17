import { Customer } from '@customer/domain/models/customer.model';
import {
  ICustomerPrimitiveSchema,
  IListCustomerPrimitiveSchema,
} from '@customer/domain/schemas/customer.primitive-schema';

export class ListCustomerModel {
  private readonly _items: Customer[];
  private _total: number;

  constructor(listCustomer?: IListCustomerPrimitiveSchema) {
    this._items = [];
    this._total = 0;

    if (!listCustomer) {
      return;
    }

    this.hydrate(listCustomer.items);
  }

  private hydrate(customers: ICustomerPrimitiveSchema[]): void {
    this.setItems(customers);
  }

  private setItems(customers: ICustomerPrimitiveSchema[]): void {
    customers.forEach((customer): void => {
      this.addItemFromPrimitives(customer);
    });
  }

  private addItemFromPrimitives(primitives: ICustomerPrimitiveSchema): void {
    this._items.push(Customer.fromPrimitives(primitives));
    this.incrementTotal();
  }

  private incrementTotal(): void {
    this._total += 1;
  }

  public add(customer: Customer): void {
    this.addItemFromModel(customer);
  }

  private addItemFromModel(customer: Customer): void {
    this._items.push(customer);
    this.incrementTotal();
  }

  public removeItemBy(idx: number): void {
    this._items.splice(idx, 1);
    this.decrementTotal();
  }

  private decrementTotal(): void {
    this._total -= 1;
  }

  public get getItemsPrimitive(): ICustomerPrimitiveSchema[] {
    return this._items.map((customer) => customer.toPrimitives());
  }

  public getItemsModel(): Customer[] {
    return this._items;
  }

  public get total(): number {
    return this._total;
  }

  public toPrimitives(): IListCustomerPrimitiveSchema {
    return {
      items: this.getItemsPrimitive,
      total: this._total,
    };
  }

  public static fromPrimitives(primitives: IListCustomerPrimitiveSchema): ListCustomerModel {
    return new ListCustomerModel(primitives);
  }
}
