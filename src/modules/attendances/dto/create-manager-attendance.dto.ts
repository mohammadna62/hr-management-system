
import {
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateManagerAttendanceDto {
  @ApiProperty({
    description: 'Employee user ID',
    example: 12,
  })
  @IsInt({ message: 'Employee ID must be an integer' })
  @Min(1, { message: 'Employee ID must be greater than zero' })
  userId: number;

  @ApiProperty({
    description: 'Attendance date',
    example: '2026-12-28',
  })
  @IsDateString(
    { strict: true },
    { message: 'Invalid date. Expected format: YYYY-MM-DD' },
  )
  j_date: string;

  @ApiProperty({
    description: 'Check-in timestamp',
    example: '2026-12-28T08:00:00.000Z',
  })
  @IsDateString(
    { strict: true },
    { message: 'Invalid check-in date' },
  )
  checkInTime: string;

  @ApiPropertyOptional({
    description: 'Check-out timestamp',
    example: '2026-12-28T16:00:00.000Z',
  })
  @IsOptional()
  @IsDateString(
    { strict: true },
    { message: 'Invalid check-out date' },
  )
  checkOutTime?: string;

  @ApiPropertyOptional({
    description: 'Attendance notes',
    example: 'Manual attendance registration',
  })
  @IsOptional()
  @IsString({ message: 'Notes must be a string' })
  @MaxLength(2000)
  notes?: string;
}
