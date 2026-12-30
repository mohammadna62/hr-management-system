
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator';

import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for filtering employee payroll records.
 */
export class FilterEmployeePayrollDto {
  /**
   * Start of the salary period range.
   */
  @ApiPropertyOptional({
    description: 'Start salary period (format: YYYY-MM)',
    example: '2026-01',
  })
  @IsString({ message: 'Start period must be a string' })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: 'Invalid start period format. Expected YYYY-MM (e.g. 2026-01)',
  })
  @IsOptional()
  startPeriod?: string;

  /**
   * End of the salary period range.
   */
  @ApiPropertyOptional({
    description: 'End salary period (format: YYYY-MM)',
    example: '2026-12',
  })
  @IsString({ message: 'End period must be a string' })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: 'Invalid end period format. Expected YYYY-MM (e.g. 2026-12)',
  })
  @IsOptional()
  endPeriod?: string;

  /**
   * Field used to sort payroll records.
   */
  @ApiPropertyOptional({
    description: 'Field used to sort payroll records',
    example: 'salaryPeriod',
    enum: ['salaryPeriod', 'createdAt'],
    default: 'salaryPeriod',
  })
  @IsIn(['salaryPeriod', 'createdAt'], {
    message: 'Sort field must be salaryPeriod or createdAt',
  })
  @IsOptional()
  sortBy?: 'salaryPeriod' | 'createdAt';

  /**
   * Sort direction.
   */
  @ApiPropertyOptional({
    description: 'Sort direction',
    example: 'DESC',
    enum: ['ASC', 'DESC'],
    default: 'DESC',
  })
  @IsIn(['ASC', 'DESC'], {
    message: 'Sort order must be ASC or DESC',
  })
  @IsOptional()
  order?: 'ASC' | 'DESC';

  /**
   * Page number.
   */
  @ApiPropertyOptional({
    description: 'Page number',
    example: 1,
    default: 1,
  })
  @Type(() => Number)
  @IsInt({ message: 'Page must be an integer' })
  @Min(1, { message: 'Page must be greater than zero' })
  @IsOptional()
  page?: number;

  /**
   * Number of records per page.
   */
  @ApiPropertyOptional({
    description: 'Number of records per page',
    example: 10,
    default: 10,
  })
  @Type(() => Number)
  @IsInt({ message: 'Limit must be an integer' })
  @Min(1, { message: 'Limit must be greater than zero' })
  @Max(100, { message: 'Limit cannot exceed 100' })
  @IsOptional()
  limit?: number;
}
