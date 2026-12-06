import { Controller, Get, Param } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { ParseObjectIdPipe } from '../../common/parse-object-id.pipe.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Must stay above ':id', otherwise "me" would be read as an id.
  @Get('me')
  me(@CurrentUser('id') userId: string) {
    return this.usersService.findOne(userId);
  }

  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.usersService.findOne(id);
  }
}