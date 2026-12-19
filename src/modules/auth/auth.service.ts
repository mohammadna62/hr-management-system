import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity.js';
import { Repository } from 'typeorm';
import { RefreshToken } from './entities/refresh-token.entity.js';
import { Role } from '../../shared/enums/user-role.enum.js';
import { JwtService } from '@nestjs/jwt';
import { IsNull } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';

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

  async register(mobile: string, password: string, role: Role = Role.EMPLOYEE) {
    const passwordHashed = await bcrypt.hash(password, 12);

    const user = this.userRepository.create({
      mobile,
      password: passwordHashed,
      role,
    });

    const savedUser = await this.userRepository.save(user);

    const { password: hashedPassword, ...userWithoutPassword } = savedUser;

    return userWithoutPassword;
  }

  async validateUser(
    mobile: string,
    password: string,
  ): Promise<Omit<User, 'password'>> {
    const user = await this.userRepository.findOne({
      where: { mobile },
    });

    if (!user) throw new UnauthorizedException('Wrong Data');

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) throw new UnauthorizedException('Wrong Data');

    const { password: hashedPassword, ...userWithoutPassword } = user;

    return userWithoutPassword;
  }
  async login(user: Pick<User, 'id' | 'role'>) {
    {
      const payload = {
        sub: user.id,
        role: user.role,
      };
      //Access Token
      const accessToken = this.jwtService.sign(
        {
          sub: user.id,
        },
        {
          secret: this.config.get('JWT_ACCESS_SECRET'),
          expiresIn: this.config.get('ACCESS_TOKEN_EXPIRE') || '15m',
        },
      );
      //Refresh Token
      const refreshToken = this.jwtService.sign(payload, {
        secret: this.config.get('JWT_REFRESH_SECRET'),
        expiresIn: this.config.get('REFRESH_TOKEN_EXPIRE') || '14d',
      });
      const tokenHash = await bcrypt.hash(refreshToken, 12);
      const rt = this.rtRepository.create({ tokenHash, user });
      await this.rtRepository.save(rt);
      return {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          role: user.role,
        },
      };
    }
  }
  async refreshToken(providedRefreshToken: string) {
    let payload: { sub: number; role: Role };

    try {
      payload = this.jwtService.verify(providedRefreshToken, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const userId = payload.sub;
    // Use a database transaction to ensure that refresh token rotation is atomic.
    // This prevents the old token from being revoked unless the new token is successfully saved.
    return this.rtRepository.manager.transaction(async (manager) => {
      const refreshTokenRepository = manager.getRepository(RefreshToken);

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
        const match = await bcrypt.compare(providedRefreshToken, rt.tokenHash);

        if (!match) continue;

        // Revoke the current refresh token
        rt.revokedAt = new Date();
        await refreshTokenRepository.save(rt);

        const user = rt.user;

        const payload = {
          sub: user.id,
          role: user.role,
        };

        // Generate a new access token
        const newAccessToken = this.jwtService.sign(
          {
            sub: user.id,
          },
          {
            secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
            expiresIn: this.config.get('ACCESS_TOKEN_EXPIRE') || '15m',
          },
        );

        // Generate a new refresh token
        const newRefreshToken = this.jwtService.sign(payload, {
          secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
          expiresIn: this.config.get('REFRESH_TOKEN_EXPIRE') || '14d',
        });

        // Hash the new refresh token before storing it
        const tokenHash = await bcrypt.hash(newRefreshToken, 12);

        const newRefreshTokenEntity = refreshTokenRepository.create({
          tokenHash,
          user,
        });

        await refreshTokenRepository.save(newRefreshTokenEntity);

        return {
          accessToken: newAccessToken,
          refreshToken: newRefreshToken,
        };
      }

      throw new UnauthorizedException('Invalid refresh token');
    });
  }

  async logout(userId: number) {
    await this.rtRepository
      .createQueryBuilder()
      .update(RefreshToken)
      .set({ revokedAt: () => 'NOW()' })
      .where('userId = :id', { id: userId })
      .execute();
  }

  async findUserById(id: number): Promise<Pick<User, 'id' | 'role'>> {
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
}
