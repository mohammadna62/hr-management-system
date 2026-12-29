import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Payroll } from '../entities/payroll.entity.js';
import { Repository } from 'typeorm';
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

  async create(dto: CreatePayrollDto) {
    const user = await this.userRepo.findOne({ where: { id: dto.userId } });
    if (!user) throw new NotFoundException('User not found');
    const existing = await this.payrollRepo.findOne({
      where: {
        user: { id: dto.userId },
        salaryPeriod: dto.salaryPeriod,
      },
    });
    if (existing)
      throw new BadRequestException(
        'A payslip has already been issued for this salary period.',
      );

    const bonuses = dto.bonuses || 0;
    const deduction = dto.deductions || 0;
    const totalAmount = dto.baseSalary + bonuses - deduction;

    let paymentDate;
    if (dto.status) {
      if (dto.status == PayrollStatus.PAID) paymentDate = new Date();
    }

    const payroll = this.payrollRepo.create({
      user,
      salaryPeriod: dto.salaryPeriod,
      baseSalary: dto.baseSalary,
      bonuses,
      deduction,
      totalAmount,
      paymentDate: paymentDate || null,
      status: dto.status || PayrollStatus.PENDING,
      notes: dto.notes || null,
    });

    return this.payrollRepo.save(payroll);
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

    return await queryBuilder
      .orderBy('payrolls.salaryPeriod', 'DESC')
      .addOrderBy('payrolls.createdAt', 'DESC')
      .getMany();
  }
  async update(id: number, dto: UpdatePayrollDto) {
    const payroll = await this.findOne(id);

    this.payrollRepo.merge(payroll, {
      salaryPeriod: dto.salaryPeriod,
      baseSalary: dto.baseSalary,
      bonuses: dto.bonuses,
      deduction: dto.deductions,
      status: dto.status,
    });

    if (dto.status === PayrollStatus.PAID && !payroll.paymentDate) {
      payroll.paymentDate = new Date();
    }

    payroll.totalAmount =
      payroll.baseSalary + payroll.bonuses - payroll.deduction;

    return await this.payrollRepo.save(payroll);
  }
  async findOne(id: number) {
    const payroll = await this.payrollRepo.findOne({
      where: { id },
      relations: { user: true },
    });
    if (!payroll) throw new NotFoundException('Payroll not found');

    return payroll;
  }
  async remove(id: number) {
    const payroll = await this.findOne(id);
    await this.payrollRepo.remove(payroll);
  }
}
