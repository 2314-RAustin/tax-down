import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import { DestroyCustomerCommand } from '@customer/application/use-cases/commands/destroy-customer/destroy-customer.command';
import type { ICustomerRepositoryContract } from '@customer/domain/contracts/customer-repository.contract';
import { INJ_TOKEN_CUSTOMER_REPOSITORY } from '@customer/domain/contracts/customer-repository.contract';
import { Inject } from '@nestjs/common';
import { Customer } from '@customer/domain/models/customer.model';

@CommandHandler(DestroyCustomerCommand)
export class DestroyCustomerUseCase implements ICommandHandler<DestroyCustomerCommand> {
  constructor(
    private readonly publisher: EventPublisher,
    @Inject(INJ_TOKEN_CUSTOMER_REPOSITORY)
    private readonly repository: ICustomerRepositoryContract,
  ) {}

  async execute(command: DestroyCustomerCommand): Promise<void> {
     const existingCustomer = await this.repository.getOneById(command.id, true);

    const destroyedCustomer = Customer.destroy(existingCustomer);

    await this.repository.destroy(command.id);

    destroyedCustomer.commit();
  }
}
