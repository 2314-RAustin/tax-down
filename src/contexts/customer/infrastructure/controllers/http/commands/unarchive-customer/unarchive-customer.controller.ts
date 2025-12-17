import { END_POINT_BASE_CUSTOMER } from '@common/infrastructure/controllers/http/end-points';
import { UnarchiveCustomerCommand } from '@customer/application/use-cases/commands/unarchive-customer/unarchive-customer.command';
import { Controller, Param, Patch } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { UnarchiveCustomerOutputDto } from './unarchive-customer-output.dto';
import { ICustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';
import { ParseUUIDPipe } from '@core/globals/pipes/parse-uuid.pipe';

@Controller(END_POINT_BASE_CUSTOMER)
export class UnarchiveCustomerController {
  constructor(private readonly commandBus: CommandBus) {}

  @Patch(':id/unarchive')
  async unarchiveCustomer(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<UnarchiveCustomerOutputDto> {
    const command = new UnarchiveCustomerCommand({
      id,
    });

    const result = await this.commandBus.execute<
      UnarchiveCustomerCommand,
      ICustomerPrimitiveSchema
    >(command);

    return new UnarchiveCustomerOutputDto(result);
  }
}
