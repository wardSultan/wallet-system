import { TransactionStatus } from '../enums/transaction-status.enum';

/**
 * Message patterns spoken over the wallet-service microservice transport.
 *
 * Keeping them in one shared const (instead of magic strings scattered across
 * producer and consumer) means the API and the wallet-service can never drift
 * apart — a renamed pattern is a compile error, not a silent runtime 404.
 */
export const WALLET_MESSAGE_PATTERNS = {
  CREATE_WALLET: 'wallet.create',
  GET_WALLET: 'wallet.get',
  CREATE_TRANSACTION: 'transaction.create',
  GET_TRANSACTION: 'transaction.get',
  PROCESS_TRANSFER: 'transfer.process',
  MARK_TRANSFER_FAILED: 'transfer.mark_failed',
} as const;

// ─── Request payloads ──────────────────────────────────────────────────

export interface CreateWalletPayload {
  userId: string;
}

export interface GetWalletPayload {
  userId: string;
}

export interface CreateTransactionPayload {
  fromUserId: string;
  toUserId: string;
  amount: string;
  idempotencyKey?: string | null;
}

export interface GetTransactionPayload {
  transactionId: string;
}

export interface ProcessTransferPayload {
  transactionId: string;
}

export interface MarkTransferFailedPayload {
  transactionId: string;
  reason: string;
}

// ─── Response shapes ───────────────────────────────────────────────────

export interface WalletView {
  userId: string;
  balance: string;
}

export interface TransactionView {
  transactionId: string;
  fromUserId: string;
  toUserId: string;
  amount: string;
  status: TransactionStatus;
  failureReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProcessTransferResult {
  transactionId: string;
  status: TransactionStatus;
  failureReason: string | null;
}
