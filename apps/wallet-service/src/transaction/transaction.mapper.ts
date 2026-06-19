import { TransactionEntity, TransactionView } from '@app/shared';

export function toTransactionView(tx: TransactionEntity): TransactionView {
  return {
    transactionId: tx.id,
    fromUserId: tx.fromUserId,
    toUserId: tx.toUserId,
    amount: tx.amount,
    status: tx.status,
    failureReason: tx.failureReason,
    createdAt: tx.createdAt,
    updatedAt: tx.updatedAt,
  };
}
