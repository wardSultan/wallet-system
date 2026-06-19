import { ApiProperty } from '@nestjs/swagger';


export class WalletResponseDto {
  @ApiProperty({ example: 'alice', description: 'Owning user id (one wallet per user).' })
  userId: string;

  @ApiProperty({
    example: '125.50',
    description: 'Current balance as a fixed-2-decimal string (never a float).',
  })
  balance: string;
}
