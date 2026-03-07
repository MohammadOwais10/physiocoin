
import type { Metadata } from 'next';
import TopBar from '@/components/sidebar/header';
import DashboardCom from './DashboardCom';

export const metadata: Metadata = {
  title: 'Physio Coin Dashboard | Physio Coin Dashboard',
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dashboardbg">
      <TopBar />
      <DashboardCom>{children}</DashboardCom>
    </div>
  );
}