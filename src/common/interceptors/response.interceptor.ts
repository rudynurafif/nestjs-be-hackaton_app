import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Response } from 'express';
import { map, Observable } from 'rxjs';
import { RESPONSE_MESSAGE_KEY } from '../decorators/response-message.decorator';

export interface ApiResponse<T = unknown> {
  statusCode: number;
  message: string;
  data: T;
}

/**
 * Wraps every successful controller response in a consistent envelope:
 * `{ statusCode, message, data }`.
 *
 * The status code is read from the response Nest already prepared (200 for GET,
 * 201 for POST, or whatever @HttpCode set). The message comes from the
 * @ResponseMessage decorator on the handler or controller, defaulting to
 * "Success".
 *
 * Only runs for Nest route handlers — Better Auth's `/api/auth/*` routes are
 * served by middleware and keep their original shape. Error responses go
 * through the exception layer, not here, so they are not wrapped.
 */
@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse> {
    const message =
      this.reflector.getAllAndOverride<string>(RESPONSE_MESSAGE_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? 'Success';

    const response = context.switchToHttp().getResponse<Response>();

    return next.handle().pipe(
      map((data: unknown) => ({
        statusCode: response.statusCode,
        message,
        data: data ?? null,
      })),
    );
  }
}
