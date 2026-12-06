import type { Metadata } from 'next';
import { AdminDashboardClient } from '@/components/AdminDashboardClient';

export const metadata: Metadata = {
  title: 'Agent Dashboard',
  description: 'Private property, enquiry, and inspection management workspace for Haven Property.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
