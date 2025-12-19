import { unstable_setRequestLocale } from 'next-intl/server';
import AdminDashboardPage from '@/components/admin/admin-dashboard';

type AdminPageProps = {
  params: { locale: string };
};

export default async function AdminPage({ params: { locale } }: AdminPageProps) {
  unstable_setRequestLocale(locale);

  return <AdminDashboardPage />;
}
