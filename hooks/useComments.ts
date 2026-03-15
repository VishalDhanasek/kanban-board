'use client';
import axios from 'axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Comment } from '@/types';

const fetchComments = async (taskId: string): Promise<Comment[]> => {
  const res = await axios.get(`/api/comments?taskId=${taskId}`);
  return res.data.data;
};

export function useComments(taskId: string) {
  return useQuery<Comment[]>({
    queryKey: ['comments', taskId],
    queryFn: () => fetchComments(taskId),
    enabled: !!taskId,
  });
}

export function useCreateComment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (comment: Omit<Comment, 'id' | 'created_at'>) =>
      axios.post('/api/comments', comment),
    onSuccess: (_data, vars) =>
      qc.invalidateQueries({ queryKey: ['comments', vars.task_id] }),
  });
}
