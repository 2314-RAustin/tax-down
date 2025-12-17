export interface ICustomerPrimitiveSchema {
  id: string;
  names: string[];
  lastName: string;
  email: string;
  phoneNumber: string;
  createdAt: Date;
  updatedAt: Date;
  archivedAt?: Date | null;
}

export interface IListCustomerPrimitiveSchema {
  items: ICustomerPrimitiveSchema[];
  total: number;
}

export interface IPartialCustomerPrimitiveSchema {
  id: string;
  names?: string[];
  lastName?: string;
  email?: string;
  phoneNumber?: string;
}

export type ICreateCustomerPrimitiveSchema = Omit<
  ICustomerPrimitiveSchema,
  'createdAt' | 'updatedAt' | 'archivedAt'
>;
