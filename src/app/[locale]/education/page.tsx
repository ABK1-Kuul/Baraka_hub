import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from '@/navigation';
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';

const topicKeys = ['QuranTafsir', 'Fiqh', 'Hadith', 'Khutbahs', 'Etiquette', 'Duas'];

export default async function EducationPage({params: {locale}}: {params: {locale: string}}) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations('EducationPage');

  const educationTopics = topicKeys.map(key => ({
    key: key,
    title: t(`topics.${key}.title`),
    description: t(`topics.${key}.description`),
    category: t(`topics.${key}.category`),
  }));

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-headline font-bold text-accent">{t('title')}</h1>
        <p className="mt-4 text-lg text-foreground/80 max-w-2xl mx-auto">
          {t('description')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {educationTopics.map((topic) => (
          <Card key={topic.key} className="flex flex-col justify-between transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1 bg-card">
            <CardHeader>
              <CardDescription className="text-primary font-semibold mb-2">{topic.category}</CardDescription>
              <CardTitle className="font-headline text-2xl text-accent">{topic.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground/70 mb-6">{topic.description}</p>
              <Button asChild variant="link" className="p-0 text-accent hover:text-primary">
                <Link href="#">{t('readMore')}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
