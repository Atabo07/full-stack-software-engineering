import { Type } from 'class-transformer';
import {
  IsArray, IsBoolean, IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength, ValidateNested,
} from 'class-validator';

export class SkillDto {
  @IsString() @IsNotEmpty() name: string;
  @IsOptional() @IsBoolean() verified?: boolean;
  @IsOptional() @IsString() source?: string;
}

export class ProfileDto {
  @IsOptional() @IsString() @MaxLength(500) bio?: string;
  @IsOptional() @IsString() location?: string;

  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => SkillDto)
  skills?: SkillDto[];
}

export class CreateUserDto {
  @IsString() @IsNotEmpty() displayName: string;
  @IsEmail() email: string;

  @IsOptional() @ValidateNested() @Type(() => ProfileDto)
  profile?: ProfileDto;
}