import { IQuery } from '@nestjs/cqrs';

export class GetCustomerByIdQuery implements IQuery {
  public readonly id: string;
  public readonly includeArchived: boolean;

  constructor(root: GetCustomerByIdQuery) {
    this.id = root.id;
    this.includeArchived = root.includeArchived ?? false;
  }
}
