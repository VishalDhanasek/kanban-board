'use client';
import { motion } from 'framer-motion';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Task, Person, Project, Status, COLUMN_COLORS } from '@/types';
import TaskCard from './TaskCard';
import { cn } from '@/lib/utils';

const COLUMN_ICONS: Record<Status, string> = {
  'Not Started': '⬜',
  'In Progress': '🔄',
  'Completed': '✅',
};

const COLUMN_HEADER_COLORS: Record<Status, string> = {
  'Not Started': 'text-slate-300',
  'In Progress': 'text-blue-300',
  'Completed': 'text-emerald-300',
};

interface KanbanColumnProps {
  status: Status;
  tasks: Task[];
  people: Person[];
  projects: Project[];
  onTaskClick: (task: Task) => void;
}

export default function KanbanColumn({
  status,
  tasks,
  people,
  projects,
  onTaskClick,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col w-80 min-w-[300px] max-h-full"
    >
      {/* Column Header */}
      <div
        className={cn(
          'flex items-center justify-between px-4 py-3 rounded-t-xl bg-gradient-to-r',
          COLUMN_COLORS[status],
          'border border-white/10 border-b-0 backdrop-blur-md'
        )}
      >
        <div className="flex items-center gap-2">
          <span className="text-base">{COLUMN_ICONS[status]}</span>
          <h2 className={cn('text-sm font-semibold', COLUMN_HEADER_COLORS[status])}>
            {status}
          </h2>
        </div>
        <span className="text-xs font-bold text-white/40 bg-white/10 rounded-full px-2 py-0.5">
          {tasks.length}
        </span>
      </div>

      {/* Droppable area */}
      <div
        ref={setNodeRef}
        className={cn(
          'flex-1 rounded-b-xl border border-white/10 border-t-0 backdrop-blur-md transition-all duration-200 overflow-y-auto',
          'bg-white/5',
          isOver ? 'bg-white/10 ring-2 ring-violet-500/30' : ''
        )}
        style={{ minHeight: 200, maxHeight: 'calc(100vh - 280px)' }}
      >
        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex flex-col gap-2 p-3">
            {tasks.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-slate-600">
                <div className="text-3xl mb-2">📋</div>
                <p className="text-xs text-center">Drop tasks here</p>
              </div>
            )}
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                people={people}
                projects={projects}
                onClick={onTaskClick}
              />
            ))}
          </div>
        </SortableContext>
      </div>
    </motion.div>
  );
}
