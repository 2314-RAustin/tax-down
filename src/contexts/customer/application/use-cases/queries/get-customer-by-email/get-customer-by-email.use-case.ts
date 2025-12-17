import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetCustomerByEmailQuery } from '@customer/application/use-cases/queries/get-customer-by-email/get-customer-by-email.query';
import type { ICustomerRepositoryContract } from '@customer/domain/contracts/customer-repository.contract';
import { INJ_TOKEN_CUSTOMER_REPOSITORY } from '@customer/domain/contracts/customer-repository.contract';
import { Inject } from '@nestjs/common';
import { ICustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

@QueryHandler(GetCustomerByEmailQuery)
export class GetCustomerByEmailUseCase implements IQueryHandler<GetCustomerByEmailQuery> {
  constructor(
    @Inject(INJ_TOKEN_CUSTOMER_REPOSITORY)
    private readonly repository: ICustomerRepositoryContract,
  ) {}

  async execute(query: GetCustomerByEmailQuery): Promise<ICustomerPrimitiveSchema | null> {
    const customer = await this.repository.getOneByEmail(query.email, query.includeArchived);

    return customer?.toPrimitives() || null;
  }
}
