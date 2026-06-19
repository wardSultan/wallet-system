'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ArrowLeftRight } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useTransfer } from '@/hooks/use-wallet';
import { transferSchema, type TransferInput } from '@/lib/schemas';

interface TransferCardProps {
  onCreated: (transactionId: string) => void;
}

export function TransferCard({ onCreated }: TransferCardProps) {
  const { register, handleSubmit, formState, reset } = useForm<TransferInput>({
    resolver: zodResolver(transferSchema),
    defaultValues: { fromUserId: '', toUserId: '', amount: undefined, idempotencyKey: '' },
  });
  const transfer = useTransfer();

  const onSubmit = handleSubmit((data) => {
    transfer.mutate(
      {
        fromUserId: data.fromUserId,
        toUserId: data.toUserId,
        amount: data.amount,
        idempotencyKey: data.idempotencyKey ? data.idempotencyKey : undefined,
      },
      {
        onSuccess: (res) => {
          toast.success('Transfer accepted', {
            description: `Queued for processing · ${res.transactionId.slice(0, 8)}…`,
          });
          onCreated(res.transactionId);
          reset({ ...data, amount: undefined, idempotencyKey: '' });
        },
        onError: (error) => {
          toast.error('Transfer rejected', { description: (error as Error).message });
        },
      },
    );
  });

  return (
    <Card>
      <CardHeader
        icon={<ArrowLeftRight className="h-5 w-5" />}
        title="Transfer funds"
        description="Accepted instantly, then processed asynchronously by the worker."
      />
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="From user"
            placeholder="e.g. alice"
            autoComplete="off"
            error={formState.errors.fromUserId?.message}
            {...register('fromUserId')}
          />
          <Input
            label="To user"
            placeholder="e.g. bob"
            autoComplete="off"
            error={formState.errors.toUserId?.message}
            {...register('toUserId')}
          />
        </div>
        <Input
          label="Amount"
          type="number"
          step="0.01"
          min="0.01"
          placeholder="0.00"
          error={formState.errors.amount?.message}
          {...register('amount')}
        />
        <Input
          label="Idempotency key (optional)"
          placeholder="e.g. order-12345"
          autoComplete="off"
          hint="Reuse the same key to make a retry safe — it resolves to one transfer."
          error={formState.errors.idempotencyKey?.message}
          {...register('idempotencyKey')}
        />
        <Button type="submit" loading={transfer.isPending}>
          Send transfer
        </Button>
      </form>
    </Card>
  );
}
