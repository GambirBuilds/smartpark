import { CheckCircle2, Clock, PlayCircle, XCircle, Ban, AlertCircle } from 'lucide-react';
import { AccountStatus, BookingStatus, SlotStatus } from '../../types';

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const styles: Record<BookingStatus, { cls: string; Icon: typeof Clock }> = {
    Upcoming: {
      cls: 'text-blue-700 bg-blue-50 border-blue-200 dark:text-blue-300 dark:bg-blue-950/60 dark:border-blue-800',
      Icon: Clock,
    },
    Active: {
      cls: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800',
      Icon: PlayCircle,
    },
    Completed: {
      cls: 'text-slate-700 bg-slate-100 border-slate-200 dark:text-slate-300 dark:bg-slate-800 dark:border-slate-700',
      Icon: CheckCircle2,
    },
    Cancelled: {
      cls: 'text-red-700 bg-red-50 border-red-200 dark:text-red-300 dark:bg-red-950/60 dark:border-red-800',
      Icon: XCircle,
    },
  };

  const { cls, Icon } = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 ${cls}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {status}
    </span>
  );
}

export function SlotStatusLabel({ status }: { status: SlotStatus }) {
  const map: Record<SlotStatus, { label: string; cls: string; Icon: typeof CheckCircle2 }> = {
    available: {
      label: 'Available',
      cls: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800',
      Icon: CheckCircle2,
    },
    occupied: {
      label: 'Occupied',
      cls: 'text-red-700 bg-red-50 border-red-200 dark:text-red-300 dark:bg-red-950/60 dark:border-red-800',
      Icon: AlertCircle,
    },
    reserved: {
      label: 'Reserved',
      cls: 'text-blue-700 bg-blue-50 border-blue-200 dark:text-blue-300 dark:bg-blue-950/60 dark:border-blue-800',
      Icon: Clock,
    },
    unavailable: {
      label: 'Unavailable',
      cls: 'text-slate-600 bg-slate-100 border-slate-200 dark:text-slate-400 dark:bg-slate-800 dark:border-slate-700',
      Icon: Ban,
    },
  };
  const { label, cls, Icon } = map[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 ${cls}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {label}
    </span>
  );
}

export function AccountStatusBadge({ status }: { status: AccountStatus }) {
  const active = status === 'Active';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 ${
        active
          ? 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800'
          : 'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/60 dark:border-amber-800'
      }`}
    >
      {active ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
      {status}
    </span>
  );
}
