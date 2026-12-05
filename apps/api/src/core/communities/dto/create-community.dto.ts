import { IsIn, IsMongoId, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateCommunityDto {
  @IsString() @IsNotEmpty() name: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsIn(['public', 'private']) type?: string;

  // No login yet, so the creator is sent in the body.
  @IsMongoId() creatorId: string;
}