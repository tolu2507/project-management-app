'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Play, Square, FileSpreadsheet, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { getTasksMock } from '@/api/services/tasks';

export default function TimesheetsPage() {
  const [isTracking, setIsTracking] = useState(false);
  const [activeTimer, setActiveTimer] = useState(0);
  const { data: tasks } = useQuery({ queryKey: ['tasks'], queryFn: getTasksMock });

  const toggleTracking = () => {
    if (isTracking) {
      toast.success('Time logged successfully!');
    } else {
      toast.info('Started tracking time.');
    }
    setIsTracking(!isTracking);
  };

  const logs = [
    { id: 1, date: 'Today', task: 'Homepage Redesign', project: 'Website Redesign', duration: '3h 45m', status: 'Billed' },
    { id: 2, date: 'Today', task: 'API Integration', project: 'Mobile App Launch', duration: '1h 30m', status: 'Pending' },
    { id: 3, date: 'Yesterday', task: 'User Authentication', project: 'Mobile App Launch', duration: '5h 15m', status: 'Billed' },
    { id: 4, date: 'Yesterday', task: 'Client Sync', project: 'Website Redesign', duration: '1h 00m', status: 'Non-billable' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">Timesheets</h1>
          <p className="text-slate-500 mt-1">Track your time and generate billing reports.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-xl border-slate-200 shadow-sm"><FileSpreadsheet className="w-4 h-4 mr-2" /> Export CSV</Button>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md"><Plus className="w-4 h-4 mr-2" /> Log Manual Time</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="col-span-1 border-slate-200 shadow-sm rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white border-0">
          <CardHeader className="pb-2 border-b border-slate-700">
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-400" /> Live Timer
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="text-center mb-8">
              <div className="text-5xl font-mono tracking-wider font-light mb-2">
                {isTracking ? '01:24:05' : '00:00:00'}
              </div>
              <p className="text-sm text-slate-400">
                {isTracking ? 'Tracking: UI Implementation' : 'Ready to start working'}
              </p>
            </div>

            {isTracking ? (
              <Button onClick={toggleTracking} className="w-full bg-red-500 hover:bg-red-600 text-white rounded-xl h-12 shadow-md shadow-red-500/20 text-lg font-medium">
                <Square className="w-5 h-5 mr-2" fill="currentColor" /> Stop Timer
              </Button>
            ) : (
              <div className="space-y-4">
                <select className="w-full h-12 px-4 rounded-xl bg-slate-800 border-slate-700 text-slate-200 text-sm focus:ring-blue-500 outline-none">
                  <option value="">Select a task to track...</option>
                  {tasks?.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                <Button onClick={toggleTracking} className="w-full bg-blue-600 hover:bg-blue-500 text-white rounded-xl h-12 shadow-md shadow-blue-500/20 text-lg font-medium">
                  <Play className="w-5 h-5 mr-2" fill="currentColor" /> Start Timer
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-1 lg:col-span-2 border-slate-200 shadow-sm rounded-2xl flex flex-col">
          <CardHeader className="border-b border-slate-100 pb-4 flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Recent Time Entries</CardTitle>
            <div className="text-sm font-semibold text-blue-600">This Week: 11h 30m</div>
          </CardHeader>
          <CardContent className="p-0 flex-1">
            <div className="divide-y divide-slate-100">
              {logs.map(log => (
                <div key={log.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between group cursor-pointer">
                  <div className="flex flex-col">
                    <span className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">{log.task}</span>
                    <span className="text-xs text-slate-500">{log.project} • {log.date}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-sm font-medium text-slate-700">{log.duration}</span>
                    <Badge className={
                      log.status === 'Billed' ? 'bg-green-100 text-green-700 hover:bg-green-200 shadow-none' : 
                      log.status === 'Pending' ? 'bg-amber-100 text-amber-700 hover:bg-amber-200 shadow-none' : 
                      'bg-slate-100 text-slate-600 hover:bg-slate-200 shadow-none'
                    }>{log.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
