import { redirect } from 'next/navigation';

export default function Home() {
  // Redirect the root path to the dashboard.
  // The dashboard layout itself checks for authentication and will redirect to /login if not authenticated.
  redirect('/dashboard');
}
