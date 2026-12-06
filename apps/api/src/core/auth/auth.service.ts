import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { createHash, randomUUID } from 'node:crypto';
import { UsersService } from '../users/users.service.js';
import type { UserDocument } from '../users/schemas/user.schema.js';
import { RegisterDto } from './dto/register.dto.js';
import {
  ACCESS_TTL_SECONDS,
  REFRESH_TTL_SECONDS,
  accessSecret,
  refreshSecret,
} from './auth.constants.js';
import type { AccessPayload, RefreshPayload } from './auth.types.js';

// SHA-256, not bcrypt: bcrypt only reads the first 72 bytes, and every JWT
// starts with almost the same bytes, so it could not tell two tokens apart.
const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

@Injectable()
export class AuthService {
  constructor(
    private users: UsersService,
    private jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const { password, ...rest } = dto;
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.users.create({ ...rest, passwordHash }); // duplicate email -> 409 (global filter)
    return this.issueTokens(user);
  }

  async login(email: string, password: string) {
    const user = await this.users.findByEmailWithPassword(email);
    const ok = user?.passwordHash ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!user || !ok) throw new UnauthorizedException('Invalid email or password');
    return this.issueTokens(user);
  }

  async refresh(token: string | undefined) {
    const payload = await this.verifyRefresh(token);
    const user = await this.users.findForRefresh(payload.sub);
    if (!user || !user.refreshTokenHash || user.refreshTokenHash !== sha256(token as string)) {
      // A valid but already-used token means it may have been stolen: revoke everything.
      if (user) await this.users.setRefreshTokenHash(String(user._id), null);
      throw new UnauthorizedException('Refresh token revoked');
    }
    return this.issueTokens(user); // rotation: a brand-new refresh token every time
  }

  async logout(token: string | undefined) {
    try {
      const payload = await this.verifyRefresh(token);
      await this.users.setRefreshTokenHash(payload.sub, null);
    } catch {
      // Already logged out or expired: nothing to revoke.
    }
  }

  private async verifyRefresh(token: string | undefined) {
    if (!token) throw new UnauthorizedException('Missing refresh token');
    try {
      return await this.jwt.verifyAsync<RefreshPayload>(token, { secret: refreshSecret() });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private async issueTokens(user: UserDocument) {
    const id = String(user._id);
    const accessPayload: AccessPayload = { sub: id, role: user.role };
    const refreshPayload: RefreshPayload = { sub: id, jti: randomUUID() };

    const accessToken = await this.jwt.signAsync(accessPayload, {
      secret: accessSecret(),
      expiresIn: ACCESS_TTL_SECONDS,
    });
    const refreshToken = await this.jwt.signAsync(refreshPayload, {
      secret: refreshSecret(),
      expiresIn: REFRESH_TTL_SECONDS,
    });

    await this.users.setRefreshTokenHash(id, sha256(refreshToken));

    return {
      accessToken,
      refreshToken,
      user: { id, email: user.email, displayName: user.displayName, role: user.role },
    };
  }
}
