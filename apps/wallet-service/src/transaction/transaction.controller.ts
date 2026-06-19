import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  CreateTransactionPayload,
  GetTransactionPayload,
  MarkTransferFailedPayload,
  TransactionView,
  WALLET_MESSAGE_PATTERNS,
} from '@app/shared';
import { TransactionService } from './transaction.service';

@Controller()
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @MessagePattern(WALLET_MESSAGE_PATTERNS.CREATE_TRANSACTION)
  createTransaction(
    @Payload() payload: CreateTransactionPayload,
  ): Promise<TransactionView> {
    return this.transactionService.createTransaction(payload);
  }

  @MessagePattern(WALLET_MESSAGE_PATTERNS.GET_TRANSACTION)
  getTransaction(
    @Payload() payload: GetTransactionPayload,
  ): Promise<TransactionView> {
    return this.transactionService.getTransaction(payload);
  }

  @MessagePattern(WALLET_MESSAGE_PATTERNS.MARK_TRANSFER_FAILED)
  markFailed(@Payload() payload: MarkTransferFailedPayload): Promise<void> {
    return this.transactionService.markFailed(payload);
  }
}
