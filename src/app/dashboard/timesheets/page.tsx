'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Play, Square, FileSpreadsheet, Plus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getTasksMock } from '@/api/services/tasks';
import { getProjectsMock } from '@/api/services/projects';
import { getTimeEntriesMock, addTimeEntryMock } from '@/api/services/timesheets';
import { useAuthStore } from '@/store/authStore';

const formatDuration = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const formatShortDuration = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
};

export default function TimesheetsPage() {
  const user = useAuthStore((state) => state.user);
  const [isTracking, setIsTracking] = useState(false);
  const [activeTimer, setActiveTimer] = useState(0);
  const [selectedTaskId, setSelectedTaskId] = useState('');
  
  const queryClient = useQueryClient();

  const { data: tasks } = useQuery({ queryKey: ['tasks'], queryFn: getTasksMock });
  const { data: projects } = useQuery({ queryKey: ['projects'], queryFn: getProjectsMock });
  const { data: timeEntries, isLoading } = useQuery({ queryKey: ['timeEntries'], queryFn: getTimeEntriesMock });

  const addTimeEntry = useMutation({
    mutationFn: (duration: number) => addTimeEntryMock(user!.id, selectedTaskId, duration, 'Pending'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timeEntries'] });
      toast.success('Time logged successfully!');
    },
    onError: () => {
      toast.error('Failed to log time');
    }
  });

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTracking) {
      interval = setInterval(() => {
        setActiveTimer(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTracking]);

  const toggleTracking = () => {
    if (isTracking) {
      setIsTracking(false);
      addTimeEntry.mutate(activeTimer);
    } else {
      if (!selectedTaskId) {
        toast.error('Please select a task to track');
        return;
      }
      setActiveTimer(0);
      setIsTracking(true);
      toast.info('Started tracking time.');
    }
  };

  const selectedTaskName = tasks?.find(t => t.id === selectedTaskId)?.name || 'Unknown Task';

  const calculateTotalSeconds = () => {
    if (!timeEntries) return 0;
    return timeEntries.reduce((total, entry) => total + entry.duration, 0);
  };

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
                {formatDuration(activeTimer)}
              </div>
              <p className="text-sm text-slate-400">
                {isTracking ? `Tracking: ${selectedTaskName}` : 'Ready to start working'}
              </p>
            </div>

            {isTracking ? (
              <Button onClick={toggleTracking} disabled={addTimeEntry.isPending} className="w-full bg-red-500 hover:bg-red-600 text-white rounded-xl h-12 shadow-md shadow-red-500/20 text-lg font-medium">
                {addTimeEntry.isPending ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Square className="w-5 h-5 mr-2" fill="currentColor" />}
                {addTimeEntry.isPending ? 'Saving...' : 'Stop Timer'}
              </Button>
            ) : (
              <div className="space-y-4">
                <select 
                  className="w-full h-12 px-4 rounded-xl bg-slate-800 border-slate-700 text-slate-200 text-sm focus:ring-blue-500 outline-none"
                  value={selectedTaskId}
                  onChange={(e) => setSelectedTaskId(e.target.value)}
                >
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
            <div className="text-sm font-semibold text-blue-600">Total: {formatShortDuration(calculateTotalSeconds())}</div>
          </CardHeader>
          <CardContent className="p-0 flex-1">
            {isLoading ? (
               <div className="flex items-center justify-center p-8 text-slate-500">
                 <Loader2 className="w-6 h-6 animate-spin mr-2" /> Loading entries...
               </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {timeEntries?.map(entry => {
                  const task = tasks?.find(t => t.id === entry.taskId);
                  const project = projects?.find(p => p.id === task?.projectId);
                  
                  return (
                    <div key={entry.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between group cursor-pointer">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">{task?.name || 'Unknown Task'}</span>
                        <span className="text-xs text-slate-500">{project?.name || 'Unknown Project'} • {entry.date}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-mono text-sm font-medium text-slate-700">{formatShortDuration(entry.duration)}</span>
                        <Badge className={
                          entry.status === 'Billed' ? 'bg-green-100 text-green-700 hover:bg-green-200 shadow-none' : 
                          entry.status === 'Pending' ? 'bg-amber-100 text-amber-700 hover:bg-amber-200 shadow-none' : 
                          'bg-slate-100 text-slate-600 hover:bg-slate-200 shadow-none'
                        }>{entry.status}</Badge>
                      </div>
                    </div>
                  )
                })}
                {timeEntries?.length === 0 && (
                  <div className="p-8 text-center text-slate-500">No time entries recorded yet.</div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
