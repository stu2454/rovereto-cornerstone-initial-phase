import { NextRequest, NextResponse } from 'next/server';
import { getItems, createItem } from '@/lib/sheets';

export async function GET() {
  try {
    const items = await getItems();
    return NextResponse.json(items);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    const item = await createItem({ ...data, is_custom: true });
    return NextResponse.json(item, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
