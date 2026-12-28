
import {
  Body,
  Controller,
  Post,
  Request as Req,
  UnauthorizedException,
} from '@nestjs/common';

import { Request as ExpressRequest } from 'express';

import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';

import { Role } from '../../shared/enums/user-role.enum.js';
import { Public } from './decorators/public.decorator.js';

import {
  ApiBearerAuth,
  ApiTags,
} from '@nestjs/swagger';

interface AuthenticatedRequest extends ExpressRequest {
  user: {
    id: number;
    role: Role;
  };
}

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) {}

  @Public()
  @Post('register')
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(
      dto.mobile,
      dto.password,
      dto.firstName,
      dto.lastName,
      dto.email,
    );
  }

  @Public()
  @Post('login')
  async login(@Body() dto: LoginDto) {
    const user = await this.authService.validateUser(
      dto.mobile,
      dto.password,
    );

    const tokens = await this.authService.login(user);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
    };
  }

  @Public()
  @Post('refresh')
  async refresh(@Body() dto: RefreshTokenDto) {
    if (!dto.refreshToken) {
      throw new UnauthorizedException('Refresh Token Missing');
    }

    const tokens = await this.authService.refreshToken(
      dto.refreshToken,
    );

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      id: tokens.user.id,
      firstName: tokens.user.firstName,
      lastName: tokens.user.lastName,
      email: tokens.user.email,
      role: tokens.user.role,
    };
  }

  @ApiBearerAuth()
  @Post('logout')
  async logout(@Req() req: AuthenticatedRequest) {
    await this.authService.logout(req.user.id);

    return {
      message: 'Logged out successfully',
    };
  }
}
