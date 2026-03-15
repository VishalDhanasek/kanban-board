'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2 } from 'lucide-react';
import { Task, Person, Project, PRIORITY_OPTIONS, STATUS_OPTIONS, TASK_LABELS } from '@/types';
import Image from 'next/image';
import { useCreateTask } from '@/hooks/useTasks';
import CustomSelect from '@/components/CustomSelect';

interface AddTaskFormProps {
  people: Person[];
  projects: Project[];
  onClose: () => void;
}

export default function AddTaskForm({ people, projects, onClose }: AddTaskFormProps) {
  const createTask = useCreateTask();
  const [form, setForm] = useState({
    task_name: '',
    description: '',
    project_id: '',
    assigned_to: [] as string[],
    priority: 'Medium' as Task['priority'],
    status: 'Not Started' as Task['status'],
    due_date: '',
    labels: [] as string[],
  });

  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.task_name.trim()) return;
    await createTask.mutateAsync(form);
    onClose();
  };

  const inputClass =
    'w-full px-3 py-2 text-sm rounded-lg bg-white/10 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/50 transition-all';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
            <h2 className="text-base font-bold text-white">New Task</h2>
            <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all">
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
            <input
              required
              placeholder="Task name *"
              value={form.task_name}
              onChange={(e) => set('task_name', e.target.value)}
              className={inputClass}
            />
            <textarea
              placeholder="Description…"
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              rows={3}
              className={`${inputClass} resize-none`}
            />

            <div className="grid grid-cols-2 gap-3">
              <CustomSelect
                value={form.project_id}
                onChange={(val) => set('project_id', val)}
                options={projects.map((p) => ({ label: p.project_name, value: p.id }))}
                placeholder="Select Project"
                className="bg-white/10 border-white/10 text-white hover:bg-white/20"
              />

              <CustomSelect
                value={form.priority}
                onChange={(val) => set('priority', val)}
                options={PRIORITY_OPTIONS.map((o) => ({ label: o, value: o }))}
                placeholder="Priority"
                className="bg-white/10 border-white/10 text-white hover:bg-white/20"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <CustomSelect
                value={form.status}
                onChange={(val) => set('status', val)}
                options={STATUS_OPTIONS.map((o) => ({ label: o, value: o }))}
                placeholder="Status"
                className="bg-white/10 border-white/10 text-white hover:bg-white/20"
              />
              
              <input
                type="date"
                value={form.due_date}
                onChange={(e) => set('due_date', e.target.value)}
                className={`${inputClass} text-slate-300`}
              />
            </div>

            {/* Assignees */}
            <div>
              <p className="text-xs text-slate-400 mb-2">Assign To</p>
              <div className="flex flex-wrap gap-2">
                {people.map((person) => (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        assigned_to: p.assigned_to.includes(person.id)
                          ? p.assigned_to.filter((id) => id !== person.id)
                          : [...p.assigned_to, person.id],
                      }))
                    }
                    className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium border transition-all ${
                      form.assigned_to.includes(person.id)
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
                ))}
              </div>
            </div>

            <input
              type="date"
              value={form.due_date}
              onChange={(e) => set('due_date', e.target.value)}
              className={`${inputClass} text-slate-300`}
            />

            {/* Labels */}
            <div>
              <p className="text-xs text-slate-400 mb-2">Labels</p>
              <div className="flex flex-wrap gap-2">
                {TASK_LABELS.map((label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        labels: p.labels.includes(label)
                          ? p.labels.filter((l) => l !== label)
                          : [...p.labels, label],
                      }))
                    }
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                      form.labels.includes(label)
                        ? 'bg-violet-500/30 border-violet-500/50 text-violet-300'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/30'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={onClose} className="px-4 py-2 text-sm rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all">
                Cancel
              </button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={createTask.isPending}
                className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-medium disabled:opacity-50 transition-all"
              >
                {createTask.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Create Task
              </motion.button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
