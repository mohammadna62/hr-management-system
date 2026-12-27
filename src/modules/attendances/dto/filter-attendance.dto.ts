import { IsOptional, IsString, Matches } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for filtering attendance records
 */
export class FilterAttendanceDto {
  /**
   * Start date (timestamp)
   */
  @ApiPropertyOptional({
    description: 'Start date',
    example: '1405/10/01',
  })
  @IsString({ message: 'Start date must be a valid string' })
  @Matches(
    /^(13|14)\d{2}\/(0[1-9]|1[0-2])\/(0[1-9]|[12][0-9]|3[01])$/,
    {
      message:
        'Invalid start date format. Expected format: yyyy/mm/dd (e.g. 1404/09/26)',
    },
  )
  @IsOptional()
  startTime?: string;

  /**
   * End date (timestamp)
   */
  @ApiPropertyOptional({
    description: 'End date',
    example: '1405/11/30',
  })
  @IsString({ message: 'End date must be a valid string' })
  @Matches(
    /^(13|14)\d{2}\/(0[1-9]|1[0-2])\/(0[1-9]|[12][0-9]|3[01])$/,
    {
      message:
        'Invalid end date format. Expected format: yyyy/mm/dd (e.g. 1404/09/26)',
    },
  )
  @IsOptional()
  endTime?: string;
}