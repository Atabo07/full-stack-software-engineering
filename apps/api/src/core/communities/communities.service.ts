import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import type { Community, CommunityType } from './community.type.js';

@Injectable()
export class CommunitiesService {
  private communities: Community[] = [];

  findAll(search?: string): Community[] {
    if (!search) return this.communities;
    const term = search.toLowerCase();
    return this.communities.filter((c) => c.name.toLowerCase().includes(term));
  }

  findOne(id: string): Community {
    const community = this.communities.find((c) => c.id === id);
    if (!community) {
      throw new NotFoundException(`Community with id ${id} not found`);
    }
    return community;
  }

  create(data: { name: string; description?: string; type?: CommunityType }): Community {
    if (!data?.name || !data.name.trim()) {
      throw new BadRequestException('name is required');
    }
    const community: Community = {
      id: randomUUID(),
      name: data.name.trim(),
      description: data.description ?? '',
      type: data.type ?? 'public',
      createdAt: new Date(),
    };
    this.communities.push(community);
    return community;
  }
}