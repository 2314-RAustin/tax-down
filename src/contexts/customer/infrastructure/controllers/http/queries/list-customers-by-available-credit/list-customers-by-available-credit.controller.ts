import { END_POINT_BASE_CUSTOMER } from '@common/infrastructure/controllers/http/end-points';
import { Controller, Get, Query } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ListCustomersByAvailableCreditQuery } from '@customer/application/use-cases/queries/list-customers-by-available-credit/list-customers-by-available-credit.query';
import { IListCustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';
import { ListCustomersByAvailableCreditOutputDto } from './list-customers-by-available-credit-output.dto';

@Controller(END_POINT_BASE_CUSTOMER)
export class ListCustomersByAvailableCreditController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get('by-available-credit')
  async listByAvailableCredit(
    @Query('includeArchived') includeArchived?: string,
    @Query('order') order?: string,
  ): Promise<ListCustomersByAvailableCreditOutputDto> {
    const normalizedOrder = (order || 'DESC').toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    const query = new ListCustomersByAvailableCreditQuery({
      includeArchived: includeArchived === 'true',
      order: normalizedOrder,
    });

    const result = await this.queryBus.execute<
      ListCustomersByAvailableCreditQuery,
      IListCustomerPrimitiveSchema
    >(query);

    return new ListCustomersByAvailableCreditOutputDto(result);
  }
}
