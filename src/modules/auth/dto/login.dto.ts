//import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class LoginDto {
//   @ApiProperty({
//     description: 'User mobile number (must match the Iranian mobile number format)',
//     example: '09135882813',
//     pattern: '^09\\d{9}$',
//     minLength: 11,
//     maxLength: 11
//   })
  @IsString({ message: 'Mobile number must be a string' })
  @IsNotEmpty({ message: 'Mobile number is required' })
  @Matches(/^09\d{9}$/, { message: 'Mobile number must match the format (09xxxxxxxxx)' })
  mobile: string;

//   @ApiProperty({
//     description: 'User password',
//     example: '123456'
//   })
  @IsString({ message: 'Password must be a string' })
  @IsNotEmpty({ message: 'Password is required' })
  password: string;
}