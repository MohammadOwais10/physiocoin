import type { Metadata } from 'next';
import AdminGuard from '@/components/admin/AdminGuard';
import AdminCom from './AdminCom';

export const metadata: Metadata = { title: 'Admin | Physio Coin' };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <div className="dashboardbg">
        <AdminCom>{children}</AdminCom>
      </div>
    </AdminGuard>
  );
}
