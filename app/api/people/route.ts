import { NextRequest, NextResponse } from 'next/server';
import { fetchPeople, addPerson } from '@/lib/excelDb';
import { Person } from '@/types';

export async function GET() {
  try {
    const people = await fetchPeople();
    return NextResponse.json({ data: people });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch people' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    await addPerson(body as Omit<Person, 'id' | 'created_at'>);
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to add person' }, { status: 500 });
  }
}
