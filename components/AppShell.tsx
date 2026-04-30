'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { Category, LineItem, Trade } from '@/lib/types';
import Header from './Header';
import ProjectOverview from './ProjectOverview';
import WorksSchedule from './WorksSchedule';
import Programme from './Programme';
import Spinner from './ui/Spinner';

const fetcher = (url: string) =>
  fetch(url).then(r => {
    if (!r.ok) throw new Error(`API error ${r.status}`);
    return r.json();
  });

type Tab = 'overview' | 'schedule' | 'programme';

export default function AppShell({ readOnly }: { readOnly: boolean }) {
  const [tab, setTab] = useState<Tab>('overview');

  const { data: settings, error: settingsErr, mutate: mutateSettings } = useSWR<Record<string, string>>(
    '/api/settings', fetcher, { refreshInterval: 30000 }
  );
  const { data: categories, error: categoriesErr, mutate: mutateCategories } = useSWR<Category[]>(
    '/api/categories', fetcher, { refreshInterval: 30000 }
  );
  const { data: items, error: itemsErr, mutate: mutateItems } = useSWR<LineItem[]>(
    '/api/items', fetcher, { refreshInterval: 30000 }
  );
  const { data: trades, error: tradesErr } = useSWR<Trade[]>('/api/trades', fetcher);

  const errors = [
    settingsErr   && 'settings',
    categoriesErr && 'categories',
    itemsErr      && 'items',
    tradesErr     && 'trades',
  ].filter(Boolean);

  const loading = !settings || !categories || !items || !trades;

  const TABS: { id: Tab; label: string }[] = [
    { id: 'overview',   label: 'Project Overview' },
    { id: 'schedule',   label: 'Works Schedule' },
    { id: 'programme',  label: 'Programme' },
  ];

  return (
    <div className="min-h-screen bg-cream">
      <Header
        settings={settings}
        readOnly={readOnly}
        items={items}
        categories={categories}
      />

      {/* Tab nav */}
      <div className="border-b border-cream-dark bg-white sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex gap-0">
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                  tab === t.id
                    ? 'border-navy text-navy'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Read-only banner */}
      {readOnly && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-800 text-sm text-center py-2 px-4">
          View-only mode — you are viewing a snapshot of this schedule. Contact Cornerstone to make changes.
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 py-6">
        {errors.length > 0 ? (
          <div className="max-w-md mx-auto mt-16 bg-white border border-red-200 rounded-xl p-6 text-sm">
            <div className="font-semibold text-red-600 mb-2">Failed to load data</div>
            <p className="text-gray-600 mb-3">
              Could not fetch: <span className="font-medium">{errors.join(', ')}</span>.
              Check the server terminal for details.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="text-navy underline text-xs"
            >
              Retry
            </button>
          </div>
        ) : loading ? (
          <div className="flex justify-center items-center py-24 gap-3 text-gray-400">
            <Spinner size={24} />
            <span className="text-sm">Loading schedule data…</span>
          </div>
        ) : (
          <>
            {tab === 'overview' && (
              <ProjectOverview
                settings={settings!}
                categories={categories!}
                items={items!}
                onNavigate={() => setTab('schedule')}
              />
            )}
            {tab === 'schedule' && (
              <WorksSchedule
                categories={categories!}
                items={items!}
                trades={trades!}
                settings={settings!}
                readOnly={readOnly}
                mutateCategories={mutateCategories}
                mutateItems={mutateItems}
              />
            )}
            {tab === 'programme' && (
              <Programme
                categories={categories!}
                items={items!}
                settings={settings!}
                readOnly={readOnly}
                mutateSettings={mutateSettings}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
