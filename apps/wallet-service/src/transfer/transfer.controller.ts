import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  ProcessTransferPayload,
  ProcessTransferResult,
  WALLET_MESSAGE_PATTERNS,
} from '@app/shared';
import { TransferExecutionService } from './transfer-execution.service';

@Controller()
export class TransferController {
  constructor(
    private readonly transferExecutionService: TransferExecutionService,
  ) {}

  @MessagePattern(WALLET_MESSAGE_PATTERNS.PROCESS_TRANSFER)
  processTransfer(
    @Payload() payload: ProcessTransferPayload,
  ): Promise<ProcessTransferResult> {
    return this.transferExecutionService.execute(payload);
  }
}
