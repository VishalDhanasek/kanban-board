'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Project } from '@/types';
import { format } from 'date-fns';
import { FolderKanban, Edit2, Trash2, Loader2 } from 'lucide-react';
import EditProjectForm from './forms/EditProjectForm';
import { useDeleteProject } from '@/hooks/useProjects';

interface ProjectsViewProps {
  projects: Project[];
}

export default function ProjectsView({ projects }: ProjectsViewProps) {
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const deleteProject = useDeleteProject();

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete project: ${name}?`)) return;
    setDeletingId(id);
    try {
      await deleteProject.mutateAsync(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 h-full flex flex-col"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-emerald-500/20 rounded-lg">
            <FolderKanban className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Projects Directory</h2>
            <p className="text-sm text-slate-400 mt-0.5">
              {projects.length} Active Project{projects.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        <div className="flex-1 bg-white/5 border border-white/10 rounded-2xl overflow-y-auto backdrop-blur-xl">
          <div className="overflow-x-auto min-h-[300px]">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="text-xs uppercase bg-white/5 text-slate-400 border-b border-white/10">
                <tr>
                  <th scope="col" className="px-6 py-4 font-semibold tracking-wider">Project Name</th>
                  <th scope="col" className="px-6 py-4 font-semibold tracking-wider hidden sm:table-cell">Description</th>
                  <th scope="col" className="px-6 py-4 font-semibold tracking-wider hidden md:table-cell">Created</th>
                  <th scope="col" className="px-6 py-4 font-semibold tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                      No projects found. Add one from the sidebar!
                    </td>
                  </tr>
                )}
                {projects.map((project, index) => (
                  <motion.tr
                    key={project.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-6 py-4 font-medium text-white whitespace-nowrap">
                      {project.project_name}
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell text-slate-400 max-w-[300px] truncate">
                      {project.description || '—'}
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell text-slate-400 whitespace-nowrap">
                      {project.created_at ? format(new Date(project.created_at), 'MMM d, yyyy') : '—'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2 text-slate-400">
                        <button
                          onClick={() => setEditingProject(project)}
                          className="p-1.5 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                          title="Edit Project"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(project.id, project.project_name)}
                          disabled={deletingId === project.id}
                          className="p-1.5 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
                          title="Delete Project"
                        >
                          {deletingId === project.id ? (
                            <Loader2 className="w-4 h-4 animate-spin text-red-400" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {editingProject && (
          <EditProjectForm project={editingProject} onClose={() => setEditingProject(null)} />
        )}
      </AnimatePresence>
    </>
  );
}
