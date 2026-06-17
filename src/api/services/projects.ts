import { Project } from '@/types';
import { delay } from '../mocks/delay';
import { useDbStore } from '@/store/dbStore';

export const getProjectsMock = async (): Promise<Project[]> => {
  await delay(500);
  return useDbStore.getState().projects;
};

export const getProjectMock = async (id: string): Promise<Project> => {
  await delay(300);
  const project = useDbStore.getState().projects.find(p => p.id === id);
  if (!project) throw new Error('Project not found');
  return project;
};

export const createProjectMock = async (project: Project): Promise<Project> => {
  await delay(600);
  useDbStore.getState().addProject(project);
  return project;
};
