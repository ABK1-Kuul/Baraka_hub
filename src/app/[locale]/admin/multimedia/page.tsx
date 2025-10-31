import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { unstable_setRequestLocale } from "next-intl/server";

export default function AdminMultimediaPage({params: {locale}}: {params: {locale: string}}) {
  unstable_setRequestLocale(locale);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manage Multimedia</CardTitle>
      </CardHeader>
    </Card>
  );
}
