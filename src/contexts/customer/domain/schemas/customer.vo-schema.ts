import { Id } from '@customer/domain/value-objects/customer-id.vo';
import { Name } from '@customer/domain/value-objects/customer-name.vo';
import { LastName } from '@customer/domain/value-objects/customer-last-name.vo';
import { Email } from '@customer/domain/value-objects/customer-email.vo';
import { PhoneNumber } from '@customer/domain/value-objects/customer-phone-number.vo';
import CreatedAt from '@common/domain/value-object/compounds/created-at.vo';
import UpdatedAt from '@common/domain/value-object/compounds/updated-at.vo';
import ArchivedAt from '@common/domain/value-object/compounds/archived-at.vo';
import { AvailableCredit } from '@customer/domain/value-objects/customer-available-credit.vo';

export interface ICustomerVOSchema {
  id: Id;
  names: Name[];
  lastName: LastName;
  email: Email;
  phoneNumber: PhoneNumber;
  availableCredit: AvailableCredit;
  createdAt: CreatedAt;
  updatedAt: UpdatedAt;
  archivedAt?: ArchivedAt | null;
}
