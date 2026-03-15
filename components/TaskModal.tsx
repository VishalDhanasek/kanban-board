'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, User, FolderKanban, Flag, Tag, Clock, Edit2, Loader2, Save, Trash2 } from 'lucide-react';
import { Task, Person, Project, PRIORITY_COLORS, STATUS_COLORS, PRIORITY_OPTIONS, STATUS_OPTIONS, TASK_LABELS } from '@/types';
import { useUpdateTask, useDeleteTask } from '@/hooks/useTasks';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { format } from 'date-fns';
import CommentsSection from './CommentsSection';
import CustomSelect from './CustomSelect';
import { cn } from '@/lib/utils';

interface TaskModalProps {
  task: Task | null;
  people: Person[];
  projects: Project[];
  onClose: () => void;
}

export default function TaskModal({ task, people, projects, onClose }: TaskModalProps) {
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [form, setForm] = useState<Partial<Task>>({});

  useEffect(() => {
    if (task && !isEditing) {
      setForm(task);
    }
  }, [task, isEditing]);

  useEffect(() => {
    // Esc key support to close modal
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!task) return null;

  const assignees = task.assigned_to?.map((id) => people.find((p) => p.id === id)).filter(Boolean) as Person[];
  const project = projects.find((p) => p.id === task.project_id);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this task? This action cannot be undone.')) return;
    setIsDeleting(true);
    try {
      await deleteTask.mutateAsync(task.id);
      onClose();
    } catch (e) {
      console.error("Failed to delete task:", e);
      setIsDeleting(false);
    }
  };

  const InfoRow = ({
    icon: Icon,
    label,
    value,
    badge,
    badgeClass,
  }: {
    icon: React.ElementType;
    label: string;
    value?: string;
    badge?: string;
    badgeClass?: string;
  }) => (
    <div className="flex items-start gap-3">
      <div className="flex items-center gap-2 w-28 shrink-0">
        <Icon className="w-3.5 h-3.5 text-slate-500" />
        <span className="text-xs text-slate-500">{label}</span>
      </div>
      {badge ? (
        <span
          className={cn(
            'text-xs font-medium px-2 py-0.5 rounded-full border',
            badgeClass
          )}
        >
          {badge}
        </span>
      ) : (
        <span className="text-sm text-white/80">{value || '—'}</span>
      )}
    </div>
  );

  return (
    <AnimatePresence>
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      >
        <motion.div
          key="modal"
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl"
        >
          {/* Header */}
          <div className="sticky top-0 flex items-start justify-between gap-4 p-6 pb-4 bg-slate-900/80 backdrop-blur-xl border-b border-white/10 rounded-t-2xl z-10">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span
                  className={cn(
                    'text-xs font-semibold px-2.5 py-1 rounded-full border',
                    PRIORITY_COLORS[task.priority]
                  )}
                >
                  {task.priority}
                </span>
                <span
                  className={cn(
                    'text-xs font-medium px-2.5 py-1 rounded-full border',
                    STATUS_COLORS[task.status]
                  )}
                >
                  {task.status}
                </span>
              </div>
              <h2 className="text-lg font-bold text-white leading-snug">{task.task_name}</h2>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsEditing(!isEditing)}
                className={cn(
                  "p-2 rounded-lg transition-all",
                  isEditing ? "bg-violet-500/20 text-violet-300" : "text-slate-400 hover:text-white hover:bg-white/10"
                )}
              >
                <Edit2 className="w-4 h-4" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all"
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>
          </div>

          {/* Body */}
          <div className="p-6 flex flex-col gap-5">
            {/* Render details or edit form based on mode */}
            {!isEditing ? (
              <>
                {/* Meta info */}
                <div className="flex flex-col gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
                  <InfoRow icon={FolderKanban} label="Project" value={project?.project_name} />
                  <div className="flex items-start gap-3">
                    <div className="flex items-center gap-2 w-28 shrink-0">
                      <User className="w-3.5 h-3.5 text-slate-500" />
                      <span className="text-xs text-slate-500">Assignees</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {assignees && assignees.length > 0 ? (
                        assignees.map((a) => (
                           <div key={a.id} className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-white/5 border border-white/10">
                              {a.avatar ? (
                                <Image src={a.avatar} alt={a.name} width={16} height={16} unoptimized={true} className="w-4 h-4 rounded-full object-cover" />
                              ) : (
                                <div className="w-4 h-4 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-[8px] font-bold text-white">
                                  {a.name.charAt(0).toUpperCase()}
                                </div>
                              )}
                              <span className="text-xs text-slate-300 font-medium">{a.name}</span>
                           </div>
                        ))
                      ) : (
                        <span className="text-sm text-white/80">—</span>
                      )}
                    </div>
                  </div>
                  <InfoRow icon={Calendar} label="Due Date" value={task.due_date ? format(new Date(task.due_date), 'MMMM d, yyyy') : undefined} />
                  <InfoRow icon={Flag} label="Priority" badge={task.priority} badgeClass={PRIORITY_COLORS[task.priority]} />
                  <InfoRow icon={Clock} label="Status" badge={task.status} badgeClass={STATUS_COLORS[task.status]} />
                  {task.created_at && (
                    <InfoRow icon={Tag} label="Created" value={format(new Date(task.created_at), 'MMM d, yyyy')} />
                  )}
                </div>

                {/* Description */}
                {task.description && (
                  <div>
                    <h3 className="text-sm font-semibold text-white/70 mb-2">Description</h3>
                    <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {task.description}
                    </p>
                  </div>
                )}
              </>
            ) : (
              <form 
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!form.task_name?.trim() || !task) return;
                  await updateTask.mutateAsync({ id: task.id, updates: form });
                  setIsEditing(false);
                }}
                className="flex flex-col gap-4 p-4 rounded-xl bg-white/5 border border-white/10"
              >
                <input
                  required
                  placeholder="Task name *"
                  value={form.task_name || ''}
                  onChange={(e) => setForm({ ...form, task_name: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-white/10 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/50 transition-all"
                />
                <textarea
                  placeholder="Description…"
                  value={form.description || ''}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-white/10 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/50 transition-all resize-none"
                />

                <div className="grid grid-cols-2 gap-3 relative z-30">
                  <CustomSelect
                    value={form.project_id || ''}
                    onChange={(val) => setForm({ ...form, project_id: val })}
                    options={projects.map((p) => ({ label: p.project_name, value: p.id }))}
                    placeholder="Select Project"
                    className="bg-white/10 border-white/10 text-white hover:bg-white/20"
                  />
                  <CustomSelect
                    value={form.priority || ''}
                    onChange={(val) => setForm({ ...form, priority: val as Task['priority'] })}
                    options={PRIORITY_OPTIONS.map((o) => ({ label: o, value: o }))}
                    placeholder="Priority"
                    className="bg-white/10 border-white/10 text-white hover:bg-white/20"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 relative z-20">
                  <CustomSelect
                    value={form.status || ''}
                    onChange={(val) => setForm({ ...form, status: val as Task['status'] })}
                    options={STATUS_OPTIONS.map((o) => ({ label: o, value: o }))}
                    placeholder="Status"
                    className="bg-white/10 border-white/10 text-white hover:bg-white/20"
                  />
                  <div className="flex flex-col gap-1 w-full">
                    <span className="text-xs text-slate-400 font-medium px-1">Due Date</span>
                    <input
                      type="date"
                      value={form.due_date ? form.due_date.split('T')[0] : ''}
                      onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg bg-white/10 border border-white/10 text-slate-300 focus:outline-none focus:border-violet-500/50 transition-all"
                    />
                  </div>
                  <div className="flex flex-col gap-1 w-full">
                    <span className="text-xs text-slate-400 font-medium px-1">Created At</span>
                    <input
                      type="date"
                      value={form.created_at ? form.created_at.split('T')[0] : ''}
                      onChange={(e) => setForm({ ...form, created_at: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-lg bg-white/10 border border-white/10 text-slate-300 focus:outline-none focus:border-violet-500/50 transition-all"
                    />
                  </div>
                </div>

                {/* Assignees */}
                <div>
                  <p className="text-xs text-slate-400 mb-2">Assign To</p>
                  <div className="flex flex-wrap gap-2">
                    {people.map((person) => {
                      const isAssigned = form.assigned_to?.includes(person.id);
                      return (
                        <button
                          key={person.id}
                          type="button"
                          onClick={() => {
                            const current = form.assigned_to || [];
                            setForm({
                              ...form,
                              assigned_to: isAssigned
                                ? current.filter((id) => id !== person.id)
                                : [...current, person.id],
                            });
                          }}
                          className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium border transition-all ${
                            isAssigned
                              ? 'bg-blue-500/30 border-blue-500/50 text-blue-300'
                              : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/30'
                          }`}
                        >
                          {person.avatar ? (
                            <Image src={person.avatar} alt={person.name} width={16} height={16} unoptimized={true} className="w-4 h-4 rounded-full object-cover" />
                          ) : (
                            <div className="w-4 h-4 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-[8px] font-bold text-white">
                              {person.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                          {person.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-2 text-sm rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all">
                    Cancel
                  </button>
                  <button type="submit" disabled={updateTask.isPending} className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg text-white bg-gradient-to-r from-violet-600 to-indigo-600 disabled:opacity-50">
                    {updateTask.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Save Changes
                  </button>
                </div>
              </form>
            )}

            {/* Separator */}
            <div className="w-full h-px bg-white/10" />

            {/* Comments */}
            <CommentsSection taskId={task.id} people={people} />
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
