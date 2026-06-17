'use client';

import { useQuery } from '@tanstack/react-query';
import { getPerformanceMetricsMock } from '@/api/services/reports';
import { getTasksMock } from '@/api/services/tasks';
import { getProjectsMock } from '@/api/services/projects';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, TrendingUp, BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, Legend } from 'recharts';

export default function AnalyticsPage() {
  const { data: performance, isLoading: isPerfLoading } = useQuery({ queryKey: ['performance'], queryFn: getPerformanceMetricsMock });
  const { data: tasks, isLoading: isTasksLoading } = useQuery({ queryKey: ['tasks'], queryFn: getTasksMock });
  const { data: projects, isLoading: isProjectsLoading } = useQuery({ queryKey: ['projects'], queryFn: getProjectsMock });

  if (isPerfLoading || isTasksLoading || isProjectsLoading) {
    return <div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>;
  }

  // Mock data for charts
  const weeklyVelocity = [
    { name: 'Mon', completed: 4, added: 2 },
    { name: 'Tue', completed: 7, added: 5 },
    { name: 'Wed', completed: 5, added: 3 },
    { name: 'Thu', completed: 8, added: 4 },
    { name: 'Fri', completed: 12, added: 1 },
    { name: 'Sat', completed: 2, added: 0 },
    { name: 'Sun', completed: 1, added: 0 },
  ];

  const projectStatusData = [
    { name: 'Active', value: projects?.filter(p => p.status === 'Active').length || 0 },
    { name: 'Completed', value: projects?.filter(p => p.status === 'Completed').length || 0 },
    { name: 'On-hold', value: projects?.filter(p => p.status === 'On-hold').length || 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
        <h1 className="text-3xl font-bold tracking-tight text-slate-800">Analytics & Reports</h1>
        <p className="text-slate-500 mt-1">Deep dive into team performance and project velocity.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-slate-200 shadow-sm rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-green-500" /> Efficiency Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-800">{performance?.efficiency}%</div>
            <p className="text-xs text-green-600 mt-1">+4% from last month</p>
          </CardContent>
        </Card>
        
        <Card className="border-slate-200 shadow-sm rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-500" /> Total Tasks Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-800">{performance?.tasksCompleted}</div>
            <p className="text-xs text-slate-400 mt-1">Across all projects</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-500 flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-purple-500" /> On-Time Delivery
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-800">{performance?.onTimeDelivery}%</div>
            <p className="text-xs text-green-600 mt-1">+2% from last month</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-slate-200 shadow-sm rounded-2xl">
          <CardHeader>
            <CardTitle className="text-lg">Weekly Task Velocity</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyVelocity}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Legend />
                <Line type="monotone" dataKey="completed" stroke="#3b82f6" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6}} />
                <Line type="monotone" dataKey="added" stroke="#cbd5e1" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm rounded-2xl">
          <CardHeader>
            <CardTitle className="text-lg">Project Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectStatusData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#475569', fontWeight: 500}} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="value" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
