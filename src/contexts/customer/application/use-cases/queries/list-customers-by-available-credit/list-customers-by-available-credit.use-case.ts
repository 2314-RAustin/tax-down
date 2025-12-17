import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ListCustomersByAvailableCreditQuery } from '@customer/application/use-cases/queries/list-customers-by-available-credit/list-customers-by-available-credit.query';
import type { ICustomerRepositoryContract } from '@customer/domain/contracts/customer-repository.contract';
import { INJ_TOKEN_CUSTOMER_REPOSITORY } from '@customer/domain/contracts/customer-repository.contract';
import { Inject } from '@nestjs/common';
import { IListCustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

@QueryHandler(ListCustomersByAvailableCreditQuery)
export class ListCustomersByAvailableCreditUseCase
  implements IQueryHandler<ListCustomersByAvailableCreditQuery>
{
  constructor(
    @Inject(INJ_TOKEN_CUSTOMER_REPOSITORY)
    private readonly repository: ICustomerRepositoryContract,
  ) {}

  async execute(query: ListCustomersByAvailableCreditQuery): Promise<IListCustomerPrimitiveSchema> {
    const customers = await this.repository.listAllOrderedByAvailableCredit(
      query.includeArchived,
      query.order,
    );

    return customers.toPrimitives();
  }
}
