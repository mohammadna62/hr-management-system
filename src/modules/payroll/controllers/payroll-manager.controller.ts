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
  ApiTags,
  ApiOperation,
} from '@nestjs/swagger';

import { PayrollManagerService } from '../services/payroll-manager.service.js';
import { CreatePayrollDto } from '../dto/create-payroll.dto.js';
import { UpdatePayrollDto } from '../dto/update-payroll.dto.js';
import { FilterPayrollDto } from '../dto/filter-payroll.dto.js';
import { Payroll } from '../entities/payroll.entity.js';

import { Roles } from '../../auth/decorators/roles.decorator.js';
import { Role } from '../../../shared/enums/user-role.enum.js';

/**
 * Payroll management controller for the manager panel.
 * Only users with the manager role can access these routes.
 */
@ApiTags('Manager - Payroll')
@ApiBearerAuth()
@Roles(Role.MANAGER)
@Controller('manager/payroll')
export class PayrollManagerController {
  constructor(
    private readonly payrollService: PayrollManagerService,
  ) {}

  /**
   * Create a new payroll record.
   */
  @Post()
  @ApiOperation({
    summary: 'Create a new payroll record',
  })
  async create(
    @Body() dto: CreatePayrollDto,
  ): Promise<Payroll> {
    return await this.payrollService.create(dto);
  }

  /**
   * Retrieve all payroll records with optional filters.
   */
  @Get()
  @ApiOperation({
    summary: 'Retrieve all payroll records',
  })
  async findAll(
    @Query() filters: FilterPayrollDto,
  ): Promise<Payroll[]> {
    return await this.payrollService.findAll(filters);
  }

  /**
   * Retrieve a payroll record by its ID.
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Retrieve a payroll record by ID',
  })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<Payroll> {
    return await this.payrollService.findOne(id);
  }

  /**
   * Update an existing payroll record.
   */
  @Patch(':id')
  @ApiOperation({
    summary: 'Update a payroll record',
  })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePayrollDto,
  ): Promise<Payroll> {
    return await this.payrollService.update(id, dto);
  }

  /**
   * Delete a payroll record.
   */
  @Delete(':id')
  @ApiOperation({
    summary: 'Delete a payroll record',
  })
  async remove(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ success: boolean }> {
    await this.payrollService.remove(id);

    return { success: true };
  }
}