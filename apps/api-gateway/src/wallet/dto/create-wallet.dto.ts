import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateWalletDto {
  @ApiProperty({
    example: 'alice',
    maxLength: 64,
    description: 'Unique user id to own the wallet. The wallet starts at balance 0.00.',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  userId: string;
}
