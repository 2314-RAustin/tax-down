import { CustomerUnarchivedEvent } from '@customer/domain/events/customer-unarchived.event';
import { Logger } from '@nestjs/common';
import { EventsHandler, IEventHandler } from '@nestjs/cqrs';

@EventsHandler(CustomerUnarchivedEvent)
export class CustomerUnarchivedEventHandler implements IEventHandler<CustomerUnarchivedEvent> {
  private readonly logger = new Logger(CustomerUnarchivedEventHandler.name);

  handle(event: CustomerUnarchivedEvent): void {
    this.logger.log(
      `Customer unarchived with ID: ${event.payload.id}, email: ${event.payload.email}`,
    );
  }
}
