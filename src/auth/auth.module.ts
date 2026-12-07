import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtStrategy } from './jwt.strategy.js';
import { TokenBlacklistService } from './token-blacklist.service.js';

import { CaslAbilityFactory } from './casl-ability.factory.js';
import { SalaryController } from './salary.controller.js';
import { SalaryGuard } from './salary.guard.js';
import { SalaryService } from './salary.service.js';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: 'secretKey',
      signOptions: { expiresIn: '15m' },
    }),
  ],
  controllers: [AuthController, SalaryController],
  providers: [AuthService, JwtStrategy, TokenBlacklistService, CaslAbilityFactory, SalaryService, SalaryGuard],
})
export class AuthModule {}