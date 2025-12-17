import { TypeormBaseEntity } from '@common/infrastructure/persistence/typeorm/entities/typeorm-base.entity';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Name } from '@customer/domain/value-objects/customer-name.vo';
import { LastName } from '@customer/domain/value-objects/customer-last-name.vo';
import EmailValueObject from '@common/domain/value-object/compounds/email.vo';

@Entity('customers')
export class CustomerEntityTypeORM extends TypeormBaseEntity {
  @PrimaryGeneratedColumn('identity', {
    name: 'id',
    type: 'bigint',
    comment: 'Customer internal identifier',
  })
  id: number;

  @Column({ name: 'uuid', type: 'uuid', unique: true, comment: 'Customer unique identifier' })
  uuid: string;

  @Column({
    name: 'names',
    type: 'varchar',
    array: true,
    length: Name.MAX_LENGTH,
    comment: 'Array of customer first names',
  })
  names: string[];

  @Column({
    name: 'last_name',
    type: 'varchar',
    length: LastName.MAX_LENGTH,
    comment: 'Customer last name',
  })
  lastName: string;

  @Column({
    name: 'email',
    type: 'varchar',
    length: EmailValueObject.MAX_LENGTH,
    unique: true,
    comment: 'Customer email address',
  })
  email: string;

  @Column({
    name: 'phone_number',
    type: 'varchar',
    length: 50,
    comment: 'Format: +[country] [area] [local] [ext. extension]',
  })
  phoneNumber: string;

  @Column({
    name: 'available_credit',
    type: 'numeric',
    precision: 15,
    scale: 2,
    default: 0,
    comment: 'Available credit for the customer',
    transformer: {
      to: (value: number) => value,
      from: (value: string | null) => (value == null ? 0 : Number(value)),
    },
  })
  availableCredit: number;
}
