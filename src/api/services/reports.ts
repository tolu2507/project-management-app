import { PerformanceMetrics } from '@/types';
import { delay } from '../mocks/delay';
import { useDbStore } from '@/store/dbStore';

export const getPerformanceMetricsMock = async (): Promise<PerformanceMetrics & { historicalTrends: { month: string, efficiency: number }[] }> => {
  await delay(700);
  const tasks = useDbStore.getState().tasks;
  
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'Completed').length;
  const efficiency = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const onTimeDelivery = totalTasks > 0 ? Math.round(((completedTasks) / totalTasks) * 100) : 0; // naive mock
  
  const totalWeight = tasks.reduce((sum, t) => sum + (t.weight || 0), 0);
  const averageScore = totalTasks > 0 ? Number((totalWeight / totalTasks).toFixed(1)) : 0;

  return {
    tasksCompleted: completedTasks,
    averageScore,
    efficiency,
    onTimeDelivery,
    historicalTrends: [
      { month: 'Jan', efficiency: 65 },
      { month: 'Feb', efficiency: 70 },
      { month: 'Mar', efficiency: 68 },
      { month: 'Apr', efficiency: 80 },
      { month: 'May', efficiency: 85 },
      { month: 'Jun', efficiency: efficiency || 90 },
    ]
  };
};
