'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getProjectsMock, createProjectMock } from '@/api/services/projects';
import { getTasksMock } from '@/api/services/tasks';
import { getUsersMock } from '@/api/services/users';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

export default function ProjectsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: projects, isLoading } = useQuery({ queryKey: ['projects'], queryFn: getProjectsMock });
  const { data: tasks } = useQuery({ queryKey: ['tasks'], queryFn: getTasksMock });
  const { data: users } = useQuery({ queryKey: ['users'], queryFn: getUsersMock });

  const createMutation = useMutation({
    mutationFn: createProjectMock,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setIsModalOpen(false);
      toast.success('Project created successfully');
    },
    onError: () => toast.error('Failed to create project')
  });

  const handleCreateProject = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createMutation.mutate({
      id: `p${Date.now()}`,
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      startDate: formData.get('startDate') as string,
      endDate: formData.get('endDate') as string,
      status: 'Active',
      percentageComplete: 0,
      assignedTeamMembers: [formData.get('assignee') as string].filter(Boolean),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">Projects</h1>
          <p className="text-slate-500 mt-1">Manage and track your active projects.</p>
        </div>
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md"><Plus className="w-4 h-4 mr-2" /> New Project</Button>
          </DialogTrigger>
          <DialogContent className="bg-white border border-slate-200 rounded-2xl shadow-lg">
            <DialogHeader>
              <DialogTitle>Create New Project</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateProject} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Project Name</Label>
                <Input id="name" name="name" required placeholder="E.g. Mobile App Redesign" className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input id="description" name="description" required className="rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input id="startDate" name="startDate" type="date" required className="rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date</Label>
                  <Input id="endDate" name="endDate" type="date" required className="rounded-xl" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="assignee">Project Lead (Assignee)</Label>
                <select id="assignee" name="assignee" required className="w-full h-10 px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select a team member</option>
                  {users?.map(u => (
                    <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                  ))}
                </select>
              </div>
              <DialogFooter className="mt-6">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="rounded-xl">Cancel</Button>
                <Button type="submit" disabled={createMutation.isPending} className="rounded-xl bg-blue-600 hover:bg-blue-700">
                  {createMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : 'Create Project'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects?.map(project => {
            const projectTasks = tasks?.filter(t => t.projectId === project.id) || [];
            const completed = projectTasks.filter(t => t.status === 'Completed').length;
            const dynamicProgress = projectTasks.length ? Math.round((completed / projectTasks.length) * 100) : project.percentageComplete;
            const taskMembers = Array.from(new Set(projectTasks.flatMap(t => t.assignedTo)));
            const displayMembers = taskMembers.length > 0 ? taskMembers : project.assignedTeamMembers;

            return (
            <Link href={`/dashboard/projects/${project.id}`} key={project.id} className="block group">
              <Card className="border border-slate-200 bg-white shadow-sm hover:shadow-md transition-all rounded-2xl h-full flex flex-col cursor-pointer">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-xl group-hover:text-blue-600 transition-colors">{project.name}</CardTitle>
                    <Badge className={project.status === 'Active' ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}>
                      {project.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-sm text-slate-500 mb-6 line-clamp-2">{project.description}</p>
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs text-slate-500">
                        <span>Progress</span>
                        <span className="font-medium text-slate-700">{dynamicProgress}%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-200/50 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-500 rounded-full transition-all duration-500"
                          style={{ width: `${dynamicProgress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-200/50 flex justify-between items-center text-xs text-slate-500">
                    <span>{new Date(project.startDate).toLocaleDateString()} - {new Date(project.endDate).toLocaleDateString()}</span>
                    <div className="flex -space-x-2">
                      {displayMembers.map((id) => {
                        const user = users?.find(u => u.id === id);
                        return (
                          <div key={id} title={user?.name} className="w-6 h-6 rounded-full bg-indigo-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-indigo-700">
                            {user?.name?.charAt(0) || 'U'}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          )})}
        </div>
      )}
    </div>
  );
}
