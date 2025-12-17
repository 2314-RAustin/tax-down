import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ListAllCustomersQuery } from '@customer/application/use-cases/queries/list-all-customers/list-all-customers.query';
import type { ICustomerRepositoryContract } from '@customer/domain/contracts/customer-repository.contract';
import { INJ_TOKEN_CUSTOMER_REPOSITORY } from '@customer/domain/contracts/customer-repository.contract';
import { Inject } from '@nestjs/common';
import { IListCustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

@QueryHandler(ListAllCustomersQuery)
export class ListAllCustomersUseCase implements IQueryHandler<ListAllCustomersQuery> {
  constructor(
    @Inject(INJ_TOKEN_CUSTOMER_REPOSITORY)
    private readonly repository: ICustomerRepositoryContract,
  ) {}

  async execute(query: ListAllCustomersQuery): Promise<IListCustomerPrimitiveSchema> {
    const customers = await this.repository.listAll(query.includeArchived);

    return customers.toPrimitives();
  }
}
