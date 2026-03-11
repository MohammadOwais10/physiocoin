import AdminUserDetailView from '@/components/admin/AdminUserDetailView';

export const metadata = { title: 'User Detail | Admin' };

export default async function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminUserDetailView userId={id} />;
}
