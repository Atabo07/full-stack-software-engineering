import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Membership, MembershipDocument } from '../membership.schema.js';
import { COMMUNITY_ROLES_KEY, type CommunityRole } from './community-roles.decorator.js';
import type { AuthUser } from '../../auth/auth.types.js';

@Injectable()
export class CommunityRolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @InjectModel(Membership.name) private memberships: Model<MembershipDocument>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<CommunityRole[]>(COMMUNITY_ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required?.length) return true;

    const req = context.switchToHttp().getRequest<{
      user?: AuthUser;
      params: Record<string, string>;
    }>();
    if (!req.user) throw new UnauthorizedException();
    if (req.user.role === 'admin') return true; // platform admins

    const communityId = req.params.id;
    if (!/^[a-f\d]{24}$/i.test(String(communityId))) {
      throw new BadRequestException(`"${communityId}" is not a valid ObjectId`);
    }

    const membership = await this.memberships
      .findOne({ user: req.user.id, community: communityId })
      .lean();

    if (!membership || !required.includes(membership.role as CommunityRole)) {
      throw new ForbiddenException('You do not have the required role in this community');
    }
    return true;
  }
}

