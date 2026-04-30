'use client';

import { useState } from 'react';
import { Category, LineItem } from '@/lib/types';

interface Props {
  categories: Category[];
  items: LineItem[];
  settings: Record<string, string>;
  readOnly: boolean;
  mutateSettings: () => void;
}

const STATUS_GANTT_COLOURS: Record<string, string> = {
  not_started: '#d1d5db',
  quoted:      '#93c5fd',
  in_progress: '#fcd34d',
  complete:    '#6ee7b7',
};

function addWeeks(startDate: Date, weeks: number): Date {
  const d = new Date(startDate);
  d.setDate(d.getDate() + weeks * 7);
  return d;
}

function formatDate(d: Date) {
  return d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' });
}

export default function Programme({ categories, items, settings, readOnly, mutateSettings }: Props) {
  const [startDateStr, setStartDateStr] = useState(
    settings.project_start_date || new Date().toISOString().slice(0, 10)
  );
  const [savingDate, setSavingDate] = useState(false);

  const startDate = new Date(startDateStr);

  const saveStartDate = async (val: string) => {
    setSavingDate(true);
    await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'project_start_date', value: val }),
    });
    mutateSettings();
    setSavingDate(false);
  };

  // Compute total weeks for chart width
  const maxWeek = items.reduce((m, i) => Math.max(m, (i.start_week || 0) + (i.duration_weeks || 1)), 1);
  const totalWeeks = Math.max(maxWeek, 12);

  const ROW_H = 28;
  const LABEL_W = 200;
  const WEEK_W = 40;
  const chartW = LABEL_W + totalWeeks * WEEK_W;

  // Pre-compute SVG height so the element is sized correctly
  const chartH = categories.reduce((h, cat) => {
    const catItems = items.filter(i => i.category_id === cat.id && i.start_week > 0);
    if (catItems.length === 0) return h;
    return h + ROW_H + catItems.length * ROW_H;
  }, ROW_H); // start with header row

  // Week labels
  const weekLabels = Array.from({ length: totalWeeks }, (_, i) => {
    const d = addWeeks(startDate, i);
    return { week: i + 1, label: formatDate(d) };
  });

  return (
    <div>
      {/* Controls */}
      <div className="bg-white border border-cream-dark rounded-xl p-4 mb-4 flex items-center gap-4 flex-wrap">
        <div>
          <label className="text-xs font-medium text-gray-500 mr-2">Project start date</label>
          <input
            type="date"
            value={startDateStr}
            disabled={readOnly}
            onChange={e => setStartDateStr(e.target.value)}
            onBlur={e => saveStartDate(e.target.value)}
            className="text-sm border border-cream-dark rounded-lg px-3 py-1.5 focus:outline-none focus:border-navy disabled:opacity-50"
          />
          {savingDate && <span className="text-xs text-gray-400 ml-2">Saving…</span>}
        </div>
        <div className="flex gap-3 text-xs ml-auto">
          {Object.entries(STATUS_GANTT_COLOURS).map(([s, c]) => (
            <div key={s} className="flex items-center gap-1">
              <span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: c }} />
              <span className="text-gray-500 capitalize">{s.replace('_', ' ')}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Gantt */}
      <div className="bg-white border border-cream-dark rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <svg width={chartW} height={chartH} style={{ display: 'block' }}>
            {/* Header row */}
            <rect x={0} y={0} width={chartW} height={ROW_H} fill="#1a2e4a" />
            <text x={8} y={ROW_H / 2 + 4} fontSize={11} fill="white" fontWeight={600}>
              Category / Item
            </text>
            {weekLabels.map(({ week, label }) => (
              <g key={week}>
                <text
                  x={LABEL_W + (week - 1) * WEEK_W + WEEK_W / 2}
                  y={12} fontSize={9} fill="white" textAnchor="middle"
                >
                  {`W${week}`}
                </text>
                <text
                  x={LABEL_W + (week - 1) * WEEK_W + WEEK_W / 2}
                  y={23} fontSize={8} fill="rgba(255,255,255,0.55)" textAnchor="middle"
                >
                  {label}
                </text>
                <line
                  x1={LABEL_W + (week - 1) * WEEK_W} y1={0}
                  x2={LABEL_W + (week - 1) * WEEK_W} y2={10000}
                  stroke="rgba(255,255,255,0.15)" strokeWidth={1}
                />
              </g>
            ))}

            {/* Category rows */}
            {(() => {
              let y = ROW_H;
              const rows: JSX.Element[] = [];

              categories.forEach((cat, ci) => {
                const catItems = items.filter(i => i.category_id === cat.id && i.start_week > 0);
                if (catItems.length === 0) return;

                // Category header row
                rows.push(
                  <g key={`cat-${cat.id}`}>
                    <rect x={0} y={y} width={chartW} height={ROW_H}
                      fill={ci % 2 === 0 ? '#f9f8f6' : '#f0ede7'} />
                    <text x={8} y={y + ROW_H / 2 + 4} fontSize={11} fill="#1a2e4a" fontWeight={600}>
                      {cat.name}
                    </text>
                    {/* Span bar across all items in category */}
                    {catItems.length > 0 && (() => {
                      const minW = Math.min(...catItems.map(i => i.start_week));
                      const maxW = Math.max(...catItems.map(i => (i.start_week || 1) + (i.duration_weeks || 1)));
                      const bx = LABEL_W + (minW - 1) * WEEK_W;
                      const bw = (maxW - minW) * WEEK_W;
                      return (
                        <rect x={bx} y={y + 8} width={bw} height={ROW_H - 16}
                          rx={3} fill="#1a2e4a" opacity={0.12} />
                      );
                    })()}
                  </g>
                );
                y += ROW_H;

                // Item rows
                catItems.forEach((item, ii) => {
                  const bx = LABEL_W + ((item.start_week || 1) - 1) * WEEK_W;
                  const bw = (item.duration_weeks || 1) * WEEK_W - 2;
                  const colour = STATUS_GANTT_COLOURS[item.status] || '#d1d5db';
                  rows.push(
                    <g key={`item-${item.id}`}>
                      <rect x={0} y={y} width={chartW} height={ROW_H}
                        fill={ii % 2 === 0 ? '#ffffff' : '#faf9f7'} />
                      <text x={20} y={y + ROW_H / 2 + 4} fontSize={10} fill="#4b5563">
                        {item.description.length > 38
                          ? item.description.slice(0, 38) + '…'
                          : item.description}
                      </text>
                      <rect x={bx} y={y + 6} width={Math.max(bw, 4)} height={ROW_H - 12}
                        rx={3} fill={colour} />
                      {bw > 30 && item.budget_estimate > 0 && (
                        <text x={bx + 4} y={y + ROW_H / 2 + 4} fontSize={8} fill="#1a2e4a" opacity={0.8}>
                          {`$${(item.budget_estimate / 1000).toFixed(0)}k`}
                        </text>
                      )}
                    </g>
                  );
                  y += ROW_H;
                });
              });

              return <>{rows}</>;
            })()}
          </svg>
        </div>
      </div>

      <div className="mt-3 text-xs text-gray-400 text-center">
        Only items with a start week entered appear on the programme. Edit items in the Works Schedule tab to set week numbers.
      </div>
    </div>
  );
}
