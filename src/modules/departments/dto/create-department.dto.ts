import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * DTO for creating a department.
 * This class is used as the request body for POST requests.
 */
export class CreateDepartmentDto {
  /** Department name (required). */
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  /** Department description (optional). */
  @IsString()
  @IsOptional()
  description?: string;
}