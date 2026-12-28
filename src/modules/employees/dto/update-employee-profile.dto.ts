import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';

import {
  ApiPropertyOptional,
} from '@nestjs/swagger';

export class UpdateEmployeeProfileDto {
  @ApiPropertyOptional({
    description: 'User first name',
    example: 'Mohammad',
    maxLength: 100,
  })
  @ValidateIf((_object, value) => value !== undefined)
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'First name must be a string' })
  @IsNotEmpty({ message: 'First name cannot be empty' })
  @MaxLength(100, {
    message: 'First name cannot exceed 100 characters',
  })
  firstName?: string;

  @ApiPropertyOptional({
    description: 'User last name',
    example: 'Naghavi',
    maxLength: 100,
  })
  @ValidateIf((_object, value) => value !== undefined)
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'Last name must be a string' })
  @IsNotEmpty({ message: 'Last name cannot be empty' })
  @MaxLength(100, {
    message: 'Last name cannot exceed 100 characters',
  })
  lastName?: string;

  @ApiPropertyOptional({
    description: 'User email address. Use null to remove the email.',
    example: 'mohammad@example.com',
    maxLength: 150,
    nullable: true,
  })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsEmail({}, { message: 'Invalid email address' })
  @MaxLength(150, {
    message: 'Email cannot exceed 150 characters',
  })
  email?: string | null;
}