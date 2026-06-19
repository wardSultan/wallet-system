import { Body, Controller, Headers, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiAcceptedResponse,
  ApiBadRequestResponse,
  ApiHeader,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { TransferService } from './transfer.service';
import { TransferDto } from './dto/transfer.dto';
import { TransferResponseDto } from './dto/transfer-response.dto';

@ApiTags('Transfer')
@Controller('transfer')
export class TransferController {
  constructor(private readonly transferService: TransferService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({
    summary: 'Request a fund transfer (async)',
    description:
      'Validates and **accepts** a transfer, then returns immediately (202). The ' +
      'transfer is recorded as `pending` and pushed to a BullMQ queue; a worker ' +
      'processes it under a row lock. Poll `GET /transaction/:id` for the outcome.\n\n' +
      '**Rules:** sender ≠ recipient; both wallets must exist; amount > 0. ' +
      'Insufficient funds is detected during processing and ends as `failed`.',
  })
  @ApiHeader({
    name: 'idempotency-key',
    required: false,
    description:
      'Optional. Repeated requests with the same key resolve to the same ' +
      'transaction (safe retries) instead of creating a duplicate transfer.',
    example: 'idem-demo-777',
  })
  @ApiAcceptedResponse({
    description: 'Transfer accepted for processing.',
    type: TransferResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Validation failed, or sender and recipient are the same user.',
    type: ErrorResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'Sender or recipient wallet does not exist.',
    type: ErrorResponseDto,
  })
  requestTransfer(
    @Body() dto: TransferDto,
    @Headers('idempotency-key') idempotencyKey?: string,
  ): Promise<TransferResponseDto> {
    return this.transferService.requestTransfer(dto, idempotencyKey ?? null);
  }
}
