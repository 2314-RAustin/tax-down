import { IQuery } from '@nestjs/cqrs';

export class ListCustomersByAvailableCreditQuery implements IQuery {
  public readonly includeArchived: boolean;
  public readonly order: 'ASC' | 'DESC';

  constructor(root?: { includeArchived?: boolean; order?: 'ASC' | 'DESC' }) {
    this.includeArchived = root?.includeArchived ?? false;
    this.order = root?.order ?? 'DESC';
  }
}
