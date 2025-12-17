import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UnarchiveCustomerCommand } from '@customer/application/use-cases/commands/unarchive-customer/unarchive-customer.command';
import type { ICustomerRepositoryContract } from '@customer/domain/contracts/customer-repository.contract';
import { INJ_TOKEN_CUSTOMER_REPOSITORY } from '@customer/domain/contracts/customer-repository.contract';
import { Inject } from '@nestjs/common';
import { Customer } from '@customer/domain/models/customer.model';
import { ICustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

@CommandHandler(UnarchiveCustomerCommand)
export class UnarchiveCustomerUseCase implements ICommandHandler<UnarchiveCustomerCommand> {
  constructor(
    @Inject(INJ_TOKEN_CUSTOMER_REPOSITORY)
    private readonly repository: ICustomerRepositoryContract,
  ) {}

  async execute(command: UnarchiveCustomerCommand): Promise<ICustomerPrimitiveSchema> {
    const existingCustomer = await this.repository.getOneById(command.id, true);

    const unarchivedCustomer = Customer.unarchive(existingCustomer);

    await this.repository.persist(unarchivedCustomer);

    unarchivedCustomer.commit();

    return unarchivedCustomer.toPrimitives();
  }
}
