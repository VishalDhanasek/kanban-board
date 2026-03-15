import { NextRequest, NextResponse } from 'next/server';
import { fetchComments, addComment } from '@/lib/excelDb';
import { Comment } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const taskId = searchParams.get('taskId') || undefined;
    const comments = await fetchComments(taskId);
    return NextResponse.json({ data: comments });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch comments' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    await addComment(body as Omit<Comment, 'id' | 'created_at'>);
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to add comment' }, { status: 500 });
  }
}
