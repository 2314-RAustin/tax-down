import { ICommand } from '@nestjs/cqrs';

export class UpdateCustomerCommand implements ICommand {
  public readonly id: string;
  public readonly names?: string[];
  public readonly lastName?: string;
  public readonly email?: string;
  public readonly phoneNumber?: string;

  constructor(root: UpdateCustomerCommand) {
    this.id = root.id;
    this.names = root.names;
    this.lastName = root.lastName;
    this.email = root.email;
    this.phoneNumber = root.phoneNumber;
  }
}
