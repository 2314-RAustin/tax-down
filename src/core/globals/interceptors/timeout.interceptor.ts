import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  RequestTimeoutException,
  Logger,
} from '@nestjs/common';
import { Observable, throwError, TimeoutError } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';

@Injectable()
export class TimeoutInterceptor implements NestInterceptor {
  private readonly logger = new Logger(TimeoutInterceptor.name);
  private readonly timeoutValue: number;

  constructor(timeoutValue: number = 30000) {
    this.timeoutValue = timeoutValue;
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();

    return next.handle().pipe(
      timeout(this.timeoutValue),
      catchError((err: unknown) => {
        if (err instanceof TimeoutError) {
          this.logger.warn(
            `Request timeout: ${request.method} ${request.url} - exceeded ${this.timeoutValue}ms`,
          );
          return throwError(
            () =>
              new RequestTimeoutException(
                `Request timeout - operation exceeded ${this.timeoutValue}ms`,
              ),
          );
        }
        return throwError(() => (err instanceof Error ? err : new Error(String(err))));
      }),
    );
  }
}
