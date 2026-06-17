import { delay } from '../mocks/delay';

export const sendPushNotificationMock = async (userId: string, title: string, body: string): Promise<{ success: boolean }> => {
  await delay(400);
  // Mock sending push notification to a specific user
  console.log(`Push notification sent to user ${userId}: ${title} - ${body}`);
  return { success: true };
};
