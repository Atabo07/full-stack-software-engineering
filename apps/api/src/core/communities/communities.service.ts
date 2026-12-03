import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import type { Community, CommunityType } from './community.type.js';

const TYPES: CommunityType[] = ['estate', 'school', 'co-operative', 'other'];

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
    if (!community) throw new NotFoundException(`Community ${id} not found`);
    return community;
  }

  create(data: {
    name: string;
    description: string;
    type: CommunityType;
  }): Community {
    if (!data?.name || !data?.description || !TYPES.includes(data?.type)) {
      throw new BadRequestException(
        `name and description are required, and type must be one of: ${TYPES.join(', ')}`,
      );
    }
    const community: Community = {
      id: randomUUID(),
      name: data.name,
      description: data.description,
      type: data.type,
      createdAt: new Date(),
    };
    this.communities.push(community);
    return community;
  }
}