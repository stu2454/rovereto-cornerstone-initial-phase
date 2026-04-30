'use client';

import { StatusValue, STATUS_COLOURS, STATUS_LABELS } from '@/lib/types';

export function StatusBadge({ status }: { status: StatusValue }) {
  return (
    <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLOURS[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}

export function TradeBadge({ name }: { name: string }) {
  return (
    <span className="inline-block text-xs px-2 py-0.5 rounded bg-navy-50 text-navy border border-navy/20 mr-1 mb-1">
      {name}
    </span>
  );
}
