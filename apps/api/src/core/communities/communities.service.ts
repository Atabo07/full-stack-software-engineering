import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Community, CommunityDocument } from './community.schema.js';
import { Membership, MembershipDocument } from './membership.schema.js';
import { User, UserDocument } from '../users/schemas/user.schema.js';
import { CreateCommunityDto } from './dto/create-community.dto.js';
import { UpdateCommunityDto } from './dto/update-community.dto.js';
import { slugify } from './slugify.js';

@Injectable()
export class CommunitiesService {
  constructor(
    @InjectModel(Community.name) private communityModel: Model<CommunityDocument>,
    @InjectModel(Membership.name) private membershipModel: Model<MembershipDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  findAll(search?: string) {
    const filter = search ? { $text: { $search: search } } : {};
    return this.communityModel.find(filter);
  }

  async findOne(id: string) {
    const community = await this.communityModel.findById(id);
    if (!community) throw new NotFoundException(`Community ${id} not found`);
    return community;
  }

  async create(dto: CreateCommunityDto, userId: string) {
    await this.ensureUserExists(userId);
    const slug = slugify(dto.name);
    if (!slug) throw new BadRequestException('name must contain letters or numbers');

    const community = await this.communityModel.create({
      name: dto.name,
      slug,
      description: dto.description,
      type: dto.type,
      createdBy: userId,
    });

    // The creator becomes the admin.
    await this.membershipModel.create({
      user: userId,
      community: community._id,
      role: 'admin',
    });
    return community;
  }

  async update(id: string, dto: UpdateCommunityDto) {
    const changes: Record<string, unknown> = {};
    if (dto.name !== undefined) {
      const slug = slugify(dto.name);
      if (!slug) throw new BadRequestException('name must contain letters or numbers');
      changes.name = dto.name.trim();
      changes.slug = slug;
    }
    if (dto.description !== undefined) changes.description = dto.description;
    if (dto.type !== undefined) changes.type = dto.type;

    const community = await this.communityModel.findByIdAndUpdate(id, changes, {
      new: true,
      runValidators: true,
    }); // a name that is already taken -> 409 (global filter)
    if (!community) throw new NotFoundException(`Community ${id} not found`);
    return community;
  }

  async join(communityId: string, userId: string) {
    await this.findOne(communityId);
    await this.ensureUserExists(userId);
    return this.membershipModel.create({
      user: userId,
      community: communityId,
      role: 'member',
    }); // joining twice -> 409 (compound unique index + global filter)
  }

  private async ensureUserExists(userId: string) {
    const exists = await this.userModel.exists({ _id: userId });
    if (!exists) throw new NotFoundException(`User ${userId} not found`);
  }
}
