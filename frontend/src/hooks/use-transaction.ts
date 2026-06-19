'use client';

import { useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { walletApi } from '@/lib/api';
import type { Transaction } from '@/lib/types';

/**
 * Polls a single transaction until it reaches a terminal state, then stops.
 *
 * The moment a transaction transitions to `completed`/`failed`, we invalidate
 * the wallet balance queries for both parties so the balance cards refresh
 * automatically — the UI reflects the async worker's result without a manual
 * reload.
 */
export function useTransaction(id: string) {
  const queryClient = useQueryClient();
  const settledRef = useRef(false);

  const query = useQuery<Transaction>({
    queryKey: ['transaction', id],
    queryFn: () => walletApi.getTransaction(id),
    // Poll every second while pending; stop once terminal.
    refetchInterval: (q) => (q.state.data && q.state.data.status !== 'pending' ? false : 1000),
    retry: false,
  });

  const tx = query.data;
  useEffect(() => {
    if (!tx || settledRef.current) return;
    if (tx.status === 'completed' || tx.status === 'failed') {
      settledRef.current = true;
      void queryClient.invalidateQueries({ queryKey: ['wallet', tx.fromUserId] });
      void queryClient.invalidateQueries({ queryKey: ['wallet', tx.toUserId] });
    }
  }, [tx, queryClient]);

  return query;
}
