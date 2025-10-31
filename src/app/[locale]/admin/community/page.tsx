import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { unstable_setRequestLocale } from "next-intl/server";

export default function AdminCommunityPage({params: {locale}}: {params: {locale: string}}) {
  unstable_setRequestLocale(locale);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manage Community</CardTitle>
      </CardHeader>
    </Card>
  );
}
