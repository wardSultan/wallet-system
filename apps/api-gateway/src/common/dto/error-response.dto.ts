import { ApiProperty } from '@nestjs/swagger';

export class ErrorResponseDto {
  @ApiProperty({ example: 404, description: 'HTTP status code.' })
  statusCode: number;

  @ApiProperty({ example: '/wallet/ghost', description: 'Request path that produced the error.' })
  path: string;

  @ApiProperty({
    required: false,
    example: 'WALLET_NOT_FOUND',
    description: 'Stable machine-readable error code (present for domain errors).',
  })
  code?: string;

  @ApiProperty({
    description: 'Human-readable message, or an array of validation messages.',
    oneOf: [
      { type: 'string', example: 'No wallet found for user ghost' },
      { type: 'array', items: { type: 'string' }, example: ['amount must be a positive number'] },
    ],
  })
  message: string | string[];
}
