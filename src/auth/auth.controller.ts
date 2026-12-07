import {
  ClassSerializerInterceptor,
  BadRequestException,
  Body,
  Controller,
  Post,
  UseInterceptors,
  Get,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthGuard } from '@nestjs/passport';
import { ExtractJwt } from 'passport-jwt';
import type { Request } from 'express';
import { TokenBlacklistService } from './token-blacklist.service.js';

interface Credentials {
  email: string;
  password: string;
}

@UseInterceptors(ClassSerializerInterceptor)
@Controller()

export class AuthController {
  constructor(
  private readonly authService: AuthService,
  private readonly blacklist: TokenBlacklistService,
) {}

  @Post('register')
  register(@Body() body: Credentials) {
    if (!body?.email || !body?.password) {
      throw new BadRequestException('Cần nhập email và password');
    }

    return this.authService.register(body.email, body.password);
  }

  @Post('login')
  login(@Body() body: Credentials) {
    if (!body?.email || !body?.password) {
      throw new BadRequestException('Cần nhập email và password');
    }

    return this.authService.login(body.email, body.password);
  }

@Post('auth/refresh')
refresh(@Body() body: { refresh_token?: string }) {
  if (!body?.refresh_token || typeof body.refresh_token !== 'string') {
    throw new BadRequestException('Cần nhập refresh_token');
  }

  return this.authService.refresh(body.refresh_token);
}
@UseGuards(AuthGuard('jwt'))
@Post('auth/logout')
logout(@Req() request: Request) {
  const token = ExtractJwt.fromAuthHeaderAsBearerToken()(request);

  if (!token) {
    throw new BadRequestException('Cần cung cấp Bearer Token');
  }

  this.blacklist.add(token);

  return { message: 'Đăng xuất thành công' };
}

@UseGuards(AuthGuard('jwt'))
@Get('profile')
getProfile(@Req() request: Request) {
  return request.user;
}
}