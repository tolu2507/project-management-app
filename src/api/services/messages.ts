import { delay } from '../mocks/delay';
import { useDbStore, Message, Channel } from '@/store/dbStore';

export const getMessagesMock = async (channelId?: string): Promise<Message[]> => {
  await delay(300);
  const messages = useDbStore.getState().messages;
  if (channelId) return messages.filter(m => m.channelId === channelId);
  return messages;
};

export const sendMessageMock = async (message: Message): Promise<Message> => {
  await delay(400);
  useDbStore.getState().addMessage(message);
  return message;
};

export const getChannelsMock = async (): Promise<Channel[]> => {
  await delay(200);
  return useDbStore.getState().channels;
};

export const createChannelMock = async (channel: Channel): Promise<Channel> => {
  await delay(500);
  useDbStore.getState().addChannel(channel);
  return channel;
};
