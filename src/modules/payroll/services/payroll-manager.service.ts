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

    const payroll = this.payrollRepo.create({
      user,
      salaryPeriod: dto.salaryPeriod,
      baseSalary: dto.baseSalary,
      bonuses,
      deduction,
      totalAmount,
      notes:dto.notes || null
    });

    return this.payrollRepo.save(payroll);
  }
}
