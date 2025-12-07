// This page is now handled by middleware, but we'll keep a simple loader as a fallback.
import { Loader2 } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex h-screen items-center justify-center">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
    </div>
  );
}
