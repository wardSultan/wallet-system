/** Shapes returned by the wallet system API (mirror of the backend contracts). */

export type TransactionStatus = 'pending' | 'completed' | 'failed';

export interface Wallet {
  userId: string;
  balance: string;
}

export interface Transaction {
  transactionId: string;
  fromUserId: string;
  toUserId: string;
  amount: string;
  status: TransactionStatus;
  failureReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TransferAccepted {
  status: 'processing' | TransactionStatus;
  transactionId: string;
}

/** The consistent error envelope produced by the API's exception filter. */
export interface ApiErrorBody {
  statusCode: number;
  path?: string;
  code?: string;
  message: string | string[];
  error?: string;
}
