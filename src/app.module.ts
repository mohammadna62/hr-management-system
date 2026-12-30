
import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { DepartmentsModule } from './modules/departments/department.module.js';
import { TasksModule } from './common/tasks/tasks.module.js';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from './modules/auth/auth.module.js';
import { APP_GUARD } from '@nestjs/core';
import { jwtAuthGuard } from './modules/auth/guards/jwt-auth.guard.js';
import { RolesGuard } from './modules/auth/guards/roles.guard.js';
import { AttendanceModule } from './modules/attendances/attendances.module.js';
import { EmployeesModule } from './modules/employees/employees.module.js';
import { PayrollModule } from './modules/payroll/payroll.module.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

@Module({
  imports: [
    //* ConfigModule for get env variable data
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    //* Connect to database with TypeORM
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get('DB_HOST', 'localhost'),
        port: Number(configService.get('DB_PORT', 3306)),
        username: configService.get('DB_USER', 'root'),
        password: configService.get('DB_PASS', ''),
        database: configService.get('DB_NAME', 'hr_db'),
        entities: [join(__dirname, '/**/entities/*.entity{.ts,.js}')],
        synchronize: configService.get('DB_SYNCHRONIZE', 'true') === 'true',
      }),
      inject: [ConfigService],
    }),

    //* Import Project Modules
    DepartmentsModule,
    AuthModule,
    ScheduleModule.forRoot(),
    TasksModule,
    AttendanceModule,
    EmployeesModule,
    PayrollModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: jwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
