import { NextRequest, NextResponse } from 'next/server';
import { fetchTasks, addTask } from '@/lib/excelDb';
import { Task } from '@/types';

export async function GET() {
  try {
    const tasks = await fetchTasks();
    return NextResponse.json({ data: tasks });
  } catch (error) {
    console.error('GET /api/tasks error:', error);
    return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    await addTask(body as Omit<Task, 'id' | 'created_at'>);
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error('POST /api/tasks error:', error);
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 });
  }
}
