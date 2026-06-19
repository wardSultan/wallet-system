'use client';

import { useCallback, useEffect, useState } from 'react';
import { Header } from '@/components/header';
import { CreateWalletCard } from '@/components/create-wallet-card';
import { BalanceCard } from '@/components/balance-card';
import { TransferCard } from '@/components/transfer-card';
import { ActivityFeed } from '@/components/activity-feed';

const STORAGE_KEY = 'wallet-system:tracked-transactions';
const MAX_TRACKED = 25;

export default function DashboardPage() {
  const [transactionIds, setTransactionIds] = useState<string[]>([]);

  // Restore tracked transactions across reloads.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setTransactionIds(JSON.parse(raw) as string[]);
    } catch {
      /* ignore malformed storage */
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactionIds));
  }, [transactionIds]);

  const handleCreated = useCallback((id: string) => {
    setTransactionIds((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, MAX_TRACKED));
  }, []);

  const handleClear = useCallback(() => setTransactionIds([]), []);

  return (
    <main className="app-bg min-h-screen">
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <Header />

        <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <CreateWalletCard />
          <BalanceCard />
          <div className="lg:col-span-2">
            <TransferCard onCreated={handleCreated} />
          </div>
          <div className="lg:col-span-2">
            <ActivityFeed transactionIds={transactionIds} onClear={handleClear} />
          </div>
        </div>

        <footer className="mt-10 text-center text-xs text-muted-foreground">
          New wallets start at 0.00. To exercise a successful transfer, fund a wallet first
          (e.g. seed a balance in MySQL), then transfer from it.
        </footer>
      </div>
    </main>
  );
}
