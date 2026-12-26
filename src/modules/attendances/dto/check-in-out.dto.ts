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
    example: '1404/09/26',
  })
  @IsString({ message: 'Date must be a string' })
  @Matches(
    /^(13|14)\d{2}\/(0[1-9]|1[0-2])\/(0[1-9]|[12][0-9]|3[01])$/,
    {
      message:
        'Invalid date format. Expected format: yyyy/mm/dd (e.g. 1404/09/26)',
    },
  )
  @IsOptional()
  j_date: string;
}