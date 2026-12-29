
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from '../../auth/entities/user.entity.js';
import { RefreshToken } from '../../auth/entities/refresh-token.entity.js';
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
      where: { role: Role.EMPLOYEE },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        mobile: true,
        email: true,
        role: true,
      },
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number) {
    const employee = await this.userRepo.findOne({
      where: { id, role: Role.EMPLOYEE },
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

  async updateEmployee(id: number, dto: UpdateEmployeeProfileDto) {
    const updateData = Object.fromEntries(
      Object.entries(dto).filter(([, value]) => value !== undefined),
    );

    if (Object.keys(updateData).length === 0) {
      throw new BadRequestException(
        'At least one employee field must be provided',
      );
    }

    await this.findOne(id);

    await this.userRepo.update(
      { id, role: Role.EMPLOYEE },
      updateData,
    );

    return this.findOne(id);
  }

  async deleteEmployee(id: number) {
    try {
      await this.userRepo.manager.transaction(async (manager) => {
        const employeeRepo = manager.getRepository(User);
        const refreshTokenRepo = manager.getRepository(RefreshToken);

        const employee = await employeeRepo.findOne({
          where: {
            id,
            role: Role.EMPLOYEE,
          },
        });

        if (!employee) {
          throw new NotFoundException('Employee not found');
        }

        // Delete employee refresh tokens first.
        await refreshTokenRepo
          .createQueryBuilder()
          .delete()
          .where('userId = :userId', { userId: id })
          .execute();

        // Permanently delete the employee.
        await employeeRepo.delete({
          id,
          role: Role.EMPLOYEE,
        });
      });

      return {
        id,
        message: 'Employee deleted successfully',
      };
    } catch (error) {
      if (
        error instanceof NotFoundException
      ) {
        throw error;
      }

      const driverError = (
        error as {
          driverError?: {
            code?: string;
            errno?: number;
          };
        }
      ).driverError;

      if (
        driverError?.code === 'ER_ROW_IS_REFERENCED_2' ||
        driverError?.errno === 1451
      ) {
        throw new ConflictException(
          'Employee cannot be deleted because related records exist',
        );
      }

      throw error;
    }
  }
}
