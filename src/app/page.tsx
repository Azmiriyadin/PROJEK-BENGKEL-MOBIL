import { redirect } from 'next/navigation';

// This page now simply redirects everyone to the dashboard.
export default function Home() {
  redirect('/dashboard');
}
