import { END_POINT_BASE_CUSTOMER } from '@common/infrastructure/controllers/http/end-points';
import { CreateCustomerCommand } from '@customer/application/use-cases/commands/create-customer/create-customer.command';
import { Body, Controller, Post } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { CreateCustomerInputDto } from './create-customer-input.dto';
import { ICustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

@Controller(END_POINT_BASE_CUSTOMER)
export class CreateCustomerController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post()
  async createCustomer(@Body() body: CreateCustomerInputDto): Promise<ICustomerPrimitiveSchema> {
    const uuid = crypto.randomUUID();

    const command = new CreateCustomerCommand({
      id: uuid,
      names: body.names,
      lastName: body.lastName,
      email: body.email,
      phoneNumber: body.phoneNumber,
    });

    const result = await this.commandBus.execute<CreateCustomerCommand, ICustomerPrimitiveSchema>(
      command,
    );

    return result;
  }
}
