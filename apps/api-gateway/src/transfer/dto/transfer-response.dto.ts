import { ApiProperty } from '@nestjs/swagger';
import { TransactionStatus } from '@app/shared';


export class TransferResponseDto {
  @ApiProperty({
    example: 'processing',
    description:
      "Always `processing` for a freshly accepted transfer. An idempotent " +
      'replay of an already-resolved transfer echoes its terminal status instead.',
    enum: ['processing', ...Object.values(TransactionStatus)],
  })
  status: 'processing' | TransactionStatus;

  @ApiProperty({
    example: 'b3a1c2d4-5e6f-7a8b-9c0d-1e2f3a4b5c6d',
    description: 'Id to poll via GET /transaction/:id.',
  })
  transactionId: string;
}
