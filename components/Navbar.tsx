'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';

interface NavbarProps {
  search: string;
  onSearchChange: (v: string) => void;
}

export default function Navbar({ search, onSearchChange }: NavbarProps) {
  const [focused, setFocused] = useState(false);

  return (
    <header className="flex items-center gap-4 px-6 py-3 bg-white/5 backdrop-blur-xl border-b border-white/10 shrink-0">
      {/* Search */}
      <motion.div
        animate={{ width: focused ? 320 : 240 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="relative flex items-center"
      >
        <Search className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Search tasks…"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="w-full pl-9 pr-4 py-2 text-sm rounded-xl bg-white/10 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/50 focus:bg-white/15 transition-all"
        />
      </motion.div>
    </header>
  );
}
