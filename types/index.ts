export type Status = 'Not Started' | 'In Progress' | 'Completed';
export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface Person {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  created_at: string;
}

export interface Project {
  id: string;
  project_name: string;
  description: string;
  created_at: string;
}

export interface Task {
  id: string;
  task_name: string;
  description: string;
  project_id: string;
  assigned_to: string[];
  status: Status;
  due_date: string;
  priority: Priority;
  created_at: string;
  // joined fields
  project?: Project;
  assignees?: Person[];
  labels?: string[];
}

export interface Comment {
  id: string;
  task_id: string;
  comment: string;
  comment_by: string;
  created_at: string;
  author?: Person;
}

export interface FilterState {
  person: string;
  project: string;
  status: string;
  priority: string;
  dueDate: string;
  dateStatus?: 'all' | 'nearing' | 'overdue';
  search: string;
}

export const PRIORITY_COLORS: Record<Priority, string> = {
  Low: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  Medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  High: 'bg-red-500/20 text-red-500 border-red-500/30',
  Critical: 'bg-red-600/20 text-red-400 border-red-600/30 font-bold',
};

export const STATUS_COLUMNS: Status[] = ['Not Started', 'In Progress', 'Completed'];

export const STATUS_COLORS: Record<Status, string> = {
  'Not Started': 'bg-slate-500/20 text-slate-300 border-slate-500/30',
  'In Progress': 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  'Completed': 'bg-green-500/20 text-green-300 border-green-500/30',
};

export const COLUMN_COLORS: Record<Status, string> = {
  'Not Started': 'from-slate-500/20 to-slate-600/10',
  'In Progress': 'from-blue-500/20 to-blue-600/10',
  'Completed': 'from-emerald-500/20 to-emerald-600/10',
};

export const PRIORITY_OPTIONS: Priority[] = ['Low', 'Medium', 'High', 'Critical'];
export const STATUS_OPTIONS: Status[] = ['Not Started', 'In Progress', 'Completed'];

export const TASK_LABELS = ['Bug', 'Feature', 'Improvement', 'Research', 'Design', 'Backend', 'Frontend'];
