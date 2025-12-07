import Link from 'next/link';
import { Settings } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-white/10">
      <div className="container flex flex-col items-center justify-between gap-4 py-10 md:h-24 md:flex-row md:py-0">
        <div className="flex flex-col items-center gap-4 px-8 md:flex-row md:gap-2 md:px-0">
          <Settings className="h-6 w-6 text-primary hidden md:block" />
          <p className="text-center text-sm leading-loose text-gray-400 md:text-left">
            Built by{' '}
            <a
              href="https://firebase.google.com/docs/studio"
              target="_blank"
              rel="noreferrer"
              className="font-medium underline underline-offset-4 hover:text-white"
            >
              Firebase Studio
            </a>
            .
          </p>
        </div>
        <p className="text-center text-sm text-gray-400">
          © {new Date().getFullYear()} Gaspol Garage. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
