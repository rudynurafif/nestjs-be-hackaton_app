import { Controller, Get, Param } from '@nestjs/common';
import { Roles } from '@thallesp/nestjs-better-auth';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { UserService } from './user.service';

/**
 * Every route here is already protected by the global AuthGuard (a valid
 * session is required). `@Roles(['ADMIN'])` narrows access further to users
 * whose `role` is ADMIN; the guard reads `session.user.role` and returns 403
 * otherwise.
 */
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  // Declared before ':id' so "/user/all" isn't captured by the param route.
  @Get('all')
  @Roles(['ADMIN'])
  @ResponseMessage('All users retrieved')
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }
}
