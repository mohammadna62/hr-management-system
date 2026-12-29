
import { IsOptional, IsString, Matches } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for filtering attendance records
 */
export class FilterAttendanceDto {
  /**
   * Start date
   */
  @ApiPropertyOptional({
    description: 'Start date',
    example: '2026-09-16',
  })
  @IsOptional()
  @IsString({ message: 'Start date must be a valid string' })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, {
    message:
      'Invalid start date format. Expected format: yyyy-MM-dd (e.g. 2026-09-16)',
  })
  startTime?: string;

  /**
   * End date
   */
  @ApiPropertyOptional({
    description: 'End date',
    example: '2026-10-16',
  })
  @IsOptional()
  @IsString({ message: 'End date must be a valid string' })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, {
    message:
      'Invalid end date format. Expected format: yyyy-MM-dd (e.g. 2026-10-16)',
  })
  endTime?: string;
}
