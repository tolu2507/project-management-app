'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getUsersMock, addUserMock } from '@/api/services/users';
import { User } from '@/types';
import { useDbStore } from '@/store/dbStore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail, Search, UserPlus, MoreVertical, Shield, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function TeamPage() {
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const queryClient = useQueryClient();
  const roles = useDbStore(state => state.roles);

  const { data: users, isLoading } = useQuery({ queryKey: ['users'], queryFn: getUsersMock });

  const addMutation = useMutation({
    mutationFn: addUserMock,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setShowAddModal(false);
      toast.success('Team member added successfully');
    }
  });

  const handleAddMember = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    addMutation.mutate({
      id: `u${Date.now()}`,
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      role: formData.get('role') as string,
    });
  };

  const filteredUsers = users?.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) || 
    u.role.toLowerCase().includes(search.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">Team Directory</h1>
          <p className="text-slate-500 mt-1">Manage members, roles, and access.</p>
        </div>
        <Button onClick={() => setShowAddModal(true)} className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md">
          <UserPlus className="w-4 h-4 mr-2" /> Add Member
        </Button>
      </div>

      <div className="flex gap-4 items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input 
            className="pl-10 bg-white border border-slate-200 shadow-sm rounded-xl h-10" 
            placeholder="Search by name or role..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center h-64 items-center"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredUsers.map((user, i) => (
            <Link href={`/dashboard/team/${user.id}`} key={user.id}>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className="bg-white border border-slate-200 shadow-sm hover:shadow-md rounded-2xl transition-all duration-300 cursor-pointer overflow-hidden group">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform">
                        {user.name.charAt(0)}
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </div>
                    <h3 className="font-bold text-lg text-slate-800 tracking-tight">{user.name}</h3>
                    <div className="flex items-center gap-2 mt-1 mb-4">
                      <Shield className="w-3.5 h-3.5 text-blue-500" />
                      <span className="text-sm font-medium text-slate-500">{user.role}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400 text-sm bg-slate-50/50 p-2 rounded-lg border border-white">
                      <Mail className="w-4 h-4" />
                      <span className="truncate">{user.email}</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </Link>
          ))}
        </div>
      )}

      {/* Add Member Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl border border-slate-200"
            >
              <h2 className="text-xl font-bold text-slate-800 mb-4">Invite New Member</h2>
              <form onSubmit={handleAddMember} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-700">Full Name</label>
                  <Input name="name" required className="mt-1 bg-slate-50 rounded-xl" placeholder="John Doe" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Email Address</label>
                  <Input name="email" required className="mt-1 bg-slate-50 rounded-xl" placeholder="john@example.com" type="email" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Assign Role</label>
                  <select name="role" className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {roles.map(r => (
                      <option key={r.id} value={r.name}>{r.name}</option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-3 mt-8 pt-4">
                  <Button type="button" variant="outline" className="flex-1 rounded-xl" onClick={() => setShowAddModal(false)}>Cancel</Button>
                  <Button type="submit" disabled={addMutation.isPending} className="flex-1 bg-blue-600 hover:bg-blue-700 rounded-xl">
                    {addMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Add Member'}
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
