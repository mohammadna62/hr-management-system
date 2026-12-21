import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Department } from '../entities/department.entity.js';
import { CreateDepartmentDto } from '../dto/create-department.dto.js';
import { UpdateDepartmentDto } from '../dto/update-department.dto.js';
import { ApiBearerAuth } from '@nestjs/swagger';

/**
 * Service for managing departments in the admin panel.
 * Provides full CRUD operations.
 */
@ApiBearerAuth()
@Injectable()
export class DepartmentsManagerService {
  constructor(
    @InjectRepository(Department)
    private readonly departmentRepository: Repository<Department>,
  ) {}

  /** Create a new department. */
  async create(payload: CreateDepartmentDto): Promise<Department> {
    const department = this.departmentRepository.create(payload);
    return await this.departmentRepository.save(department);
  }

  /** Retrieve all departments. */
  async findAll(): Promise<Department[]> {
    return await this.departmentRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  /** Retrieve a department by its ID. */
  async findOne(id: number): Promise<Department> {
    const department = await this.departmentRepository.findOne({
      where: { id },
    });
    if (!department) {
      throw new NotFoundException(`Department with id ${id} not found`);
    }
    return department;
  }

  /** Update department information. */
  async update(id: number, payload: UpdateDepartmentDto): Promise<Department> {
    const department = await this.findOne(id);
    const merged = this.departmentRepository.merge(department, payload);
    return await this.departmentRepository.save(merged);
  }

  /** Delete a department. */
  async remove(id: number): Promise<void> {
    const department = await this.findOne(id);
    await this.departmentRepository.remove(department);
  }
}
