import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Attendance } from "./entities/attendances.entity.js";
import { User } from "../auth/entities/user.entity.js";
import { AttendanceEmployeeService } from "./services/attendance-employee.service.js";
import { AttendanceEmployeeController } from "./controllers/attendance-employee.controller.js";




@Module({
  imports: [
    TypeOrmModule.forFeature([Attendance, User]),
  ],
  controllers: [
    // AttendanceManagerController,
    AttendanceEmployeeController,
  ],
  providers: [
    // AttendanceManagerService,
    AttendanceEmployeeService,
  ],
})
export class AttendanceModule {}
