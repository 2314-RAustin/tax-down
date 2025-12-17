import { ICommand } from '@nestjs/cqrs';

export class ArchiveCustomerCommand implements ICommand {
  public readonly id: string;

  constructor(root: ArchiveCustomerCommand) {
    this.id = root.id;
  }
}
