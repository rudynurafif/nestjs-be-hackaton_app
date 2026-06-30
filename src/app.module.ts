import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ArcjetSecurityModule } from './lib/arcjet/arcjet.module';
import { BetterAuthModule } from './lib/auth/auth.module';
import { PrismaModule } from './lib/database/prisma.module';
import { UserModule } from './module/user/user.module';
import { HackatonModule } from './module/hackaton/hackaton.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ArcjetSecurityModule,
    PrismaModule,
    // After PrismaModule (depends on PrismaService) and after Arcjet so the
    // Arcjet guard runs before the auth guard.
    BetterAuthModule.forRoot(),
    UserModule,
    HackatonModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
