'use client';
import axios from 'axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Project } from '@/types';

const fetchProjects = async (): Promise<Project[]> => {
  const res = await axios.get('/api/projects');
  return res.data.data;
};

export function useProjects() {
  return useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: fetchProjects,
    staleTime: 60_000,
  });
}

export function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (project: Omit<Project, 'id' | 'created_at'>) =>
      axios.post('/api/projects', project),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
  });
}

export function useUpdateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Omit<Project, 'id' | 'created_at'>> }) =>
      axios.patch(`/api/projects/${id}`, updates),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
  });
}

export function useDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => axios.delete(`/api/projects/${id}`),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ['projects'] });
      const previous = qc.getQueryData<Project[]>(['projects']);
      qc.setQueryData<Project[]>(['projects'], (old) => old?.filter((p) => p.id !== id) ?? []);
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) qc.setQueryData(['projects'], context.previous);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['projects'] }),
  });
}
