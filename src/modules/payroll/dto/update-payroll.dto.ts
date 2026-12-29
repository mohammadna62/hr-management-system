import {
  IsOptional,
  IsString,
  IsNumber,
  IsEnum,
  Min,
  Matches,
} from 'class-validator';

import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PayrollStatus } from '../enums/payroll-status.enum.js';

/**
 * DTO for updating a payroll record
 */
export class UpdatePayrollDto {
  /**
   * Salary period (year and month)
   */
  @ApiPropertyOptional({
    description: 'Salary period (format: YYYY-MM)',
    example: '2026-08',
  })
  @IsString({ message: 'Salary period must be a string' })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: 'Invalid salary period format. Expected YYYY-MM (e.g. 2026-01)',
  })
  @IsOptional()
  salaryPeriod?: string;

  /**
   * Base salary
   */
  @ApiPropertyOptional({
    description: 'Base salary',
    example: 5000000,
  })
  @Type(() => Number)
  @IsNumber({}, { message: 'Base salary must be a number' })
  @Min(0, { message: 'Base salary cannot be negative' })
  @IsOptional()
  baseSalary?: number;

  /**
   * Bonuses
   */
  @ApiPropertyOptional({
    description: 'Bonuses',
    example: 500000,
  })
  @Type(() => Number)
  @IsNumber({}, { message: 'Bonuses must be a number' })
  @Min(0, { message: 'Bonuses cannot be negative' })
  @IsOptional()
  bonuses?: number;

  /**
   * Deductions
   */
  @ApiPropertyOptional({
    description: 'Deductions',
    example: 200000,
  })
  @Type(() => Number)
  @IsNumber({}, { message: 'Deductions must be a number' })
  @Min(0, { message: 'Deductions cannot be negative' })
  @IsOptional()
  deductions?: number;

  /**
   * Payment status
   */
  @ApiPropertyOptional({
    description: 'Payment status',
    example: PayrollStatus.PENDING,
    enum: PayrollStatus,
  })
  @IsEnum(PayrollStatus, {
    message: `Status must be ${PayrollStatus.PAID} or ${PayrollStatus.PENDING}`,
  })
  @IsOptional()
  status?: PayrollStatus;

  /**
   * Additional notes
   */
  @ApiPropertyOptional({
    description: 'Additional notes',
    example: 'Payment completed',
  })
  @IsString({ message: 'Notes must be a string' })
  @IsOptional()
  notes?: string;
}