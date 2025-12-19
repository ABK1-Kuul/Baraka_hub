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
    <div className="container mx-auto px-4 py-12 md:py-16">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-headline font-bold text-accent mb-4">
          {t('title')}
        </h1>
        <p className="mt-4 text-lg md:text-xl text-foreground/80 max-w-3xl mx-auto leading-relaxed">
          {t('description')}
        </p>
        <div className="w-24 h-1 bg-primary mx-auto mt-6 rounded-full"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
        {educationTopics.map((topic, index) => (
          <Card 
            key={topic.key} 
            className="flex flex-col justify-between transition-all duration-500 ease-in-out hover:shadow-2xl hover:-translate-y-2 bg-gradient-to-br from-card to-card/80 border border-accent/20 hover:border-primary/50 group"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <CardHeader className="pb-4">
              <CardDescription className="text-primary font-semibold mb-3 text-sm uppercase tracking-wide">
                {topic.category}
              </CardDescription>
              <CardTitle className="font-headline text-2xl text-accent group-hover:text-primary transition-colors">
                {topic.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col justify-between flex-grow">
              <p className="text-foreground/70 mb-6 leading-relaxed group-hover:text-foreground/90 transition-colors">
                {topic.description}
              </p>
              <Button 
                asChild 
                variant="link" 
                className="p-0 text-accent hover:text-primary self-start transition-all group-hover:translate-x-1"
              >
                <Link href="#" className="flex items-center gap-2">
                  {t('readMore')}
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
