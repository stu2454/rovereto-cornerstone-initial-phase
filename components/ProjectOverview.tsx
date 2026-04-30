'use client';

import { Category, LineItem, StatusValue, STATUS_COLOURS, STATUS_LABELS } from '@/lib/types';

interface Props {
  settings: Record<string, string>;
  categories: Category[];
  items: LineItem[];
  onNavigate: () => void;
}

export default function ProjectOverview({ settings, categories, items, onNavigate }: Props) {
  const fmt = (n: number) =>
    n > 0 ? `$${n.toLocaleString('en-AU', { maximumFractionDigits: 0 })}` : '—';

  const statuses: StatusValue[] = ['not_started', 'quoted', 'in_progress', 'complete'];
  const statusCounts = statuses.map(s => ({
    status: s,
    count: items.filter(i => i.status === s).length,
  }));

  const totalEstimate = items.reduce((s, i) => s + (i.budget_estimate || 0), 0);
  const totalTarget = categories.reduce((s, c) => s + (c.budget_target || 0), 0);

  const card = 'bg-white border border-cream-dark rounded-xl p-5 mb-4';
  const sectionTitle = 'text-xs font-semibold uppercase tracking-widest text-navy mb-3 pb-2 border-b border-cream-dark';

  return (
    <div className="max-w-3xl">
      {/* Welcome */}
      <div className={card}>
        <h2 className={sectionTitle}>Welcome, Nic and Jack</h2>
        <p className="text-sm text-gray-700 leading-relaxed mb-3">
          This tool is the live works schedule for Stage 1 of the Rovereto renovation at 38 Myrtle Street,
          Dorrigo. It gives Stuart and Amy a real-time window into progress, and gives you a single place
          to manage the full scope — budgets, timelines, trades, and status — without spreadsheet back-and-forth.
        </p>
        <p className="text-sm text-gray-700 leading-relaxed">
          It pulls directly from a Google Sheet, so anything you update in the app is reflected immediately.
          The owners have a view-only link (see below) — they can see everything but cannot edit.
        </p>
      </div>

      {/* How to use */}
      <div className={card}>
        <h2 className={sectionTitle}>How to Use This Tool</h2>

        <div className="space-y-5 text-sm text-gray-700 leading-relaxed">

          <div>
            <div className="font-semibold text-navy mb-1">Three tabs</div>
            <ul className="space-y-1 pl-4 list-disc text-gray-600">
              <li><strong>Project Overview</strong> (this page) — summary stats, budget tracking by category, and scope reference.</li>
              <li><strong>Works Schedule</strong> — the full list of work items, organised by category. This is where you do most of your work.</li>
              <li><strong>Programme</strong> — a Gantt chart built from the start week and duration you enter for each item.</li>
            </ul>
          </div>

          <div>
            <div className="font-semibold text-navy mb-1">Adding items</div>
            <p className="text-gray-600">
              In the Works Schedule tab, each category has an <strong>+ Add item</strong> button at the bottom.
              Use this to add any work item that isn't already listed — custom items, provisional items, or
              anything that comes up during the build. Fill in description, trades, budget estimate, and
              schedule position.
            </p>
          </div>

          <div>
            <div className="font-semibold text-navy mb-1">Updating status, budget and timeline</div>
            <p className="text-gray-600 mb-1">
              Click any existing item to open the edit modal. From there you can update:
            </p>
            <ul className="space-y-1 pl-4 list-disc text-gray-600">
              <li><strong>Status</strong> — Not Started / Quoted / In Progress / Complete.</li>
              <li><strong>Budget estimate</strong> — your indicative cost for this item in AUD.</li>
              <li><strong>Start week</strong> — which week of the project this item begins (week 1 = project start date).</li>
              <li><strong>Duration</strong> — how many weeks the item runs.</li>
              <li><strong>Trades</strong> — which trade types are involved.</li>
            </ul>
            <p className="text-gray-600 mt-1">
              Budget targets per category are set by clicking the target figure directly in the Works Schedule — no modal needed.
            </p>
          </div>

          <div>
            <div className="font-semibold text-navy mb-1">Notes field</div>
            <p className="text-gray-600">
              Each item has a notes field — use it for anything relevant: subcontractor names, material
              specifications, site constraints, provisional sums, or anything the owners should be aware of.
              Notes are visible to Stuart and Amy in view-only mode.
            </p>
          </div>

          <div>
            <div className="font-semibold text-navy mb-1">Owner view-only link</div>
            <p className="text-gray-600">
              Click <strong>Copy view-only link</strong> in the top-right of the header. That copies a URL
              to your clipboard — send it to Stuart and Amy however you like (email, text). When they open
              it they see the full schedule but cannot edit anything. They can bookmark it and check back
              any time. The link will always show the current live data.
            </p>
          </div>

        </div>
      </div>

      {/* Project details */}
      <div className={card}>
        <h2 className={sectionTitle}>Project Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            ['Project',     settings.project_name],
            ['Address',     settings.project_address],
            ['Owners',      settings.owner_names],
            ['Builder',     settings.builder_name],
            ['Architect',   settings.architect_name],
            ['Start date',  settings.project_start_date],
          ].map(([label, value]) => (
            <div key={label} className="bg-cream rounded-lg px-3 py-2">
              <div className="text-xs text-gray-400 mb-0.5">{label}</div>
              <div className="text-sm font-medium text-gray-800">{value || '—'}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Status summary */}
      <div className={card}>
        <h2 className={sectionTitle}>Works Status Summary</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          {statusCounts.map(({ status, count }) => (
            <div key={status} className="text-center bg-cream rounded-lg px-3 py-3">
              <div className="text-2xl font-semibold text-navy mb-1">{count}</div>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLOURS[status]}`}>
                {STATUS_LABELS[status]}
              </span>
            </div>
          ))}
        </div>
        <div className="flex gap-4 text-sm border-t border-cream-dark pt-3">
          <div>
            <span className="text-gray-500">Total estimate: </span>
            <span className="font-semibold text-navy">{fmt(totalEstimate)}</span>
          </div>
          <div>
            <span className="text-gray-500">Budget target: </span>
            <span className="font-semibold text-navy">{fmt(totalTarget)}</span>
          </div>
        </div>
      </div>

      {/* Budget by category */}
      <div className={card}>
        <h2 className={sectionTitle}>Budget by Category</h2>
        <div className="space-y-2">
          {categories.map(cat => {
            const catItems = items.filter(i => i.category_id === cat.id);
            const estimate = catItems.reduce((s, i) => s + (i.budget_estimate || 0), 0);
            const pct = cat.budget_target > 0 ? Math.min(100, (estimate / cat.budget_target) * 100) : 0;
            return (
              <div key={cat.id}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-700">{cat.name}</span>
                  <span className="text-gray-500 text-xs">
                    {fmt(estimate)}{cat.budget_target > 0 ? ` / ${fmt(cat.budget_target)}` : ''}
                  </span>
                </div>
                {cat.budget_target > 0 && (
                  <div className="h-1.5 bg-cream-dark rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${pct > 100 ? 'bg-red-400' : 'bg-navy'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Scope note */}
      <div className={card}>
        <h2 className={sectionTitle}>Scope Note</h2>
        <p className="text-sm text-gray-600 leading-relaxed mb-3">
          This schedule covers <strong>Stage 1 works only</strong> — heritage conservation, structural
          remediation, demolition of non-original rear extension, reinstatement of the building envelope,
          window replacement, and basic internal fitout sufficient for occupation. The owners intend to
          move in upon Stage 1 completion.
        </p>
        <p className="text-sm text-gray-600 leading-relaxed">
          The Stage 2 contemporary rear extension (kitchen/dining/living, master bedroom suite, ensuite)
          will be the subject of a separate DA and a separate version of this schedule.
        </p>
      </div>

      {/* CTA */}
      <div className="rounded-xl p-5 flex items-center justify-between gap-4 flex-wrap" style={{ backgroundColor: '#1a2e4a' }}>
        <div>
          <div className="text-sm font-semibold text-white mb-1">Ready to review the works?</div>
          <div className="text-xs text-white/60">
            Open the Works Schedule tab to view, update budgets, timelines and status for each item.
          </div>
        </div>
        <button
          onClick={onNavigate}
          className="bg-white text-navy text-sm font-semibold px-5 py-2 rounded-lg hover:bg-cream transition flex-shrink-0"
        >
          Go to Works Schedule →
        </button>
      </div>
    </div>
  );
}
