
import {
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  Min,
} from 'class-validator';

import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class FilterManagerAttendanceDto {
  @ApiPropertyOptional({
    description: 'Filter by employee ID',
    example: 12,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  userId?: number;

  @ApiPropertyOptional({
    description: 'Start date',
    example: '2026-12-01',
  })
  @IsOptional()
  @IsDateString(
    { strict: true },
    { message: 'Invalid start date. Expected format: YYYY-MM-DD' },
  )
  startTime?: string;

  @ApiPropertyOptional({
    description: 'End date',
    example: '2026-12-28',
  })
  @IsOptional()
  @IsDateString(
    { strict: true },
    { message: 'Invalid end date. Expected format: YYYY-MM-DD' },
  )
  endTime?: string;

  @ApiPropertyOptional({
    description: 'Attendance status',
    enum: ['completed', 'incomplete'],
  })
  @IsOptional()
  @IsIn(['completed', 'incomplete'])
  status?: 'completed' | 'incomplete';
}
