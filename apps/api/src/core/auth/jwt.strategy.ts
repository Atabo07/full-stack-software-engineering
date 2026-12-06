import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { accessSecret } from './auth.constants.js';
import type { AccessPayload, AuthUser } from './auth.types.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: accessSecret(),
    });
  }

  // Whatever is returned here becomes request.user.
  validate(payload: AccessPayload): AuthUser {
    return { id: payload.sub, role: payload.role };
  }
}
