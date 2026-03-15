'use client';
import { motion } from 'framer-motion';
import { useState } from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  BarChart3,
  Plus,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

interface SidebarProps {
  onAddTask: () => void;
  onAddProject: () => void;
  onAddPerson: () => void;
  activeView: string;
  onViewChange: (view: string) => void;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'people', label: 'People', icon: Users },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

export default function Sidebar({
  onAddTask,
  onAddProject,
  onAddPerson,
  activeView,
  onViewChange,
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="relative flex flex-col h-full bg-white/5 backdrop-blur-xl border-r border-white/10 shrink-0 overflow-hidden z-10"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg overflow-hidden shrink-0">
          <Image src="/logo.png" alt="TheATeam Logo" width={32} height={32} className="object-cover" />
        </div>
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="font-bold text-white text-sm tracking-wide"
          >
            TheATeam
          </motion.span>
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex flex-col gap-1 p-3 flex-1">
        {navItems.map((item) => (
          <motion.button
            key={item.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onViewChange(item.id)}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group',
              activeView === item.id
                ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30 shadow-lg shadow-violet-500/10'
                : 'text-slate-400 hover:text-white hover:bg-white/10'
            )}
          >
            <item.icon className="w-4 h-4 shrink-0" />
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="truncate"
              >
                {item.label}
              </motion.span>
            )}
          </motion.button>
        ))}
      </nav>

      {/* Action Buttons */}
      <div className="p-3 border-t border-white/10 flex flex-col gap-2">
        {[
          { label: '+ New Task', action: onAddTask, color: 'from-violet-500 to-indigo-600' },
          { label: '+ Project', action: onAddProject, color: 'from-emerald-500 to-teal-600' },
          { label: '+ Person', action: onAddPerson, color: 'from-pink-500 to-rose-600' },
        ].map((btn) => (
          <motion.button
            key={btn.label}
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={btn.action}
            className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-white shadow-lg transition-all duration-200',
              collapsed ? 'justify-center' : '',
              `bg-gradient-to-r ${btn.color}`
            )}
          >
            <Plus className="w-3 h-3 shrink-0" />
            {!collapsed && <span>{btn.label.slice(2)}</span>}
          </motion.button>
        ))}
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-16 w-6 h-6 rounded-full bg-slate-700 border border-white/20 flex items-center justify-center text-white/60 hover:text-white hover:bg-slate-600 transition-all z-20"
      >
        {collapsed ? (
          <ChevronRight className="w-3 h-3" />
        ) : (
          <ChevronLeft className="w-3 h-3" />
        )}
      </button>
    </motion.aside>
  );
}
