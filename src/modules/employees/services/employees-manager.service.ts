import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from '../../auth/entities/user.entity.js';
import { Role } from '../../../shared/enums/user-role.enum.js';
import { UpdateEmployeeProfileDto } from '../dto/update-employee-profile.dto.js';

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
        firstName: true,
        lastName: true,
        mobile: true,
        email: true,
        role: true,
      },
      order: {
        id: 'ASC',
      },
    });
  }

  async findOne(id: number) {
    const employee = await this.userRepo.findOne({
      where: {
        id,
        role: Role.EMPLOYEE,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        mobile: true,
        email: true,
        role: true,
      },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    return employee;
  }

  async updateEmployee(
    id: number,
    dto: UpdateEmployeeProfileDto,
  ) {
    const updateData = Object.fromEntries(
      Object.entries(dto).filter(
        ([, value]) => value !== undefined,
      ),
    );

    if (Object.keys(updateData).length === 0) {
      throw new BadRequestException(
        'At least one employee field must be provided',
      );
    }

    await this.findOne(id);

    await this.userRepo.update(
      {
        id,
        role: Role.EMPLOYEE,
      },
      updateData,
    );

    return this.findOne(id);
  }
}