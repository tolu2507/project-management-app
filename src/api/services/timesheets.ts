import { useDbStore, TimeEntry } from '@/store/dbStore';
import { delay } from '../mocks/delay';

export const getTimeEntriesMock = async (): Promise<TimeEntry[]> => {
  await delay(800);
  return useDbStore.getState().timeEntries;
};

export const addTimeEntryMock = async (
  userId: string,
  taskId: string,
  duration: number,
  status: 'Pending' | 'Billed' | 'Non-billable'
): Promise<TimeEntry> => {
  await delay(500);

  const newEntry: TimeEntry = {
    id: `te${Date.now()}`,
    userId,
    taskId,
    duration,
    date: new Date().toISOString().split('T')[0],
    status,
  };

  useDbStore.getState().addTimeEntry(newEntry);
  return newEntry;
};
