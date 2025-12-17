import { END_POINT_BASE_CUSTOMER } from '@common/infrastructure/controllers/http/end-points';
import { DestroyCustomerCommand } from '@customer/application/use-cases/commands/destroy-customer/destroy-customer.command';
import { Controller, Delete, HttpCode, HttpStatus, Param } from '@nestjs/common';
import { ParseUUIDPipe } from '@core/globals/pipes/parse-uuid.pipe';
import { CommandBus } from '@nestjs/cqrs';

@Controller(END_POINT_BASE_CUSTOMER)
export class DestroyCustomerController {
  constructor(private readonly commandBus: CommandBus) {}

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async destroyCustomer(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    const command = new DestroyCustomerCommand({
      id,
    });

    await this.commandBus.execute<DestroyCustomerCommand, void>(command);
  }
}
