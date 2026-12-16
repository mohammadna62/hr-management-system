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
    const user = await this.userRepository.create({
      mobile,
      password: passwordHashed,
      role,
    });
    return this.userRepository.save(user);
  }

  async validateUser(
    mobile: string,
    password: string,
  ): Promise<Omit<User, 'password'>> {
    const user = await this.userRepository.findOne({
      where: { mobile },
    });

    if (!user) throw new NotFoundException('Wrong Data');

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
        user,
      };
    }
  }
}
