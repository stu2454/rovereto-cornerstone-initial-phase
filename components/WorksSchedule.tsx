'use client';

import { useState } from 'react';
import { Category, LineItem, Trade, StatusValue, STATUS_COLOURS, STATUS_LABELS } from '@/lib/types';
import { TradeBadge } from './ui/Badge';

interface Props {
  categories: Category[];
  items: LineItem[];
  trades: Trade[];
  settings: Record<string, string>;
  readOnly: boolean;
  mutateCategories: () => void;
  mutateItems: () => void;
}

// ─── ITEM MODAL ──────────────────────────────────────────────────────────────

function ItemModal({
  item, categories, trades, onClose, onSave, onDelete
}: {
  item: Partial<LineItem> & { category_id: string };
  categories: Category[];
  trades: Trade[];
  onClose: () => void;
  onSave: (data: Partial<LineItem>) => Promise<void>;
  onDelete?: () => void;
}) {
  const [form, setForm] = useState({
    description:     item.description || '',
    trades:          item.trades || [],
    budget_estimate: item.budget_estimate || 0,
    budget_notes:    item.budget_notes || '',
    start_week:      item.start_week || 1,
    duration_weeks:  item.duration_weeks || 1,
    status:          item.status || 'not_started' as StatusValue,
    notes:           item.notes || '',
    category_id:     item.category_id,
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const toggleTrade = (name: string) => {
    setForm(f => ({
      ...f,
      trades: f.trades.includes(name)
        ? f.trades.filter(t => t !== name)
        : [...f.trades, name],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      await onSave(form);
      onClose();
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'Save failed — check your connection and try again.');
    } finally {
      setSaving(false);
    }
  };

  const label = 'block text-xs font-medium text-gray-500 mb-1';
  const input = 'w-full text-sm border border-cream-dark rounded-lg px-3 py-2 bg-white focus:outline-none focus:border-navy';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-cream-dark px-6 py-4 flex justify-between items-center">
          <h2 className="font-semibold text-navy text-base">
            {item.id ? 'Edit work item' : 'Add work item'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>

        <div className="px-6 py-5 space-y-4">
          {/* Category */}
          <div>
            <label className={label}>Category</label>
            <select
              className={input}
              value={form.category_id}
              onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
            >
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className={label}>Description</label>
            <textarea
              className={`${input} resize-none`}
              rows={3}
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
          </div>

          {/* Status */}
          <div>
            <label className={label}>Status</label>
            <select
              className={input}
              value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value as StatusValue }))}
            >
              {(Object.entries(STATUS_LABELS) as [StatusValue, string][]).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </div>

          {/* Budget */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={label}>Budget estimate ($)</label>
              <input
                type="number"
                className={input}
                value={form.budget_estimate || ''}
                onChange={e => setForm(f => ({ ...f, budget_estimate: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div>
              <label className={label}>Budget notes</label>
              <input
                type="text"
                className={input}
                value={form.budget_notes}
                placeholder="e.g. excludes asbestos removal"
                onChange={e => setForm(f => ({ ...f, budget_notes: e.target.value }))}
              />
            </div>
          </div>

          {/* Timeline */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={label}>Start week</label>
              <input
                type="number" min={1}
                className={input}
                value={form.start_week || ''}
                onChange={e => setForm(f => ({ ...f, start_week: parseInt(e.target.value) || 1 }))}
              />
            </div>
            <div>
              <label className={label}>Duration (weeks)</label>
              <input
                type="number" min={1}
                className={input}
                value={form.duration_weeks || ''}
                onChange={e => setForm(f => ({ ...f, duration_weeks: parseInt(e.target.value) || 1 }))}
              />
            </div>
          </div>

          {/* Trades */}
          <div>
            <label className={label}>Trades required</label>
            <div className="flex flex-wrap gap-2 p-3 border border-cream-dark rounded-lg bg-cream min-h-[48px]">
              {trades.map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => toggleTrade(t.name)}
                  className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                    form.trades.includes(t.name)
                      ? 'bg-navy text-white border-navy'
                      : 'bg-white text-gray-600 border-cream-dark hover:border-navy/40'
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className={label}>Notes</label>
            <textarea
              className={`${input} resize-none`}
              rows={2}
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
            />
          </div>
        </div>

        <div className="sticky bottom-0 bg-white border-t border-cream-dark px-6 py-4">
          {saveError && (
            <div className="text-xs text-red-600 mb-3 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {saveError}
            </div>
          )}
          <div className="flex justify-between gap-3">
          {onDelete ? (
            <button
              onClick={onDelete}
              className="text-sm px-4 py-2 text-red-500 border border-red-200 rounded-lg hover:bg-red-50 transition"
            >
              Delete item
            </button>
          ) : <span />}
          <div className="flex gap-3">
          <button onClick={onClose} className="text-sm px-4 py-2 border border-cream-dark rounded-lg hover:bg-cream transition">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !form.description}
            className="text-sm px-5 py-2 bg-navy text-white rounded-lg hover:bg-navy-light transition disabled:opacity-40"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── CATEGORY CARD ───────────────────────────────────────────────────────────

function CategoryCard({
  category, items, trades, readOnly, onEdit, onDelete, onAdd, onUpdateBudget
}: {
  category: Category;
  items: LineItem[];
  trades: Trade[];
  readOnly: boolean;
  onEdit: (item: LineItem) => void;
  onDelete: (item: LineItem) => void;
  onAdd: () => void;
  onUpdateBudget: (target: number) => void;
}) {
  const [open, setOpen] = useState(true);
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetVal, setBudgetVal] = useState(String(category.budget_target || ''));

  const estimate = items.reduce((s, i) => s + (i.budget_estimate || 0), 0);
  const fmt = (n: number) => n > 0 ? `$${n.toLocaleString('en-AU', { maximumFractionDigits: 0 })}` : '—';

  const statusOrder: StatusValue[] = ['in_progress', 'quoted', 'not_started', 'complete'];
  const rollupStatus: StatusValue = statusOrder.find(s => items.some(i => i.status === s)) ?? 'not_started';

  // All trades mentioned in this category
  const allTrades = Array.from(new Set(items.flatMap(i => i.trades))).slice(0, 5);

  return (
    <div className="bg-white border border-cream-dark rounded-xl mb-3 overflow-hidden">
      {/* Category header */}
      <div
        className="flex items-center justify-between gap-3 px-4 py-3 cursor-pointer select-none hover:bg-cream/50 transition"
        onClick={() => setOpen(o => !o)}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className={`text-sm font-medium text-navy truncate`}>{category.name}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${STATUS_COLOURS[rollupStatus]}`}>
            {items.length} item{items.length !== 1 ? 's' : ''}
          </span>
          <div className="hidden sm:flex flex-wrap gap-1">
            {allTrades.map(t => (
              <span key={t} className="text-xs px-1.5 py-0.5 rounded bg-navy-50 text-navy border border-navy/20">
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4 flex-shrink-0">
          <div className="text-right text-xs">
            <div className="text-gray-500">Estimate</div>
            <div className="font-semibold text-navy">{fmt(estimate)}</div>
          </div>
          {editingBudget && !readOnly ? (
            <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
              <span className="text-xs text-gray-400">Target $</span>
              <input
                type="number"
                value={budgetVal}
                onChange={e => setBudgetVal(e.target.value)}
                onBlur={() => {
                  onUpdateBudget(parseFloat(budgetVal) || 0);
                  setEditingBudget(false);
                }}
                onKeyDown={e => {
                  if (e.key === 'Enter') { onUpdateBudget(parseFloat(budgetVal) || 0); setEditingBudget(false); }
                  if (e.key === 'Escape') setEditingBudget(false);
                }}
                className="w-24 text-xs border border-cream-dark rounded px-2 py-1 focus:outline-none focus:border-navy"
                autoFocus
              />
            </div>
          ) : (
            <div
              className="text-right text-xs cursor-pointer"
              onClick={e => { if (!readOnly) { e.stopPropagation(); setEditingBudget(true); } }}
            >
              <div className="text-gray-500">Target</div>
              <div className={`font-medium ${category.budget_target > 0 ? 'text-gray-700' : 'text-gray-300 italic'}`}>
                {category.budget_target > 0 ? fmt(category.budget_target) : readOnly ? '—' : 'Set target'}
              </div>
            </div>
          )}
          <span className="text-gray-400 text-lg leading-none">{open ? '▴' : '▾'}</span>
        </div>
      </div>

      {/* Line items */}
      {open && (
        <div className="border-t border-cream-dark">
          {items.length === 0 && (
            <div className="px-4 py-4 text-sm text-gray-400 italic">No items in this category yet.</div>
          )}
          {items.map((item, idx) => (
            <div
              key={item.id}
              className={`px-4 py-3 border-b border-cream-dark last:border-b-0 ${idx % 2 === 0 ? 'bg-white' : 'bg-cream/30'}`}
            >
              <div className="flex items-start gap-3">
                {/* Description + trades + notes */}
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-gray-800 mb-1.5">{item.description}</div>
                  <div className="flex flex-wrap items-center gap-2">
                    {item.trades.map(t => <TradeBadge key={t} name={t} />)}
                    {item.notes && (
                      <span className="text-xs text-gray-400 italic truncate max-w-xs">{item.notes}</span>
                    )}
                  </div>
                </div>

                {/* Budget */}
                <div className="text-right flex-shrink-0 w-28">
                  <div className="text-sm font-semibold text-navy">
                    {item.budget_estimate > 0 ? fmt(item.budget_estimate) : '—'}
                  </div>
                  {item.budget_notes && (
                    <div className="text-xs text-gray-400 italic">{item.budget_notes}</div>
                  )}
                </div>

                {/* Week */}
                <div className="text-right flex-shrink-0 w-20 hidden sm:block">
                  <div className="text-xs text-gray-500">Wk {item.start_week || '—'}</div>
                  <div className="text-xs text-gray-400">{item.duration_weeks}w</div>
                </div>

                {/* Status */}
                <div className="flex-shrink-0">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLOURS[item.status]}`}>
                    {STATUS_LABELS[item.status]}
                  </span>
                </div>

                {/* Actions */}
                {!readOnly && (
                  <div className="flex gap-1 flex-shrink-0">
                    <button
                      onClick={() => onEdit(item)}
                      className="text-xs px-2 py-1 text-navy border border-navy/20 rounded hover:bg-navy-50 transition"
                    >
                      Edit
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Add item */}
          {!readOnly && (
            <div className="px-4 py-2 bg-cream/20 border-t border-dashed border-cream-dark">
              <button
                onClick={onAdd}
                className="text-xs text-navy/60 hover:text-navy transition"
              >
                + Add item to this category
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── BUDGET SUMMARY ──────────────────────────────────────────────────────────

function BudgetSummary({ categories, items }: { categories: Category[]; items: LineItem[] }) {
  const totalEstimate = items.reduce((s, i) => s + (i.budget_estimate || 0), 0);
  const totalTarget = categories.reduce((s, c) => s + (c.budget_target || 0), 0);
  const fmt = (n: number) => n > 0 ? `$${n.toLocaleString('en-AU', { maximumFractionDigits: 0 })}` : '—';
  const diff = totalTarget > 0 ? totalEstimate - totalTarget : null;

  return (
    <div className="bg-white border border-cream-dark rounded-xl p-4 mb-4 flex flex-wrap gap-4 items-center">
      <div>
        <div className="text-xs text-gray-500 mb-0.5">Total estimate</div>
        <div className="text-xl font-semibold text-navy">{fmt(totalEstimate)}</div>
      </div>
      <div>
        <div className="text-xs text-gray-500 mb-0.5">Budget target</div>
        <div className="text-xl font-semibold text-gray-700">{fmt(totalTarget)}</div>
      </div>
      {diff !== null && (
        <div>
          <div className="text-xs text-gray-500 mb-0.5">
            {diff > 0 ? 'Over budget by' : 'Under budget by'}
          </div>
          <div className={`text-xl font-semibold ${diff > 0 ? 'text-red-500' : 'text-emerald-600'}`}>
            {fmt(Math.abs(diff))}
          </div>
        </div>
      )}
      <div className="ml-auto text-xs text-gray-400">
        Click any budget target to edit it
      </div>
    </div>
  );
}

// ─── WORKS SCHEDULE ──────────────────────────────────────────────────────────

export default function WorksSchedule({
  categories, items, trades, settings, readOnly,
  mutateCategories, mutateItems,
}: Props) {
  const [modal, setModal] = useState<{
    item: Partial<LineItem> & { category_id: string };
  } | null>(null);

  const openAdd = (categoryId: string) => {
    setModal({ item: { category_id: categoryId, sort_order: 999 } });
  };

  const openEdit = (item: LineItem) => {
    setModal({ item });
  };

  const handleSave = async (data: Partial<LineItem>) => {
    const res = modal?.item.id
      ? await fetch(`/api/items/${modal.item.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })
      : await fetch('/api/items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, is_custom: true }),
        });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || `Server error ${res.status}`);
    }
    mutateItems();
  };

  const handleDelete = async (item: LineItem) => {
    if (!confirm(`Delete "${item.description}"?`)) return;
    await fetch(`/api/items/${item.id}`, { method: 'DELETE' });
    mutateItems();
  };

  const handleUpdateBudget = async (categoryId: string, target: number) => {
    await fetch(`/api/categories/${categoryId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ budget_target: target }),
    });
    mutateCategories();
  };

  return (
    <div>
      <BudgetSummary categories={categories} items={items} />

      {categories.map(cat => {
        const catItems = items
          .filter(i => i.category_id === cat.id)
          .sort((a, b) => a.sort_order - b.sort_order);
        return (
          <CategoryCard
            key={cat.id}
            category={cat}
            items={catItems}
            trades={trades}
            readOnly={readOnly}
            onEdit={openEdit}
            onDelete={handleDelete}
            onAdd={() => openAdd(cat.id)}
            onUpdateBudget={target => handleUpdateBudget(cat.id, target)}
          />
        );
      })}

      {modal && (
        <ItemModal
          item={modal.item}
          categories={categories}
          trades={trades}
          onClose={() => setModal(null)}
          onSave={handleSave}
          onDelete={modal.item.id && modal.item.is_custom
            ? () => { handleDelete(modal.item as LineItem); setModal(null); }
            : undefined}
        />
      )}
    </div>
  );
}
