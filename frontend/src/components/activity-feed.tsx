'use client';

import { Activity, Trash2 } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TransactionRow } from '@/components/transaction-row';

interface ActivityFeedProps {
  transactionIds: string[];
  onClear: () => void;
}

export function ActivityFeed({ transactionIds, onClear }: ActivityFeedProps) {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <CardHeader
          icon={<Activity className="h-5 w-5" />}
          title="Activity"
          description="Transfers you've submitted, polled live until they settle."
        />
        {transactionIds.length > 0 && (
          <Button variant="ghost" onClick={onClear} className="h-9 px-2 text-xs">
            <Trash2 className="h-4 w-4" />
            Clear
          </Button>
        )}
      </div>

      {transactionIds.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
          No transfers yet. Submit one above to see it appear here.
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border">
          {transactionIds.map((id) => (
            <TransactionRow key={id} id={id} />
          ))}
        </ul>
      )}
    </Card>
  );
}
