import { IQuery } from '@nestjs/cqrs';

export class ListAllCustomersQuery implements IQuery {
  public readonly includeArchived: boolean;

  constructor(root?: { includeArchived?: boolean }) {
    this.includeArchived = root?.includeArchived ?? false;
  }
}
