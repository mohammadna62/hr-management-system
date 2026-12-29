
import {
  Controller,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';

import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Roles } from '../../auth/decorators/roles.decorator.js';
import { Role } from '../../../shared/enums/user-role.enum.js';

import { EmployeesManagerService } from '../services/employees-manager.service.js';
import { UpdateEmployeeProfileDto } from '../dto/update-employee-profile.dto.js';

@ApiTags('Manager - Employees')
@ApiBearerAuth()
@Roles(Role.MANAGER)
@Controller('manager/employees')
export class EmployeesManagerController {
  constructor(
    private readonly employeesManagerService: EmployeesManagerService,
  ) {}

  @Get()
  async findAll() {
    return await this.employeesManagerService.findAll();
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return await this.employeesManagerService.findOne(id);
  }

  @Patch(':id')
  async updateEmployee(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEmployeeProfileDto,
  ) {
    return await this.employeesManagerService.updateEmployee(id, dto);
  }

  @Delete(':id')
  async deleteEmployee(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return await this.employeesManagerService.deleteEmployee(id);
  }
}
