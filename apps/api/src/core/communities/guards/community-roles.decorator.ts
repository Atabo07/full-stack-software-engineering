import { SetMetadata } from '@nestjs/common';

export type CommunityRole = 'member' | 'moderator' | 'admin';

export const COMMUNITY_ROLES_KEY = 'communityRoles';
export const CommunityRoles = (...roles: CommunityRole[]) =>
  SetMetadata(COMMUNITY_ROLES_KEY, roles);
