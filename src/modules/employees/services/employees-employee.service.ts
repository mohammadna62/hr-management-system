
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from '../../auth/entities/user.entity.js';
import { UpdateEmployeeProfileDto } from '../dto/update-employee-profile.dto.js';

@Injectable()
export class EmployeesEmployeeService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async getProfile(userId: number) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      select: {
        id: true,
        mobile: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateProfile(
    userId: number,
    dto: UpdateEmployeeProfileDto,
  ) {
    const updateData = Object.fromEntries(
      Object.entries(dto).filter(
        ([, value]) => value !== undefined,
      ),
    );

    if (Object.keys(updateData).length === 0) {
      throw new BadRequestException(
        'At least one profile field must be provided',
      );
    }

    const user = await this.userRepo.findOne({
      where: { id: userId },
      select: {
        id: true,
        mobile: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userRepo.update(userId, updateData);

    const updatedUser = await this.userRepo.findOne({
      where: { id: userId },
      select: {
        id: true,
        mobile: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
      },
    });

    return updatedUser;
  }
}
