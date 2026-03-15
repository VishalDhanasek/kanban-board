'use client';
import { motion } from 'framer-motion';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Image from 'next/image';
import { Task, Person, Project, PRIORITY_COLORS } from '@/types';
import { format, isAfter, addDays } from 'date-fns';
import { Calendar, AlertCircle, Trash2, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useDeleteTask } from '@/hooks/useTasks';
import { useState } from 'react';

interface TaskCardProps {
  task: Task;
  people: Person[];
  projects: Project[];
  onClick: (task: Task) => void;
}

const LABEL_COLORS: Record<string, string> = {
  Bug: 'bg-red-500/20 text-red-300',
  Feature: 'bg-violet-500/20 text-violet-300',
  Improvement: 'bg-blue-500/20 text-blue-300',
  Research: 'bg-amber-500/20 text-amber-300',
  Design: 'bg-pink-500/20 text-pink-300',
  Backend: 'bg-emerald-500/20 text-emerald-300',
  Frontend: 'bg-cyan-500/20 text-cyan-300',
};

export default function TaskCard({ task, people, projects, onClick }: TaskCardProps) {
  const deleteTask = useDeleteTask();
  const [isDeleting, setIsDeleting] = useState(false);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { task } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
  };

  const assignees = task.assigned_to?.map((id) => people.find((p) => p.id === id)).filter(Boolean) as Person[];
  const project = projects.find((p) => p.id === task.project_id);

  let isDueSoon = false;
  let isOverdue = false;
  if (task.due_date) {
    const due = new Date(task.due_date);
    const now = new Date();
    isOverdue = isAfter(now, due) && task.status !== 'Completed';
    isDueSoon = !isOverdue && isAfter(addDays(now, 3), due) && task.status !== 'Completed';
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <motion.div
        layoutId={`task-${task.id}`}
        onClick={() => {
          if (isDragging) return;
          onClick(task);
        }}
        whileHover={{ y: -2, scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        animate={{ opacity: isDragging ? 0.5 : 1 }}
        className={cn(
          'group relative bg-white/10 backdrop-blur-md border rounded-xl p-4 shadow-lg cursor-grab active:cursor-grabbing transition-shadow duration-300 hover:shadow-2xl hover:shadow-violet-500/10',
          isOverdue ? 'border-red-500/40' : isDueSoon ? 'border-amber-500/40' : 'border-white/10',
          isDragging ? 'ring-2 ring-violet-500/50 shadow-2xl pointer-events-none' : ''
        )}
      >

        {/* Due warning glow */}
        {(isOverdue || isDueSoon) && (
          <div
            className={cn(
              'absolute inset-0 rounded-xl opacity-10 pointer-events-none',
              isOverdue ? 'bg-red-500' : 'bg-amber-500'
            )}
          />
        )}

        {/* Priority + Labels row */}
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2 flex-wrap flex-1">
            <span
              className={cn(
                'text-[10px] font-semibold px-2 py-0.5 rounded-full border',
                PRIORITY_COLORS[task.priority]
              )}
            >
              {task.priority}
            </span>
            {task.labels?.map((label) => (
              <span
                key={label}
                className={cn(
                  'text-[10px] font-medium px-1.5 py-0.5 rounded-full',
                  LABEL_COLORS[label] ?? 'bg-white/10 text-white/60'
                )}
              >
                {label}
              </span>
            ))}
          </div>
          
          <button
            onClick={async (e) => {
              e.stopPropagation();
              if (isDeleting || !confirm('Are you sure you want to delete this task?')) return;
              setIsDeleting(true);
              try {
                await deleteTask.mutateAsync(task.id);
              } catch (err) {
                console.error('Failed to delete task:', err);
                setIsDeleting(false);
              }
            }}
            disabled={isDeleting}
            className="opacity-0 group-hover:opacity-100 p-1.5 -mr-2 -mt-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-50"
            title="Delete Task"
          >
            {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin text-red-400" /> : <Trash2 className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Task name */}
        <h3 className="text-sm font-semibold text-white leading-snug mb-1 line-clamp-2">
          {task.task_name}
        </h3>

        {/* Project */}
        {project && (
          <p className="text-[11px] text-slate-400 mb-3 truncate">{project.project_name}</p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between mt-3">
          {/* Avatars */}
          <div className="flex items-center -space-x-1.5 overflow-hidden">
            {assignees && assignees.length > 0 ? (
              assignees.map((a, i) => (
                <div key={a.id} className="relative z-[1] rounded-full border border-slate-800 bg-slate-900" style={{ zIndex: assignees.length - i }}>
                  {a.avatar ? (
                    <Image
                      src={a.avatar}
                      alt={a.name}
                      width={20}
                      height={20}
                      unoptimized={true}
                      className="w-5 h-5 rounded-full object-cover border border-slate-800"
                    />
                  ) : (
                    <div title={a.name} className="w-5 h-5 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-[9px] font-bold text-white">
                      {a.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="w-5 h-5 rounded-full border border-dashed border-white/30" />
            )}
          </div>

          {/* Due Date */}
          {task.due_date && (
            <div
              className={cn(
                'flex items-center gap-1 text-[11px]',
                isOverdue ? 'text-red-400' : isDueSoon ? 'text-amber-400' : 'text-slate-500'
              )}
            >
              {isOverdue ? (
                <AlertCircle className="w-3 h-3" />
              ) : (
                <Calendar className="w-3 h-3" />
              )}
              {format(new Date(task.due_date), 'MMM d')}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
