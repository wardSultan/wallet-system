'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { walletApi } from '@/lib/api';
import type { Wallet } from '@/lib/types';

/** Query a wallet balance. Disabled until a userId is provided. */
export function useWalletBalance(userId: string | null) {
  return useQuery<Wallet>({
    queryKey: ['wallet', userId],
    queryFn: () => walletApi.getWallet(userId as string),
    enabled: Boolean(userId),
    retry: false,
    staleTime: 0,
  });
}

export function useCreateWallet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => walletApi.createWallet(userId),
    onSuccess: (wallet) => {
      // Seed the balance cache so a subsequent lookup is instant.
      queryClient.setQueryData(['wallet', wallet.userId], wallet);
    },
  });
}

export function useTransfer() {
  return useMutation({
    mutationFn: (vars: {
      fromUserId: string;
      toUserId: string;
      amount: number;
      idempotencyKey?: string;
    }) =>
      walletApi.transfer(
        { fromUserId: vars.fromUserId, toUserId: vars.toUserId, amount: vars.amount },
        vars.idempotencyKey,
      ),
  });
}
