import { END_POINT_BASE_CUSTOMER } from '@common/infrastructure/controllers/http/end-points';
import { GetCustomerByIdQuery } from '@customer/application/use-cases/queries/get-customer-by-id/get-customer-by-id.query';
import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { GetCustomerByIdOutputDto } from './get-customer-by-id-output.dto';
import { ICustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';
import { ParseUUIDPipe } from '@core/globals';

@Controller(END_POINT_BASE_CUSTOMER)
export class GetCustomerByIdController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get(':id')
  async getCustomerById(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('includeArchived') includeArchived?: string,
  ): Promise<GetCustomerByIdOutputDto> {
    const query = new GetCustomerByIdQuery({
      id,
      includeArchived: includeArchived === 'true',
    });

    const result = await this.queryBus.execute<
      GetCustomerByIdQuery,
      ICustomerPrimitiveSchema | null
    >(query);

    if (!result) {
      throw new NotFoundException(`Customer with ID ${id} not found`);
    }

    return new GetCustomerByIdOutputDto(result);
  }
}
