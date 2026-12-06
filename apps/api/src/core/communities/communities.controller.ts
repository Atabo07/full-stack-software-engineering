import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CommunitiesService } from './communities.service.js';
import { CreateCommunityDto } from './dto/create-community.dto.js';
import { UpdateCommunityDto } from './dto/update-community.dto.js';
import { ParseObjectIdPipe } from '../../common/parse-object-id.pipe.js';
import { Public } from '../auth/decorators/public.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { CommunityRoles } from './guards/community-roles.decorator.js';
import { CommunityRolesGuard } from './guards/community-roles.guard.js';

@Controller('communities')
export class CommunitiesController {
  constructor(private readonly communitiesService: CommunitiesService) {}

  @Public()
  @Get()
  findAll(@Query('search') search?: string) {
    return this.communitiesService.findAll(search);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.communitiesService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateCommunityDto, @CurrentUser('id') userId: string) {
    return this.communitiesService.create(dto, userId);
  }

  @CommunityRoles('admin')
  @UseGuards(CommunityRolesGuard)
  @Patch(':id')
  update(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: UpdateCommunityDto) {
    return this.communitiesService.update(id, dto);
  }

  @Post(':id/members')
  join(@Param('id', ParseObjectIdPipe) id: string, @CurrentUser('id') userId: string) {
    return this.communitiesService.join(id, userId);
  }
}
