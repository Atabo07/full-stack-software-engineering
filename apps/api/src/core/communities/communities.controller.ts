import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { CommunitiesService } from './communities.service.js';
import type { CommunityType } from './community.type.js';

@Controller('communities')
export class CommunitiesController {
  constructor(private readonly communities: CommunitiesService) {}

  @Get()
  findAll(@Query('search') search?: string) {
    return this.communities.findAll(search);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.communities.findOne(id);
  }

  @Post()
  create(
    @Body() body: { name: string; description: string; type: CommunityType },
  ) {
    return this.communities.create(body);
  }
}