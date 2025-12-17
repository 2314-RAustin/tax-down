import { ICustomerRepositoryContract } from '@customer/domain/contracts/customer-repository.contract';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CustomerEntityTypeORM } from '@customer/infrastructure/persistence/typeorm/entities/customer.typeorm-entity';
import { Repository } from 'typeorm';
import { Customer } from '@customer/domain/models/customer.model';
import { ListCustomerModel } from '@customer/domain/models/list-customer.model';
import { ICustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

@Injectable()
export class CustomerRepositoryTypeOrm implements ICustomerRepositoryContract {
  constructor(
    @InjectRepository(CustomerEntityTypeORM)
    private readonly repository: Repository<CustomerEntityTypeORM>,
  ) {}

  async persist(customer: Customer): Promise<Customer> {
    const primitives = customer.toPrimitives();

    const existingEntity = await this.repository.findOne({
      where: { uuid: primitives.id },
      withDeleted: true,
    });

    let entity: CustomerEntityTypeORM;

    if (existingEntity) {
      if (primitives.names?.length > 0) existingEntity.names = primitives.names;
      if (primitives.lastName) existingEntity.lastName = primitives.lastName;
      if (primitives.email) existingEntity.email = primitives.email;
      if (primitives.phoneNumber) existingEntity.phoneNumber = primitives.phoneNumber;
      if (primitives.availableCredit) existingEntity.availableCredit = primitives.availableCredit;
       existingEntity.archivedAt = primitives.archivedAt || null;
      if (primitives.updatedAt) existingEntity.updatedAt = primitives.updatedAt;
      entity = existingEntity;
    } else {
      entity = this.toEntity(primitives);
    }

    const saved = await this.repository.save(entity);

    return this.toDomain(saved);
  }

  async archive(id: string): Promise<void> {
    await this.repository.softDelete({ uuid: id });
  }

  async unarchive(id: string): Promise<void> {
    await this.repository.restore({ uuid: id });
  }

  async destroy(id: string): Promise<void> {
    await this.repository.delete({ uuid: id });
  }

  async getOneById(id: string, includeArchived: boolean = false): Promise<Customer | null> {
    const entity = await this.repository.findOne({
      where: { uuid: id },
      withDeleted: includeArchived,
    });

    if (!entity) {
      return null;
    }

    // If not including archived, filter out archived customers
    if (!includeArchived && entity.archivedAt) {
      return null;
    }

    return this.toDomain(entity);
  }

  async getOneByEmail(email: string, includeArchived: boolean = false): Promise<Customer | null> {
    const entity = await this.repository.findOne({
      where: { email },
      withDeleted: includeArchived,
    });

    if (!entity) {
      return null;
    }

    // If not including archived, filter out archived customers
    if (!includeArchived && entity.archivedAt) {
      return null;
    }

    return this.toDomain(entity);
  }

  async listAll(includeArchived: boolean = false): Promise<ListCustomerModel> {
    const entities = await this.repository.find({
      withDeleted: includeArchived,
    });

    const primitives = entities.map((entity) => this.toPrimitives(entity));

    return ListCustomerModel.fromPrimitives({
      items: primitives,
      total: primitives.length,
    });
  }

  async listAllOrderedByAvailableCredit(
    includeArchived: boolean = false,
    order: 'ASC' | 'DESC' = 'DESC',
  ): Promise<ListCustomerModel> {
    const entities = await this.repository.find({
      withDeleted: includeArchived,
      order: { availableCredit: order },
    });

    const primitives = entities.map((entity) => this.toPrimitives(entity));

    return ListCustomerModel.fromPrimitives({
      items: primitives,
      total: primitives.length,
    });
  }

  private toEntity(primitives: ICustomerPrimitiveSchema): CustomerEntityTypeORM {
    const entity = new CustomerEntityTypeORM();
    entity.uuid = primitives.id;
    entity.names = primitives.names;
    entity.lastName = primitives.lastName;
    entity.email = primitives.email;
    entity.phoneNumber = primitives.phoneNumber;
    entity.availableCredit = primitives.availableCredit;

    return entity;
  }

  private toPrimitives(entity: CustomerEntityTypeORM): ICustomerPrimitiveSchema {
    return {
      id: entity.uuid,
      names: entity.names,
      lastName: entity.lastName,
      email: entity.email,
      phoneNumber: entity.phoneNumber,
      availableCredit: entity.availableCredit || 0,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      archivedAt: entity.archivedAt,
    };
  }

  private toDomain(entity: CustomerEntityTypeORM): Customer {
    return Customer.fromPrimitives(this.toPrimitives(entity));
  }
}
