import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Attendance } from '../entities/attendances.entity.js';

@Injectable()
export class AttendanceEmployeeService {
  constructor(
    @InjectRepository(Attendance)
    private readonly attendanceRepo: Repository<Attendance>,
  ) {}
  async checkIn(userId: number, notes?: string) {
    const attendance = await this.attendanceRepo.create({
      user: { id: userId } as any,
      checkInTime: new Date(),
      notes: notes || null,
    });
    return await this.attendanceRepo.save(attendance);
  }
  async checkOut(userId: number, notes?: string) {
    const attendance = await this.attendanceRepo.findOne({
      where: {
        user: { id: userId },
        checkOutTime: IsNull(),
      },
      order: { checkInTime: 'DESC' },
    });
    if (!attendance)
      throw new NotFoundException('There is not any entrance record');
    attendance.checkInTime = new Date();
    if (notes) {
      attendance.notes = attendance.notes
        ? `${attendance.notes}-${notes}`
        : notes;
    }
    return await this.attendanceRepo.save(attendance);
  }
}
