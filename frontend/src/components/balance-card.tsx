'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { RefreshCw, Search, Wallet } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useWalletBalance } from '@/hooks/use-wallet';
import { ApiError } from '@/lib/api';
import { formatAmount } from '@/lib/utils';
import { lookupWalletSchema, type LookupWalletInput } from '@/lib/schemas';

export function BalanceCard() {
  const [userId, setUserId] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<LookupWalletInput>({
    resolver: zodResolver(lookupWalletSchema),
    defaultValues: { userId: '' },
  });

  const balance = useWalletBalance(userId);
  const onSubmit = handleSubmit((data) => setUserId(data.userId));

  const notFound = balance.error instanceof ApiError && balance.error.status === 404;

  return (
    <Card>
      <CardHeader
        icon={<Wallet className="h-5 w-5" />}
        title="Check balance"
        description="Look up a wallet and watch it update live."
      />
      <form onSubmit={onSubmit} className="flex items-end gap-2">
        <Input
          label="User ID"
          placeholder="e.g. alice"
          autoComplete="off"
          className="flex-1"
          error={formState.errors.userId?.message}
          {...register('userId')}
        />
        <Button type="submit" variant="secondary" className="h-11" aria-label="Look up">
          <Search className="h-4 w-4" />
        </Button>
      </form>

      {userId && (
        <div className="mt-5 rounded-lg border border-border bg-background/50 p-4">
          {balance.isLoading ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : notFound ? (
            <p className="text-sm text-danger">No wallet found for &quot;{userId}&quot;.</p>
          ) : balance.error ? (
            <p className="text-sm text-danger">{(balance.error as Error).message}</p>
          ) : balance.data ? (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  {balance.data.userId}
                </p>
                <p className="mt-1 text-3xl font-semibold tabular-nums text-foreground">
                  {formatAmount(balance.data.balance)}
                </p>
              </div>
              <Button
                variant="ghost"
                onClick={() => balance.refetch()}
                aria-label="Refresh balance"
                className="h-9 px-2"
              >
                <RefreshCw className={balance.isFetching ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
              </Button>
            </div>
          ) : null}
        </div>
      )}
    </Card>
  );
}
