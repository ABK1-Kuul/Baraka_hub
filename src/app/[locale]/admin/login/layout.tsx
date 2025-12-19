import { unstable_setRequestLocale } from "next-intl/server";

export default function AdminLoginLayout({
  children,
  params: { locale }
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  unstable_setRequestLocale(locale);
  
  // This layout bypasses the admin layout wrapper
  // The login page should render without the admin sidebar
  return <>{children}</>;
}

