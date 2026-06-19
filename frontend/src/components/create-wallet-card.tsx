'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { WalletMinimal } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useCreateWallet } from '@/hooks/use-wallet';
import { ApiError } from '@/lib/api';
import { createWalletSchema, type CreateWalletInput } from '@/lib/schemas';

export function CreateWalletCard() {
  const { register, handleSubmit, formState, reset } = useForm<CreateWalletInput>({
    resolver: zodResolver(createWalletSchema),
    defaultValues: { userId: '' },
  });
  const createWallet = useCreateWallet();

  const onSubmit = handleSubmit((data) => {
    createWallet.mutate(data.userId, {
      onSuccess: (wallet) => {
        toast.success(`Wallet created for "${wallet.userId}"`, {
          description: `Starting balance ${wallet.balance}`,
        });
        reset();
      },
      onError: (error) => {
        const message =
          error instanceof ApiError && error.status === 409
            ? 'A wallet already exists for this user'
            : (error as Error).message;
        toast.error('Could not create wallet', { description: message });
      },
    });
  });

  return (
    <Card>
      <CardHeader
        icon={<WalletMinimal className="h-5 w-5" />}
        title="Create wallet"
        description="New wallets start at a balance of 0.00."
      />
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <Input
          label="User ID"
          placeholder="e.g. alice"
          autoComplete="off"
          error={formState.errors.userId?.message}
          {...register('userId')}
        />
        <Button type="submit" loading={createWallet.isPending}>
          Create wallet
        </Button>
      </form>
    </Card>
  );
}
