import { END_POINT_BASE_CUSTOMER } from '@common/infrastructure/controllers/http/end-points';
import { ArchiveCustomerCommand } from '@customer/application/use-cases/commands/archive-customer/archive-customer.command';
import { Controller, Param, Patch } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { ArchiveCustomerOutputDto } from './archive-customer-output.dto';
import { ICustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';
import { ParseUUIDPipe } from '@core/globals/pipes/parse-uuid.pipe';

@Controller(END_POINT_BASE_CUSTOMER)
export class ArchiveCustomerController {
  constructor(private readonly commandBus: CommandBus) {}

  @Patch(':id/archive')
  async archiveCustomer(@Param('id', ParseUUIDPipe) id: string): Promise<ArchiveCustomerOutputDto> {
    const command = new ArchiveCustomerCommand({
      id,
    });

    const result = await this.commandBus.execute<ArchiveCustomerCommand, ICustomerPrimitiveSchema>(
      command,
    );

    return new ArchiveCustomerOutputDto(result);
  }
}
