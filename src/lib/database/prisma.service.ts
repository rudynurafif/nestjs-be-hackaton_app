import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '../../generated/prisma/client.js';

/**
 * Wraps Prisma Client as an injectable NestJS service.
 *
 * Prisma 7 requires either a driver adapter or an Accelerate URL at
 * construction time. This project connects to Prisma Postgres over Accelerate
 * (a `prisma+postgres://` URL), so we pass `accelerateUrl` resolved at runtime
 * via ConfigService — avoiding any read of process.env at module-decoration
 * time and keeping the secret in `.env` only.
 */
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  constructor(config: ConfigService) {
    super({ accelerateUrl: config.getOrThrow<string>('DATABASE_URL') });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
    this.logger.log('Connected to Prisma Postgres');
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
