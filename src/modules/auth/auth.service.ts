import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity.js';
import { Repository } from 'typeorm';
import { RefreshToken } from './entities/refresh-token.entity.js';
import { Role } from '../../shared/enums/user-role.enum.js';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(RefreshToken)
    private readonly rtRepository: Repository<RefreshToken>,
  ) {}

  async register(mobile: string, password: string, role: Role = Role.EMPLOYEE) {
    const passwordHashed = await bcrypt.hash(password, 12);
    const user = await this.userRepository.create({
      mobile,
      password: passwordHashed,
      role,
    });
    return  this.userRepository.save(user)
  }
}
