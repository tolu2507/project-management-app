import { delay } from '../mocks/delay';

export const uploadFileMock = async (file: File): Promise<{ url: string, filename: string }> => {
  await delay(1000);
  // Mocking file upload and returning a fake URL
  return {
    url: `https://fake-s3-bucket.example.com/uploads/${Date.now()}-${file.name}`,
    filename: file.name
  };
};
