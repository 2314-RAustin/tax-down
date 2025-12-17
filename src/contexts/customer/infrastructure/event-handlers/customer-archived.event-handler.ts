import { CustomerArchivedEvent } from '@customer/domain/events/customer-archived.event';
import { Logger } from '@nestjs/common';
import { EventsHandler, IEventHandler } from '@nestjs/cqrs';

@EventsHandler(CustomerArchivedEvent)
export class CustomerArchivedEventHandler implements IEventHandler<CustomerArchivedEvent> {
  private readonly logger = new Logger(CustomerArchivedEventHandler.name);

  handle(event: CustomerArchivedEvent): void {
    this.logger.log(
      `Customer archived with ID: ${event.payload.id}, email: ${event.payload.email}`,
    );
  }
}
