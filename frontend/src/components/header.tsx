'use client';

import { useQuery } from '@tanstack/react-query';
import { Wallet2 } from 'lucide-react';
import { walletApi } from '@/lib/api';
import { cn } from '@/lib/utils';

function ConnectionDot() {
  const { data, isError, isLoading } = useQuery({
    queryKey: ['health'],
    queryFn: () => walletApi.health(),
    refetchInterval: 10_000,
    retry: false,
  });

  const online = !isError && !isLoading && data?.status === 'ok';
  const label = isLoading ? 'Connecting…' : online ? 'API online' : 'API offline';

  return (
    <div className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs">
      <span
        className={cn(
          'h-2 w-2 rounded-full',
          online ? 'bg-success' : isLoading ? 'bg-warning' : 'bg-danger',
          online && 'animate-pulse',
        )}
      />
      <span className="text-muted-foreground">{label}</span>
    </div>
  );
}

export function Header() {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
          <Wallet2 className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Wallet System</h1>
          <p className="text-sm text-muted-foreground">
            Microservices · BullMQ · concurrency-safe transfers
          </p>
        </div>
      </div>
      <ConnectionDot />
    </header>
  );
}
