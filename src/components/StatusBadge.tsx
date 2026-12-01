import React from 'react';
import {
  CheckCircle2,
  Clock,
  PackageCheck,
  PackageOpen,
  Truck,
  XCircle,
} from 'lucide-react';
import { OrderStatus } from '../types/domain';

export const ORDER_FLOW_STEPS: OrderStatus[] = [
  'PENDING',
  'ACCEPTED',
  'PROCESSING',
  'DISPATCHED',
  'DELIVERED',
];

const STATUS_CONFIG: Record<
  OrderStatus,
  {
    label: string;
    bg: string;
    text: string;
    border: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  PENDING: {
    label: 'Pending',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    icon: Clock,
  },
  ACCEPTED: {
    label: 'Accepted',
    bg: 'bg-sky-50',
    text: 'text-sky-700',
    border: 'border-sky-200',
    icon: CheckCircle2,
  },
  PROCESSING: {
    label: 'Processing',
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    icon: PackageOpen,
  },
  DISPATCHED: {
    label: 'Dispatched',
    bg: 'bg-violet-50',
    text: 'text-violet-700',
    border: 'border-violet-200',
    icon: Truck,
  },
  DELIVERED: {
    label: 'Delivered',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    icon: PackageCheck,
  },
  REJECTED: {
    label: 'Rejected',
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    icon: XCircle,
  },
};

export const StatusBadge: React.FC<{ status: OrderStatus; size?: 'sm' | 'md' }> = ({
  status,
  size = 'md',
}) => {
  const cfg = STATUS_CONFIG[status];
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${cfg.bg} ${cfg.text} ${cfg.border} ${
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs'
      }`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      {cfg.label}
    </span>
  );
};

export const OrderStatusTimeline: React.FC<{ status: OrderStatus }> = ({ status }) => {
  if (status === 'REJECTED') {
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50/70 px-3 py-2 text-xs font-medium text-rose-700">
        Order was declined by the distributor. Check distributor note or place a revised order.
      </div>
    );
  }

  const currentIndex = ORDER_FLOW_STEPS.indexOf(status);

  return (
    <div className="w-full overflow-x-auto py-1">
      <div className="flex min-w-[420px] items-center justify-between gap-1">
        {ORDER_FLOW_STEPS.map((step, index) => {
          const isCompleted = index <= currentIndex;
          const isCurrent = index === currentIndex;
          return (
            <React.Fragment key={step}>
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
                    isCurrent
                      ? 'bg-emerald-600 text-white ring-4 ring-emerald-100'
                      : isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {isCompleted ? '✓' : index + 1}
                </div>
                <span
                  className={`text-[11px] font-medium ${
                    isCurrent
                      ? 'font-semibold text-emerald-700'
                      : isCompleted
                        ? 'text-slate-700'
                        : 'text-slate-400'
                  }`}
                >
                  {STATUS_CONFIG[step].label}
                </span>
              </div>
              {index < ORDER_FLOW_STEPS.length - 1 && (
                <div
                  className={`mb-4 h-0.5 flex-1 rounded-full ${
                    index < currentIndex ? 'bg-emerald-500' : 'bg-slate-200'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
