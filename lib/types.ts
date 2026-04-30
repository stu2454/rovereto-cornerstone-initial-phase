export interface Setting {
  key: string;
  value: string;
}

export interface Category {
  id: string;
  name: string;
  sort_order: number;
  budget_target: number;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface LineItem {
  id: string;
  category_id: string;
  description: string;
  trades: string[];
  budget_estimate: number;
  budget_notes: string;
  start_week: number;
  duration_weeks: number;
  status: 'not_started' | 'quoted' | 'in_progress' | 'complete';
  is_custom: boolean;
  notes: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Trade {
  id: number;
  name: string;
  sort_order: number;
}

export interface AppData {
  settings: Record<string, string>;
  categories: Category[];
  items: LineItem[];
  trades: Trade[];
}

export type StatusValue = LineItem['status'];

export const STATUS_LABELS: Record<StatusValue, string> = {
  not_started: 'Not started',
  quoted: 'Quoted',
  in_progress: 'In progress',
  complete: 'Complete',
};

export const STATUS_COLOURS: Record<StatusValue, string> = {
  not_started: 'bg-gray-100 text-gray-600',
  quoted:      'bg-blue-100 text-blue-700',
  in_progress: 'bg-amber-100 text-amber-700',
  complete:    'bg-emerald-100 text-emerald-700',
};
