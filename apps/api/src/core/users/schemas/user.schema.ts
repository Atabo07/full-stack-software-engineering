import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

@Schema({ _id: false })
export class Skill {
  @Prop({ type: String, required: true, trim: true }) name: string;
  @Prop({ type: Boolean, default: false }) verified: boolean;
  @Prop({ type: String, default: 'self' }) source: string;
}
export const SkillSchema = SchemaFactory.createForClass(Skill);

@Schema({ _id: false })
export class Profile {
  @Prop({ type: String, default: '', maxlength: 500 }) bio: string;
  @Prop({ type: String, default: '' }) location: string;
  @Prop({ type: [SkillSchema], default: [] }) skills: Skill[];
}
export const ProfileSchema = SchemaFactory.createForClass(Profile);

@Schema({ timestamps: true })
export class User {
  @Prop({ type: String, required: true, unique: true, lowercase: true, trim: true })
  email: string;
  @Prop({ type: String, required: true, trim: true }) displayName: string;
  @Prop({ type: String, enum: ['member', 'admin'], default: 'member' }) role: string;
  @Prop({ type: ProfileSchema, default: () => ({}) }) profile: Profile;

  // Hidden: never returned by queries unless explicitly asked for.
  @Prop({ type: String, required: true, select: false }) passwordHash: string;
  @Prop({ type: String, select: false, default: null }) refreshTokenHash?: string | null;
}

export type UserDocument = HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);
