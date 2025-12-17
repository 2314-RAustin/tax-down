import { AggregateRoot } from '@nestjs/cqrs';
import { ICustomerVOSchema } from '@customer/domain/schemas/customer.vo-schema';
import {
  ICreateCustomerPrimitiveSchema,
  ICustomerPrimitiveSchema,
  IPartialCustomerPrimitiveSchema,
} from '@customer/domain/schemas/customer.primitive-schema';
import { Id } from '@customer/domain/value-objects/customer-id.vo';
import { Name } from '@customer/domain/value-objects/customer-name.vo';
import { LastName } from '@customer/domain/value-objects/customer-last-name.vo';
import { Email } from '@customer/domain/value-objects/customer-email.vo';
import { PhoneNumber } from '@customer/domain/value-objects/customer-phone-number.vo';
import { AvailableCredit } from '@customer/domain/value-objects/customer-available-credit.vo';
import { CustomerCreatedEvent } from '@customer/domain/events/customer-created.event';
import { CustomerUpdatedEvent } from '@customer/domain/events/customer-updated.event';
import { CustomerArchivedEvent } from '@customer/domain/events/customer-archived.event';
import { CustomerDestroyedEvent } from '@customer/domain/events/customer-destroyed.event';
import InvalidOperationDomainException from '@common/domain/exceptions/invalid-operation.exception';
import UpdatedAt from '@common/domain/value-object/compounds/updated-at.vo';
import CreatedAt from '@common/domain/value-object/compounds/created-at.vo';
import ArchivedAt from '@common/domain/value-object/compounds/archived-at.vo';
import ResourceNotFoundDomainException from '@common/domain/exceptions/resource-not-found.exception';
import { CustomerCreditModifiedEvent } from '../events/customer-credit-modified.event';

export class Customer extends AggregateRoot {
  private readonly _entityRoot: ICustomerVOSchema;

  constructor(vos: ICustomerVOSchema) {
    super();
    this._entityRoot = {} as ICustomerVOSchema;
    this.hydrate(vos);
  }

  get id(): Id {
    return this._entityRoot.id;
  }

  get names(): Name[] {
    return this._entityRoot.names;
  }

  get lastName(): LastName {
    return this._entityRoot.lastName;
  }

  get email(): Email {
    return this._entityRoot.email;
  }

  get phoneNumber(): PhoneNumber {
    return this._entityRoot.phoneNumber;
  }

  get createdAt(): CreatedAt {
    return this._entityRoot.createdAt;
  }

  get updatedAt(): UpdatedAt {
    return this._entityRoot.updatedAt;
  }

  get archivedAt(): ArchivedAt | undefined | null {
    return this._entityRoot.archivedAt;
  }

  get availableCredit(): AvailableCredit {
    return this._entityRoot.availableCredit;
  }

  private hydrate(vos: ICustomerVOSchema): this {
    this._entityRoot.id = vos.id;
    this._entityRoot.names = vos.names;
    this._entityRoot.lastName = vos.lastName;
    this._entityRoot.email = vos.email;
    this._entityRoot.phoneNumber = vos.phoneNumber;
    this._entityRoot.availableCredit = vos.availableCredit;

    if (vos.createdAt) {
      this._entityRoot.createdAt = vos.createdAt;
    }

    if (vos.updatedAt) {
      this._entityRoot.updatedAt = vos.updatedAt;
    }

    if (vos.archivedAt) {
      this._entityRoot.archivedAt = vos.archivedAt;
    }

    return this;
  }

  public static fromPrimitives(primitives: ICustomerPrimitiveSchema): Customer {
    return new Customer({
      id: new Id(primitives.id),
      names: Name.fromMultiple(primitives.names),
      lastName: new LastName(primitives.lastName),
      email: new Email(primitives.email),
      phoneNumber: new PhoneNumber(primitives.phoneNumber),
      availableCredit: new AvailableCredit(primitives.availableCredit),
      createdAt: new CreatedAt(primitives.createdAt),
      updatedAt: new UpdatedAt(primitives.updatedAt),
      archivedAt: primitives.archivedAt ? new ArchivedAt(primitives.archivedAt) : null,
    });
  }

  public toPrimitives(): ICustomerPrimitiveSchema {
    return {
      id: this._entityRoot.id._value,
      names: this._entityRoot.names.map((name) => name._value),
      lastName: this._entityRoot.lastName._value,
      email: this._entityRoot.email._value,
      phoneNumber: this._entityRoot.phoneNumber._value,
      availableCredit: this._entityRoot.availableCredit._value,
      createdAt: this._entityRoot.createdAt?._value,
      updatedAt: this._entityRoot.updatedAt?._value,
      archivedAt: this._entityRoot.archivedAt?._value ?? null,
    };
  }

  //Domain service methods
  public static create(primitives: ICreateCustomerPrimitiveSchema): Customer {
    if (!primitives.names || primitives.names.length === 0) {
      throw new InvalidOperationDomainException('A customer must have at least one name.');
    }

    const now = new Date();
    const customer = Customer.fromPrimitives({
      id: primitives.id,
      names: primitives.names,
      lastName: primitives.lastName,
      email: primitives.email,
      phoneNumber: primitives.phoneNumber,
      availableCredit: 0,
      createdAt: now,
      updatedAt: now,
      archivedAt: null,
    });

    customer.apply(new CustomerCreatedEvent(customer.toPrimitives()));

    return customer;
  }

  public static update(
    customer?: Customer | null,
    newData?: IPartialCustomerPrimitiveSchema,
  ): Customer {
    if (!customer) {
      throw new ResourceNotFoundDomainException('Customer not found for updating.');
    }

    if (!newData) {
      throw new InvalidOperationDomainException('No data provided for updating the customer.');
    }

    if (customer._entityRoot.archivedAt) {
      throw new InvalidOperationDomainException(
        'Cannot update an archived customer. Unarchive it first.',
      );
    }

    const hasDataToUpdate =
      (newData.names && newData.names.length > 0) ||
      newData.lastName ||
      newData.email ||
      newData.phoneNumber;

    if (!hasDataToUpdate) {
      throw new InvalidOperationDomainException(
        'At least one field must be provided for updating the customer.',
      );
    }

    if (newData.names?.length === 0) {
      throw new InvalidOperationDomainException('A customer must have at least one name.');
    }

    if (newData.names && newData.names.length > 0) {
      customer._entityRoot.names = Name.fromMultiple(newData.names);
    }

    if (newData.lastName) {
      customer._entityRoot.lastName = new LastName(newData.lastName);
    }

    if (newData.email) {
      customer._entityRoot.email = new Email(newData.email);
    }

    if (newData.phoneNumber) {
      customer._entityRoot.phoneNumber = new PhoneNumber(newData.phoneNumber);
    }

    customer._entityRoot.updatedAt = new UpdatedAt(new Date());

    customer.apply(new CustomerUpdatedEvent(customer.toPrimitives()));

    return customer;
  }

  public static archive(customer?: Customer | null): Customer {
    if (!customer) {
      throw new ResourceNotFoundDomainException('Customer not found for archiving.');
    }

    if (customer._entityRoot.archivedAt) {
      throw new InvalidOperationDomainException('Customer is already archived.');
    }

    const now = new Date();
    customer._entityRoot.archivedAt = new ArchivedAt(now);
    customer._entityRoot.updatedAt = new UpdatedAt(now);

    customer.apply(new CustomerArchivedEvent(customer.toPrimitives()));

    return customer;
  }

  public static unarchive(customer?: Customer | null): Customer {
    if (!customer) {
      throw new ResourceNotFoundDomainException('Customer not found for unarchiving.');
    }

    if (!customer._entityRoot.archivedAt) {
      throw new InvalidOperationDomainException('Customer is not archived.');
    }

    customer._entityRoot.archivedAt = null;
    customer._entityRoot.updatedAt = new UpdatedAt(new Date());

    customer.apply(new CustomerUpdatedEvent(customer.toPrimitives()));

    return customer;
  }

  public static destroy(customer?: Customer | null): Customer {
    if (!customer) {
      throw new ResourceNotFoundDomainException('Customer not found for destruction.');
    }

    if (!customer._entityRoot.archivedAt) {
      throw new InvalidOperationDomainException(
        'Cannot destroy a customer that is not archived. Archive it first.',
      );
    }

    customer.apply(new CustomerDestroyedEvent(customer.toPrimitives()));

    return customer;
  }

  public isArchived(): boolean {
    return this._entityRoot.archivedAt !== undefined && this._entityRoot.archivedAt !== null;
  }

  public isActive(): boolean {
    return !this.isArchived();
  }

  public static setAvailableCredit(customer?: Customer | null, credit?: number): Customer {
    if (!customer) {
      throw new ResourceNotFoundDomainException('Customer not found for setting available credit.');
    }

    if (credit === undefined || credit === null) {
      throw new InvalidOperationDomainException('Credit value must be provided.');
    }

    const previousCredit = customer._entityRoot.availableCredit._value;
    customer._entityRoot.availableCredit = new AvailableCredit(credit);
    customer._entityRoot.updatedAt = new UpdatedAt(new Date());

    customer.apply(
      new CustomerCreditModifiedEvent({
        customerId: customer.id._value,
        previousCredit: previousCredit,
        newCredit: credit,
      }),
    );

    return customer;
  }
}
