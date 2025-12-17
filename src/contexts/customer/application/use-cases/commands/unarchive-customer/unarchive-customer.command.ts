import { ICommand } from '@nestjs/cqrs';

export class UnarchiveCustomerCommand implements ICommand {
  public readonly id: string;

  constructor(root: UnarchiveCustomerCommand) {
    this.id = root.id;
  }
}
