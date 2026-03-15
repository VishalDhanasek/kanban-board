'use client';
import { FilterState, Person, Project, Status, Priority, STATUS_OPTIONS, PRIORITY_OPTIONS } from '@/types';
import { X } from 'lucide-react';
import { motion } from 'framer-motion';
import CustomSelect from './CustomSelect';

interface FiltersProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  people: Person[];
  projects: Project[];
}

export default function Filters({ filters, onChange, people, projects }: FiltersProps) {
  const set = (key: keyof FilterState, value: string) =>
    onChange({ ...filters, [key]: value });

  const hasActive = Object.values(filters).some(Boolean);

  const selectClass =
    'px-3 py-1.5 text-xs rounded-lg bg-white/10 border border-white/10 text-white focus:outline-none focus:border-violet-500/50 transition-all cursor-pointer appearance-none';

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-3 flex-wrap px-4 py-3 bg-white/5 backdrop-blur-md border-b border-white/10 relative z-40"
    >
      <span className="text-xs font-semibold text-slate-400 shrink-0">Filters:</span>

      {/* Person */}
      <div className="w-36">
        <CustomSelect
          value={filters.person}
          onChange={(val) => set('person', val)}
          options={[{ label: 'All People', value: '' }, ...people.map((p) => ({ label: p.name, value: p.id }))]}
          placeholder="All People"
          className={selectClass}
        />
      </div>

      {/* Project */}
      <div className="w-40">
        <CustomSelect
          value={filters.project}
          onChange={(val) => set('project', val)}
          options={[{ label: 'All Projects', value: '' }, ...projects.map((p) => ({ label: p.project_name, value: p.id }))]}
          placeholder="All Projects"
          className={selectClass}
        />
      </div>

      {/* Status */}
      <div className="w-36">
        <CustomSelect
          value={filters.status}
          onChange={(val) => set('status', val)}
          options={[{ label: 'All Status', value: '' }, ...STATUS_OPTIONS.map((s) => ({ label: s, value: s }))]}
          placeholder="All Status"
          className={selectClass}
        />
      </div>

      {/* Priority */}
      <div className="w-36">
        <CustomSelect
          value={filters.priority}
          onChange={(val) => set('priority', val)}
          options={[{ label: 'All Priority', value: '' }, ...PRIORITY_OPTIONS.map((p) => ({ label: p, value: p }))]}
          placeholder="All Priority"
          className={selectClass}
        />
      </div>

      {/* Date Status */}
      <div className="w-44">
        <CustomSelect
          value={filters.dateStatus || 'all'}
          onChange={(val) => set('dateStatus', val)}
          options={[
            { label: 'Any Date Status', value: 'all' },
            { label: 'Nearing Due', value: 'nearing' },
            { label: 'Overdue', value: 'overdue' },
          ]}
          placeholder="Any Date Status"
          className={selectClass}
        />
      </div>

      {/* Due Date */}
      <input
        type="date"
        value={filters.dueDate}
        onChange={(e) => set('dueDate', e.target.value)}
        className={`${selectClass} text-slate-300`}
        title="Filter by exact due date"
      />

      {/* Clear */}
      {hasActive && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() =>
            onChange({
              person: '',
              project: '',
              status: '',
              priority: '',
              dueDate: '',
              search: filters.search,
            })
          }
          className="flex items-center gap-1 px-2 py-1.5 text-xs rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 transition-all"
        >
          <X className="w-3 h-3" />
          Clear
        </motion.button>
      )}
    </motion.div>
  );
}
