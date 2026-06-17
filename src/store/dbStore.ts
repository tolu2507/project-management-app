import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, Project, Task, TaskStatus, Role } from '@/types';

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

export interface Asset {
  id: string;
  name: string;
  type: string;
  size: string;
  date: string;
  project: string;
  url: string;
  author: string;
}

export interface TimeEntry {
  id: string;
  userId: string;
  taskId: string;
  duration: number; // in seconds
  date: string;
  status: 'Pending' | 'Billed' | 'Non-billable';
}

interface DbState {
  users: User[];
  roles: Role[];
  projects: Project[];
  tasks: Task[];
  channels: Channel[];
  messages: Message[];
  comments: Comment[];
  notifications: Notification[];
  assets: Asset[];
  timeEntries: TimeEntry[];
  
  // Mutations
  addUser: (user: User) => void;
  addRole: (role: Role) => void;
  addProject: (project: Project) => void;
  addTask: (task: Task) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  addChannel: (channel: Channel) => void;
  addMessage: (message: Message) => void;
  addComment: (comment: Comment) => void;
  addNotification: (notification: Notification) => void;
  markNotificationsRead: (userId: string) => void;
  addAsset: (asset: Asset) => void;
  deleteAsset: (id: string) => void;
  addTimeEntry: (entry: TimeEntry) => void;
}

// Initial Data Seed
const initialUsers: User[] = [
  { id: '1', name: 'Alice Admin', email: 'admin@example.com', role: 'Admin' },
  { id: '2', name: 'Bob Manager', email: 'manager@example.com', role: 'Project Manager' },
  { id: '3', name: 'Charlie Dev', email: 'charlie@example.com', role: 'Team Member' },
  { id: '4', name: 'Diana Design', email: 'diana@example.com', role: 'Team Member' },
];

const initialRoles: Role[] = [
  { id: 'r1', name: 'Admin', permissions: ['all'] },
  { id: 'r2', name: 'Project Manager', permissions: ['manage_projects', 'manage_tasks'] },
  { id: 'r3', name: 'Team Member', permissions: ['view_projects', 'manage_own_tasks'] },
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

const initialAssets: Asset[] = [
  { id: 'a1', name: 'Q3_Financial_Report.pdf', type: 'pdf', size: '2.4 MB', date: 'Oct 24, 2026', project: 'Operations', url: '', author: 'Alice Admin' },
  { id: 'a2', name: 'Homepage_Hero_V2.png', type: 'image', size: '4.1 MB', date: 'Oct 23, 2026', project: 'Website Redesign', url: '', author: 'Diana Design' },
  { id: 'a3', name: 'Client_Meeting_Recording.mp4', type: 'video', size: '145 MB', date: 'Oct 22, 2026', project: 'Mobile App Launch', url: '', author: 'Bob Manager' },
  { id: 'a4', name: 'Sprint_Planning.xlsx', type: 'spreadsheet', size: '1.2 MB', date: 'Oct 20, 2026', project: 'Internal', url: '', author: 'Charlie Dev' },
  { id: 'a5', name: 'Brand_Guidelines.pdf', type: 'pdf', size: '8.4 MB', date: 'Oct 18, 2026', project: 'Marketing', url: '', author: 'Alice Admin' },
  { id: 'a6', name: 'App_Screenshots.zip', type: 'archive', size: '24 MB', date: 'Oct 15, 2026', project: 'Mobile App Launch', url: '', author: 'Diana Design' },
];

const initialTimeEntries: TimeEntry[] = [
  { id: 'te1', userId: '1', taskId: 't2', duration: 13500, date: new Date().toISOString().split('T')[0], status: 'Billed' },
  { id: 'te2', userId: '1', taskId: 't3', duration: 5400, date: new Date().toISOString().split('T')[0], status: 'Pending' },
  { id: 'te3', userId: '1', taskId: 't1', duration: 18900, date: new Date(Date.now() - 86400000).toISOString().split('T')[0], status: 'Billed' },
];

export const useDbStore = create<DbState>()(
  persist(
    (set) => ({
      users: initialUsers,
      roles: initialRoles,
      projects: initialProjects,
      tasks: initialTasks,
      channels: initialChannels,
      messages: initialMessages,
      comments: [],
      notifications: [],
      assets: initialAssets,
      timeEntries: initialTimeEntries,

      addUser: (user) => set((state) => ({ users: [...state.users, user] })),
      addRole: (role) => set((state) => ({ roles: [...state.roles, role] })),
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
      addAsset: (asset) => set((state) => ({ assets: [asset, ...state.assets] })),
      deleteAsset: (id) => set((state) => ({ assets: state.assets.filter(a => a.id !== id) })),
      addTimeEntry: (entry) => set((state) => ({ timeEntries: [entry, ...state.timeEntries] })),
    }),
    {
      name: 'project-pro-db', // unique name for localStorage key
    }
  )
);
