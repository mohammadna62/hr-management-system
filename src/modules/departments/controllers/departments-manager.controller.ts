import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { DepartmentsManagerService } from '../services/departments-manager.service.js';
import { CreateDepartmentDto } from '../dto/create-department.dto.js';
import { UpdateDepartmentDto } from '../dto/update-department.dto.js';
import { Department } from '../entities/department.entity.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '../../../shared/enums/user-role.enum.js';
import { Roles } from '../../../modules/auth/decorators/roles.decorator.js';

/**
 * Admin controller for managing departments.
 * Provides CRUD endpoints for department management.
 */
@ApiTags('Managers')
@ApiBearerAuth()
@Roles(Role.MANAGER)
@Controller('manager/departments')
export class DepartmentsManagerController {
  constructor(private readonly departmentsService: DepartmentsManagerService) {}

  /** POST /admin/departments */
  @Post()
  async create(@Body() dto: CreateDepartmentDto): Promise<Department> {
    return await this.departmentsService.create(dto);
  }

  /** GET /admin/departments */
  @Get()
  async findAll(): Promise<Department[]> {
    return await this.departmentsService.findAll();
  }

  /** GET /admin/departments/:id */
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<Department> {
    return await this.departmentsService.findOne(id);
  }

  /** PATCH /admin/departments/:id */
  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDepartmentDto,
  ): Promise<Department> {
    return await this.departmentsService.update(id, dto);
  }

  /** DELETE /admin/departments/:id */
  @Delete(':id')
  async remove(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ success: boolean }> {
    await this.departmentsService.remove(id);
    return { success: true };
  }
}
