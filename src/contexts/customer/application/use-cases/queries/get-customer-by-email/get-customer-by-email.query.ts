import { IQuery } from '@nestjs/cqrs';

export class GetCustomerByEmailQuery implements IQuery {
  public readonly email: string;
  public readonly includeArchived: boolean;

  constructor(root: GetCustomerByEmailQuery) {
    this.email = root.email;
    this.includeArchived = root.includeArchived ?? false;
  }
}
