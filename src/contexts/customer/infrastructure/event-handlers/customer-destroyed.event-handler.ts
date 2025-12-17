import { CustomerDestroyedEvent } from '@customer/domain/events/customer-destroyed.event';
import { Logger } from '@nestjs/common';
import { EventsHandler, IEventHandler } from '@nestjs/cqrs';

@EventsHandler(CustomerDestroyedEvent)
export class CustomerDestroyedEventHandler implements IEventHandler<CustomerDestroyedEvent> {
  private readonly logger = new Logger(CustomerDestroyedEventHandler.name);

  handle(event: CustomerDestroyedEvent): void {
    this.logger.log(
      `Customer destroyed with ID: ${event.payload.id}, email: ${event.payload.email}`,
    );
  }
}
