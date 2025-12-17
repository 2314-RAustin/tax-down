import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import { CreateCustomerCommand } from '@customer/application/use-cases/commands/create-customer/create-customer.command';
import type { ICustomerRepositoryContract } from '@customer/domain/contracts/customer-repository.contract';
import { INJ_TOKEN_CUSTOMER_REPOSITORY } from '@customer/domain/contracts/customer-repository.contract';
import { Inject } from '@nestjs/common';
import { Customer } from '@customer/domain/models/customer.model';
import { ICustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';
import BusinessConflictDomainException from '@common/domain/exceptions/business-conflict.exception';

@CommandHandler(CreateCustomerCommand)
export class CreateCustomerUseCase implements ICommandHandler<CreateCustomerCommand> {
  constructor(
    private readonly publisher: EventPublisher,
    @Inject(INJ_TOKEN_CUSTOMER_REPOSITORY)
    private readonly repository: ICustomerRepositoryContract,
  ) {}
  async execute(command: CreateCustomerCommand): Promise<ICustomerPrimitiveSchema> {
    const normalizedEmail = command.email.toLowerCase();

    const existingCustomer = await this.repository.getOneByEmail(normalizedEmail);
    if (existingCustomer) {
      throw new BusinessConflictDomainException(
        `A customer with email ${normalizedEmail} already exists.`,
      );
    }

    const customer = Customer.create({
      id: command.id,
      names: command.names,
      lastName: command.lastName,
      email: normalizedEmail,
      phoneNumber: command.phoneNumber,
    });

    await this.repository.persist(customer);

    customer.commit();

    return customer.toPrimitives();
  }
}
