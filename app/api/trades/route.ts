import { NextResponse } from 'next/server';
import { getTrades } from '@/lib/sheets';

export async function GET() {
  try {
    const trades = await getTrades();
    return NextResponse.json(trades);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
