'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';
import { useDbStore } from '@/store/dbStore';
import { useQuery } from '@tanstack/react-query';
import { getTasksMock } from '@/api/services/tasks';
import { useState } from 'react';
import { Task } from '@/types';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

export default function CalendarPage() {
  const { data: tasks } = useQuery({ queryKey: ['tasks'], queryFn: getTasksMock });
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const [currentDate, setCurrentDate] = useState(new Date(2026, 5, 1)); // June 2026
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const currentMonth = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex justify-between items-center bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">Project Calendar</h1>
          <p className="text-slate-500 mt-1">Visualize task deadlines and milestones.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-white rounded-xl p-1 shadow-sm border border-slate-200">
            <Button variant="ghost" size="icon" onClick={prevMonth} className="rounded-lg h-8 w-8 text-slate-600"><ChevronLeft className="w-4 h-4" /></Button>
            <span className="font-semibold text-slate-800 px-4 min-w-[140px] text-center">{currentMonth}</span>
            <Button variant="ghost" size="icon" onClick={nextMonth} className="rounded-lg h-8 w-8 text-slate-600"><ChevronRight className="w-4 h-4" /></Button>
          </div>
          <Button onClick={() => setShowScheduleDialog(true)} className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md">
            Schedule Event
          </Button>
        </div>
      </div>

      <Card className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
        <div className="grid grid-cols-7 border-b border-white/50 bg-slate-50/50 text-center text-sm font-semibold text-slate-500 py-3">
          <div>SUN</div><div>MON</div><div>TUE</div><div>WED</div><div>THU</div><div>FRI</div><div>SAT</div>
        </div>
        <div className="grid grid-cols-7 auto-rows-[120px] divide-x divide-y divide-white/50 bg-white/20">
          {days.map(day => {
            const dateStr = `${currentDate.getFullYear()}-${(currentDate.getMonth() + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
            const tasksOnDay = tasks?.filter(t => t.endDate === dateStr) || [];
            return (
              <div key={day} className="p-2 relative group hover:bg-white/40 transition-colors">
                <span className="text-sm font-medium text-slate-600">{day}</span>
                <div className="mt-1 space-y-1">
                  {tasksOnDay.map(task => (
                    <div 
                      key={task.id} 
                      onClick={() => setSelectedTask(task)}
                      className="text-xs cursor-pointer bg-blue-500 hover:bg-blue-600 transition-colors text-white rounded px-1.5 py-0.5 truncate shadow-sm"
                    >
                      {task.name}
                    </div>
                  ))}
                  {currentDate.getMonth() === 5 && day === 12 && <div className="text-xs bg-red-500 text-white rounded px-1.5 py-0.5 truncate shadow-sm">Backend Docs Due</div>}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Basic Task Preview Modal for Calendar */}
      <AnimatePresence>
        {selectedTask && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedTask(null)}
              className="fixed inset-0 bg-slate-900/60 z-40"
            />
            <motion.div
              layoutId={`cal-task-${selectedTask.id}`}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 z-50 p-6"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <Badge className="mb-2">{selectedTask.status}</Badge>
                  <h2 className="text-xl font-bold text-slate-800">{selectedTask.name}</h2>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedTask(null)}>
                  <X className="w-5 h-5" />
                </Button>
              </div>
              <p className="text-slate-600 mb-6">{selectedTask.description}</p>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500">Due Date</span>
                  <span className="font-medium">{selectedTask.endDate}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500">Weight</span>
                  <span className="font-medium">{selectedTask.weight}</span>
                </div>
                <div className="flex justify-between pb-2">
                  <span className="text-slate-500">Assignees</span>
                  <span className="font-medium">{selectedTask.assignedTo.length} member(s)</span>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Schedule New Event</DialogTitle>
            <DialogDescription>
              Create a new event, meeting, or milestone for the project.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Event Title</label>
              <Input placeholder="e.g. Design Sync" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Date</label>
              <Input type="date" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Time</label>
              <Input type="time" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowScheduleDialog(false)}>Cancel</Button>
            <Button onClick={() => { setShowScheduleDialog(false); toast.success('Event scheduled successfully'); }} className="bg-blue-600 hover:bg-blue-700 text-white">Save Event</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
