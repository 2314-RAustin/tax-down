import { ICommand } from '@nestjs/cqrs';

export class SetCustomerAvailableCreditCommand implements ICommand {
  constructor(
    public readonly id: string,
    public readonly availableCredit: number,
  ) {}
}
