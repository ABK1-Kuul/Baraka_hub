import { unstable_setRequestLocale } from "next-intl/server";
import AdminLayoutWrapper from "@/components/auth/admin-layout-wrapper";

export default function AdminLayout({
  children,
  params: { locale }
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  unstable_setRequestLocale(locale);

  return (
    <AdminLayoutWrapper>
      {children}
    </AdminLayoutWrapper>
  );
}
