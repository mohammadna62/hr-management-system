
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Payroll } from './entities/payroll.entity.js';
import { User } from '../auth/entities/user.entity.js';

import { PayrollManagerController } from './controllers/payroll-manager.controller.js';
import { PayrollEmployeeController } from './controllers/payroll-employee.controller.js';

import { PayrollManagerService } from './services/payroll-manager.service.js';
import { PayrollEmployeeService } from './services/payroll-employee.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Payroll, User]),
  ],
  controllers: [
    PayrollManagerController,
    PayrollEmployeeController,
  ],
  providers: [
    PayrollManagerService,
    PayrollEmployeeService,
  ],
})
export class PayrollModule {}
