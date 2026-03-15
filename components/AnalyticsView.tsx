'use client';
import { motion } from 'framer-motion';
import { Task, Person } from '@/types';
import { BarChart3, CheckCircle2, TrendingUp } from 'lucide-react';
import { isAfter } from 'date-fns';
import Image from 'next/image';

interface AnalyticsViewProps {
  tasks: Task[];
  people: Person[];
}

export default function AnalyticsView({ tasks, people }: AnalyticsViewProps) {
  // Calculate completed tasks that were on time
  const completedTasks = tasks.filter((t) => t.status === 'Completed');
  const now = new Date();
  
  // A task is "on time" if it was completed and its due date is not strictly in the past (ignoring time) 
  // Note: Since we don't have a specific `completed_at` timestamp in the current model, this is an approximation
  const completedOnTime = completedTasks.filter((t) => {
    if (!t.due_date) return true; // no due date means it's always on time
    const due = new Date(t.due_date);
    // If due date is today or in the future, it's on time
    return !isAfter(now, due);
  }).length;

  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0;

  // Calculate tasks per person
  const personStats = people.map((person) => {
    const personTasks = tasks.filter((t) => t.assigned_to?.includes(person.id));
    const completed = personTasks.filter((t) => t.status === 'Completed').length;
    return {
      ...person,
      assignedTasks: personTasks.length,
      completedTasks: completed,
    };
  }).sort((a, b) => b.completedTasks - a.completedTasks); // Sort by most completed

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 h-full flex flex-col gap-6"
    >
      <div className="flex items-center gap-3">
        <div className="p-2 bg-indigo-500/20 rounded-lg">
          <BarChart3 className="w-5 h-5 text-indigo-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Performance Analytics</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Track team velocity and task completion rates
          </p>
        </div>
      </div>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-md"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-emerald-500/20 rounded-lg">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <h3 className="font-semibold text-slate-200">Completed on Time</h3>
          </div>
          <p className="text-3xl font-bold text-white">{completedOnTime}</p>
          <p className="text-sm text-slate-400 mt-1">out of {completedTasks.length} total completed</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 }}
          className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-md"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-violet-500/20 rounded-lg">
              <TrendingUp className="w-4 h-4 text-violet-400" />
            </div>
            <h3 className="font-semibold text-slate-200">Completion Rate</h3>
          </div>
          <p className="text-3xl font-bold text-white">{completionRate}%</p>
          <p className="text-sm text-slate-400 mt-1">{completedTasks.length} / {totalTasks} overall tasks</p>
        </motion.div>
      </div>

      {/* Team Performance Table */}
      <div className="flex-1 bg-white/5 border border-white/10 rounded-2xl overflow-y-auto backdrop-blur-xl mt-4">
        <div className="p-5 border-b border-white/10">
          <h3 className="font-semibold text-white">Team Output</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="text-xs uppercase bg-white/5 text-slate-400 border-b border-white/10">
              <tr>
                <th scope="col" className="px-6 py-4 font-semibold tracking-wider">Team Member</th>
                <th scope="col" className="px-6 py-4 font-semibold tracking-wider">Assigned Tasks</th>
                <th scope="col" className="px-6 py-4 font-semibold tracking-wider">Completed Tasks</th>
                <th scope="col" className="px-6 py-4 font-semibold tracking-wider hidden sm:table-cell">Progress</th>
              </tr>
            </thead>
            <tbody>
              {personStats.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                    No team members found.
                  </td>
                </tr>
              )}
              {personStats.map((person, index) => {
                const progress = person.assignedTasks > 0 
                  ? Math.round((person.completedTasks / person.assignedTasks) * 100) 
                  : 0;
                  
                return (
                  <motion.tr
                    key={person.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-6 py-4 font-medium text-white whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        {person.avatar ? (
                          <Image src={person.avatar} alt={person.name} width={32} height={32} unoptimized={true} className="w-8 h-8 rounded-full border border-white/20 object-cover" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-xs font-bold text-white">
                            {person.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span>{person.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-300">
                      {person.assignedTasks}
                    </td>
                    <td className="px-6 py-4 font-semibold text-emerald-400">
                      {person.completedTasks}
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-emerald-500 rounded-full" 
                            style={{ width: `${progress}%` }} 
                          />
                        </div>
                        <span className="text-xs text-slate-400 w-8">{progress}%</span>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
