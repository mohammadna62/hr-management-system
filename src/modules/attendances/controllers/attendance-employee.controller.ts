import { Body, Controller, Post } from '@nestjs/common';
import { AttendanceEmployeeService } from '../services/attendance-employee.service.js';
import { Role } from '../../../shared/enums/user-role.enum.js';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CheckInOutDto } from '../dto/check-in-out.dto.js';
import { User } from '../../../common/decorators/user.decorator.js';
import { Attendance } from '../entities/attendances.entity.js';

@ApiBearerAuth()
@Roles(Role.EMPLOYEE)
@Controller('employee/attendance')
export class AttendanceEmployeeController {
  constructor(private readonly attendanceService: AttendanceEmployeeService) {}

  @Post('check-in')
  async checkIn(
    @Body() dto: CheckInOutDto,
    @User() user: { id: number; role: string },
  ): Promise<Attendance> {
    return await this.attendanceService.checkIn(user.id, dto.j_date, dto.notes);
  }
  @Post('check-out')
  async checkOut(
    @Body() dto: CheckInOutDto,
    @User() user: { id: number; role: string },
  ): Promise<Attendance> {
    return await this.attendanceService.checkOut(
      user.id,
      dto.j_date,
      dto.notes,
    );
  }
}
