import { ICommand } from '@nestjs/cqrs';

export class DestroyCustomerCommand implements ICommand {
  public readonly id: string;

  constructor(root: DestroyCustomerCommand) {
    this.id = root.id;
  }
}
