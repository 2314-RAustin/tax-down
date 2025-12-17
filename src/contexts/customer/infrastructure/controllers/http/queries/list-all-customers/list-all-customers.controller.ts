import { END_POINT_BASE_CUSTOMER } from '@common/infrastructure/controllers/http/end-points';
import { ListAllCustomersQuery } from '@customer/application/use-cases/queries/list-all-customers/list-all-customers.query';
import { Controller, Get, Query } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ListAllCustomersOutputDto } from './list-all-customers-output.dto';
import { IListCustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

@Controller(END_POINT_BASE_CUSTOMER)
export class ListAllCustomersController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get()
  async listAllCustomers(
    @Query('includeArchived') includeArchived?: string,
  ): Promise<ListAllCustomersOutputDto> {
    const query = new ListAllCustomersQuery({
      includeArchived: includeArchived === 'true',
    });

    const result = await this.queryBus.execute<ListAllCustomersQuery, IListCustomerPrimitiveSchema>(
      query,
    );

    return new ListAllCustomersOutputDto(result);
  }
}
