import { DynamicModule, Global, Module } from '@nestjs/common';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { PrismaService } from '../database/prisma.service';
import { createAuth } from './auth.config';

/**
 * Infrastructure module for Better Auth.
 *
 * Wraps the community AuthModule using forRootAsync so the Better Auth instance
 * is built from DI (injecting PrismaService) rather than a static singleton.
 * Registered once in AppModule, after ArcjetSecurityModule so the Arcjet guard
 * runs ahead of the auth guard. The AuthModule registers a global AuthGuard, so
 * every route is protected unless marked with @AllowAnonymous()/@OptionalAuth().
 */
@Global()
@Module({})
export class BetterAuthModule {
  static forRoot(): DynamicModule {
    return AuthModule.forRootAsync({
      isGlobal: true,
      inject: [PrismaService],
      useFactory: (prisma: PrismaService) => ({ auth: createAuth(prisma) }),
    });
  }
}
