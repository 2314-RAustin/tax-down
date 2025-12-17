import { ICustomerPrimitiveSchema } from '@customer/domain/schemas/customer.primitive-schema';

export class GetCustomerByEmailOutputDto {
  private readonly id: string;
  private readonly names: string[];
  private readonly lastName: string;
  private readonly email: string;
  private readonly phoneNumber: string;
  private readonly createdAt?: Date;
  private readonly updatedAt: Date;
  private readonly archivedAt?: Date | null;

  constructor(root: ICustomerPrimitiveSchema) {
    this.id = root.id;
    this.names = root.names;
    this.lastName = root.lastName;
    this.email = root.email;
    this.phoneNumber = root.phoneNumber;
    this.createdAt = root.createdAt;
    this.updatedAt = root.updatedAt;
    this.archivedAt = root.archivedAt;
  }
}
