import type { ReactNode } from 'react';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import { DashboardNav } from '@/components/dashboard/nav';
import { Header } from '@/components/dashboard/header';

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  // Logic to check for Supabase session is removed to disable login.
  // const cookieStore = cookies()
  // ... (Supabase code removed)
  // if (!user) { redirect('/login'); }

  return (
    <SidebarProvider>
      <Sidebar>
        <DashboardNav />
      </Sidebar>
      <SidebarInset>
        <Header user={null} />
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
