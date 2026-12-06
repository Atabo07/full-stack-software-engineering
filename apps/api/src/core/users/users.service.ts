import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema.js';
import { CreateUserDto } from './dto/create-user.dto.js';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  create(data: CreateUserDto & { passwordHash: string }) {
    return this.userModel.create(data);
  }

  async findOne(id: string) {
    const user = await this.userModel.findById(id);
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  findByEmailWithPassword(email: string) {
    return this.userModel
      .findOne({ email: email.toLowerCase().trim() })
      .select('+passwordHash');
  }

  findForRefresh(id: string) {
    return this.userModel.findById(id).select('+refreshTokenHash');
  }

  findByIdWithRefreshHash(id: string) {
    return this.userModel.findById(id).select('+refreshTokenHash');
  }

  setRefreshTokenHash(id: string, hash: string | null) {
    return this.userModel.updateOne({ _id: id }, { $set: { refreshTokenHash: hash } });
  }
}
