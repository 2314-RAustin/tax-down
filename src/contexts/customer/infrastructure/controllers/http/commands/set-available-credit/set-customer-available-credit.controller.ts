import { Controller, Patch, Param, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { SetCustomerAvailableCreditCommand } from '@customer/application/use-cases/commands/set-available-credit/set-customer-available-credit.command';
import { ParseUUIDPipe } from '@core/globals/pipes/parse-uuid.pipe';
import { SetAvailableCreditInputDto } from './set-available-credit-input.dto';
import { SetAvailableCreditOutputDto } from './set-available-credit-output.dto';
import { ICustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

@Controller('customers')
export class SetCustomerAvailableCreditController {
  constructor(private readonly commandBus: CommandBus) {}

  @Patch(':id/available-credit')
  @HttpCode(HttpStatus.OK)
  async setAvailableCredit(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SetAvailableCreditInputDto,
  ): Promise<SetAvailableCreditOutputDto> {
    const command = new SetCustomerAvailableCreditCommand(id, dto.availableCredit);

    const result = await this.commandBus.execute<
      SetCustomerAvailableCreditCommand,
      ICustomerPrimitiveSchema
    >(command);

    return new SetAvailableCreditOutputDto(result);
  }
}
