import { Task, TaskStatus } from '@/types';
import { delay } from '../mocks/delay';
import { useDbStore } from '@/store/dbStore';

export const getProjectTasksMock = async (projectId: string): Promise<Task[]> => {
  await delay(500);
  return useDbStore.getState().tasks.filter(t => t.projectId === projectId);
};

export const getTasksMock = async (): Promise<Task[]> => {
  await delay(500);
  return useDbStore.getState().tasks;
};

export const updateTaskStatusMock = async (taskId: string, status: TaskStatus): Promise<Task> => {
  await delay(400);
  
  const state = useDbStore.getState();
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) throw new Error('Task not found');
  
  const updates: Partial<Task> = { status };
  if (status === 'Completed') updates.percentageComplete = 100;
  
  state.updateTask(taskId, updates);
  
  return { ...task, ...updates };
};

export const updateTaskMock = async (taskId: string, updates: Partial<Task>): Promise<Task> => {
  await delay(200);
  const state = useDbStore.getState();
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) throw new Error('Task not found');
  
  state.updateTask(taskId, updates);
  
  return { ...task, ...updates };
};

export const createTaskMock = async (task: Task): Promise<Task> => {
  await delay(600);
  useDbStore.getState().addTask(task);
  return task;
};
