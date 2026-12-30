
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import {
  IsNull,
  Repository,
} from 'typeorm';

import { Attendance } from '../entities/attendances.entity.js';
import { User } from '../../auth/entities/user.entity.js';

import { Role } from '../../../shared/enums/user-role.enum.js';

import { CreateManagerAttendanceDto } from '../dto/create-manager-attendance.dto.js';
import { UpdateManagerAttendanceDto } from '../dto/update-manager-attendance.dto.js';
import { FilterManagerAttendanceDto } from '../dto/filter-manager-attendance.dto.js';

@Injectable()
export class AttendanceManagerService {
  constructor(
    @InjectRepository(Attendance)
    private readonly attendanceRepo: Repository<Attendance>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  private async findEmployee(userId: number): Promise<User> {
    const employee = await this.userRepo.findOne({
      where: {
        id: userId,
        role: Role.EMPLOYEE,
      },
      select: {
        id: true,
        mobile: true,
        role: true,
      },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    return employee;
  }

  private attendanceQuery() {
  return this.attendanceRepo
    .createQueryBuilder('attendance')
    .leftJoin('attendance.user', 'user')
    .addSelect([
      'user.id',
      'user.firstName',
      'user.lastName',
      'user.mobile',
      'user.role',
    ]);
}

  private async findAttendanceById(id: number): Promise<Attendance> {
    const attendance = await this.attendanceQuery()
      .where('attendance.id = :id', { id })
      .getOne();

    if (!attendance) {
      throw new NotFoundException('Attendance record not found');
    }

    return attendance;
  }

  async findAll(filters: FilterManagerAttendanceDto) {
    if (
      filters.startTime &&
      filters.endTime &&
      filters.startTime > filters.endTime
    ) {
      throw new BadRequestException(
        'Start date cannot be later than end date',
      );
    }

    if (filters.userId) {
      await this.findEmployee(filters.userId);
    }

    const query = this.attendanceQuery();

    if (filters.userId) {
      query.andWhere('user.id = :userId', {
        userId: filters.userId,
      });
    }

    if (filters.startTime) {
      query.andWhere('attendance.j_date >= :startTime', {
        startTime: filters.startTime,
      });
    }

    if (filters.endTime) {
      query.andWhere('attendance.j_date <= :endTime', {
        endTime: filters.endTime,
      });
    }

    if (filters.status === 'completed') {
      query.andWhere('attendance.checkOutTime IS NOT NULL');
    }

    if (filters.status === 'incomplete') {
      query.andWhere('attendance.checkOutTime IS NULL');
    }

    return await query
      .orderBy('attendance.j_date', 'DESC')
      .addOrderBy('attendance.checkInTime', 'DESC')
      .getMany();
  }

  async findByEmployee(userId: number) {
    await this.findEmployee(userId);

    return await this.findAll({ userId });
  }

  async findOne(id: number) {
    return await this.findAttendanceById(id);
  }

  async create(dto: CreateManagerAttendanceDto, managerId: number) {
    await this.findEmployee(dto.userId);

    const checkInTime = new Date(dto.checkInTime);

    const checkOutTime = dto.checkOutTime
      ? new Date(dto.checkOutTime)
      : null;

    if (
      checkOutTime &&
      checkOutTime.getTime() < checkInTime.getTime()
    ) {
      throw new BadRequestException(
        'Check-out time cannot be earlier than check-in time',
      );
    }

    const openedAttendance = await this.attendanceRepo.findOne({
      where: {
        user: { id: dto.userId },
        j_date: dto.j_date,
        checkOutTime: IsNull(),
      },
    });

    if (openedAttendance) {
      throw new BadRequestException(
        'This employee already has an open attendance record for this date',
      );
    }

    const attendance = this.attendanceRepo.create({
      user: { id: dto.userId } as User,
      j_date: dto.j_date,
      checkInTime,
      checkOutTime,
      notes: dto.notes ?? null,
      createdBy: { id: managerId } as User,
    });

    const savedAttendance = await this.attendanceRepo.save(attendance);

    return await this.findAttendanceById(savedAttendance.id);
  }

  async update(
    id: number,
    dto: UpdateManagerAttendanceDto,
    managerId: number,
  ) {
    const attendance = await this.findAttendanceById(id);

    if (Object.values(dto).every(value => value === undefined)) {
      throw new BadRequestException(
        'At least one field must be provided for update',
      );
    }

    if (dto.j_date !== undefined) {
      attendance.j_date = dto.j_date;
    }

    if (dto.checkInTime !== undefined) {
      attendance.checkInTime = dto.checkInTime
        ? new Date(dto.checkInTime)
        : null;
    }

    if (dto.checkOutTime !== undefined) {
      attendance.checkOutTime = dto.checkOutTime
        ? new Date(dto.checkOutTime)
        : null;
    }

    if (dto.notes !== undefined) {
      attendance.notes = dto.notes;
    }

    if (attendance.checkOutTime && !attendance.checkInTime) {
      throw new BadRequestException(
        'Check-in time is required when check-out time exists',
      );
    }

    if (
      attendance.checkInTime &&
      attendance.checkOutTime &&
      attendance.checkOutTime.getTime() <
        attendance.checkInTime.getTime()
    ) {
      throw new BadRequestException(
        'Check-out time cannot be earlier than check-in time',
      );
    }

    attendance.updatedBy = { id: managerId } as User;

    await this.attendanceRepo.save(attendance);

    return await this.findAttendanceById(id);
  }
}
