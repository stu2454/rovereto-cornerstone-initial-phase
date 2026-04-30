import { google } from 'googleapis';
import { Category, LineItem, Setting, Trade } from './types';

const SHEET_ID = process.env.GOOGLE_SHEETS_ID!;

// Data starts at row 3 (rows 1 and 2 are headers/notes)
const DATA_START_ROW = 3;

function getAuth() {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_KEY!;
  const key = JSON.parse(raw);
  return new google.auth.GoogleAuth({
    credentials: key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
}

async function getSheetsClient() {
  const auth = getAuth();
  const client = await auth.getClient();
  return google.sheets({ version: 'v4', auth: client as any });
}

async function readRows(tab: string, cols: string): Promise<string[][]> {
  const sheets = await getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range: `${tab}!${cols}`,
  });
  const rows = res.data.values || [];
  // Skip first two rows (header + notes)
  return rows.slice(2).filter(r => r && r[0]);
}

async function findRowIndex(tab: string, id: string): Promise<number | null> {
  const sheets = await getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range: `${tab}!A:A`,
  });
  const rows = res.data.values || [];
  const idx = rows.findIndex(r => r[0] === id);
  if (idx < 0) return null;
  return idx + 1; // 1-based row number
}

async function updateRow(tab: string, rowIndex: number, cols: string, values: unknown[]) {
  const sheets = await getSheetsClient();
  await sheets.spreadsheets.values.update({
    spreadsheetId: SHEET_ID,
    range: `${tab}!${cols}${rowIndex}`,
    valueInputOption: 'RAW',
    requestBody: { values: [values] },
  });
}

async function appendRow(tab: string, values: unknown[]) {
  const sheets = await getSheetsClient();
  await sheets.spreadsheets.values.append({
    spreadsheetId: SHEET_ID,
    range: `${tab}!A${DATA_START_ROW}`,
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [values] },
  });
}

async function deleteRow(tab: string, rowIndex: number) {
  const sheets = await getSheetsClient();
  // Get sheet ID for the named tab
  const meta = await sheets.spreadsheets.get({ spreadsheetId: SHEET_ID });
  const sheet = meta.data.sheets?.find(s => s.properties?.title === tab);
  if (!sheet?.properties?.sheetId == null) throw new Error(`Sheet tab '${tab}' not found`);
  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: SHEET_ID,
    requestBody: {
      requests: [{
        deleteDimension: {
          range: {
            sheetId: sheet.properties!.sheetId!,
            dimension: 'ROWS',
            startIndex: rowIndex - 1,
            endIndex: rowIndex,
          },
        },
      }],
    },
  });
}

// ─── SETTINGS ────────────────────────────────────────────────────────────────

export async function getSettings(): Promise<Record<string, string>> {
  const rows = await readRows('Settings', 'A:B');
  const result: Record<string, string> = {};
  for (const row of rows) {
    if (row[0]) result[row[0]] = row[1] || '';
  }
  return result;
}

export async function updateSetting(key: string, value: string) {
  const sheets = await getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SHEET_ID,
    range: 'Settings!A:A',
  });
  const rows = res.data.values || [];
  const rowIdx = rows.findIndex(r => r[0] === key);
  if (rowIdx >= 0) {
    await updateRow('Settings', rowIdx + 1, 'B', [value]);
  } else {
    await appendRow('Settings', [key, value]);
  }
}

// ─── TRADES ──────────────────────────────────────────────────────────────────

export async function getTrades(): Promise<Trade[]> {
  const rows = await readRows('Trades', 'A:C');
  return rows.map(r => ({
    id: parseInt(r[0]) || 0,
    name: r[1] || '',
    sort_order: parseInt(r[2]) || 0,
  })).sort((a, b) => a.sort_order - b.sort_order);
}

// ─── CATEGORIES ──────────────────────────────────────────────────────────────

export async function getCategories(): Promise<Category[]> {
  const rows = await readRows('Categories', 'A:G');
  return rows.map(r => ({
    id: r[0] || '',
    name: r[1] || '',
    sort_order: parseInt(r[2]) || 0,
    budget_target: parseFloat(r[3]) || 0,
    notes: r[4] || '',
    created_at: r[5] || '',
    updated_at: r[6] || '',
  })).sort((a, b) => a.sort_order - b.sort_order);
}

export async function updateCategory(id: string, patch: Partial<Category>) {
  const rowIdx = await findRowIndex('Categories', id);
  if (!rowIdx) throw new Error(`Category ${id} not found`);
  const cats = await getCategories();
  const cat = cats.find(c => c.id === id)!;
  const now = new Date().toISOString();
  const updated = { ...cat, ...patch, updated_at: now };
  await updateRow('Categories', rowIdx, 'A', [
    updated.id, updated.name, updated.sort_order,
    updated.budget_target, updated.notes,
    updated.created_at, updated.updated_at,
  ]);
  return updated;
}

// ─── LINE ITEMS ──────────────────────────────────────────────────────────────

function parseItem(r: string[]): LineItem {
  let trades: string[] = [];
  try { trades = JSON.parse(r[3] || '[]'); } catch { trades = []; }
  return {
    id: r[0] || '',
    category_id: r[1] || '',
    description: r[2] || '',
    trades,
    budget_estimate: parseFloat(r[4]) || 0,
    budget_notes: r[5] || '',
    start_week: parseInt(r[6]) || 0,
    duration_weeks: parseInt(r[7]) || 1,
    status: (r[8] as LineItem['status']) || 'not_started',
    is_custom: r[9] === 'TRUE' || r[9] === 'true',
    notes: r[10] || '',
    sort_order: parseInt(r[11]) || 0,
    created_at: r[12] || '',
    updated_at: r[13] || '',
  };
}

export async function getItems(): Promise<LineItem[]> {
  const rows = await readRows('LineItems', 'A:N');
  return rows.filter(r => r[0]).map(parseItem)
    .sort((a, b) => a.sort_order - b.sort_order);
}

export async function createItem(data: Omit<LineItem, 'id' | 'created_at' | 'updated_at'>): Promise<LineItem> {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const item: LineItem = { ...data, id, created_at: now, updated_at: now };
  await appendRow('LineItems', [
    item.id, item.category_id, item.description,
    JSON.stringify(item.trades), item.budget_estimate, item.budget_notes,
    item.start_week, item.duration_weeks, item.status,
    item.is_custom ? 'TRUE' : 'FALSE',
    item.notes, item.sort_order, item.created_at, item.updated_at,
  ]);
  return item;
}

export async function updateItem(id: string, patch: Partial<LineItem>): Promise<LineItem> {
  const rowIdx = await findRowIndex('LineItems', id);
  if (!rowIdx) throw new Error(`Item ${id} not found`);
  const items = await getItems();
  const item = items.find(i => i.id === id)!;
  const now = new Date().toISOString();
  const updated = { ...item, ...patch, updated_at: now };
  await updateRow('LineItems', rowIdx, 'A', [
    updated.id, updated.category_id, updated.description,
    JSON.stringify(updated.trades), updated.budget_estimate, updated.budget_notes,
    updated.start_week, updated.duration_weeks, updated.status,
    updated.is_custom ? 'TRUE' : 'FALSE',
    updated.notes, updated.sort_order, updated.created_at, updated.updated_at,
  ]);
  return updated;
}

export async function deleteItem(id: string) {
  const rowIdx = await findRowIndex('LineItems', id);
  if (!rowIdx) throw new Error(`Item ${id} not found`);
  await deleteRow('LineItems', rowIdx);
}
