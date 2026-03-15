'use client';
import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2, Upload, User } from 'lucide-react';
import { useUpdatePerson } from '@/hooks/usePeople';
import Image from 'next/image';
import { Person } from '@/types';

interface EditPersonFormProps {
  person: Person;
  onClose: () => void;
}

export default function EditPersonForm({ person, onClose }: EditPersonFormProps) {
  const updatePerson = useUpdatePerson();
  const [form, setForm] = useState({
    name: person.name,
    email: person.email,
    role: person.role,
    avatar: person.avatar,
  });
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(person.avatar || '');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreviewUrl(URL.createObjectURL(file));
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.url) set('avatar', data.url);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    await updatePerson.mutateAsync({ id: person.id, updates: form });
    onClose();
  };

  const inputClass =
    'w-full px-3 py-2 text-sm rounded-lg bg-white/10 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/50 transition-all';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
            <h2 className="text-base font-bold text-white">Edit Person</h2>
            <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all">
              <X className="w-4 h-4" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
            {/* Avatar Upload */}
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 rounded-full overflow-hidden bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center shrink-0 border-2 border-white/10">
                {previewUrl ? (
                  <Image src={previewUrl} alt="Preview" fill unoptimized={true} className="object-cover" />
                ) : (
                  <User className="w-7 h-7 text-white/60" />
                )}
                {uploading && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <Loader2 className="w-5 h-5 text-white animate-spin" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg bg-white/10 border border-white/10 text-slate-300 hover:text-white hover:bg-white/15 transition-all w-full justify-center"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {previewUrl ? 'Change Avatar' : 'Upload Avatar'}
                </button>
                <p className="text-[10px] text-slate-500 mt-1 text-center">PNG, JPG up to 5MB</p>
              </div>
            </div>

            <input required placeholder="Full Name *" value={form.name} onChange={(e) => set('name', e.target.value)} className={inputClass} />
            <input type="email" placeholder="Email" value={form.email} onChange={(e) => set('email', e.target.value)} className={inputClass} />
            <input placeholder="Role (e.g. Frontend Dev)" value={form.role} onChange={(e) => set('role', e.target.value)} className={inputClass} />
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={onClose} className="px-4 py-2 text-sm rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all">Cancel</button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={updatePerson.isPending || uploading}
                className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-medium disabled:opacity-50"
              >
                {updatePerson.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Save Changes
              </motion.button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
