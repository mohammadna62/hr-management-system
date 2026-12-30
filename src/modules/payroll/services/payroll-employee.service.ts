
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Payroll } from '../entities/payroll.entity.js';
import { FilterEmployeePayrollDto } from '../dto/filter-employee-payroll.dto.js';

@Injectable()
export class PayrollEmployeeService {
  constructor(
    @InjectRepository(Payroll)
    private readonly payrollRepo: Repository<Payroll>,
  ) {}

  /**
   * Retrieve the authenticated employee's payroll records.
   */
  async findAll(userId: number, filters: FilterEmployeePayrollDto) {
    const {
      startPeriod,
      endPeriod,
      sortBy = 'salaryPeriod',
      order = 'DESC',
      page = 1,
      limit = 10,
    } = filters;

    if (
      startPeriod &&
      endPeriod &&
      startPeriod > endPeriod
    ) {
      throw new BadRequestException(
        'Start period cannot be greater than end period',
      );
    }

    const queryBuilder = this.payrollRepo
      .createQueryBuilder('payrolls')
      .select([
        'payrolls.id',
        'payrolls.salaryPeriod',
        'payrolls.baseSalary',
        'payrolls.bonuses',
        'payrolls.deduction',
        'payrolls.totalAmount',
        'payrolls.status',
        'payrolls.paymentDate',
        'payrolls.notes',
        'payrolls.createdAt',
        'payrolls.updatedAt',
      ])
      .where('payrolls.userId = :userId', { userId });

    if (startPeriod) {
      queryBuilder.andWhere(
        'payrolls.salaryPeriod >= :startPeriod',
        { startPeriod },
      );
    }

    if (endPeriod) {
      queryBuilder.andWhere(
        'payrolls.salaryPeriod <= :endPeriod',
        { endPeriod },
      );
    }

    queryBuilder
      .orderBy(`payrolls.${sortBy}`, order)
      .addOrderBy('payrolls.id', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await queryBuilder.getManyAndCount();

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Retrieve a payroll record belonging to the authenticated employee.
   */
  async findOne(userId: number, id: number) {
    const payroll = await this.payrollRepo
      .createQueryBuilder('payrolls')
      .select([
        'payrolls.id',
        'payrolls.salaryPeriod',
        'payrolls.baseSalary',
        'payrolls.bonuses',
        'payrolls.deduction',
        'payrolls.totalAmount',
        'payrolls.status',
        'payrolls.paymentDate',
        'payrolls.notes',
        'payrolls.createdAt',
        'payrolls.updatedAt',
      ])
      .where('payrolls.id = :id', { id })
      .andWhere('payrolls.userId = :userId', { userId })
      .getOne();

    if (!payroll) {
      throw new NotFoundException('Payroll record not found');
    }

    return payroll;
  }
}
