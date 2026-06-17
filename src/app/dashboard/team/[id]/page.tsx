'use client';

import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getUsersMock } from '@/api/services/users';
import { getTasksMock } from '@/api/services/tasks';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Mail, Shield, Briefcase, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

export default function UserProfile() {
  const params = useParams();
  const userId = params.id as string;
  
  const { data: users, isLoading: usersLoading } = useQuery({ queryKey: ['users'], queryFn: getUsersMock });
  const { data: tasks, isLoading: tasksLoading } = useQuery({ queryKey: ['tasks'], queryFn: getTasksMock });

  if (usersLoading || tasksLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>;
  }

  const user = users?.find(u => u.id === userId);
  const userTasks = tasks?.filter(t => t.assignedTo.includes(userId)) || [];

  if (!user) return <div>User not found</div>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div>
        <Link href="/dashboard/team" className="inline-flex items-center text-sm text-slate-500 hover:text-blue-600 transition-colors mb-6 font-medium">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Team
        </Link>
        
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white font-bold text-5xl shadow-2xl shadow-blue-500/40 border-4 border-white">
            {user.name.charAt(0)}
          </div>
          <div className="pt-2">
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-800">{user.name}</h1>
            <div className="flex flex-wrap gap-4 mt-3">
              <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200 text-sm px-3 py-1 shadow-sm"><Shield className="w-4 h-4 mr-1.5" /> {user.role}</Badge>
              <div className="flex items-center text-slate-500 text-sm"><Mail className="w-4 h-4 mr-1.5" /> {user.email}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Details */}
        <div className="space-y-8">
          <Card className="bg-white border border-slate-200 shadow-sm rounded-2xl">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2"><Briefcase className="w-5 h-5 text-indigo-500" /> Employment History</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="relative pl-6 border-l-2 border-slate-200 space-y-6">
                <div className="relative">
                  <div className="absolute -left-[29px] top-1 w-3 h-3 bg-blue-500 rounded-full ring-4 ring-white"></div>
                  <h4 className="font-bold text-slate-800">{user.role}</h4>
                  <p className="text-sm text-slate-500">ProjectPro Inc. • 2024 - Present</p>
                  <p className="text-sm text-slate-600 mt-2">Leading task execution and contributing to major milestones across multiple active projects.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Active Tasks */}
        <div className="lg:col-span-2">
          <Card className="bg-white border border-slate-200 shadow-sm rounded-2xl h-full">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-green-500" /> Current Workload</CardTitle>
              <Badge variant="secondary">{userTasks.length} Assigned Tasks</Badge>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {userTasks.length === 0 ? (
                  <p className="text-slate-500 text-center py-8">No tasks currently assigned.</p>
                ) : (
                  userTasks.map(task => (
                    <div key={task.id} className="bg-slate-50 border border-slate-100 p-4 rounded-xl shadow-sm flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-slate-800">{task.name}</h4>
                        <div className="flex items-center gap-3 mt-1">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            task.status === 'Completed' ? 'bg-green-100 text-green-700' :
                            task.status === 'In Progress' ? 'bg-blue-100 text-blue-700' :
                            'bg-slate-200 text-slate-700'
                          }`}>
                            {task.status}
                          </span>
                          <span className="text-xs text-slate-500 flex items-center gap-1"><Clock className="w-3 h-3" /> Due {task.endDate}</span>
                        </div>
                      </div>
                      <Link href={`/dashboard/projects/${task.projectId}`}>
                        <Button variant="outline" size="sm" className="rounded-lg bg-white">View Project</Button>
                      </Link>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </motion.div>
  );
}
