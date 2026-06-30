import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ARCJET, type ArcjetNest } from '@arcjet/nest';
import type { Request } from 'express';

/**
 * Global guard that runs every request through Arcjet using the base rules
 * configured in ArcjetSecurityModule (Shield + rate limiting).
 *
 * Unlike the built-in ArcjetGuard (which returns a generic 403 on any denial),
 * this maps the decision reason to the correct HTTP status: 429 for rate limits,
 * 403 for everything else.
 */
@Injectable()
export class ArcjetGuard implements CanActivate {
  private readonly logger = new Logger(ArcjetGuard.name);

  constructor(@Inject(ARCJET) private readonly arcjet: ArcjetNest) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const decision = await this.arcjet.protect(request);

    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        this.logger.warn(`Rate limit exceeded for ${request.ip}`);
        throw new HttpException(
          'Too Many Requests',
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      this.logger.warn(
        `Request denied (${decision.conclusion}) for ${request.ip}`,
      );
      throw new ForbiddenException('Request denied by security policy');
    }

    return true;
  }
}
