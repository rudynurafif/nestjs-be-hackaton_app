import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  AllowAnonymous,
  Roles,
  Session,
  type UserSession,
} from '@thallesp/nestjs-better-auth';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { CreateHackathonDto } from './dto/create-hackathon.dto';
import { UpdateHackathonDto } from './dto/update-hackathon.dto';
import { HackatonService } from './hackaton.service';

/**
 * Reads are open to any authenticated user (the global AuthGuard already
 * requires a session). Writes are restricted to admins via @Roles(['ADMIN']).
 */
@Controller('hackaton')
export class HackatonController {
  constructor(private readonly hackatonService: HackatonService) {}

  @Post()
  @Roles(['ADMIN'])
  @ResponseMessage('Hackathon created successfully')
  create(@Body() dto: CreateHackathonDto, @Session() session: UserSession) {
    // The author is the logged-in admin, taken from the session — never the client.
    return this.hackatonService.create(dto, session.user.id);
  }

  @Get()
  @AllowAnonymous()
  findAll() {
    return this.hackatonService.findAll();
  }

  @Get(':id')
  @AllowAnonymous()
  findOne(@Param('id') id: string) {
    return this.hackatonService.findOne(id);
  }

  @Patch(':id')
  @Roles(['ADMIN'])
  @ResponseMessage('Hackathon updated successfully')
  update(@Param('id') id: string, @Body() dto: UpdateHackathonDto) {
    return this.hackatonService.update(id, dto);
  }

  @Delete(':id')
  @Roles(['ADMIN'])
  @ResponseMessage('Hackathon deleted successfully')
  remove(@Param('id') id: string) {
    return this.hackatonService.remove(id);
  }

  @Post(':id/join')
  @Roles(['PARTICIPANT'])
  @ResponseMessage('Success joined hackathon')
  join(@Param('id') id: string, @Session() session: UserSession) {
    return this.hackatonService.join(id, session.user.id);
  }
}
