import { IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * DTO for updating a department.
 * All fields are optional because only the fields being updated need to be provided.
 */
export class UpdateDepartmentDto {
  /** New department name. */
  @IsString()
  @IsOptional()
  @MaxLength(100)
  name?: string;

  /** Updated department description. */
  @IsString()
  @IsOptional()
  description?: string;
}