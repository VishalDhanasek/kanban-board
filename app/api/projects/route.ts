import { NextRequest, NextResponse } from 'next/server';
import { fetchProjects, addProject } from '@/lib/excelDb';
import { Project } from '@/types';

export async function GET() {
  try {
    const projects = await fetchProjects();
    return NextResponse.json({ data: projects });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    await addProject(body as Omit<Project, 'id' | 'created_at'>);
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500 });
  }
}
