'use client';

import { useEffect } from 'react';
import { Link } from '@/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { BookOpen, Calendar, MessageSquareQuote } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useAuth } from '@/contexts/auth-context';

const featureCardKeys = ['education', 'community'];

export default function Home() {
  const t = useTranslations('HomePage');
  const { isAuthenticated, user } = useAuth();

  const featureCards = [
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
  ];

  return (
    <div className="flex flex-col items-center">
      {/* Hero Section */}
      <section className="w-full py-20 md:py-32 bg-gradient-to-br from-primary/10 via-background to-accent/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="container mx-auto text-center px-4 relative z-10">
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-headline font-bold text-accent mb-6 leading-tight">
              {t('heroTitle')}
            </h1>
            <p className="mt-4 text-lg md:text-xl lg:text-2xl max-w-3xl mx-auto text-foreground/80 leading-relaxed">
              {t('heroSubtitle')}
            </p>
            {isAuthenticated && user ? (
              <div className="mt-10">
                <p className="text-lg text-foreground/70 mb-4">
                  Welcome back, {user.firstName || user.email?.split('@')[0] || 'User'}!
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <Button 
                    asChild 
                    size="lg" 
                    className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 px-8 py-6 text-lg"
                  >
                    <Link href="/education">{t('learnMore')}</Link>
                  </Button>
                  <Button 
                    asChild 
                    size="lg" 
                    variant="outline" 
                    className="border-2 border-accent text-accent hover:bg-accent/10 transition-all duration-300 hover:scale-105 px-8 py-6 text-lg"
                  >
                    <Link href="/community">{t('featureCards.community.title')}</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
                <Button 
                  asChild 
                  size="lg" 
                  className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 px-8 py-6 text-lg"
                >
                  <Link href="/education">{t('learnMore')}</Link>
                </Button>
                <Button 
                  asChild 
                  size="lg" 
                  variant="outline" 
                  className="border-2 border-accent text-accent hover:bg-accent/10 transition-all duration-300 hover:scale-105 px-8 py-6 text-lg"
                >
                  <Link href="/community">{t('featureCards.community.title')}</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="w-full py-16 md:py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-headline font-bold mb-4 text-accent">
              {t('featuresTitle')}
            </h2>
            <div className="w-24 h-1 bg-primary mx-auto rounded-full"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {featureCards.map((feature, index) => (
              <Link 
                href={feature.href} 
                key={feature.key} 
                className="block group"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <Card className="h-full overflow-hidden transition-all duration-500 ease-in-out hover:shadow-2xl hover:-translate-y-3 border border-accent/20 hover:border-primary/50 bg-gradient-to-br from-card to-card/50 backdrop-blur-sm">
                  <CardHeader className="p-0">
                    <div className="relative h-48 w-full mb-4 overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 group-hover:scale-110 transition-transform duration-500"></div>
                      <Image 
                        src={feature.image} 
                        alt={t(`featureCards.${feature.key}.title`)} 
                        fill
                        className="rounded-t-lg group-hover:scale-110 transition-transform duration-500 object-cover" 
                        data-ai-hint={feature.aiHint} 
                      />
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors duration-300"></div>
                    </div>
                    <div className="px-6 pt-4">
                      <div className="flex items-center gap-4 mb-2">
                        <div className="text-primary group-hover:scale-110 transition-transform duration-300 p-2 bg-primary/10 rounded-lg">
                          {feature.icon}
                        </div>
                        <CardTitle className="font-headline text-xl md:text-2xl text-accent group-hover:text-primary transition-colors">
                          {t(`featureCards.${feature.key}.title`)}
                        </CardTitle>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="px-6 pb-6">
                    <p className="text-foreground/70 leading-relaxed group-hover:text-foreground/90 transition-colors">
                      {t(`featureCards.${feature.key}.description`)}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="w-full py-16 md:py-24 bg-gradient-to-br from-accent/10 via-primary/5 to-background relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(212,175,55,0.1),transparent_50%)]"></div>
        <div className="container mx-auto px-4 relative z-10">
          <Card className="p-8 md:p-12 lg:p-16 text-center bg-card/80 backdrop-blur-sm shadow-2xl border-2 border-primary/30 hover:border-primary/50 transition-all duration-300 max-w-4xl mx-auto">
            <div className="flex justify-center mb-6">
              <div className="p-4 bg-primary/10 rounded-full group-hover:bg-primary/20 transition-colors duration-300">
                <MessageSquareQuote className="w-12 h-12 md:w-16 md:h-16 text-primary" />
              </div>
            </div>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-headline font-bold mb-6 text-accent">
              {t('askImamCta.title')}
            </h2>
            <p className="text-foreground/80 max-w-2xl mx-auto mb-8 text-lg leading-relaxed">
              {t('askImamCta.description')}
            </p>
            <Button 
              asChild 
              size="lg" 
              className="bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 px-8 py-6 text-lg"
            >
              <Link href="/ask-imam">{t('askImamCta.button')}</Link>
            </Button>
          </Card>
        </div>
      </section>
    </div>
  );
}
