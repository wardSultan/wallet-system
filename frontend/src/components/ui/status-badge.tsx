import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import type { TransactionStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

const config: Record<
  TransactionStatus,
  { label: string; className: string; icon: React.ReactNode }
> = {
  pending: {
    label: 'Pending',
    className: 'bg-warning/15 text-warning',
    icon: <Clock className="h-3.5 w-3.5 animate-pulse" />,
  },
  completed: {
    label: 'Completed',
    className: 'bg-success/15 text-success',
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
  },
  failed: {
    label: 'Failed',
    className: 'bg-danger/15 text-danger',
    icon: <XCircle className="h-3.5 w-3.5" />,
  },
};

export function StatusBadge({ status }: { status: TransactionStatus }) {
  const { label, className, icon } = config[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        className,
      )}
    >
      {icon}
      {label}
    </span>
  );
}
