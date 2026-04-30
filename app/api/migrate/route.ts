import { NextResponse } from 'next/server';
import { google } from 'googleapis';

const SHEET_ID = process.env.GOOGLE_SHEETS_ID!;

function getAuth() {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_KEY!;
  return new google.auth.GoogleAuth({
    credentials: JSON.parse(raw),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
}

async function getSheetsClient() {
  const auth = getAuth();
  const client = await auth.getClient();
  return google.sheets({ version: 'v4', auth: client as any });
}

export async function GET() {
  try {
    const sheets = await getSheetsClient();

    // ── Step 1: assign UUIDs to categories ──────────────────────────────────
    const catRes = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: 'Categories!A:G',
    });
    const catRows = catRes.data.values || [];
    const catDataRows = catRows.slice(2); // skip 2 header rows

    // Build category list, generating UUIDs for any that lack one.
    // We preserve sheet order so the index maps back to the row number.
    const categories: { id: string; name: string; rowNum: number; isNew: boolean }[] = [];
    const catUpdates: { range: string; values: string[][] }[] = [];

    for (let i = 0; i < catDataRows.length; i++) {
      const r = catDataRows[i];
      if (!r || !r[1]) continue; // skip rows with no name
      const sheetRow = i + 3; // 1-indexed, +2 for headers, +1 for 1-indexing
      const isNew = !r[0];
      const id = r[0] || crypto.randomUUID();
      categories.push({ id, name: r[1], rowNum: sheetRow, isNew });
      if (isNew) {
        catUpdates.push({ range: `Categories!A${sheetRow}`, values: [[id]] });
      }
    }

    if (catUpdates.length > 0) {
      await sheets.spreadsheets.values.batchUpdate({
        spreadsheetId: SHEET_ID,
        requestBody: { valueInputOption: 'RAW', data: catUpdates },
      });
    }

    // ── Step 2: read all items ───────────────────────────────────────────────
    const itemRes = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: 'LineItems!A:N',
    });
    const itemRows = itemRes.data.values || [];
    const itemDataRows = itemRows.slice(2);

    // ── Step 3: infer category_id by sort_order resets ──────────────────────
    // Assumes items are entered in category order in the sheet.
    // Each time sort_order drops back to a low value (≤ previous seen minimum
    // for that stretch), we advance to the next category.
    const itemUpdates: { range: string; values: string[][] }[] = [];
    let catIndex = 0;
    let prevSortOrder = 0;

    for (let i = 0; i < itemDataRows.length; i++) {
      const r = itemDataRows[i];
      if (!r || !r[2]) continue; // skip rows with no description
      const sheetRow = i + 3;

      const sortOrder = parseInt(r[11]) || 0;

      // sort_order reset → next category
      if (i > 0 && sortOrder > 0 && sortOrder <= prevSortOrder) {
        catIndex = Math.min(catIndex + 1, categories.length - 1);
      }
      if (sortOrder > 0) prevSortOrder = sortOrder;

      const needsId = !r[0];
      const needsCat = !r[1];

      if (needsId || needsCat) {
        const updates: { range: string; values: string[][] }[] = [];
        if (needsId) {
          updates.push({ range: `LineItems!A${sheetRow}`, values: [[crypto.randomUUID()]] });
        }
        if (needsCat && categories[catIndex]) {
          updates.push({ range: `LineItems!B${sheetRow}`, values: [[categories[catIndex].id]] });
        }
        itemUpdates.push(...updates);
      }
    }

    if (itemUpdates.length > 0) {
      await sheets.spreadsheets.values.batchUpdate({
        spreadsheetId: SHEET_ID,
        requestBody: { valueInputOption: 'RAW', data: itemUpdates },
      });
    }

    return NextResponse.json({
      categoriesFixed: catUpdates.length,
      itemCellsFixed: itemUpdates.length,
      categoryMapping: categories.map(c => ({ id: c.id, name: c.name })),
    });
  } catch (e) {
    console.error('[/api/migrate]', e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
