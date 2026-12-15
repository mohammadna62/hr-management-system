import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { DepartmentsEmployeeService } from '../services/departments-employee.service.js';
import { Department } from '../entities/department.entity.js';
//import { ApiBearerAuth } from '@nestjs/swagger';
//import { Role } from '../../../shared/enums/user-role.enum';
//import { Roles } from '../../../modules/auth/decorators/roles.decorator';

/**
 * Controller for employees to view departments.
 */
//@ApiBearerAuth()
//@Roles(Role.EMPLOYEE)
@Controller('employee/departments')
export class DepartmentsEmployeeController {
  constructor(
    private readonly departmentsService: DepartmentsEmployeeService,
  ) {}

  /** GET /employee/departments */
  @Get()
  async findAll(): Promise<Department[]> {
    return await this.departmentsService.findAll();
  }

  /** GET /employee/departments/:id */
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<Department> {
    return await this.departmentsService.findOne(id);
  }
}
