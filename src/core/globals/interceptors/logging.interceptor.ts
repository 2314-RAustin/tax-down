import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();
    const { method, url, body, query, params } = request;
    const userAgent = request.get('user-agent') || '';
    const ip = request.ip;

    const now = Date.now();

    this.logger.log(`[${method}] ${url} - Request received - IP: ${ip} - User-Agent: ${userAgent}`);

    if (this.isObject(body) && Object.keys(body).length > 0) {
      const sanitizedBody = this.sanitizeData(body);
      this.logger.debug(`Request Body: ${JSON.stringify(sanitizedBody)}`);
    }

    if (this.isObject(query) && Object.keys(query).length > 0) {
      this.logger.debug(`Query Params: ${JSON.stringify(query)}`);
    }

    if (this.isObject(params) && Object.keys(params).length > 0) {
      this.logger.debug(`Route Params: ${JSON.stringify(params)}`);
    }

    return next.handle().pipe(
      tap({
        next: (data: unknown) => {
          const delay = Date.now() - now;
          const statusCode = response.statusCode;

          this.logger.log(`[${method}] ${url} - ${statusCode} - ${delay}ms`);

          if (data) {
            this.logger.debug(
              `Response: ${JSON.stringify(data).substring(0, 200)}${JSON.stringify(data).length > 200 ? '...' : ''}`,
            );
          }
        },
        error: (error: Error) => {
          const delay = Date.now() - now;
          const statusCode = response.statusCode;

          this.logger.error(
            `[${method}] ${url} - ${statusCode} - ${delay}ms - Error: ${error.message}`,
            error.stack,
          );
        },
      }),
    );
  }

  private isObject(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  private sanitizeData(data: unknown): unknown {
    if (!this.isObject(data)) {
      return data;
    }

    const sensitiveFields = ['password', 'token', 'authorization', 'secret'];
    const sanitized: Record<string, unknown> = { ...data };

    for (const key of Object.keys(sanitized)) {
      if (sensitiveFields.some((field) => key.toLowerCase().includes(field))) {
        sanitized[key] = '***REDACTED***';
      } else if (this.isObject(sanitized[key])) {
        sanitized[key] = this.sanitizeData(sanitized[key]);
      }
    }

    return sanitized;
  }
}
