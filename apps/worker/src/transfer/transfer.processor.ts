import { Logger } from '@nestjs/common';
import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import {
  FailureReason,
  ProcessTransferResult,
  TransactionStatus,
  TRANSFER_QUEUE_NAME,
  TransferJobData,
} from '@app/shared';
import { WalletProcessClient } from '../common/wallet-process.client';


@Processor(TRANSFER_QUEUE_NAME, { concurrency: 10 })
export class TransferProcessor extends WorkerHost {
  private readonly logger = new Logger(TransferProcessor.name);

  constructor(private readonly walletClient: WalletProcessClient) {
    super();
  }

  async process(job: Job<TransferJobData>): Promise<ProcessTransferResult> {
    const { transactionId } = job.data;
    const attempt = job.attemptsMade + 1;
    this.logger.log(`Processing transfer ${transactionId} (attempt ${attempt})`);

    const result = await this.walletClient.processTransfer({ transactionId });

    if (result.status === TransactionStatus.FAILED) {
      // Terminal business outcome — the job has done its job. No retry.
      this.logger.warn(
        `Transfer ${transactionId} rejected: ${result.failureReason}`,
      );
    } else {
      this.logger.log(`Transfer ${transactionId} ${result.status}`);
    }

    return result;
  }

  @OnWorkerEvent('failed')
  async onFailed(job: Job<TransferJobData>, error: Error): Promise<void> {
    const maxAttempts = job.opts.attempts ?? 1;
    this.logger.error(
      `Transfer ${job.data.transactionId} attempt ${job.attemptsMade}/${maxAttempts} ` +
        `failed: ${error.message}`,
    );

    // Only act once all retries are spent — otherwise let BullMQ retry.
    if (job.attemptsMade >= maxAttempts) {
      this.logger.error(
        `Transfer ${job.data.transactionId} exhausted retries; marking FAILED.`,
      );
      try {
        await this.walletClient.markFailed({
          transactionId: job.data.transactionId,
          reason: FailureReason.RETRIES_EXHAUSTED,
        });
      } catch (markError) {

        this.logger.error(
          `Could not mark ${job.data.transactionId} FAILED: ` +
            `${(markError as Error).message}`,
        );
      }
    }
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job<TransferJobData>): void {
    this.logger.debug(`Job ${job.id} completed.`);
  }
}
