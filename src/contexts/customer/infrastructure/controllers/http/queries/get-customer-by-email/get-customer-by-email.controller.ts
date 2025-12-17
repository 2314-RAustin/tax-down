import { END_POINT_BASE_CUSTOMER } from '@common/infrastructure/controllers/http/end-points';
import { GetCustomerByEmailQuery } from '@customer/application/use-cases/queries/get-customer-by-email/get-customer-by-email.query';
import { Controller, Get, NotFoundException, Query } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { GetCustomerByEmailOutputDto } from './get-customer-by-email-output.dto';
import { ICustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

@Controller(END_POINT_BASE_CUSTOMER)
export class GetCustomerByEmailController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get('by-email')
  async getCustomerByEmail(
    @Query('email') email: string,
    @Query('includeArchived') includeArchived?: string,
  ): Promise<GetCustomerByEmailOutputDto> {
    if (!email) {
      throw new NotFoundException('Email query parameter is required');
    }

    const query = new GetCustomerByEmailQuery({
      email,
      includeArchived: includeArchived === 'true',
    });

    const result = await this.queryBus.execute<
      GetCustomerByEmailQuery,
      ICustomerPrimitiveSchema | null
    >(query);

    if (!result) {
      throw new NotFoundException(`Customer with email ${email} not found`);
    }

    return new GetCustomerByEmailOutputDto(result);
  }
}
