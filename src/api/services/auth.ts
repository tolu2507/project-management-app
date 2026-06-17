import { User } from '@/types';
import { delay } from '../mocks/delay';
import { useDbStore } from '@/store/dbStore';

export const loginMock = async (email: string, password: string): Promise<User> => {
  await delay(800);
  
  if (password !== 'password') {
    throw new Error('Invalid password (use "password")');
  }

  const users = useDbStore.getState().users;
  const user = users.find(u => u.email === email);
  
  if (!user) {
    throw new Error('User not found');
  }

  return user;
};
