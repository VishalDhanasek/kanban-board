'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Person } from '@/types';
import { format } from 'date-fns';
import Image from 'next/image';
import { Users, Edit2, Trash2, Loader2 } from 'lucide-react';
import EditPersonForm from './forms/EditPersonForm';
import { useDeletePerson } from '@/hooks/usePeople';

interface PeopleViewProps {
  people: Person[];
}

export default function PeopleView({ people }: PeopleViewProps) {
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const deletePerson = useDeletePerson();

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}?`)) return;
    setDeletingId(id);
    try {
      await deletePerson.mutateAsync(id);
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
          <div className="p-2 bg-pink-500/20 rounded-lg">
            <Users className="w-5 h-5 text-pink-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Team Directory</h2>
            <p className="text-sm text-slate-400 mt-0.5">
              {people.length} Member{people.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        <div className="flex-1 bg-white/5 border border-white/10 rounded-2xl overflow-y-auto backdrop-blur-xl">
          <div className="overflow-x-auto min-h-[300px]">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="text-xs uppercase bg-white/5 text-slate-400 border-b border-white/10">
                <tr>
                  <th scope="col" className="px-6 py-4 font-semibold tracking-wider">Name</th>
                  <th scope="col" className="px-6 py-4 font-semibold tracking-wider hidden sm:table-cell">Role</th>
                  <th scope="col" className="px-6 py-4 font-semibold tracking-wider hidden md:table-cell">Email</th>
                  <th scope="col" className="px-6 py-4 font-semibold tracking-wider hidden lg:table-cell">Joined</th>
                  <th scope="col" className="px-6 py-4 font-semibold tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {people.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                      No team members found. Add someone from the sidebar!
                    </td>
                  </tr>
                )}
                {people.map((person, index) => (
                  <motion.tr
                    key={person.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-6 py-4 font-medium text-white whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        {person.avatar ? (
                          <Image src={person.avatar} alt={person.name} width={32} height={32} unoptimized={true} className="w-8 h-8 rounded-full border border-white/20 object-cover" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-xs font-bold text-white">
                            {person.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <span>{person.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell text-slate-400 whitespace-nowrap">
                      {person.role || '—'}
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell text-slate-400 whitespace-nowrap">
                      {person.email || '—'}
                    </td>
                    <td className="px-6 py-4 hidden lg:table-cell text-slate-400 whitespace-nowrap">
                      {person.created_at ? format(new Date(person.created_at), 'MMM d, yyyy') : '—'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2 text-slate-400">
                        <button
                          onClick={() => setEditingPerson(person)}
                          className="p-1.5 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                          title="Edit Person"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(person.id, person.name)}
                          disabled={deletingId === person.id}
                          className="p-1.5 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
                          title="Delete Person"
                        >
                          {deletingId === person.id ? (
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
        {editingPerson && (
          <EditPersonForm person={editingPerson} onClose={() => setEditingPerson(null)} />
        )}
      </AnimatePresence>
    </>
  );
}
