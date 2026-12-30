
import {
  Body,
  Controller,
  Get,
  Patch,
  Request as Req,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiTags,
} from '@nestjs/swagger';

import type { Request as ExpressRequest } from 'express';

import { Roles } from '../../auth/decorators/roles.decorator.js';
import { Role } from '../../../shared/enums/user-role.enum.js';

import { UpdateEmployeeProfileDto } from '../dto/update-employee-profile.dto.js';
import { EmployeesEmployeeService } from '../services/employees-employee.service.js';

interface AuthenticatedRequest extends ExpressRequest {
  user: {
    id: number;
    role: Role;
  };
}

@ApiTags('Employee - Profile')
@ApiBearerAuth()
@Roles(Role.EMPLOYEE)
@Controller('employee/profile')
export class EmployeesEmployeeController {
  constructor(
    private readonly employeesEmployeeService: EmployeesEmployeeService,
  ) {}

  @Get()
  async getProfile(
    @Req() req: AuthenticatedRequest,
  ) {
    return this.employeesEmployeeService.getProfile(
      req.user.id,
    );
  }

  @Patch()
  async updateProfile(
    @Req() req: AuthenticatedRequest,
    @Body() dto: UpdateEmployeeProfileDto,
  ) {
    return this.employeesEmployeeService.updateProfile(
      req.user.id,
      dto,
    );
  }
}
