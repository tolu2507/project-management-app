'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getTasksMock, updateTaskStatusMock, createTaskMock } from '@/api/services/tasks';
import { getUsersMock } from '@/api/services/users';
import { getProjectsMock } from '@/api/services/projects';
import { Task } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { useDbStore } from '@/store/dbStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Plus, GripVertical, MessageSquare, Paperclip, X, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TasksBoard() {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuthStore();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
  const [commentText, setCommentText] = useState('');
  
  const [showMentions, setShowMentions] = useState(false);
  const [mentionFilter, setMentionFilter] = useState('');

  // Queries
  const { data: tasks, isLoading: tasksLoading } = useQuery({ queryKey: ['tasks'], queryFn: getTasksMock });
  const { data: users, isLoading: usersLoading } = useQuery({ queryKey: ['users'], queryFn: getUsersMock });
  const { data: projects, isLoading: projectsLoading } = useQuery({ queryKey: ['projects'], queryFn: getProjectsMock });
  
  const comments = useDbStore(state => state.comments);
  const addComment = useDbStore(state => state.addComment);
  const addNotification = useDbStore(state => state.addNotification);

  // Mutations
  const updateStatusMutation = useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: Task['status'] }) =>
      updateTaskStatusMock(taskId, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });

  const createTaskMutation = useMutation({
    mutationFn: createTaskMock,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setShowCreateModal(false);
    },
  });

  if (tasksLoading || usersLoading || projectsLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>;
  }

  const filteredTasks = tasks?.filter(task => {
    // Role filter: Admin and PM see all, others see assigned
    const isAdminOrPM = currentUser?.role === 'Admin' || currentUser?.role === 'Project Manager';
    const isAssignedToMe = task.assignedTo.includes(currentUser?.id || '');
    if (!isAdminOrPM && !isAssignedToMe) return false;

    // Project filter
    if (selectedProjectId !== 'all' && task.projectId !== selectedProjectId) return false;

    return true;
  }) || [];

  const columns: Task['status'][] = ['Not Started', 'In Progress', 'Blocked', 'Completed'];

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDrop = (e: React.DragEvent, status: Task['status']) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) updateStatusMutation.mutate({ taskId, status });
  };

  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  const handleCreateTask = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newTask: Task = {
      id: `t${Date.now()}`,
      projectId: formData.get('projectId') as string,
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
    
    // Notify task assignees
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

    // Notify mentioned users who aren't assignees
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

    setCommentText('');
    setShowMentions(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white border border-slate-200 p-6 rounded-2xl shadow-sm gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">Task Board</h1>
          <p className="text-slate-500 mt-1">Drag and drop tasks or click for details.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <select 
            value={selectedProjectId} 
            onChange={e => setSelectedProjectId(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-48"
          >
            <option value="all">All Projects</option>
            {projects?.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <Button onClick={() => setShowCreateModal(true)} className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md w-full sm:w-auto">
            <Plus className="w-4 h-4 mr-2" /> Create Task
          </Button>
        </div>
      </div>

      <div className="flex flex-nowrap md:grid md:grid-cols-4 gap-6 overflow-x-auto pb-4 items-start">
        {columns.map(status => {
          const columnTasks = filteredTasks.filter(t => t.status === status);
          return (
            <div 
              key={status} 
              onDrop={(e) => handleDrop(e, status)}
              onDragOver={handleDragOver}
              className="bg-slate-100 rounded-2xl p-4 border border-slate-200 flex flex-col min-h-[calc(100vh-280px)] w-[300px] md:w-auto shrink-0"
            >
              <div className="flex items-center justify-between mb-4 px-2">
                <h3 className="font-semibold text-slate-700">{status}</h3>
                <Badge variant="secondary" className="bg-white shadow-sm text-slate-600">{columnTasks.length}</Badge>
              </div>

              <div className="flex-1 space-y-3">
                {columnTasks.map(task => (
                  <motion.div
                    layoutId={`task-${task.id}`}
                    key={task.id}
                    draggable
                    onDragStart={(e: any) => handleDragStart(e, task.id)}
                    onClick={() => setSelectedTask(task)}
                    className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 cursor-pointer hover:shadow-md hover:border-blue-300 transition-all group"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <Badge variant="outline" className={`text-xs ${
                        task.weight >= 5 ? 'text-red-600 border-red-200 bg-red-50' : 
                        task.weight >= 3 ? 'text-orange-600 border-orange-200 bg-orange-50' : 
                        'text-green-600 border-green-200 bg-green-50'
                      }`}>
                        Weight: {task.weight}
                      </Badge>
                      <div className="flex items-center gap-1">
                        <select 
                          className="md:hidden text-[10px] bg-slate-50 border border-slate-200 rounded px-1 py-0.5 text-slate-600 focus:outline-none focus:border-blue-300"
                          value={task.status}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => {
                            e.stopPropagation();
                            updateStatusMutation.mutate({ taskId: task.id, status: e.target.value as Task['status'] });
                          }}
                        >
                          {columns.map(status => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                        <GripVertical className="w-4 h-4 text-slate-300 hidden md:block opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                    <h4 className="font-medium text-slate-800 text-sm mb-1">{task.name}</h4>
                    <p className="text-xs text-slate-500 line-clamp-2 mb-3">{task.description}</p>
                    <div className="flex justify-between items-center text-xs text-slate-400">
                      <div className="flex -space-x-2">
                        {task.assignedTo.map(id => {
                          const user = users?.find(u => u.id === id);
                          return (
                            <div title={user?.name} key={id} className="w-6 h-6 rounded-full bg-indigo-100 border-2 border-white flex items-center justify-center font-bold text-indigo-700 text-[10px]">
                              {user?.name.charAt(0) || 'U'}
                            </div>
                          );
                        })}
                      </div>
                      <span>{task.endDate}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          );
        })}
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
              layoutId={`task-${selectedTask.id}`}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 z-50 overflow-hidden flex flex-col max-h-[85vh]"
            >
              <div className="p-6 border-b border-slate-100/50 flex justify-between items-start bg-slate-50">
                <div>
                  <div className="mb-3 inline-flex items-center">
                    <select 
                      className="text-xs font-semibold bg-slate-900 text-white rounded-full px-3 py-1 border-0 focus:ring-2 focus:ring-slate-900 cursor-pointer appearance-none"
                      style={{ backgroundImage: 'none' }}
                      value={selectedTask.status}
                      onChange={(e) => {
                        const newStatus = e.target.value as Task['status'];
                        updateStatusMutation.mutate({ taskId: selectedTask.id, status: newStatus });
                        setSelectedTask({ ...selectedTask, status: newStatus });
                      }}
                    >
                      {columns.map(status => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </div>
                  <h2 className="text-2xl font-bold text-slate-800">{selectedTask.name}</h2>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setSelectedTask(null)} className="rounded-full">
                  <X className="w-5 h-5" />
                </Button>
              </div>
              
              <div className="p-6 overflow-y-auto flex-1 space-y-8 bg-white">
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
                          <div key={id} className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 shadow-sm">
                            <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-700 text-xs">{user?.name.charAt(0)}</div>
                            <span className="text-sm font-medium">{user?.name}</span>
                          </div>
                        );
                      })}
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
                          <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl rounded-tl-none shadow-sm text-sm w-full">
                            <p className="font-semibold text-slate-800 mb-1">{author?.name} <span className="font-normal text-slate-400 text-xs ml-2">{new Date(comment.timestamp).toLocaleTimeString()}</span></p>
                            <p className="text-slate-600">{comment.content}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <div className="flex items-center gap-2 mb-4">
                     <Button variant="outline" size="sm" className="rounded-xl border-dashed">
                        <Paperclip className="w-4 h-4 mr-1" /> Attach File
                     </Button>
                     <Button variant="outline" size="sm" className="rounded-xl border-dashed">
                        <ImageIcon className="w-4 h-4 mr-1" /> Add Image
                     </Button>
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
              className="bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl border border-slate-200"
            >
              <h2 className="text-2xl font-bold text-slate-800 mb-4">Create New Task</h2>
              <form onSubmit={handleCreateTask} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-700">Task Name</label>
                  <Input name="name" required className="mt-1 bg-slate-50 rounded-xl" placeholder="e.g. Design Dashboard" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Description</label>
                  <Input name="description" required className="mt-1 bg-slate-50 rounded-xl" placeholder="Detailed description..." />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-slate-700">Project</label>
                    <select name="projectId" required className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                      {projects?.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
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

    </div>
  );
}
