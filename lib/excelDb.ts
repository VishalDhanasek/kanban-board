import * as xlsx from 'xlsx';
import path from 'path';
import fs from 'fs';
import { Task, Person, Project, Comment, Status } from '@/types';

// ─────────────────────────────────────────────
//  Excel client (server-side only)
// ─────────────────────────────────────────────

const EXCEL_FILE_PATH = path.join(process.cwd(), 'kanban_data.xlsx');

function getWorkbook(): xlsx.WorkBook {
  if (fs.existsSync(EXCEL_FILE_PATH)) {
    const fileBuffer = fs.readFileSync(EXCEL_FILE_PATH);
    return xlsx.read(fileBuffer, { type: 'buffer' });
  }

  // Create an initial workbook if it doesn't exist
  const wb = xlsx.utils.book_new();

  // Create empty sheets with headers
  xlsx.utils.book_append_sheet(wb, xlsx.utils.aoa_to_sheet([['id', 'name', 'email', 'avatar', 'role', 'created_at']]), 'People');
  xlsx.utils.book_append_sheet(wb, xlsx.utils.aoa_to_sheet([['id', 'project_name', 'description', 'status', 'created_at']]), 'Projects');
  xlsx.utils.book_append_sheet(wb, xlsx.utils.aoa_to_sheet([['id', 'task_name', 'description', 'project_id', 'assigned_to', 'status', 'due_date', 'priority', 'created_at']]), 'Tasks');
  xlsx.utils.book_append_sheet(wb, xlsx.utils.aoa_to_sheet([['id', 'task_id', 'comment', 'comment_by', 'created_at']]), 'Comments');

  const buffer = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });
  fs.writeFileSync(EXCEL_FILE_PATH, buffer);
  return wb;
}

// ─────────────────────────────────────────────
//  Generic fetch from a sheet tab
// ─────────────────────────────────────────────

async function readSheet(sheetName: string): Promise<string[][]> {
  const wb = getWorkbook();
  const sheet = wb.Sheets[sheetName];
  if (!sheet) return [];
  // return as array of arrays (strings)
  return xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });
}

function rowsToObjects<T>(rows: string[][]): T[] {
  if (!rows || rows.length < 2) return [];
  const [headers, ...data] = rows;
  return data.map((row) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h.trim()] = row[i] || '';
    });
    return obj as unknown as T;
  });
}

// ─────────────────────────────────────────────
//  Append a row
// ─────────────────────────────────────────────

export async function appendRow(sheetName: string, values: string[]): Promise<void> {
  const wb = getWorkbook();
  const sheet = wb.Sheets[sheetName];

  if (!sheet) throw new Error(`Sheet ${sheetName} not found`);

  // We read the existing data, append, and rewrite
  const rows: string[][] = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });
  rows.push(values);

  const newSheet = xlsx.utils.aoa_to_sheet(rows);
  wb.Sheets[sheetName] = newSheet;
  const buffer = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });
  fs.writeFileSync(EXCEL_FILE_PATH, buffer);
}

// ─────────────────────────────────────────────
//  Update a specific row by id (searches column A)
// ─────────────────────────────────────────────

export async function updateRowById(
  sheetName: string,
  id: string,
  values: string[]
): Promise<void> {
  const wb = getWorkbook();
  const sheet = wb.Sheets[sheetName];
  if (!sheet) throw new Error(`Sheet ${sheetName} not found`);

  const rows: string[][] = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });
  const rowIndex = rows.findIndex((row, i) => i > 0 && row[0] === id);

  if (rowIndex === -1) throw new Error(`Row with id ${id} not found in ${sheetName}`);
  
  rows[rowIndex] = values;

  const newSheet = xlsx.utils.aoa_to_sheet(rows);
  wb.Sheets[sheetName] = newSheet;
  const buffer = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });
  fs.writeFileSync(EXCEL_FILE_PATH, buffer);
}

// ─────────────────────────────────────────────
//  Delete a specific row by id
// ─────────────────────────────────────────────

export async function deleteRowById(
  sheetName: string,
  id: string
): Promise<void> {
  const wb = getWorkbook();
  const sheet = wb.Sheets[sheetName];
  if (!sheet) throw new Error(`Sheet ${sheetName} not found`);

  const rows: string[][] = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false });
  const filtered = rows.filter((row, i) => i === 0 || row[0] !== id);

  if (filtered.length === rows.length) throw new Error(`Row with id ${id} not found in ${sheetName}`);

  const newSheet = xlsx.utils.aoa_to_sheet(filtered);
  wb.Sheets[sheetName] = newSheet;
  const buffer = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });
  fs.writeFileSync(EXCEL_FILE_PATH, buffer);
}

// ─────────────────────────────────────────────
//  Domain-specific helpers
// ─────────────────────────────────────────────

export async function fetchPeople(): Promise<Person[]> {
  const rows = await readSheet('People');
  return rowsToObjects<Person>(rows);
}

export async function fetchProjects(): Promise<Project[]> {
  const rows = await readSheet('Projects');
  return rowsToObjects<Project>(rows);
}

export async function fetchTasks(): Promise<Task[]> {
  const rows = await readSheet('Tasks');
  const tasks = rowsToObjects<any>(rows);
  return tasks.map(t => {
    let uiStatus: Status = 'Not Started';
    const text = (t.status as string)?.toUpperCase() || '';
    if (text === 'IN_PROGRESS' || text === 'IN PROGRESS') uiStatus = 'In Progress';
    if (text === 'COMPLETED' || text === 'DONE') uiStatus = 'Completed';
    
    // Parse assigned_to as string array
    const assignedStr = t.assigned_to as string || '';
    const assignedArr = assignedStr.split(',').map(s => s.trim()).filter(Boolean);

    return { ...t, status: uiStatus, assigned_to: assignedArr } as Task;
  });
}

export async function fetchComments(taskId?: string): Promise<Comment[]> {
  const rows = await readSheet('Comments');
  const all = rowsToObjects<Comment>(rows);
  if (taskId) return all.filter((c) => c.task_id === taskId);
  return all;
}

export async function addPerson(person: Omit<Person, 'id' | 'created_at'>): Promise<void> {
  const id = `p_${Date.now()}`;
  const created_at = new Date().toISOString();
  await appendRow('People', [id, person.name, person.email, person.avatar, person.role, created_at]);
}

export async function updatePerson(id: string, updates: Partial<Omit<Person, 'id' | 'created_at'>>): Promise<void> {
  const people = await fetchPeople();
  const person = people.find((p) => p.id === id);
  if (!person) throw new Error(`Person ${id} not found`);
  const merged = { ...person, ...updates };
  await updateRowById('People', id, [merged.id, merged.name, merged.email, merged.avatar || '', merged.role || '', merged.created_at || '']);
}

export async function addProject(project: Omit<Project, 'id' | 'created_at'>): Promise<void> {
  const id = `pr_${Date.now()}`;
  const created_at = new Date().toISOString();
  await appendRow('Projects', [id, project.project_name, project.description || '', 'Active', created_at]);
}

export async function updateProject(id: string, updates: Partial<Omit<Project, 'id' | 'created_at'>>): Promise<void> {
  const projects = await fetchProjects();
  const project = projects.find((p) => p.id === id);
  if (!project) throw new Error(`Project ${id} not found`);
  const merged = { ...project, ...updates };
  await updateRowById('Projects', id, [merged.id, merged.project_name, merged.description || '', 'Active', merged.created_at || '']);
}

export async function addTask(task: Omit<Task, 'id' | 'created_at'>): Promise<void> {
  const id = `t_${Date.now()}`;
  const created_at = new Date().toISOString();
  
  let dbStatus = task.status as string;
  if (task.status === 'Not Started') dbStatus = 'TODO';
  if (task.status === 'In Progress') dbStatus = 'IN_PROGRESS';
  if (task.status === 'Completed') dbStatus = 'DONE';

  await appendRow('Tasks', [
    id,
    task.task_name,
    task.description,
    task.project_id,
    task.assigned_to?.join(',') || '',
    dbStatus,
    task.due_date,
    task.priority,
    created_at,
  ]);
}

export async function updateTask(id: string, updates: Partial<Task>): Promise<void> {
  const tasks = await fetchTasks();
  const task = tasks.find((t) => t.id === id);
  if (!task) throw new Error(`Task ${id} not found`);
  
  const merged = { ...task, ...updates };

  let dbStatus = merged.status as string;
  if (merged.status === 'Not Started') dbStatus = 'TODO';
  if (merged.status === 'In Progress') dbStatus = 'IN_PROGRESS';
  if (merged.status === 'Completed') dbStatus = 'DONE';

  await updateRowById('Tasks', id, [
    merged.id,
    merged.task_name,
    merged.description || '',
    merged.project_id || '',
    merged.assigned_to?.join(',') || '',
    dbStatus,
    merged.due_date || '',
    merged.priority || '',
    merged.created_at || '',
  ]);
}

export async function addComment(comment: Omit<Comment, 'id' | 'created_at'>): Promise<void> {
  const id = `c_${Date.now()}`;
  const created_at = new Date().toISOString();
  await appendRow('Comments', [id, comment.task_id, comment.comment, comment.comment_by, created_at]);
}
