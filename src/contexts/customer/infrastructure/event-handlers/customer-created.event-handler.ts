import { CustomerCreatedEvent } from '@customer/domain/events/customer-created.event';
import { Logger } from '@nestjs/common';
import { EventsHandler, IEventHandler } from '@nestjs/cqrs';

@EventsHandler(CustomerCreatedEvent)
export class CustomerCreatedEventHandler implements IEventHandler<CustomerCreatedEvent> {
  private readonly logger = new Logger(CustomerCreatedEventHandler.name);

  handle(event: CustomerCreatedEvent): void {
    this.logger.log(`Customer created with email: ${event.payload.email}`);
  }
}
