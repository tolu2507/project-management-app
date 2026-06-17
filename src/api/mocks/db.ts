import { User, Project, Task, PerformanceMetrics } from '@/types';

export const mockUsers: User[] = [
  { id: '1', name: 'Alice Admin', email: 'admin@example.com', role: 'Admin' },
  { id: '2', name: 'Bob Manager', email: 'manager@example.com', role: 'Project Manager' },
  { id: '3', name: 'Charlie Dev', email: 'charlie@example.com', role: 'Team Member' },
  { id: '4', name: 'Diana Design', email: 'diana@example.com', role: 'Team Member' },
];

export let mockProjects: Project[] = [
  {
    id: 'p1',
    name: 'Website Redesign',
    description: 'Overhaul of the corporate website.',
    startDate: '2026-06-01',
    endDate: '2026-08-01',
    status: 'Active',
    percentageComplete: 35,
    assignedTeamMembers: ['2', '3', '4'],
  },
  {
    id: 'p2',
    name: 'Mobile App Launch',
    description: 'Release v1.0 of the iOS application.',
    startDate: '2026-05-01',
    endDate: '2026-07-15',
    status: 'Completed',
    percentageComplete: 100,
    assignedTeamMembers: ['2', '3'],
  },
];

export let mockTasks: Task[] = [
  {
    id: 't1',
    projectId: 'p1',
    name: 'Design System',
    description: 'Create the core design tokens and components.',
    startDate: '2026-06-01',
    endDate: '2026-06-15',
    status: 'Completed',
    assignedTo: ['4'],
    weight: 4,
    percentageComplete: 100,
  },
  {
    id: 't2',
    projectId: 'p1',
    name: 'Frontend Implementation',
    description: 'Convert designs to React components.',
    startDate: '2026-06-16',
    endDate: '2026-07-10',
    status: 'In Progress',
    assignedTo: ['3'],
    weight: 5,
    percentageComplete: 20,
  },
  {
    id: 't3',
    projectId: 'p1',
    name: 'Backend API Docs',
    description: 'Document the new REST endpoints.',
    startDate: '2026-06-05',
    endDate: '2026-06-12', // Notice this is overdue (since current date is 06-16)
    status: 'Not Started',
    assignedTo: ['2'],
    weight: 3,
    percentageComplete: 0,
  },
];

export const mockPerformance: PerformanceMetrics = {
  tasksCompleted: 45,
  averageScore: 4.2,
  efficiency: 92,
  onTimeDelivery: 88,
};
