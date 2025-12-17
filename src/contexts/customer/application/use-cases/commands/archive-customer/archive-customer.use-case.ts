import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import { ArchiveCustomerCommand } from '@customer/application/use-cases/commands/archive-customer/archive-customer.command';
import type { ICustomerRepositoryContract } from '@customer/domain/contracts/customer-repository.contract';
import { INJ_TOKEN_CUSTOMER_REPOSITORY } from '@customer/domain/contracts/customer-repository.contract';
import { Inject } from '@nestjs/common';
import { Customer } from '@customer/domain/models/customer.model';
import { ICustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

@CommandHandler(ArchiveCustomerCommand)
export class ArchiveCustomerUseCase implements ICommandHandler<ArchiveCustomerCommand> {
  constructor(
    private readonly publisher: EventPublisher,
    @Inject(INJ_TOKEN_CUSTOMER_REPOSITORY)
    private readonly repository: ICustomerRepositoryContract,
  ) {}

  async execute(command: ArchiveCustomerCommand): Promise<ICustomerPrimitiveSchema> {
     const existingCustomer = await this.repository.getOneById(command.id, true);

    const archivedCustomer = Customer.archive(existingCustomer);

    await this.repository.persist(archivedCustomer);

    archivedCustomer.commit();

    return archivedCustomer.toPrimitives();
  }
}
