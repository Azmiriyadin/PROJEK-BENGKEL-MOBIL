'use client';

import Link from 'next/link';
import { Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-black/80 backdrop-blur-sm">
      <div className="container flex h-16 items-center">
        <Link href="/landingpage" className="mr-6 flex items-center space-x-2">
          <Settings className="h-6 w-6 text-primary animate-spin-slow" />
          <span className="font-bold inline-block font-headline text-lg">
            Gaspol Garage
          </span>
        </Link>
        <div className="flex flex-1 items-center justify-end space-x-2">
          <nav className="flex items-center">
            <Button asChild className='bg-white text-black hover:bg-white/90'>
              <Link href="/dashboard">Go To Dashboard</Link>
            </Button>
          </nav>
        </div>
      </div>
    </header>
  );
}
