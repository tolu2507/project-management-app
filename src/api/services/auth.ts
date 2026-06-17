import { User } from '@/types';
import { delay } from '../mocks/delay';
import { useDbStore } from '@/store/dbStore';

export const loginMock = async (email: string, password: string): Promise<{ user: User, token: string }> => {
  await delay(800);
  
  if (password !== 'password') {
    throw new Error('Invalid password (use "password")');
  }

  const users = useDbStore.getState().users;
  const user = users.find(u => u.email === email);
  
  if (!user) {
    throw new Error('User not found');
  }

  return { user, token: `mock-jwt-token-${user.id}` };
};

export const signupMock = async (name: string, email: string, password: string, role: string): Promise<{ user: User, token: string }> => {
  await delay(800);
  
  const users = useDbStore.getState().users;
  if (users.find(u => u.email === email)) {
    throw new Error('Email already in use');
  }

  const newUser: User = {
    id: `u${Date.now()}`,
    name,
    email,
    role,
  };

  useDbStore.getState().addUser(newUser);

  return { user: newUser, token: `mock-jwt-token-${newUser.id}` };
};

export const forgotPasswordMock = async (email: string): Promise<{ message: string }> => {
  await delay(600);
  const users = useDbStore.getState().users;
  if (!users.find(u => u.email === email)) {
    // For security, usually don't reveal if user doesn't exist, but we mock success
  }
  return { message: 'Password reset link sent to your email.' };
};

export const resetPasswordMock = async (password: string, token: string): Promise<{ message: string }> => {
  await delay(600);
  if (!token) throw new Error('Invalid or expired token');
  return { message: 'Password has been successfully reset.' };
};
