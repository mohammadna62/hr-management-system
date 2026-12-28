
import {
  IsString,
  IsNotEmpty,
  Matches,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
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
