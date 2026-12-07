import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { Request } from 'express';

import { TokenBlacklistService } from './token-blacklist.service.js';

interface JwtPayload {
  sub: number;
  role: string;
  departmentId: number;
  avatarUrl: string;
  iat: number;
  exp: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly blacklist: TokenBlacklistService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: 'secretKey',
      ignoreExpiration: false,
      passReqToCallback: true,
    });
  }

  validate(request: Request, payload: JwtPayload) {
    const token = ExtractJwt.fromAuthHeaderAsBearerToken()(request);

    if (!token || this.blacklist.has(token)) {
      throw new UnauthorizedException('Token đã đăng xuất');
    }

    return payload;
  }
}