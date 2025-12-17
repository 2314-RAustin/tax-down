/* eslint-disable @typescript-eslint/no-unsafe-return */
import { ICreateCustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';
import { faker } from '@faker-js/faker';

export type CreateCustomerObjectMotherType = Omit<
  ICreateCustomerPrimitiveSchema,
  'id' | 'createdAt' | 'updatedAt' | 'archivedAt'
>;

export class CreateCustomerObjectMother {
  private static randomEmail(): string {
    return faker.internet.email({ provider: 'example.com' }).toLowerCase();
  }

  private static randomName(): string {
    return faker.person.firstName();
  }

  private static randomLastName(): string {
    return faker.person.lastName();
  }

  private static randomPhoneNumber(): string {
    // Generate Spanish format: +34 followed by 9 digits
    const areaCode = faker.number.int({ min: 600, max: 999 });
    const firstPart = faker.number.int({ min: 100, max: 999 });
    const secondPart = faker.number.int({ min: 100, max: 999 });
    return `+34 ${areaCode} ${firstPart} ${secondPart}`;
  }

  static create(
    override?: Partial<CreateCustomerObjectMotherType>,
  ): CreateCustomerObjectMotherType {
    const firstName = this.randomName();
    let secondName = this.randomName();
    while (secondName === firstName) {
      secondName = this.randomName();
    }

    return {
      names: [firstName, secondName],
      lastName: this.randomLastName(),
      email: this.randomEmail(),
      phoneNumber: this.randomPhoneNumber(),
      ...override,
    };
  }

  static createWithSingleName(
    override?: Partial<CreateCustomerObjectMotherType>,
  ): CreateCustomerObjectMotherType {
    return this.create({
      names: [this.randomName()],
      ...override,
    });
  }

  static createWithMultipleNames(
    count: number = 3,
    override?: Partial<CreateCustomerObjectMotherType>,
  ): CreateCustomerObjectMotherType {
    const names = Array.from({ length: count }, () => this.randomName());
    return this.create({
      names,
      ...override,
    });
  }

  static createWithInvalidEmail(
    override?: Partial<CreateCustomerObjectMotherType>,
  ): CreateCustomerObjectMotherType {
    return this.create({
      email: 'invalid-email-format',
      ...override,
    });
  }

  static createWithInvalidPhoneNumber(
    override?: Partial<CreateCustomerObjectMotherType>,
  ): CreateCustomerObjectMotherType {
    return this.create({
      phoneNumber: '123',
      ...override,
    });
  }

  static createWithEmptyNames(
    override?: Partial<CreateCustomerObjectMotherType>,
  ): CreateCustomerObjectMotherType {
    return this.create({
      names: [],
      ...override,
    });
  }

  static createWithSpecificData(
    data: CreateCustomerObjectMotherType,
  ): CreateCustomerObjectMotherType {
    return data;
  }

  static createBatch(
    count: number,
    override?: Partial<CreateCustomerObjectMotherType>,
  ): CreateCustomerObjectMotherType[] {
    return Array.from({ length: count }, () => this.create(override));
  }
}
