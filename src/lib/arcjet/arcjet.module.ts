import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ArcjetModule, shield, slidingWindow } from '@arcjet/nest';
import { ArcjetGuard } from '../../common/guards/arcjet.guard';

/**
 * Infrastructure module for Arcjet security.
 *
 * Wraps the official ArcjetModule with our base rules and registers a global
 * guard so every route is protected without per-controller wiring. The key is
 * resolved at runtime via ConfigService (forRootAsync), which avoids the
 * env-load ordering trap of reading process.env at module-decoration time.
 */
@Global()
@Module({
  imports: [
    ArcjetModule.forRootAsync({
      isGlobal: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        key: config.getOrThrow<string>('ARCJET_KEY'),
        rules: [
          // Shield inspects requests for common attacks (SQLi, XSS, etc.).
          shield({ mode: 'LIVE' }),
          // Rate limit: max 100 requests per minute, tracked per client IP.
          slidingWindow({ mode: 'LIVE', interval: '60s', max: 10 }),
        ],
      }),
    }),
  ],
  providers: [{ provide: APP_GUARD, useClass: ArcjetGuard }],
})
export class ArcjetSecurityModule {}
