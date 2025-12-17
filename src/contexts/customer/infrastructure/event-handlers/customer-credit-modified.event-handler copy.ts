import { CustomerCreditModifiedEvent } from '@customer/domain/events/customer-credit-modified.event';
import { Logger } from '@nestjs/common';
import { EventsHandler, IEventHandler } from '@nestjs/cqrs';

@EventsHandler(CustomerCreditModifiedEvent)
export class CustomerCreditModifiedEventHandler implements IEventHandler<CustomerCreditModifiedEvent> {
  private readonly logger = new Logger(CustomerCreditModifiedEventHandler.name);

  handle(event: CustomerCreditModifiedEvent): void {
    this.logger.log(`Customer updated with ID: ${event.payload.customerId}`);
    this.logger.log(
      `Credit changed from ${event.payload.previousCredit} to ${event.payload.newCredit}`,
    );
  }
}
