import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, Project, Task, TaskStatus } from '@/types';

// Extended Types for V4
export interface Message {
  id: string;
  channelId?: string;
  recipientId?: string;
  senderId: string;
  content: string;
  timestamp: string;
}

export interface Channel {
  id: string;
  name: string;
}

export interface Comment {
  id: string;
  taskId: string;
  authorId: string;
  content: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  read: boolean;
  timestamp: string;
  link?: string;
}

interface DbState {
  users: User[];
  projects: Project[];
  tasks: Task[];
  channels: Channel[];
  messages: Message[];
  comments: Comment[];
  notifications: Notification[];
  
  // Mutations
  addUser: (user: User) => void;
  addProject: (project: Project) => void;
  addTask: (task: Task) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  addChannel: (channel: Channel) => void;
  addMessage: (message: Message) => void;
  addComment: (comment: Comment) => void;
  addNotification: (notification: Notification) => void;
  markNotificationsRead: (userId: string) => void;
}

// Initial Data Seed
const initialUsers: User[] = [
  { id: '1', name: 'Alice Admin', email: 'admin@example.com', role: 'Admin' },
  { id: '2', name: 'Bob Manager', email: 'manager@example.com', role: 'Project Manager' },
  { id: '3', name: 'Charlie Dev', email: 'charlie@example.com', role: 'Team Member' },
  { id: '4', name: 'Diana Design', email: 'diana@example.com', role: 'Team Member' },
];

const initialProjects: Project[] = [
  { id: 'p1', name: 'Website Redesign', description: 'Overhaul of the corporate website.', startDate: '2026-06-01', endDate: '2026-08-01', status: 'Active', percentageComplete: 35, assignedTeamMembers: ['2', '3', '4'] },
  { id: 'p2', name: 'Mobile App Launch', description: 'Release v1.0 of the iOS application.', startDate: '2026-05-01', endDate: '2026-07-15', status: 'Completed', percentageComplete: 100, assignedTeamMembers: ['2', '3'] },
];

const initialTasks: Task[] = [
  { id: 't1', projectId: 'p1', name: 'Design System', description: 'Create the core design tokens and components.', startDate: '2026-06-01', endDate: '2026-06-15', status: 'Completed', assignedTo: ['4'], weight: 4, percentageComplete: 100 },
  { id: 't2', projectId: 'p1', name: 'Frontend Implementation', description: 'Convert designs to React components.', startDate: '2026-06-16', endDate: '2026-07-10', status: 'In Progress', assignedTo: ['3'], weight: 5, percentageComplete: 20 },
  { id: 't3', projectId: 'p1', name: 'Backend API Docs', description: 'Document the new REST endpoints.', startDate: '2026-06-05', endDate: '2026-06-12', status: 'Not Started', assignedTo: ['2'], weight: 3, percentageComplete: 0 },
];

const initialChannels: Channel[] = [
  { id: 'c1', name: 'general' },
  { id: 'c2', name: 'design-system' },
];

const initialMessages: Message[] = [
  { id: 'm1', channelId: 'c1', senderId: '1', content: "Hey team, let's make sure we hit our milestone targets for the Mobile App launch today!", timestamp: new Date(Date.now() - 3600000).toISOString() },
  { id: 'm2', channelId: 'c1', senderId: '3', content: "On it. I'm finishing up the dynamic routing right now.", timestamp: new Date(Date.now() - 3500000).toISOString() },
];

export const useDbStore = create<DbState>()(
  persist(
    (set) => ({
      users: initialUsers,
      projects: initialProjects,
      tasks: initialTasks,
      channels: initialChannels,
      messages: initialMessages,
      comments: [],
      notifications: [],

      addUser: (user) => set((state) => ({ users: [...state.users, user] })),
      addProject: (project) => set((state) => ({ projects: [...state.projects, project] })),
      addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
      updateTask: (taskId, updates) => set((state) => ({
        tasks: state.tasks.map(t => t.id === taskId ? { ...t, ...updates } : t)
      })),
      addChannel: (channel) => set((state) => ({ channels: [...state.channels, channel] })),
      addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
      addComment: (comment) => set((state) => ({ comments: [...state.comments, comment] })),
      addNotification: (notification) => set((state) => ({ notifications: [notification, ...state.notifications] })),
      markNotificationsRead: (userId) => set((state) => ({
        notifications: state.notifications.map(n => n.userId === userId ? { ...n, read: true } : n)
      })),
    }),
    {
      name: 'project-pro-db', // unique name for localStorage key
    }
  )
);
