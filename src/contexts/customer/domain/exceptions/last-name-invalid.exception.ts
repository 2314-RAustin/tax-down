import BusinessConflictDomainException from '@common/domain/exceptions/business-conflict.exception';

export class LastNameInvalidException extends BusinessConflictDomainException {
  private static readonly DEFAULT_MESSAGE = 'INVALID_LAST_NAME';

  constructor(message: string = LastNameInvalidException.DEFAULT_MESSAGE) {
    super(message);
  }
}
