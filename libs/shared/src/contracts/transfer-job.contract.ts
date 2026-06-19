
export const TRANSFER_QUEUE_NAME = process.env.TRANSFER_QUEUE || 'transfers';


export const TRANSFER_JOB_NAME = 'process-transfer';


export interface TransferJobData {
  transactionId: string;
}
