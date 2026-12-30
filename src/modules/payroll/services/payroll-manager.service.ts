
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { Payroll } from '../entities/payroll.entity.js';
import { User } from '../../auth/entities/user.entity.js';
import { CreatePayrollDto } from '../dto/create-payroll.dto.js';
import { FilterPayrollDto } from '../dto/filter-payroll.dto.js';
import { PayrollStatus } from '../enums/payroll-status.enum.js';
import { UpdatePayrollDto } from '../dto/update-payroll.dto.js';

@Injectable()
export class PayrollManagerService {
  constructor(
    @InjectRepository(Payroll)
    private readonly payrollRepo: Repository<Payroll>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  private toAmount(value: number | string): bigint {
    const amount = String(value);

    if (!/^\d+$/.test(amount)) {
      throw new BadRequestException(
        'Payroll amounts must be non-negative integers.',
      );
    }

    const result = BigInt(amount);

    if (result > BigInt(Number.MAX_SAFE_INTEGER)) {
      throw new BadRequestException(
        'Payroll amount exceeds the supported maximum value.',
      );
    }

    return result;
  }

  private calculateTotal(
    baseSalary: number | string,
    bonuses: number | string,
    deduction: number | string,
  ): number {
    const total =
      this.toAmount(baseSalary) +
      this.toAmount(bonuses) -
      this.toAmount(deduction);

    if (total < 0n) {
      throw new BadRequestException(
        'Total payroll amount cannot be negative.',
      );
    }

    if (total > BigInt(Number.MAX_SAFE_INTEGER)) {
      throw new BadRequestException(
        'Total payroll amount exceeds the supported maximum value.',
      );
    }

    return Number(total);
  }

  private handleDatabaseError(error: unknown): never {
    if (error instanceof QueryFailedError) {
      const driverError = error.driverError as { code?: string };

      if (
        [
          'ER_WARN_DATA_OUT_OF_RANGE',
          'ER_DATA_OUT_OF_RANGE',
          'ER_WARN_DATA_TRUNCATED',
        ].includes(driverError.code || '')
      ) {
        throw new BadRequestException(
          'One or more payroll amounts are outside the allowed range.',
        );
      }
    }

    throw error;
  }

  async create(dto: CreatePayrollDto) {
    const user = await this.userRepo.findOne({
      where: { id: dto.userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const existing = await this.payrollRepo.findOne({
      where: {
        user: { id: dto.userId },
        salaryPeriod: dto.salaryPeriod,
      },
    });

    if (existing) {
      throw new BadRequestException(
        'A payslip has already been issued for this salary period.',
      );
    }

    const bonuses = dto.bonuses ?? 0;
    const deduction = dto.deductions ?? 0;

    const totalAmount = this.calculateTotal(
      dto.baseSalary,
      bonuses,
      deduction,
    );

    const status = dto.status ?? PayrollStatus.PENDING;

    const payroll = this.payrollRepo.create({
      user,
      salaryPeriod: dto.salaryPeriod,
      baseSalary: dto.baseSalary,
      bonuses,
      deduction,
      totalAmount,
      paymentDate:
        status === PayrollStatus.PAID ? new Date() : null,
      status,
      notes: dto.notes ?? null,
    });

    try {
      return await this.payrollRepo.save(payroll);
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  async findAll(filters: FilterPayrollDto) {
    const queryBuilder = this.payrollRepo
      .createQueryBuilder('payrolls')
      .leftJoinAndSelect('payrolls.user', 'users');

    if (filters.userId) {
      queryBuilder.andWhere('payrolls.userId = :userId', {
        userId: filters.userId,
      });
    }

    if (filters.salaryPeriod) {
      queryBuilder.andWhere('payrolls.salaryPeriod = :salaryPeriod', {
        salaryPeriod: filters.salaryPeriod,
      });
    }

    if (filters.status) {
      queryBuilder.andWhere('payrolls.status = :status', {
        status: filters.status,
      });
    }

    return queryBuilder
      .orderBy('payrolls.salaryPeriod', 'DESC')
      .addOrderBy('payrolls.createdAt', 'DESC')
      .getMany();
  }

  async update(id: number, dto: UpdatePayrollDto) {
    const payroll = await this.findOne(id);

    if (dto.salaryPeriod !== undefined) {
      payroll.salaryPeriod = dto.salaryPeriod;
    }

    if (dto.baseSalary !== undefined) {
      payroll.baseSalary = dto.baseSalary;
    }

    if (dto.bonuses !== undefined) {
      payroll.bonuses = dto.bonuses;
    }

    if (dto.deductions !== undefined) {
      payroll.deduction = dto.deductions;
    }

    if (dto.status !== undefined) {
      payroll.status = dto.status;
    }

    if (dto.notes !== undefined) {
      payroll.notes = dto.notes;
    }

    if (dto.status === PayrollStatus.PAID && !payroll.paymentDate) {
      payroll.paymentDate = new Date();
    }

    payroll.totalAmount = this.calculateTotal(
      payroll.baseSalary,
      payroll.bonuses,
      payroll.deduction,
    );

    try {
      return await this.payrollRepo.save(payroll);
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  async findOne(id: number) {
    const payroll = await this.payrollRepo.findOne({
      where: { id },
      relations: { user: true },
    });

    if (!payroll) {
      throw new NotFoundException('Payroll not found');
    }

    return payroll;
  }

  async remove(id: number) {
    const payroll = await this.findOne(id);
    await this.payrollRepo.remove(payroll);
  }
}
