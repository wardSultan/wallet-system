import { ApiProperty } from '@nestjs/swagger';
import { TransactionStatus } from '@app/shared';


export class TransactionResponseDto {
  @ApiProperty({
    example: 'b3a1c2d4-5e6f-7a8b-9c0d-1e2f3a4b5c6d',
    description: 'Transaction id (UUID). Also the BullMQ jobId and log correlation id.',
  })
  transactionId: string;

  @ApiProperty({ example: 'alice', description: 'Sender user id.' })
  fromUserId: string;

  @ApiProperty({ example: 'bob', description: 'Recipient user id.' })
  toUserId: string;

  @ApiProperty({ example: '25.50', description: 'Transfer amount (DECIMAL(20,2) string).' })
  amount: string;

  @ApiProperty({
    enum: TransactionStatus,
    enumName: 'TransactionStatus',
    example: TransactionStatus.COMPLETED,
    description: 'Lifecycle status. `completed` and `failed` are terminal.',
  })
  status: TransactionStatus;

  @ApiProperty({
    type: String,
    nullable: true,
    example: null,
    description:
      'Machine-readable failure code when status is `failed` ' +
      '(e.g. INSUFFICIENT_FUNDS, RETRIES_EXHAUSTED); null otherwise.',
  })
  failureReason: string | null;

  @ApiProperty({ example: '2026-06-17T15:51:22.545Z', description: 'Creation timestamp (UTC).' })
  createdAt: Date;

  @ApiProperty({ example: '2026-06-17T15:51:23.110Z', description: 'Last update timestamp (UTC).' })
  updatedAt: Date;
}
