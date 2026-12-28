import {
  Controller,
  Get,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiTags,
} from '@nestjs/swagger';

import { Roles } from '../../auth/decorators/roles.decorator.js';
import { Role } from '../../../shared/enums/user-role.enum.js';

import { EmployeesManagerService } from '../services/employees-manager.service.js';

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
}