'use client';
import { useState, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Task, FilterState, Status } from '@/types';
import { useTasks, useUpdateTask } from '@/hooks/useTasks';
import { useProjects } from '@/hooks/useProjects';
import { usePeople } from '@/hooks/usePeople';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';
import Filters from '@/components/Filters';
import KanbanBoard from '@/components/KanbanBoard';
import ProjectsView from '@/components/ProjectsView';
import PeopleView from '@/components/PeopleView';
import AnalyticsView from '@/components/AnalyticsView';
import TaskModal from '@/components/TaskModal';
import AddTaskForm from '@/components/forms/AddTaskForm';
import AddPersonForm from '@/components/forms/AddPersonForm';
import AddProjectForm from '@/components/forms/AddProjectForm';
import { Loader2, AlertCircle } from 'lucide-react';
import { isAfter, addDays } from 'date-fns';

export default function Home() {
  const { data: tasks = [], isLoading: tasksLoading, error: tasksError } = useTasks();
  const { data: projects = [] } = useProjects();
  const { data: people = [] } = usePeople();
  const updateTask = useUpdateTask();

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showAddTask, setShowAddTask] = useState(false);
  const [showAddPerson, setShowAddPerson] = useState(false);
  const [showAddProject, setShowAddProject] = useState(false);
  const [activeView, setActiveView] = useState('dashboard');

  const [filters, setFilters] = useState<FilterState>({
    person: '',
    project: '',
    status: '',
    priority: '',
    dueDate: '',
    dateStatus: 'all',
    search: '',
  });

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (filters.person && !t.assigned_to?.includes(filters.person)) return false;
      if (filters.project && t.project_id !== filters.project) return false;
      if (filters.status && t.status !== filters.status) return false;
      if (filters.priority && t.priority !== filters.priority) return false;
      if (filters.dueDate && t.due_date !== filters.dueDate) return false;
      
      if (filters.dateStatus && filters.dateStatus !== 'all') {
        if (!t.due_date || t.status === 'Completed') return false;
        const due = new Date(t.due_date);
        const now = new Date();
        const isOverdue = isAfter(now, due);
        const isNearing = !isOverdue && isAfter(addDays(now, 3), due);
        
        if (filters.dateStatus === 'overdue' && !isOverdue) return false;
        if (filters.dateStatus === 'nearing' && !isNearing) return false;
      }

      if (
        filters.search &&
        !t.task_name.toLowerCase().includes(filters.search.toLowerCase())
      )
        return false;
      return true;
    }).sort((a, b) => {
      // Sort by due date (ascending), tasks without a due date go to the bottom
      if (!a.due_date && !b.due_date) return 0;
      if (!a.due_date) return 1;
      if (!b.due_date) return -1;
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
    });
  }, [tasks, filters]);

  const handleStatusChange = (taskId: string, status: Status) => {
    updateTask.mutate({ id: taskId, updates: { status } });
  };

  if (tasksLoading) {
    return (
      <div className="flex items-center justify-center w-full h-screen">
        <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
      </div>
    );
  }

  if (tasksError) {
    return (
      <div className="flex flex-col items-center justify-center w-full h-screen gap-3 text-red-400">
        <AlertCircle className="w-8 h-8" />
        <p className="text-sm">Failed to load tasks. Check your API configuration.</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        onAddTask={() => setShowAddTask(true)}
        onAddProject={() => setShowAddProject(true)}
        onAddPerson={() => setShowAddPerson(true)}
        activeView={activeView}
        onViewChange={setActiveView}
      />

      <div className="flex flex-col flex-1 min-w-0">
        <Navbar
          search={filters.search}
          onSearchChange={(v) => setFilters((f) => ({ ...f, search: v }))}
        />
        {activeView === 'dashboard' && (
          <Filters
            filters={filters}
            onChange={setFilters}
            people={people}
            projects={projects}
          />
        )}

        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6">
          {activeView === 'dashboard' ? (
            <>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h1 className="text-xl font-bold text-white">
                    Kanban Board
                  </h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''} · Drag to reorder
                  </p>
                </div>
                <button
                  onClick={() => setShowAddTask(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-semibold shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-105 transition-all"
                >
                  + New Task
                </button>
              </div>
              <KanbanBoard
                tasks={filteredTasks}
                people={people}
                projects={projects}
                onTaskClick={setSelectedTask}
                onStatusChange={handleStatusChange}
              />
            </>
          ) : activeView === 'projects' ? (
            <ProjectsView projects={projects} />
          ) : activeView === 'people' ? (
            <PeopleView people={people} />
          ) : activeView === 'analytics' ? (
            <AnalyticsView tasks={tasks} people={people} />
          ) : null}
        </main>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {selectedTask && (
          <TaskModal
            task={selectedTask}
            people={people}
            projects={projects}
            onClose={() => setSelectedTask(null)}
          />
        )}
        {showAddTask && (
          <AddTaskForm
            people={people}
            projects={projects}
            onClose={() => setShowAddTask(false)}
          />
        )}
        {showAddPerson && (
          <AddPersonForm onClose={() => setShowAddPerson(false)} />
        )}
        {showAddProject && (
          <AddProjectForm onClose={() => setShowAddProject(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
