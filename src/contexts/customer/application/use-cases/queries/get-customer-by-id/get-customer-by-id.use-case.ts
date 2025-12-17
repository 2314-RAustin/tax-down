import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetCustomerByIdQuery } from '@customer/application/use-cases/queries/get-customer-by-id/get-customer-by-id.query';
import type { ICustomerRepositoryContract } from '@customer/domain/contracts/customer-repository.contract';
import { INJ_TOKEN_CUSTOMER_REPOSITORY } from '@customer/domain/contracts/customer-repository.contract';
import { Inject } from '@nestjs/common';
import { ICustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

@QueryHandler(GetCustomerByIdQuery)
export class GetCustomerByIdUseCase implements IQueryHandler<GetCustomerByIdQuery> {
  constructor(
    @Inject(INJ_TOKEN_CUSTOMER_REPOSITORY)
    private readonly repository: ICustomerRepositoryContract,
  ) {}

  async execute(query: GetCustomerByIdQuery): Promise<ICustomerPrimitiveSchema | null> {
    const customer = await this.repository.getOneById(query.id, query.includeArchived);

    return customer?.toPrimitives() || null;
  }
}
