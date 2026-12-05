import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

@Schema({ _id: false })
export class Profile {
  @Prop({ type: String, default: '' }) bio: string;
  @Prop({ type: String, default: '' }) location: string;
}
export const ProfileSchema = SchemaFactory.createForClass(Profile);

@Schema({ timestamps: true })
export class User {
  @Prop({ type: String, required: true, trim: true }) displayName: string;
  @Prop({ type: String, required: true, unique: true, lowercase: true, trim: true })
  email: string;
  @Prop({ type: ProfileSchema, default: () => ({}) }) profile: Profile;
  @Prop({ type: [String], default: [] }) skills: string[];
}

export type UserDocument = HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);