import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import type { ICustomerRepositoryContract } from '@customer/domain/contracts/customer-repository.contract';
import { INJ_TOKEN_CUSTOMER_REPOSITORY } from '@customer/domain/contracts/customer-repository.contract';
import { SetCustomerAvailableCreditCommand } from './set-customer-available-credit.command';
import { Customer } from '@customer/domain/models/customer.model';
import { ICustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

@CommandHandler(SetCustomerAvailableCreditCommand)
export class SetCustomerAvailableCreditUseCase implements ICommandHandler<
  SetCustomerAvailableCreditCommand,
  ICustomerPrimitiveSchema
> {
  constructor(
    @Inject(INJ_TOKEN_CUSTOMER_REPOSITORY)
    private readonly repository: ICustomerRepositoryContract,
  ) {}

  async execute(command: SetCustomerAvailableCreditCommand): Promise<ICustomerPrimitiveSchema> {
    const customer = await this.repository.getOneById(command.id);
    const updatedCustomer = Customer.setAvailableCredit(customer, command.availableCredit);

    await this.repository.persist(updatedCustomer);

    return updatedCustomer.toPrimitives();
  }
}
