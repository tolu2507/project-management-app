'use client';

import { useQuery } from '@tanstack/react-query';
import { getPerformanceMetricsMock } from '@/api/services/reports';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Clock, Zap, Target, Loader2 } from 'lucide-react';

export default function ReportsPage() {
  const { data: metrics, isLoading } = useQuery({
    queryKey: ['performanceMetrics'],
    queryFn: getPerformanceMetricsMock,
  });

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-slate-400" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Performance Reports</h1>
        <p className="text-slate-500 mt-2">Team and individual performance analytics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-0 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tasks Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{metrics?.tasksCompleted}</div>
            <p className="text-xs text-slate-500 mt-1">+12% from last month</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <Target className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{metrics?.averageScore} <span className="text-lg text-slate-400">/ 5.0</span></div>
            <p className="text-xs text-slate-500 mt-1">Based on task weights</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Efficiency</CardTitle>
            <Zap className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{metrics?.efficiency}%</div>
            <p className="text-xs text-slate-500 mt-1">Est vs Actual hours</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">On-Time Delivery</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{metrics?.onTimeDelivery}%</div>
            <p className="text-xs text-slate-500 mt-1">Tasks met deadlines</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Placeholder for future charts */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Delivery Trends</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center border-2 border-dashed border-slate-100 rounded-lg m-4">
            <p className="text-slate-400">Chart Component (e.g. Recharts) will be injected here</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle>Team Member Performance</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center border-2 border-dashed border-slate-100 rounded-lg m-4">
             <p className="text-slate-400">Data Table Component will be injected here</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
