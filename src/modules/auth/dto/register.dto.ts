
import {
  IsString,
  IsNotEmpty,
  Matches,
  MinLength,
  MaxLength,
  IsOptional,
  IsEmail,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({
    description: 'User first name',
    example: 'Mohammad',
    maxLength: 100,
  })
  @IsString({ message: 'First name must be a string' })
  @IsNotEmpty({ message: 'First name is required' })
  @MaxLength(100, {
    message: 'First name cannot exceed 100 characters',
  })
  firstName: string;

  @ApiProperty({
    description: 'User last name',
    example: 'Naghavi',
    maxLength: 100,
  })
  @IsString({ message: 'Last name must be a string' })
  @IsNotEmpty({ message: 'Last name is required' })
  @MaxLength(100, {
    message: 'Last name cannot exceed 100 characters',
  })
  lastName: string;

  @ApiPropertyOptional({
    description: 'User email address',
    example: 'mohammad@example.com',
    maxLength: 150,
  })
  @IsOptional()
  @IsEmail({}, { message: 'Invalid email address' })
  @MaxLength(150, {
    message: 'Email cannot exceed 150 characters',
  })
  email?: string;

  @ApiProperty({
    description: 'User mobile number (Iranian mobile format)',
    example: '09121111111',
    pattern: '^09\\d{9}$',
    minLength: 11,
    maxLength: 11,
  })
  @IsString({ message: 'Mobile number must be a string' })
  @IsNotEmpty({ message: 'Mobile number is required' })
  @Matches(/^09\d{9}$/, {
    message:
      'Mobile number must match the Iranian mobile number format (09xxxxxxxxx)',
  })
  mobile: string;

  @ApiProperty({
    description: 'User password (minimum 6 characters)',
    example: '123456',
    minLength: 6,
  })
  @IsString({ message: 'Password must be a string' })
  @IsNotEmpty({ message: 'Password is required' })
  @MinLength(6, {
    message: 'Password must be at least 6 characters long',
  })
  password: string;
}
