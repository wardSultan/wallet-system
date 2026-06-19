import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength } from 'class-validator';
import { IsDifferentFrom } from '../../common/validators/is-different-from.validator';

export class TransferDto {
  @ApiProperty({
    example: 'alice',
    maxLength: 64,
    description: 'Sender user id. Must have a wallet with sufficient balance.',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  fromUserId: string;

  @ApiProperty({
    example: 'bob',
    maxLength: 64,
    description: 'Recipient user id. Must have a wallet and differ from the sender.',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  @IsDifferentFrom('fromUserId', {
    message: 'Cannot transfer to the same user (toUserId must differ from fromUserId)',
  })
  toUserId: string;


  @ApiProperty({
    example: 25.5,
    minimum: 0.01,
    description:
      'Amount to transfer. Strictly positive, at most 2 decimal places ' +
      '(matches the DECIMAL(20,2) money domain).',
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  amount: number;
}
