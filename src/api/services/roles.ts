import { Role } from '@/types';
import { delay } from '../mocks/delay';
import { useDbStore } from '@/store/dbStore';

export const getRolesMock = async (): Promise<Role[]> => {
  await delay(400);
  return useDbStore.getState().roles;
};

export const addRoleMock = async (role: Role): Promise<Role> => {
  await delay(600);
  useDbStore.getState().addRole(role);
  return role;
};
