'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow, format } from 'date-fns';
import Image from 'next/image';
import { Send, Loader2 } from 'lucide-react';
import { Comment, Person } from '@/types';
import { useComments, useCreateComment } from '@/hooks/useComments';

interface CommentsSectionProps {
  taskId: string;
  people: Person[];
}

export default function CommentsSection({ taskId, people }: CommentsSectionProps) {
  const { data: comments = [], isLoading } = useComments(taskId);
  const createComment = useCreateComment();
  const [text, setText] = useState('');
  const [authorName, setAuthorName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    createComment.mutate({
      task_id: taskId,
      comment: text,
      comment_by: authorName || 'Anonymous',
    });
    setText('');
  };

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-sm font-semibold text-white/80">Comments</h3>

      {isLoading ? (
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading comments…
        </div>
      ) : comments.length === 0 ? (
        <p className="text-slate-500 text-sm">No comments yet. Be the first!</p>
      ) : (
        <div className="flex flex-col gap-3 max-h-48 overflow-y-auto pr-1">
          <AnimatePresence>
            {comments.map((c) => {
              const author = people.find((p) => p.name === c.comment_by || p.id === c.comment_by);
              return (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-3"
                >
                  {/* Avatar */}
                  {author?.avatar ? (
                    <Image
                      src={author.avatar}
                      alt={author.name}
                      width={28}
                      height={28}
                      unoptimized={true}
                      className="w-7 h-7 rounded-full object-cover border border-white/10"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-[10px] font-bold text-white shrink-0 mt-0.5">
                      {getInitials(c.comment_by || 'A')}
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs font-semibold text-white/90">
                        {c.comment_by || 'Anonymous'}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {c.created_at
                          ? format(new Date(c.created_at), 'MMM d, h:mm a')
                          : ''}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300 mt-0.5 leading-relaxed">
                      {c.comment}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Add comment form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <input
          type="text"
          placeholder="Your name (optional)"
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          className="w-full px-3 py-2 text-sm rounded-lg bg-white/10 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/50 transition-all"
        />
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Add a comment…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="flex-1 px-3 py-2 text-sm rounded-lg bg-white/10 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/50 transition-all"
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="submit"
            disabled={createComment.isPending || !text.trim()}
            className="px-3 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white disabled:opacity-40 transition-all"
          >
            {createComment.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </motion.button>
        </div>
      </form>
    </div>
  );
}
