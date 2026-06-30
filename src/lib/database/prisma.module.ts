import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

/**
 * Infrastructure module for database access via Prisma.
 *
 * Marked @Global so feature modules can inject PrismaService without importing
 * this module everywhere. Imported once in AppModule.
 */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
