import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Department } from './entities/department.entity.js';
import { DepartmentsManagerController } from './controllers/manager-departments.controller.js';
import { DepartmentsEmployeeController } from './controllers/employee-departments.controller.js';
import { DepartmentsEmployeeService } from './services/employee-departments.service.js';
import { DepartmentsManagerService } from './services/manager-departments.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Department])],
  controllers: [DepartmentsManagerController,DepartmentsEmployeeController],
  providers: [DepartmentsManagerService,DepartmentsEmployeeService],
})
export class DepartmentsModule {}
