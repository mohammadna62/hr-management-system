
import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Request as Req,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
} from '@nestjs/swagger';

import type { Request as ExpressRequest } from 'express';

import { Roles } from '../../auth/decorators/roles.decorator.js';
import { Role } from '../../../shared/enums/user-role.enum.js';

import { FilterEmployeePayrollDto } from '../dto/filter-employee-payroll.dto.js';
import { PayrollEmployeeService } from '../services/payroll-employee.service.js';

interface AuthenticatedRequest extends ExpressRequest {
  user: {
    id: number;
    role: Role;
  };
}

/**
 * Payroll controller for the employee panel.
 * Only users with the employee role can access these routes.
 */
@ApiTags('Employee - Payroll')
@ApiBearerAuth()
@Roles(Role.EMPLOYEE)
@Controller('employee/payroll')
export class PayrollEmployeeController {
  constructor(
    private readonly payrollService: PayrollEmployeeService,
  ) {}

  /**
   * Retrieve the authenticated employee's payroll records.
   */
  @Get()
  @ApiOperation({
    summary: 'Retrieve employee payroll records',
  })
  async findAll(
    @Req() req: AuthenticatedRequest,
    @Query() filters: FilterEmployeePayrollDto,
  ) {
    return this.payrollService.findAll(
      req.user.id,
      filters,
    );
  }

  /**
   * Retrieve a payroll record by ID.
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Retrieve an employee payroll record by ID',
  })
  async findOne(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.payrollService.findOne(
      req.user.id,
      id,
    );
  }
}
