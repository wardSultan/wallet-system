import { Injectable, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { QueryFailedError } from 'typeorm';
import {
  CreateTransactionPayload,
  FailureReason,
  GetTransactionPayload,
  MarkTransferFailedPayload,
  normalizeAmount,
  RpcErrors,
  TransactionView,
} from '@app/shared';
import { WalletRepository } from '../wallet/wallet.repository';
import { TransactionRepository } from './transaction.repository';
import { toTransactionView } from './transaction.mapper';

const ER_DUP_ENTRY = 'ER_DUP_ENTRY';


@Injectable()
export class TransactionService {
  private readonly logger = new Logger(TransactionService.name);

  constructor(
    private readonly transactionRepository: TransactionRepository,
    private readonly walletRepository: WalletRepository,
  ) {}


  async createTransaction(
    payload: CreateTransactionPayload,
  ): Promise<TransactionView> {
    const { fromUserId, toUserId } = payload;
    const amount = normalizeAmount(payload.amount);
    const idempotencyKey = payload.idempotencyKey ?? null;

    if (fromUserId === toUserId) {
      throw RpcErrors.badRequest(
        FailureReason.SAME_USER,
        'Cannot transfer to the same user',
      );
    }

   
    if (idempotencyKey) {
      const existing =
        await this.transactionRepository.findByIdempotencyKey(idempotencyKey);
      if (existing) {
        this.logger.log(
          `Idempotent hit for key ${idempotencyKey} -> tx ${existing.id}`,
        );
        return toTransactionView(existing);
      }
    }

    await this.assertWalletExists(fromUserId);
    await this.assertWalletExists(toUserId);

    try {
      const tx = await this.transactionRepository.create({
        id: uuidv4(),
        fromUserId,
        toUserId,
        amount,
        idempotencyKey,
      });
      this.logger.log(
        `Accepted transfer ${tx.id}: ${fromUserId} -> ${toUserId} amount=${amount}`,
      );
      return toTransactionView(tx);
    } catch (error) {

      if (this.isDuplicateKey(error) && idempotencyKey) {
        const existing =
          await this.transactionRepository.findByIdempotencyKey(idempotencyKey);
        if (existing) {
          return toTransactionView(existing);
        }
      }
      throw error;
    }
  }

  async getTransaction({
    transactionId,
  }: GetTransactionPayload): Promise<TransactionView> {
    const tx = await this.transactionRepository.findById(transactionId);
    if (!tx) {
      throw RpcErrors.notFound(
        'TRANSACTION_NOT_FOUND',
        `No transaction found with id ${transactionId}`,
      );
    }
    return toTransactionView(tx);
  }


  async markFailed({
    transactionId,
    reason,
  }: MarkTransferFailedPayload): Promise<void> {
    await this.transactionRepository.markFailed(transactionId, reason);
    this.logger.warn(`Marked transfer ${transactionId} as FAILED: ${reason}`);
  }

  private async assertWalletExists(userId: string): Promise<void> {
    const wallet = await this.walletRepository.findByUserId(userId);
    if (!wallet) {
      throw RpcErrors.notFound(
        FailureReason.WALLET_NOT_FOUND,
        `No wallet found for user ${userId}`,
      );
    }
  }

  private isDuplicateKey(error: unknown): boolean {
    return (
      error instanceof QueryFailedError &&
      (error as QueryFailedError & { code?: string }).code === ER_DUP_ENTRY
    );
  }
}
