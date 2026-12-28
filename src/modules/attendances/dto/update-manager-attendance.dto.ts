
import {
  IsDateString,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateManagerAttendanceDto {
  @ApiPropertyOptional({
    description: 'Attendance date',
    example: '2026-12-28',
  })
  @IsOptional()
  @IsDateString(
    { strict: true },
    { message: 'Invalid date. Expected format: YYYY-MM-DD' },
  )
  j_date?: string;

  @ApiPropertyOptional({
    description: 'Check-in timestamp',
    example: '2026-12-28T08:00:00.000Z',
  })
  @IsOptional()
  @IsDateString(
    { strict: true },
    { message: 'Invalid check-in date' },
  )
  checkInTime?: string | null;

  @ApiPropertyOptional({
    description: 'Check-out timestamp',
    example: '2026-12-28T16:00:00.000Z',
  })
  @IsOptional()
  @IsDateString(
    { strict: true },
    { message: 'Invalid check-out date' },
  )
  checkOutTime?: string | null;

  @ApiPropertyOptional({
    description: 'Attendance notes',
    example: 'Updated attendance information',
  })
  @IsOptional()
  @IsString({ message: 'Notes must be a string' })
  @MaxLength(2000)
  notes?: string | null;
}
