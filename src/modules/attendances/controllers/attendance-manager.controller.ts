
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import { Roles } from '../../auth/decorators/roles.decorator.js';
import { Role } from '../../../shared/enums/user-role.enum.js';

import { AttendanceManagerService } from '../services/attendance-manager.service.js';

import { CreateManagerAttendanceDto } from '../dto/create-manager-attendance.dto.js';
import { UpdateManagerAttendanceDto } from '../dto/update-manager-attendance.dto.js';
import { FilterManagerAttendanceDto } from '../dto/filter-manager-attendance.dto.js';

@ApiTags('Manager - Attendance')
@ApiBearerAuth()
@Roles(Role.MANAGER)
@Controller('manager/attendances')
export class AttendanceManagerController {
  constructor(
    private readonly attendanceService: AttendanceManagerService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Get all attendance records with filters',
  })
  async findAll(
    @Query() filters: FilterManagerAttendanceDto,
  ) {
    return await this.attendanceService.findAll(filters);
  }

  @Get('employee/:userId')
  @ApiOperation({
    summary: 'Get attendance records of a specific employee',
  })
  async findByEmployee(
    @Param('userId', ParseIntPipe) userId: number,
  ) {
    return await this.attendanceService.findByEmployee(userId);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get attendance record by ID',
  })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return await this.attendanceService.findOne(id);
  }

  @Post()
  @ApiOperation({
    summary: 'Create attendance record for an employee',
  })
  async create(
    @Body() dto: CreateManagerAttendanceDto,
  ) {
    return await this.attendanceService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update attendance record',
  })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateManagerAttendanceDto,
  ) {
    return await this.attendanceService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete attendance record',
  })
  async remove(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return await this.attendanceService.remove(id);
  }
}
