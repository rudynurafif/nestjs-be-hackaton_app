import { Controller, Get } from '@nestjs/common';
import {
  AllowAnonymous,
  Session,
  type UserSession,
} from '@thallesp/nestjs-better-auth';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @AllowAnonymous()
  getHello(): string {
    return this.appService.getHello();
  }

  // Protected by the global AuthGuard: returns 401 without a valid session.
  @Get('me')
  getMe(@Session() session: UserSession) {
    return { user: session.user };
  }
}
