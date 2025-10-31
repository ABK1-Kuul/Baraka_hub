import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { BookOpen, Archive, Calendar, Clapperboard, MessageSquareQuote } from 'lucide-react';

export default async function AdminDashboardPage({params: {locale}}: {params: {locale: string}}) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations('AdminPage');

  const stats = [
    { title: t('stats.archiveItems'), value: '6', icon: <Archive className="w-6 h-6 text-muted-foreground" /> },
    { title: t('stats.educationTopics'), value: '6', icon: <BookOpen className="w-6 h-6 text-muted-foreground" /> },
    { title: t('stats.communityEvents'), value: '4', icon: <Calendar className="w-6 h-6 text-muted-foreground" /> },
    { title: t('stats.multimediaEntries'), value: '4', icon: <Clapperboard className="w-6 h-6 text-muted-foreground" /> },
    { title: t('stats.inquiries'), value: '0', icon: <MessageSquareQuote className="w-6 h-6 text-muted-foreground" /> },
  ];

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">{t('title')}</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => (
            <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                        {stat.title}
                    </CardTitle>
                    {stat.icon}
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                </CardContent>
            </Card>
        ))}
      </div>
       <Card>
        <CardHeader>
          <CardTitle>{t('welcome.title')}</CardTitle>
          <CardDescription>{t('welcome.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <p>{t('welcome.content')}</p>
        </CardContent>
      </Card>
    </div>
  );
}
