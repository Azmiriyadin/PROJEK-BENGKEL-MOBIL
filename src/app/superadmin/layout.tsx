import DashboardLayout from '@/app/dashboard/layout';
import type { ReactNode } from 'react';

export default function SuperAdminLayout({ children }: { children: ReactNode }) {
  // This layout wraps the superadmin page with the main dashboard layout
  // to ensure consistent navigation (sidebar and header).
  return <DashboardLayout>{children}</DashboardLayout>;
}
