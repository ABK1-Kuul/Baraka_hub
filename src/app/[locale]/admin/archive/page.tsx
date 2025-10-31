import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { unstable_setRequestLocale } from "next-intl/server";

export default function AdminArchivePage({params: {locale}}: {params: {locale: string}}) {
  unstable_setRequestLocale(locale);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manage Archive</CardTitle>
      </CardHeader>
    </Card>
  );
}
