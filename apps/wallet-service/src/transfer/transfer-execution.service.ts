import { Injectable, Logger } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import {
  FailureReason,
  hasSufficientFunds,
  ProcessTransferPayload,
  ProcessTransferResult,
  RpcErrors,
  TransactionEntity,
  TransactionStatus,
  WalletEntity,
} from '@app/shared';


@Injectable()
export class TransferExecutionService {
  private readonly logger = new Logger(TransferExecutionService.name);

  constructor(private readonly dataSource: DataSource) {}

  async execute({
    transactionId,
  }: ProcessTransferPayload): Promise<ProcessTransferResult> {

    return this.dataSource.transaction('READ COMMITTED', async (manager) => {
      const tx = await this.lockTransaction(manager, transactionId);
      if (!tx) {
        throw RpcErrors.notFound(
          'TRANSACTION_NOT_FOUND',
          `No transaction found with id ${transactionId}`,
        );
      }

   
      if (tx.status !== TransactionStatus.PENDING) {
        this.logger.log(
          `Transfer ${tx.id} already ${tx.status}; skipping (idempotent).`,
        );
        return this.toResult(tx);
      }


      if (tx.fromUserId === tx.toUserId) {
        this.logger.warn(`Transfer ${tx.id} rejected: same-user transfer.`);
        return this.fail(manager, tx, FailureReason.SAME_USER);
      }

      const [firstUserId, secondUserId] = [tx.fromUserId, tx.toUserId].sort();
      const firstWallet = await this.lockWallet(manager, firstUserId);
      const secondWallet = await this.lockWallet(manager, secondUserId);

      const fromWallet =
        tx.fromUserId === firstUserId ? firstWallet : secondWallet;
      const toWallet = tx.fromUserId === firstUserId ? secondWallet : firstWallet;

      if (!fromWallet || !toWallet) {
        return this.fail(manager, tx, FailureReason.WALLET_NOT_FOUND);
      }

  
      if (!hasSufficientFunds(fromWallet.balance, tx.amount)) {
        this.logger.warn(
          `Transfer ${tx.id} failed: insufficient funds ` +
            `(balance=${fromWallet.balance}, amount=${tx.amount}).`,
        );
        return this.fail(manager, tx, FailureReason.INSUFFICIENT_FUNDS);
      }

 
      await manager.decrement(
        WalletEntity,
        { id: fromWallet.id },
        'balance',
        tx.amount,
      );
      await manager.increment(
        WalletEntity,
        { id: toWallet.id },
        'balance',
        tx.amount,
      );

      tx.status = TransactionStatus.COMPLETED;
      tx.failureReason = null;
      await manager.save(tx);

      this.logger.log(
        `Transfer ${tx.id} completed: ${tx.fromUserId} -> ${tx.toUserId} ` +
          `amount=${tx.amount}.`,
      );
      return this.toResult(tx);
    });
  }

  private lockTransaction(
    manager: EntityManager,
    id: string,
  ): Promise<TransactionEntity | null> {
    return manager.findOne(TransactionEntity, {
      where: { id },
      lock: { mode: 'pessimistic_write' },
    });
  }

  private lockWallet(
    manager: EntityManager,
    userId: string,
  ): Promise<WalletEntity | null> {
    return manager.findOne(WalletEntity, {
      where: { userId },
      lock: { mode: 'pessimistic_write' },
    });
  }

  private async fail(
    manager: EntityManager,
    tx: TransactionEntity,
    reason: FailureReason,
  ): Promise<ProcessTransferResult> {
    tx.status = TransactionStatus.FAILED;
    tx.failureReason = reason;
    await manager.save(tx);
    return this.toResult(tx);
  }

  private toResult(tx: TransactionEntity): ProcessTransferResult {
    return {
      transactionId: tx.id,
      status: tx.status,
      failureReason: tx.failureReason,
    };
  }
}
