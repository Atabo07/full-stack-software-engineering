import { IsString, MaxLength, MinLength } from 'class-validator';
import { CreateUserDto } from '../../users/dto/create-user.dto.js';

export class RegisterDto extends CreateUserDto {
  // bcrypt only uses the first 72 bytes, so cap the length there.
  @IsString() @MinLength(8) @MaxLength(72) password: string;
}
