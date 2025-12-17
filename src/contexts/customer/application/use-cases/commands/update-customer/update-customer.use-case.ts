import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import { UpdateCustomerCommand } from '@customer/application/use-cases/commands/update-customer/update-customer.command';
import type { ICustomerRepositoryContract } from '@customer/domain/contracts/customer-repository.contract';
import { INJ_TOKEN_CUSTOMER_REPOSITORY } from '@customer/domain/contracts/customer-repository.contract';
import { Inject } from '@nestjs/common';
import { Customer } from '@customer/domain/models/customer.model';
import { ICustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

@CommandHandler(UpdateCustomerCommand)
export class UpdateCustomerUseCase implements ICommandHandler<UpdateCustomerCommand> {
  constructor(
    private readonly publisher: EventPublisher,
    @Inject(INJ_TOKEN_CUSTOMER_REPOSITORY)
    private readonly repository: ICustomerRepositoryContract,
  ) {}

  async execute(command: UpdateCustomerCommand): Promise<ICustomerPrimitiveSchema> {
     const existingCustomer = await this.repository.getOneById(command.id, true);

    const updatedCustomer = Customer.update(existingCustomer, {
      id: command.id,
      names: command.names,
      lastName: command.lastName,
      email: command.email,
      phoneNumber: command.phoneNumber,
    });

    await this.repository.persist(updatedCustomer);

    updatedCustomer.commit();

    return updatedCustomer.toPrimitives();
  }
}
