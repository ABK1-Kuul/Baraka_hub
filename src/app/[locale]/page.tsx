import {Link} from '@/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Archive, BookOpen, Calendar, Clapperboard, MessageSquareQuote } from 'lucide-react';
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';

const featureCardKeys = ['archive', 'education', 'community', 'multimedia'];

export default async function Home({params: {locale}}: {params: {locale: string}}) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations('HomePage');
  
  const featureCards = [
    {
      key: 'archive',
      href: '/archive',
      icon: <Archive className="w-8 h-8" />,
      image: 'https://placehold.co/600x400.png',
      aiHint: 'ethiopian manuscript',
    },
    {
      key: 'education',
      href: '/education',
      icon: <BookOpen className="w-8 h-8" />,
      image: 'https://placehold.co/600x400.png',
      aiHint: 'quran open',
    },
    {
      key: 'community',
      href: '/community',
      icon: <Calendar className="w-8 h-8" />,
      image: 'https://placehold.co/600x400.png',
      aiHint: 'community gathering',
    },
    {
      key: 'multimedia',
      href: '/multimedia',
      icon: <Clapperboard className="w-8 h-8" />,
      image: 'https://placehold.co/600x400.png',
      aiHint: 'video production',
    },
  ];

  return (
    <div className="flex flex-col items-center">
      <section className="w-full py-20 md:py-32 bg-primary/10">
        <div className="container mx-auto text-center px-4">
          <h1 className="text-4xl md:text-6xl font-headline font-bold text-accent">{t('heroTitle')}</h1>
          <p className="mt-4 text-lg md:text-xl max-w-2xl mx-auto text-foreground/80">
            {t('heroSubtitle')}
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Link href="/archive">{t('exploreArchive')}</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-accent text-accent hover:bg-accent/10">
              <Link href="/education">{t('learnMore')}</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="w-full py-16 md:py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-headline font-bold text-center mb-12 text-accent">{t('featuresTitle')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {featureCards.map((feature) => (
              <Link href={feature.href} key={feature.key} className="block group">
                <Card className="h-full overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-2 border-transparent hover:border-primary bg-background/50">
                  <CardHeader>
                    <div className="relative h-40 w-full mb-4">
                      <Image src={feature.image} alt={t(`featureCards.${feature.key}.title`)} layout="fill" objectFit="cover" className="rounded-t-lg" data-ai-hint={feature.aiHint} />
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-primary">{feature.icon}</div>
                      <CardTitle className="font-headline text-2xl text-accent">{t(`featureCards.${feature.key}.title`)}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-foreground/70">{t(`featureCards.${feature.key}.description`)}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="w-full py-16 md:py-24 bg-primary/10">
        <div className="container mx-auto px-4">
          <Card className="p-8 md:p-12 text-center bg-card shadow-lg border-primary">
            <div className="flex justify-center mb-4">
              <MessageSquareQuote className="w-12 h-12 text-primary" />
            </div>
            <h2 className="text-3xl font-headline font-bold mb-4 text-accent">{t('askImamCta.title')}</h2>
            <p className="text-foreground/80 max-w-2xl mx-auto mb-6">
              {t('askImamCta.description')}
            </p>
            <Button asChild size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
              <Link href="/ask-imam">{t('askImamCta.button')}</Link>
            </Button>
          </Card>
        </div>
      </section>
    </div>
  );
}
