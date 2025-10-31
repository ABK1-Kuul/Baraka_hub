import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { unstable_setRequestLocale } from "next-intl/server";

export default function AdminInquiriesPage({params: {locale}}: {params: {locale: string}}) {
  unstable_setRequestLocale(locale);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manage Inquiries</CardTitle>
      </CardHeader>
    </Card>
  );
}
