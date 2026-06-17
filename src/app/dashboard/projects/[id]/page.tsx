'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getProjectMock } from '@/api/services/projects';
import { getProjectTasksMock, updateTaskStatusMock, updateTaskMock, createTaskMock } from '@/api/services/tasks';
import { getUsersMock } from '@/api/services/users';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, ArrowLeft, Plus, X, MessageSquare, Paperclip, Image as ImageIcon } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';
import { Task } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { useDbStore } from '@/store/dbStore';
import { toast } from 'sonner';

export default function ProjectWorkspace() {
  const params = useParams();
  const projectId = params.id as string;
  const queryClient = useQueryClient();

  const { user: currentUser } = useAuthStore();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [showMentions, setShowMentions] = useState(false);
  const [mentionFilter, setMentionFilter] = useState('');
  const [showAddMemberMenu, setShowAddMemberMenu] = useState(false);

  const comments = useDbStore(state => state.comments);
  const addComment = useDbStore(state => state.addComment);
  const addNotification = useDbStore(state => state.addNotification);

  const { data: project, isLoading: isProjectLoading } = useQuery({
    queryKey: ['projects', projectId],
    queryFn: () => getProjectMock(projectId),
  });

  const { data: tasks, isLoading: isTasksLoading } = useQuery({
    queryKey: ['tasks', projectId],
    queryFn: () => getProjectTasksMock(projectId),
  });

  const { data: users, isLoading: usersLoading } = useQuery({ 
    queryKey: ['users'], 
    queryFn: getUsersMock 
  });

  const createTaskMutation = useMutation({
    mutationFn: createTaskMock,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] }); // Invalidate global tasks too
      setShowCreateModal(false);
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ taskId, updates }: { taskId: string; updates: Partial<Task> }) => updateTaskMock(taskId, updates),
    onSuccess: (updatedTask) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      if (selectedTask?.id === updatedTask.id) {
        setSelectedTask(updatedTask);
      }
    }
  });

  const completedTasks = tasks?.filter(t => t.status === 'Completed').length || 0;
  const projectProgress = tasks?.length ? Math.round((completedTasks / tasks.length) * 100) : project?.percentageComplete || 0;

  if (isProjectLoading || isTasksLoading || usersLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>;
  }

  if (!project) {
    return <div>Project not found</div>;
  }

  const handleCreateTask = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newTask: Task = {
      id: `t${Date.now()}`,
      projectId: projectId, // Force current project
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      startDate: formData.get('startDate') as string,
      endDate: formData.get('endDate') as string,
      status: 'Not Started',
      assignedTo: [formData.get('assignee') as string],
      weight: Number(formData.get('weight')),
      percentageComplete: 0
    };
    
    createTaskMutation.mutate(newTask);
    
    addNotification({
      id: `n${Date.now()}`,
      userId: formData.get('assignee') as string,
      message: `You were assigned to a new task: ${newTask.name}`,
      read: false,
      timestamp: new Date().toISOString()
    });
  };

  const handleCommentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCommentText(val);
    const lastAt = val.lastIndexOf('@');
    if (lastAt !== -1) {
      const afterAt = val.substring(lastAt + 1);
      if (!afterAt.includes(' ')) {
        setShowMentions(true);
        setMentionFilter(afterAt.toLowerCase());
        return;
      }
    }
    setShowMentions(false);
  };

  const insertMention = (userName: string, userId: string) => {
    const lastAt = commentText.lastIndexOf('@');
    const newText = commentText.substring(0, lastAt) + `@${userName} ` + commentText.substring(lastAt + mentionFilter.length + 1);
    setCommentText(newText);
    setShowMentions(false);
  };

  const handlePostComment = () => {
    if (!commentText.trim() || !selectedTask || !currentUser) return;
    
    addComment({
      id: `c${Date.now()}`,
      taskId: selectedTask.id,
      authorId: currentUser.id,
      content: commentText,
      timestamp: new Date().toISOString()
    });
    setCommentText('');
    
    selectedTask.assignedTo.forEach(assigneeId => {
      if (assigneeId !== currentUser.id) {
        addNotification({
          id: `n${Date.now()}-${assigneeId}`,
          userId: assigneeId,
          message: `${currentUser.name} commented on ${selectedTask.name}`,
          read: false,
          timestamp: new Date().toISOString()
        });
      }
    });

    users?.forEach(u => {
      if (commentText.includes(`@${u.name}`) && !selectedTask.assignedTo.includes(u.id) && u.id !== currentUser.id) {
        addNotification({
          id: `n${Date.now()}-mention-${u.id}`,
          userId: u.id,
          message: `${currentUser.name} mentioned you in ${selectedTask.name}`,
          read: false,
          timestamp: new Date().toISOString()
        });
      }
    });
    
    setShowMentions(false);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8 relative">
      <div>
        <Link href="/dashboard/projects" className="inline-flex items-center text-sm text-slate-500 hover:text-blue-600 transition-colors mb-4 font-medium">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Projects
        </Link>
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">{project.name}</h1>
            <p className="text-slate-500 mt-2 text-lg">{project.description}</p>
          </div>
          <Badge variant={project.status === 'Active' ? 'default' : 'secondary'} className="px-3 py-1 text-sm shadow-sm">
            {project.status}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div variants={itemVariants} className="md:col-span-2">
          <Card className="border-0 shadow-lg shadow-slate-200/50 rounded-2xl overflow-hidden">
            <CardHeader className="bg-slate-50/80 border-b border-slate-100 flex flex-row items-center justify-between">
              <CardTitle>Project Tasks</CardTitle>
              <Button onClick={() => setShowCreateModal(true)} size="sm" className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md shadow-blue-600/20">
                <Plus className="w-4 h-4 mr-1" /> Add Task
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-100">
                {tasks?.length === 0 ? (
                  <div className="p-8 text-center text-slate-500">No tasks created yet.</div>
                ) : (
                  tasks?.map(task => (
                    <motion.div 
                      whileHover={{ backgroundColor: 'rgba(248, 250, 252, 1)' }}
                      key={task.id} 
                      onClick={() => setSelectedTask(task)}
                      className="p-4 flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <div>
                        <h4 className="font-semibold text-slate-800">{task.name}</h4>
                        <p className="text-sm text-slate-500 mt-1">{task.description}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant="outline" className={
                          task.status === 'Completed' ? 'border-green-200 text-green-700 bg-green-50' :
                          task.status === 'In Progress' ? 'border-blue-200 text-blue-700 bg-blue-50' :
                          task.status === 'Blocked' ? 'border-red-200 text-red-700 bg-red-50' :
                          'border-slate-200 text-slate-700 bg-slate-50'
                        }>
                          {task.status}
                        </Badge>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants} className="space-y-6">
          <Card className="border-0 shadow-lg shadow-slate-200/50 rounded-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Project Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-extrabold text-slate-800 mb-2">{projectProgress}%</div>
              <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${projectProgress}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full bg-blue-600 rounded-full"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg shadow-slate-200/50 rounded-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Team Assigned</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set(tasks?.flatMap(t => t.assignedTo) || [])).map(id => {
                  const user = users?.find(u => u.id === id);
                  return (
                    <div key={id} className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-lg px-3 py-2 w-full">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm">
                        {user?.name.charAt(0) || 'U'}
                      </div>
                      <span className="text-sm font-medium text-slate-700">{user?.name || `Member ${id}`}</span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Task Details Modal */}
      <AnimatePresence>
        {selectedTask && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedTask(null)}
              className="fixed inset-0 bg-slate-900/60 z-40"
            />
            <motion.div
              layoutId={`ptask-${selectedTask.id}`}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 z-50 overflow-hidden flex flex-col max-h-[85vh]"
            >
              <div className="p-6 border-b border-slate-100/50 flex justify-between items-start bg-white/50">
                <div>
                  <Badge className="mb-3">{selectedTask.status}</Badge>
                  <h2 className="text-2xl font-bold text-slate-800">{selectedTask.name}</h2>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedTask(null)} className="rounded-full">
                  <X className="w-5 h-5" />
                </Button>
              </div>
              
              <div className="p-6 overflow-y-auto flex-1 space-y-8 bg-slate-50/30">
                <div>
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Description</h3>
                  <p className="text-slate-700">{selectedTask.description}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Assignees</h3>
                    <div className="flex gap-2 flex-wrap">
                      {selectedTask.assignedTo.map(id => {
                        const user = users?.find(u => u.id === id);
                        return (
                          <div key={id} className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-slate-100 shadow-sm">
                            <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-700 text-xs">{user?.name.charAt(0)}</div>
                            <span className="text-sm font-medium">{user?.name}</span>
                          </div>
                        );
                      })}
                      <div className="relative">
                        <Button variant="outline" size="sm" onClick={() => setShowAddMemberMenu(!showAddMemberMenu)} className="h-8 rounded-lg border-dashed">
                          <Plus className="w-4 h-4 mr-1" /> Add Member
                        </Button>
                        {showAddMemberMenu && (
                          <div className="absolute top-full left-0 mt-1 bg-white border border-slate-200 shadow-xl rounded-xl w-48 max-h-48 overflow-y-auto z-50">
                            {users?.filter(u => !selectedTask.assignedTo.includes(u.id)).map(u => (
                              <div 
                                key={u.id} 
                                className="p-2 hover:bg-slate-50 cursor-pointer flex items-center gap-2 text-sm"
                                onClick={() => {
                                  updateTaskMutation.mutate({ taskId: selectedTask.id, updates: { assignedTo: [...selectedTask.assignedTo, u.id] } });
                                  setShowAddMemberMenu(false);
                                  toast.success(`${u.name} added to task`);
                                }}
                              >
                                <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-700 text-xs shrink-0">{u.name.charAt(0)}</div>
                                <span>{u.name}</span>
                              </div>
                            ))}
                            {users?.filter(u => !selectedTask.assignedTo.includes(u.id)).length === 0 && (
                              <div className="p-3 text-xs text-slate-500 text-center">All members assigned</div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Details</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-500">Due Date</span>
                        <span className="font-medium">{selectedTask.endDate}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-500">Weight</span>
                        <span className="font-medium">{selectedTask.weight} points</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-6">
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" /> Activity & Comments
                  </h3>
                  
                  <div className="space-y-4 mb-4">
                    {comments.filter(c => c.taskId === selectedTask.id).map(comment => {
                      const author = users?.find(u => u.id === comment.authorId);
                      return (
                        <div key={comment.id} className="flex gap-3">
                          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-700 text-xs shrink-0">{author?.name.charAt(0)}</div>
                          <div className="bg-white border border-slate-100 p-3 rounded-2xl rounded-tl-none shadow-sm text-sm w-full">
                            <p className="font-semibold text-slate-800 mb-1">{author?.name} <span className="font-normal text-slate-400 text-xs ml-2">{new Date(comment.timestamp).toLocaleTimeString()}</span></p>
                            <p className="text-slate-600">{comment.content}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {selectedTask.attachments && selectedTask.attachments.length > 0 && (
                    <div className="mb-4">
                      <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Attachments</h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedTask.attachments.map((att, i) => (
                          <div key={i} className="flex items-center gap-2 bg-slate-100 border border-slate-200 rounded-lg px-3 py-1.5 text-sm">
                            <Paperclip className="w-4 h-4 text-slate-500" />
                            <span className="text-slate-700 max-w-[150px] truncate">{att}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2 mb-4">
                     <label className="cursor-pointer">
                       <input type="file" className="hidden" onChange={(e) => { 
                         if(e.target.files?.length) {
                           const fileName = e.target.files[0].name;
                           updateTaskMutation.mutate({ taskId: selectedTask.id, updates: { attachments: [...(selectedTask.attachments || []), fileName] } });
                           toast.success(`Attached ${fileName}`);
                         }
                       }} />
                       <div className="inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950 disabled:pointer-events-none disabled:opacity-50 border border-slate-200 bg-white shadow-sm hover:bg-slate-100 hover:text-slate-900 h-8 rounded-xl px-3 border-dashed">
                          <Paperclip className="w-4 h-4 mr-1" /> Attach File
                       </div>
                     </label>
                     <label className="cursor-pointer">
                       <input type="file" accept="image/*" className="hidden" onChange={(e) => { 
                         if(e.target.files?.length) {
                           const fileName = e.target.files[0].name;
                           updateTaskMutation.mutate({ taskId: selectedTask.id, updates: { attachments: [...(selectedTask.attachments || []), fileName] } });
                           toast.success(`Attached ${fileName}`);
                         }
                       }} />
                       <div className="inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950 disabled:pointer-events-none disabled:opacity-50 border border-slate-200 bg-white shadow-sm hover:bg-slate-100 hover:text-slate-900 h-8 rounded-xl px-3 border-dashed">
                          <ImageIcon className="w-4 h-4 mr-1" /> Add Image
                       </div>
                     </label>
                  </div>

                  <div className="relative flex gap-2">
                    {showMentions && (
                      <div className="absolute bottom-full left-0 mb-1 bg-white border border-slate-200 shadow-xl rounded-xl w-64 max-h-48 overflow-y-auto z-50">
                        {users?.filter(u => u.name.toLowerCase().includes(mentionFilter)).map(u => (
                          <div 
                            key={u.id} 
                            className="p-2 hover:bg-slate-50 cursor-pointer flex items-center gap-2 text-sm"
                            onClick={() => insertMention(u.name, u.id)}
                          >
                            <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-700 text-xs shrink-0">{u.name.charAt(0)}</div>
                            <span>{u.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <input 
                      value={commentText}
                      onChange={handleCommentChange}
                      onKeyDown={(e) => e.key === 'Enter' && handlePostComment()}
                      type="text" 
                      placeholder="Write a comment... (use @ to tag)" 
                      className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
                    />
                    <Button onClick={handlePostComment} className="bg-blue-600 rounded-xl hover:bg-blue-700">Post</Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Create Task Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl border border-slate-200 relative"
            >
              <h2 className="text-2xl font-bold text-slate-800 mb-4">Create New Task for {project.name}</h2>
              <form onSubmit={handleCreateTask} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-700">Task Name</label>
                  <Input name="name" required className="mt-1 bg-slate-50 rounded-xl" placeholder="e.g. Design Dashboard" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Description</label>
                  <Input name="description" required className="mt-1 bg-slate-50 rounded-xl" placeholder="Detailed description..." />
                </div>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="text-sm font-medium text-slate-700">Assignee</label>
                    <select name="assignee" required className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                      {users?.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium text-slate-700">Start Date</label>
                    <Input name="startDate" type="date" required className="mt-1 bg-slate-50 rounded-xl" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700">End Date</label>
                    <Input name="endDate" type="date" required className="mt-1 bg-slate-50 rounded-xl" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700">Weight (1-10)</label>
                    <Input name="weight" type="number" min="1" max="10" required className="mt-1 bg-slate-50 rounded-xl" defaultValue={3} />
                  </div>
                </div>
                <div className="flex gap-3 mt-8 pt-4">
                  <Button type="button" variant="outline" className="flex-1 rounded-xl" onClick={() => setShowCreateModal(false)}>Cancel</Button>
                  <Button type="submit" disabled={createTaskMutation.isPending} className="flex-1 bg-blue-600 hover:bg-blue-700 rounded-xl">
                    {createTaskMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Task'}
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}
