'use client';

import { Category, LineItem } from '@/lib/types';

interface Props {
  settings?: Record<string, string>;
  readOnly: boolean;
  items?: LineItem[];
  categories?: Category[];
}

export default function Header({ settings, readOnly, items, categories }: Props) {
  const projectName = settings?.project_name ?? 'Rovereto — Stage 1 Works Schedule';
  const address = settings?.project_address ?? '38 Myrtle Street, Dorrigo NSW 2453';
  const builder = settings?.builder_name ?? 'Cornerstone Construction Company PTY LTD';

  const totalEstimate = items?.reduce((s, i) => s + (i.budget_estimate || 0), 0) ?? 0;
  const totalTarget = categories?.reduce((s, c) => s + (c.budget_target || 0), 0) ?? 0;
  const completeCount = items?.filter(i => i.status === 'complete').length ?? 0;
  const totalCount = items?.length ?? 0;

  const fmt = (n: number) =>
    n > 0 ? `$${n.toLocaleString('en-AU', { maximumFractionDigits: 0 })}` : '—';

  const shareUrl = typeof window !== 'undefined'
    ? `${window.location.origin}?readonly=true`
    : '';

  return (
    <header style={{ backgroundColor: '#1a2e4a' }} className="text-white">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="text-xs font-medium uppercase tracking-widest opacity-50 mb-1">
              {address} · {builder}
            </div>
            <h1 className="text-xl font-semibold">{projectName}</h1>
          </div>

          <div className="flex items-center gap-3 flex-wrap no-print">
            {!readOnly && (
              <button
                onClick={() => {
                  navigator.clipboard.writeText(shareUrl);
                  alert('View-only link copied to clipboard');
                }}
                className="text-xs px-3 py-1.5 rounded border border-white/30 hover:bg-white/10 transition"
              >
                Copy view-only link
              </button>
            )}
            <button
              onClick={() => window.print()}
              className="text-xs px-3 py-1.5 rounded border border-white/30 hover:bg-white/10 transition"
            >
              Print
            </button>
          </div>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          {[
            { label: 'Total estimate',   value: fmt(totalEstimate) },
            { label: 'Budget target',    value: fmt(totalTarget) },
            { label: 'Items complete',   value: `${completeCount} / ${totalCount}` },
            { label: 'Builder',          value: 'Cornerstone' },
          ].map(s => (
            <div key={s.label} className="bg-white/10 rounded-lg px-3 py-2">
              <div className="text-xs opacity-60 mb-0.5">{s.label}</div>
              <div className="text-sm font-semibold">{s.value}</div>
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}
