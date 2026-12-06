import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: { createdAt: 'joinedAt', updatedAt: false } })
export class Membership {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true }) user: MongooseSchema.Types.ObjectId;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Community', required: true }) community: MongooseSchema.Types.ObjectId;
  @Prop({ type: String, enum: ['member', 'moderator', 'admin'], default: 'member' }) role: string;
}

export type MembershipDocument = HydratedDocument<Membership>;
export const MembershipSchema = SchemaFactory.createForClass(Membership);
MembershipSchema.index({ user: 1, community: 1 }, { unique: true });
