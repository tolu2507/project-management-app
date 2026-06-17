export interface Role {
  id: string;
  name: string;
  permissions?: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

export type ProjectStatus = 'Active' | 'Completed' | 'On-hold';

export interface Project {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  status: ProjectStatus;
  percentageComplete: number;
  assignedTeamMembers: string[]; // User IDs
}

export type TaskStatus = 'Not Started' | 'In Progress' | 'Blocked' | 'Completed';

export interface Task {
  id: string;
  projectId: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  status: TaskStatus;
  assignedTo: string[]; // User IDs
  weight: number; // 1-5 for scoring performance
  percentageComplete: number;
  attachments?: string[];
}

export interface PerformanceMetrics {
  tasksCompleted: number;
  averageScore: number;
  efficiency: number; // percentage
  onTimeDelivery: number; // percentage
}
