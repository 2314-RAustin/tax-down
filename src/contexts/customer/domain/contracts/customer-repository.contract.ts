import { Customer } from '@customer/domain/models/customer.model';
import { ListCustomerModel } from '../models/list-customer.model';

export const INJ_TOKEN_CUSTOMER_REPOSITORY = Symbol('INJ_TOKEN_CUSTOMER_REPOSITORY');

export interface ICustomerRepositoryContract {
  persist(customer: Customer): Promise<Customer>;
  archive(id: string): Promise<void>;
  unarchive(id: string): Promise<void>;
  destroy(id: string): Promise<void>;
  getOneById(id: string, includeArchived?: boolean): Promise<Customer | null>;
  getOneByEmail(email: string, includeArchived?: boolean): Promise<Customer | null>;
  listAll(includeArchived?: boolean): Promise<ListCustomerModel>;
  listAllOrderedByAvailableCredit(
    includeArchived?: boolean,
    order?: 'ASC' | 'DESC',
  ): Promise<ListCustomerModel>;
}
