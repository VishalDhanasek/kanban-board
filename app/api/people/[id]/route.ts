import { NextRequest, NextResponse } from 'next/server';
import { updatePerson, deleteRowById } from '@/lib/excelDb';
import { Person } from '@/types';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    await updatePerson(params.id, body as Partial<Omit<Person, 'id' | 'created_at'>>);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('PATCH /api/people/[id] error:', error);
    return NextResponse.json({ error: 'Failed to update person' }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await deleteRowById('People', params.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/people/[id] error:', error);
    return NextResponse.json({ error: 'Failed to delete person' }, { status: 500 });
  }
}
