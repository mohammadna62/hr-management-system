
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { User } from '../../auth/entities/user.entity.js';
import type { Relation } from 'typeorm';
import { PayrollStatus } from '../enums/payroll-status.enum.js';

@Entity('payrolls')
export class Payroll {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, { eager: true })
  user: Relation<User>;

  @Column({ type: 'varchar', length: 7 })
  salaryPeriod: string;

  @Column({ type: 'decimal', precision: 20, scale: 0 })
  baseSalary: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 0,
    default: 0,
  })
  bonuses: number;

  @Column({
    type: 'decimal',
    precision: 20,
    scale: 0,
    default: 0,
  })
  deduction: number;

  @Column({ type: 'decimal', precision: 20, scale: 0 })
  totalAmount: number;

  @Column({
    type: 'enum',
    enum: PayrollStatus,
    default: PayrollStatus.PENDING,
  })
  status: PayrollStatus;

  @Column({ type: 'timestamp', nullable: true })
  paymentDate: Date | null;

  @Column({ type: 'varchar', length: 250, nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
