import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from '../auth/entities/user.entity.js';

import { EmployeesManagerService } from './services/employees-manager.service.js';
import { EmployeesManagerController } from './controllers/employees-manager.controller.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
  ],
  controllers: [
    EmployeesManagerController,
  ],
  providers: [
    EmployeesManagerService,
  ],
})
export class EmployeesModule {}