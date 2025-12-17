interface IPayload {
  customerId: string;
  previousCredit: number;
  newCredit: number;
}

export class CustomerCreditModifiedEvent {
  public static readonly eventName = 'customer.credit.modified';

  constructor(public readonly payload: IPayload) {}
}
