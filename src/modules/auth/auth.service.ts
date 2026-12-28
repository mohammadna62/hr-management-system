
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { User } from './entities/user.entity.js';
import { Repository, IsNull } from 'typeorm';

import { RefreshToken } from './entities/refresh-token.entity.js';
import { Role } from '../../shared/enums/user-role.enum.js';

import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

import * as bcrypt from 'bcrypt';
import { createHash } from 'node:crypto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(RefreshToken)
    private readonly rtRepository: Repository<RefreshToken>,

    private jwtService: JwtService,
    private config: ConfigService,
  ) {}

  private hashRefreshToken(token: string): string {
    return createHash('sha256')
      .update(token)
      .digest('hex');
  }

  async register(
    mobile: string,
    password: string,
    firstName: string,
    lastName: string,
    email?: string,
  ) {
    const alreadyExistMobile = await this.findUserByMobile(mobile);

    if (alreadyExistMobile) {
      throw new ConflictException(
        'This mobile number is already registered',
      );
    }

    const passwordHashed = await bcrypt.hash(password, 12);

    const user = this.userRepository.create({
      mobile,
      password: passwordHashed,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email?.trim() || null,
      role: Role.EMPLOYEE,
    });

    const savedUser = await this.userRepository.save(user);

    return {
      id: savedUser.id,
      mobile: savedUser.mobile,
      firstName: savedUser.firstName,
      lastName: savedUser.lastName,
      email: savedUser.email,
      role: savedUser.role,
    };
  }

  async validateUser(
    mobile: string,
    password: string,
  ): Promise<Omit<User, 'password'>> {
    const user = await this.userRepository.findOne({
      where: { mobile },
    });

    if (!user) {
      throw new UnauthorizedException('Wrong Data');
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Wrong Data');
    }

    const {
      password: hashedPassword,
      ...userWithoutPassword
    } = user;

    return userWithoutPassword;
  }

  async login(
    user: Pick<
      User,
      'id' | 'role' | 'firstName' | 'lastName' | 'email'
    >,
  ) {
    const payload = {
      sub: user.id,
      role: user.role,
    };

    // Access Token
    const accessToken = this.jwtService.sign(
      {
        sub: user.id,
      },
      {
        secret: this.config.get('JWT_ACCESS_SECRET'),
        expiresIn:
          this.config.get('ACCESS_TOKEN_EXPIRE') || '15m',
      },
    );

    // Refresh Token
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.config.get('JWT_REFRESH_SECRET'),
      expiresIn:
        this.config.get('REFRESH_TOKEN_EXPIRE') || '14d',
    });

    const tokenHash = this.hashRefreshToken(refreshToken);

    const rt = this.rtRepository.create({
      tokenHash,
      user,
    });

    await this.rtRepository.save(rt);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      },
    };
  }

  async refreshToken(providedRefreshToken: string) {
    let payload: { sub: number; role: Role };

    try {
      payload = this.jwtService.verify(providedRefreshToken, {
        secret: this.config.getOrThrow<string>(
          'JWT_REFRESH_SECRET',
        ),
      });
    } catch {
      throw new UnauthorizedException(
        'Invalid or expired refresh token',
      );
    }

    const userId = payload.sub;

    return this.rtRepository.manager.transaction(
      async (manager) => {
        const refreshTokenRepository =
          manager.getRepository(RefreshToken);

        const tokens = await refreshTokenRepository.find({
          where: {
            user: { id: userId },
            revokedAt: IsNull(),
          },
          relations: {
            user: true,
          },
          lock: {
            mode: 'pessimistic_write',
          },
        });

        for (const rt of tokens) {
          const match =
            this.hashRefreshToken(providedRefreshToken) ===
            rt.tokenHash;

          if (!match) continue;

          // Revoke the current refresh token
          rt.revokedAt = new Date();
          await refreshTokenRepository.save(rt);

          const user = rt.user;

          const newPayload = {
            sub: user.id,
            role: user.role,
          };

          // Generate a new access token
          const newAccessToken = this.jwtService.sign(
            {
              sub: user.id,
            },
            {
              secret: this.config.getOrThrow<string>(
                'JWT_ACCESS_SECRET',
              ),
              expiresIn:
                this.config.get('ACCESS_TOKEN_EXPIRE') || '15m',
            },
          );

          // Generate a new refresh token
          const newRefreshToken = this.jwtService.sign(
            newPayload,
            {
              secret: this.config.getOrThrow<string>(
                'JWT_REFRESH_SECRET',
              ),
              expiresIn:
                this.config.get('REFRESH_TOKEN_EXPIRE') || '14d',
            },
          );

          // Hash the new refresh token before storing it
          const tokenHash =
            this.hashRefreshToken(newRefreshToken);

          const newRefreshTokenEntity =
            refreshTokenRepository.create({
              tokenHash,
              user,
            });

          await refreshTokenRepository.save(
            newRefreshTokenEntity,
          );

          return {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
            user: {
              id: user.id,
              firstName: user.firstName,
              lastName: user.lastName,
              email: user.email,
              role: user.role,
            },
          };
        }

        throw new UnauthorizedException(
          'Invalid refresh token',
        );
      },
    );
  }

  async logout(userId: number) {
    await this.rtRepository
      .createQueryBuilder()
      .update(RefreshToken)
      .set({ revokedAt: () => 'NOW()' })
      .where('userId = :id', { id: userId })
      .execute();
  }

  async findUserById(
    id: number,
  ): Promise<Pick<User, 'id' | 'role'>> {
    const user = await this.userRepository.findOne({
      where: { id },
      select: {
        id: true,
        role: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid token');
    }

    return {
      id: user.id,
      role: user.role,
    };
  }

  async findUserByMobile(mobile: string) {
    const user = await this.userRepository.findOne({
      where: { mobile },
    });

    if (!user) return false;

    return user;
  }
}
