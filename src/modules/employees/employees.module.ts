import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from '../auth/entities/user.entity.js';

import { EmployeesManagerService } from './services/employees-manager.service.js';
import { EmployeesEmployeeService } from './services/employees-employee.service.js';

import { EmployeesManagerController } from './controllers/employees-manager.controller.js';
import { EmployeesEmployeeController } from './controllers/employees-employee.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [
    EmployeesManagerController,
    EmployeesEmployeeController,
  ],
  providers: [
    EmployeesManagerService,
    EmployeesEmployeeService,
  ],
})
export class EmployeesModule {}