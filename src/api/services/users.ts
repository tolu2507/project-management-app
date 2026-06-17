import { User } from '@/types';
import { delay } from '../mocks/delay';
import { useDbStore } from '@/store/dbStore';

export const getUsersMock = async (): Promise<User[]> => {
  await delay(400);
  return useDbStore.getState().users;
};

export const addUserMock = async (user: User): Promise<User> => {
  await delay(600);
  useDbStore.getState().addUser(user);
  return user;
};
