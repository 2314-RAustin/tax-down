import { END_POINT_BASE_CUSTOMER } from '@common/infrastructure/controllers/http/end-points';
import { UpdateCustomerCommand } from '@customer/application/use-cases/commands/update-customer/update-customer.command';
import { Body, Controller, Param, Patch } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { UpdateCustomerInputDto } from './update-customer-input.dto';
import { UpdateCustomerOutputDto } from './update-customer-output.dto';
import { ICustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';
import { ParseUUIDPipe } from '@core/globals/pipes/parse-uuid.pipe';

@Controller(END_POINT_BASE_CUSTOMER)
export class UpdateCustomerController {
  constructor(private readonly commandBus: CommandBus) {}

  @Patch(':id')
  async updateCustomer(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateCustomerInputDto,
  ): Promise<UpdateCustomerOutputDto> {
    const command = new UpdateCustomerCommand({
      id,
      names: body.names,
      lastName: body.lastName,
      email: body.email,
      phoneNumber: body.phoneNumber,
    });

    const result = await this.commandBus.execute<UpdateCustomerCommand, ICustomerPrimitiveSchema>(
      command,
    );

    return new UpdateCustomerOutputDto(result);
  }
}
