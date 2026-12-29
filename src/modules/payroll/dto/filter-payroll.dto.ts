import { IsOptional, IsInt, IsString, Matches, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for filtering payroll records
 */
export class FilterPayrollDto {
  /**
   * User ID (for managers)
   */
  @ApiPropertyOptional({
    description: 'User ID (managers only)',
    example: 1,
  })
  @Type(() => Number)
  @IsInt({ message: 'User ID must be an integer' })
  @Min(1, { message: 'User ID must be greater than zero' })
  @IsOptional()
  userId?: number;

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
   * Payment status
   */
  @ApiPropertyOptional({
    description: 'Payment status',
    example: 'paid',
    enum: ['pending', 'paid'],
  })
  @IsOptional()
  status?: 'pending' | 'paid';
}