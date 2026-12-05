import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Community {
  @Prop({ type: String, required: true, trim: true }) name: string;
  @Prop({ type: String, required: true, unique: true, lowercase: true }) slug: string;
  @Prop({ type: String, default: '' }) description: string;
  @Prop({ type: String, required: true, enum: ['estate', 'school', 'cooperative', 'other'] })
  type: string;
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) createdBy: Types.ObjectId;
}

export type CommunityDocument = HydratedDocument<Community>;
export const CommunitySchema = SchemaFactory.createForClass(Community);
CommunitySchema.index({ name: 'text', description: 'text' });