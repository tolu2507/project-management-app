'use client';

import { useQuery } from '@tanstack/react-query';
import { getProjectsMock } from '@/api/services/projects';
import { getTasksMock } from '@/api/services/tasks';
import { getPerformanceMetricsMock } from '@/api/services/reports';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, ArrowRight, AlertCircle, CheckCircle2, TrendingUp, Clock, Target, FolderKanban } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';

export default function Dashboard() {
  const { data: projects, isLoading: isProjectsLoading } = useQuery({ queryKey: ['projects'], queryFn: getProjectsMock });
  const { data: tasks, isLoading: isTasksLoading } = useQuery({ queryKey: ['tasks'], queryFn: getTasksMock });
  const { data: performance, isLoading: isPerfLoading } = useQuery({ queryKey: ['performance'], queryFn: getPerformanceMetricsMock });

  if (isProjectsLoading || isTasksLoading || isPerfLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>;
  }

  const activeProjects = projects?.filter(p => p.status === 'Active') || [];
  const overdueTasks = tasks?.filter(t => t.status !== 'Completed' && new Date(t.endDate) < new Date()) || [];
  
  const projectStats = [
    { name: 'Active', value: activeProjects.length, color: '#3b82f6' },
    { name: 'Completed', value: projects?.filter(p => p.status === 'Completed').length || 0, color: '#22c55e' }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard Overview</h1>
        <p className="text-slate-500 mt-1">Here is your operational summary.</p>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: 'Efficiency Rate', value: `${performance?.efficiency}%`, icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-100' },
          { title: 'On-Time Delivery', value: `${performance?.onTimeDelivery}%`, icon: Clock, color: 'text-green-600', bg: 'bg-green-50 border-green-100' },
          { title: 'Avg Quality Score', value: performance?.averageScore, icon: Target, color: 'text-purple-600', bg: 'bg-purple-50 border-purple-100' },
          { title: 'Overdue Tasks', value: overdueTasks.length, icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50 border-red-100' }
        ].map((metric, i) => (
          <Card key={i} className={`border ${metric.bg} shadow-sm rounded-xl overflow-hidden`}>
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-slate-600 mb-1">{metric.title}</p>
                  <h3 className="text-3xl font-bold text-slate-900 tracking-tight">{metric.value}</h3>
                </div>
                <div className={`p-3 rounded-lg bg-white/60 ${metric.color}`}>
                  <metric.icon className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Charts Section */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="bg-white border border-slate-200 shadow-sm rounded-xl flex flex-col">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-lg text-slate-800 font-semibold flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-600" /> Project Status Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 p-6">
              <div className="h-48 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={projectStats} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                      {projectStats.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-6 mt-4">
                {projectStats.map(stat => (
                  <div key={stat.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: stat.color }}></div>
                    <span className="text-sm font-medium text-slate-600">{stat.name} ({stat.value})</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-slate-200 shadow-sm rounded-xl flex flex-col">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-lg text-slate-800 font-semibold flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" /> Performance Trends (6 Mo)
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 p-6">
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={performance?.historicalTrends || []}>
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="efficiency" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Sidebar - Active Projects & Alerts */}
        <div className="space-y-8">
          <Card className="bg-white border border-slate-200 shadow-sm rounded-xl">
            <CardHeader className="border-b border-slate-100 pb-4">
              <CardTitle className="text-lg text-slate-800 font-semibold flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-500" /> Attention Required
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                {overdueTasks.length === 0 ? (
                  <div className="p-6 text-center text-slate-500 text-sm">No overdue tasks. Great job!</div>
                ) : (
                  overdueTasks.map(task => (
                    <Link href={`/dashboard/tasks`} key={task.id} className="block p-4 hover:bg-slate-50 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <p className="font-semibold text-sm text-slate-800 line-clamp-1">{task.name}</p>
                        <Badge variant="destructive" className="bg-red-100 text-red-700 hover:bg-red-200 shadow-none border-0">Overdue</Badge>
                      </div>
                      <div className="flex justify-between items-center text-xs text-slate-500">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> Due: {task.endDate}</span>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-slate-200 shadow-sm rounded-xl flex flex-col">
            <CardHeader className="border-b border-slate-100 pb-4 flex flex-row items-center justify-between">
              <CardTitle className="text-lg text-slate-800 font-semibold flex items-center gap-2">
                <FolderKanban className="w-5 h-5 text-blue-600" /> Active Projects
              </CardTitle>
              <Link href="/dashboard/projects" className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center">
                View All <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </CardHeader>
            <CardContent className="p-0 flex-1">
              <div className="divide-y divide-slate-100">
                {activeProjects.slice(0, 3).map(project => {
                  const projectTasks = tasks?.filter(t => t.projectId === project.id) || [];
                  const completed = projectTasks.filter(t => t.status === 'Completed').length;
                  const dynamicProgress = projectTasks.length ? Math.round((completed / projectTasks.length) * 100) : project.percentageComplete;
                  
                  return (
                  <Link href={`/dashboard/projects/${project.id}`} key={project.id} className="block p-5 hover:bg-slate-50 transition-colors group">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">{project.name}</h4>
                      <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-md">{dynamicProgress}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-500 rounded-full transition-all duration-1000"
                        style={{ width: `${dynamicProgress}%` }}
                      />
                    </div>
                  </Link>
                )})}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
