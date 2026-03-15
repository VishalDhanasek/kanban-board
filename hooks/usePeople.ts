'use client';
import axios from 'axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Person } from '@/types';

const fetchPeople = async (): Promise<Person[]> => {
  const res = await axios.get('/api/people');
  return res.data.data;
};

export function usePeople() {
  return useQuery<Person[]>({
    queryKey: ['people'],
    queryFn: fetchPeople,
    staleTime: 60_000,
  });
}

export function useCreatePerson() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (person: Omit<Person, 'id' | 'created_at'>) =>
      axios.post('/api/people', person),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['people'] }),
  });
}

export function useUpdatePerson() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Omit<Person, 'id' | 'created_at'>> }) =>
      axios.patch(`/api/people/${id}`, updates),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['people'] }),
  });
}

export function useDeletePerson() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => axios.delete(`/api/people/${id}`),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ['people'] });
      const previous = qc.getQueryData<Person[]>(['people']);
      qc.setQueryData<Person[]>(['people'], (old) => old?.filter((p) => p.id !== id) ?? []);
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) qc.setQueryData(['people'], context.previous);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['people'] }),
  });
}
