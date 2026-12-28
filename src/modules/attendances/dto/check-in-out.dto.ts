import { IsOptional, IsString, Matches } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for employee check-in and check-out
 */
export class CheckInOutDto {
  /**
   * Optional note
   */
  @ApiPropertyOptional({
    description: 'Optional note for check-in or check-out',
    example: 'Late arrival due to traffic',
  })
  @IsString({ message: 'Note must be a string' })
  @IsOptional()
  notes?: string;

  @ApiPropertyOptional({
    description: 'Date of the day',
    example: '2020/09/16',
  })
  @IsString({ message: 'Date must be a string' })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, {
    message:
      'Invalid start date format. Expected format: yyyy-MM-dd (e.g. 2026-09-16)',
  })
  @IsOptional()
  j_date: string;
}
