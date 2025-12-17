import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response, Request } from 'express';
import DomainException from '@common/domain/exceptions/domain.exception';
import BusinessConflictDomainException from '@common/domain/exceptions/business-conflict.exception';
import ResourceNotFoundDomainException from '@common/domain/exceptions/resource-not-found.exception';
import InvalidOperationDomainException from '@common/domain/exceptions/invalid-operation.exception';

interface StandardResponse<T = unknown> {
  success: boolean;
  statusCode: number;
  timestamp: string;
  path: string;
  method: string;
  data: T | null;
  error: {
    name: string;
    message: string;
    details?: unknown;
    stack?: string;
  } | null;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const { status, message, errorName, errorDetails, stack } = this.handleException(exception);

    const errorResponse: StandardResponse = {
      success: false,
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      data: null,
      error: {
        name: errorName,
        message: typeof message === 'string' ? message : JSON.stringify(message),
        details: errorDetails,
        stack,
      },
    };

    this.logError(status, request, errorResponse);
    response.status(status).json(errorResponse);
  }

  private handleException(exception: unknown): {
    status: number;
    message: string | object;
    errorName: string;
    errorDetails: unknown;
    stack: string | undefined;
  } {
    if (exception instanceof HttpException) {
      return this.handleHttpException(exception);
    }

    if (exception instanceof ResourceNotFoundDomainException) {
      return this.handleDomainException(exception, HttpStatus.NOT_FOUND, 'ResourceNotFound');
    }

    if (exception instanceof BusinessConflictDomainException) {
      return this.handleDomainException(exception, HttpStatus.CONFLICT, 'BusinessConflict');
    }

    if (exception instanceof InvalidOperationDomainException) {
      return this.handleDomainException(exception, HttpStatus.BAD_REQUEST, 'InvalidOperation');
    }

    if (exception instanceof DomainException) {
      return this.handleDomainException(exception, HttpStatus.BAD_REQUEST, 'DomainError');
    }

    if (exception instanceof Error) {
      return this.handleError(exception);
    }

    return this.getDefaultErrorResponse();
  }

  private handleHttpException(exception: HttpException): {
    status: number;
    message: string | object;
    errorName: string;
    errorDetails: unknown;
    stack: string | undefined;
  } {
    const exceptionResponse = exception.getResponse();
    const message =
      typeof exceptionResponse === 'string'
        ? exceptionResponse
        : (exceptionResponse as Record<string, unknown>).message || exceptionResponse;

    return {
      status: exception.getStatus(),
      message,
      errorName: exception.name,
      errorDetails: typeof exceptionResponse === 'object' ? exceptionResponse : null,
      stack: this.getStack(exception.stack),
    };
  }

  private handleDomainException(
    exception: Error,
    status: number,
    errorName: string,
  ): {
    status: number;
    message: string | object;
    errorName: string;
    errorDetails: unknown;
    stack: string | undefined;
  } {
    return {
      status,
      message: exception.message,
      errorName,
      errorDetails: null,
      stack: this.getStack(exception.stack),
    };
  }

  private handleError(exception: Error): {
    status: number;
    message: string | object;
    errorName: string;
    errorDetails: unknown;
    stack: string | undefined;
  } {
    this.logger.error(`Unhandled exception: ${exception.message}`, exception.stack);

    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: exception.message,
      errorName: exception.name,
      errorDetails: null,
      stack: this.getStack(exception.stack),
    };
  }

  private getDefaultErrorResponse(): {
    status: number;
    message: string | object;
    errorName: string;
    errorDetails: unknown;
    stack: string | undefined;
  } {
    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
      errorName: 'InternalServerError',
      errorDetails: null,
      stack: undefined,
    };
  }

  private getStack(stack: string | undefined): string | undefined {
    return process.env.NODE_ENV === 'development' ? stack : undefined;
  }

  private logError(status: number, request: Request, errorResponse: StandardResponse): void {
    if (status >= (HttpStatus.INTERNAL_SERVER_ERROR as number)) {
      this.logger.error(`${request.method} ${request.url}`, JSON.stringify(errorResponse));
    }
  }
}
