import BusinessConflictDomainException from '@common/domain/exceptions/business-conflict.exception';

export class NameInvalidException extends BusinessConflictDomainException {
  private static readonly DEFAULT_MESSAGE = 'INVALID_NAME';

  constructor(message: string = NameInvalidException.DEFAULT_MESSAGE) {
    super(message);
  }
}
