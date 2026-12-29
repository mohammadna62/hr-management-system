import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsOptional,
  IsEnum,
  Min,
  Matches,
} from 'class-validator';

import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PayrollStatus } from '../enums/payroll-status.enum.js';

/**
 * DTO for creating a payroll record
 */
export class CreatePayrollDto {
  /**
   * User ID
   */
  @ApiProperty({
    description: 'User ID',
    example: 1,
  })
  @Type(() => Number)
  @IsNumber({}, { message: 'User ID must be a number' })
  @Min(1, { message: 'User ID must be greater than zero' })
  @IsNotEmpty({ message: 'User ID is required' })
  userId: number;

  /**
   * Salary period (year and month)
   */
  @ApiProperty({
    description: 'Salary period (format: YYYY-MM)',
    example: '2026-08',
  })
  @IsString({ message: 'Salary period must be a string' })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: 'Invalid salary period format. Expected YYYY-MM (e.g. 2026-01)',
  })
  @IsNotEmpty({ message: 'Salary period is required' })
  salaryPeriod: string;

  /**
   * Base salary
   */
  @ApiProperty({
    description: 'Base salary',
    example: 5000000,
  })
  @Type(() => Number)
  @IsNumber({}, { message: 'Base salary must be a number' })
  @Min(0, { message: 'Base salary cannot be negative' })
  @IsNotEmpty({ message: 'Base salary is required' })
  baseSalary: number;

  /**
   * Bonuses (optional)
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
   * Deductions (optional)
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
   * Payment status (optional)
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
   * Additional notes (optional)
   */
  @ApiPropertyOptional({
    description: 'Additional notes',
    example: 'Salary payment for January',
  })
  @IsString({ message: 'Notes must be a string' })
  @IsOptional()
  notes?: string;
}