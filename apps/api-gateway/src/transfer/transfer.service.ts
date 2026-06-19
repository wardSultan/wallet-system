import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import {
  buildTransferJobOptions,
  normalizeAmount,
  TransactionStatus,
  TRANSFER_JOB_NAME,
  TRANSFER_QUEUE_NAME,
  TransferJobData,
} from '@app/shared';
import { WalletRpcClient } from '../common/wallet-rpc.client';
import { TransferDto } from './dto/transfer.dto';
import { TransferResponseDto } from './dto/transfer-response.dto';

@Injectable()
export class TransferService {
  private readonly logger = new Logger(TransferService.name);

  constructor(
    private readonly walletRpc: WalletRpcClient,
    @InjectQueue(TRANSFER_QUEUE_NAME)
    private readonly transferQueue: Queue<TransferJobData>,
  ) {}

  async requestTransfer(
    dto: TransferDto,
    idempotencyKey: string | null,
  ): Promise<TransferResponseDto> {

    const transaction = await this.walletRpc.createTransaction({
      fromUserId: dto.fromUserId,
      toUserId: dto.toUserId,
      amount: normalizeAmount(dto.amount),
      idempotencyKey,
    });


    if (transaction.status === TransactionStatus.PENDING) {
      await this.enqueueTransfer(transaction.transactionId);
      this.logger.log(`Queued transfer ${transaction.transactionId}`);
      return { status: 'processing', transactionId: transaction.transactionId };
    }

    return {
      status: transaction.status,
      transactionId: transaction.transactionId,
    };
  }


  private enqueueTransfer(transactionId: string) {
    return this.transferQueue.add(
      TRANSFER_JOB_NAME,
      { transactionId },
      { jobId: transactionId, ...buildTransferJobOptions() },
    );
  }
}
