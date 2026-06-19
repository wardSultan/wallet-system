'use client';

import { ArrowRight } from 'lucide-react';
import { StatusBadge } from '@/components/ui/status-badge';
import { useTransaction } from '@/hooks/use-transaction';
import { formatAmount, formatTime, shortId } from '@/lib/utils';

export function TransactionRow({ id }: { id: string }) {
  const { data: tx, isLoading, error } = useTransaction(id);

  if (isLoading && !tx) {
    return (
      <li className="flex items-center justify-between px-4 py-3 text-sm text-muted-foreground">
        Loading {shortId(id)}…
      </li>
    );
  }

  if (error || !tx) {
    return (
      <li className="flex items-center justify-between px-4 py-3 text-sm text-danger">
        {shortId(id)} · {(error as Error)?.message ?? 'Not found'}
      </li>
    );
  }

  return (
    <li className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-sm font-medium text-foreground">
          <span>{tx.fromUserId}</span>
          <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
          <span>{tx.toUserId}</span>
        </div>
        <span className="font-mono text-xs text-muted-foreground">{shortId(tx.transactionId)}</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="tabular-nums text-sm font-semibold text-foreground">
          {formatAmount(tx.amount)}
        </span>
        <StatusBadge status={tx.status} />
        {tx.status === 'failed' && tx.failureReason && (
          <span className="text-xs text-danger">{tx.failureReason}</span>
        )}
        <span className="hidden text-xs text-muted-foreground sm:inline">
          {formatTime(tx.updatedAt)}
        </span>
      </div>
    </li>
  );
}
