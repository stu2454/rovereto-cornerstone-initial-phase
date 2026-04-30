import { NextRequest, NextResponse } from 'next/server';
import { updateCategory } from '@/lib/sheets';

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const patch = await req.json();
    const updated = await updateCategory(params.id, patch);
    return NextResponse.json(updated);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
