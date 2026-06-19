import { z } from 'zod';

const userId = z
  .string()
  .trim()
  .min(1, 'Required')
  .max(64, 'Max 64 characters');

export const createWalletSchema = z.object({
  userId,
});

export const lookupWalletSchema = z.object({
  userId,
});

/**
 * Mirrors the API's TransferDto validation so the user gets instant feedback:
 * positive amount, at most 2 decimals, and sender ≠ recipient.
 */
export const transferSchema = z
  .object({
    fromUserId: userId,
    toUserId: userId,
    amount: z.coerce
      .number({ invalid_type_error: 'Amount is required' })
      .positive('Must be greater than 0')
      .refine((n) => Number.isInteger(Math.round(n * 100)) && (n * 100) % 1 === 0, {
        message: 'At most 2 decimal places',
      }),
    idempotencyKey: z.string().trim().max(128).optional().or(z.literal('')),
  })
  .refine((data) => data.fromUserId !== data.toUserId, {
    message: 'Cannot transfer to the same user',
    path: ['toUserId'],
  });

export type CreateWalletInput = z.infer<typeof createWalletSchema>;
export type LookupWalletInput = z.infer<typeof lookupWalletSchema>;
export type TransferInput = z.infer<typeof transferSchema>;
