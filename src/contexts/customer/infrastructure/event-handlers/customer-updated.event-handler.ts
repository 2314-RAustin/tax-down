import { CustomerUpdatedEvent } from '@customer/domain/events/customer-updated.event';
import { Logger } from '@nestjs/common';
import { EventsHandler, IEventHandler } from '@nestjs/cqrs';

@EventsHandler(CustomerUpdatedEvent)
export class CustomerUpdatedEventHandler implements IEventHandler<CustomerUpdatedEvent> {
  private readonly logger = new Logger(CustomerUpdatedEventHandler.name);

  handle(event: CustomerUpdatedEvent): void {
    this.logger.log(`Customer updated with ID: ${event.payload.id}, email: ${event.payload.email}`);
  }
}
