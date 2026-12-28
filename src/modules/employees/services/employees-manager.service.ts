import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from '../../auth/entities/user.entity.js';
import { Role } from '../../../shared/enums/user-role.enum.js';

@Injectable()
export class EmployeesManagerService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async findAll() {
    return await this.userRepo.find({
      where: {
        role: Role.EMPLOYEE,
      },
      select: {
        id: true,
        mobile: true,
        role: true,
      },
      order: {
        id: 'ASC',
      },
    });
  }
}