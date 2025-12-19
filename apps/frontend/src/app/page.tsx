import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Archive, BookOpen, Calendar, Clapperboard, MessageSquareQuote } from 'lucide-react';
import { messages } from '@/messages';

const t = messages.HomePage;

const featureCards = [
  {
    key: 'archive',
    href: '/archive',
    icon: Archive,
    image: 'https://placehold.co/600x400.png',
  },
  {
    key: 'education',
    href: '/education',
    icon: BookOpen,
    image: 'https://placehold.co/600x400.png',
  },
  {
    key: 'community',
    href: '/community',
    icon: Calendar,
    image: 'https://placehold.co/600x400.png',
  },
  {
    key: 'multimedia',
    href: '/multimedia',
    icon: Clapperboard,
    image: 'https://placehold.co/600x400.png',
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col items-center">
      <section className="w-full py-20 md:py-32 bg-primary/10">
        <div className="container mx-auto text-center px-4">
          <h1 className="text-4xl md:text-6xl font-bold text-accent">{t.heroTitle}</h1>
          <p className="mt-4 text-lg md:text-xl max-w-2xl mx-auto text-foreground/80">
            {t.heroSubtitle}
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Link href="/archive">{t.exploreArchive}</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-accent text-accent hover:bg-accent/10">
              <Link href="/education">{t.learnMore}</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="w-full py-16 md:py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-accent">{t.featuresTitle}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {featureCards.map((feature) => {
              const Icon = feature.icon;
              const featureData = t.featureCards[feature.key as keyof typeof t.featureCards];
              return (
                <Link href={feature.href} key={feature.key} className="block group">
                  <Card className="h-full overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-2 border-transparent hover:border-primary bg-background/50">
                    <CardHeader>
                      <div className="relative h-40 w-full mb-4">
                        <Image 
                          src={feature.image} 
                          alt={featureData.title} 
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                          className="object-cover rounded-t-lg" 
                        />
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-primary"><Icon className="w-8 h-8" /></div>
                        <CardTitle className="font-bold text-2xl text-accent">{featureData.title}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-foreground/70">{featureData.description}</p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Subscription Prompt Section */}
      <section className="w-full py-16 md:py-24 bg-gradient-to-br from-amber-100 to-amber-200 dark:from-amber-900 dark:to-amber-800">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-amber-900 dark:text-amber-100">
              Join Baraka Hub Community
            </h2>
            <p className="text-lg mb-8 text-amber-800 dark:text-amber-200 max-w-2xl mx-auto">
              Subscribe to become a member and unlock exclusive features, access premium content, and connect with the Ethiopian Muslim community.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <Card className="bg-white dark:bg-amber-950 border-amber-300">
                <CardHeader>
                  <CardTitle className="text-xl text-amber-900 dark:text-amber-100">FREE</CardTitle>
                  <div className="text-3xl font-bold text-amber-600">0 ETB</div>
                  <CardDescription>Basic access</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="text-sm space-y-2 text-left">
                    <li>✓ Community read access</li>
                    <li>✓ Basic features</li>
                  </ul>
                </CardContent>
              </Card>
              <Card className="bg-white dark:bg-amber-950 border-amber-500 border-2">
                <CardHeader>
                  <CardTitle className="text-xl text-amber-900 dark:text-amber-100">STANDARD</CardTitle>
                  <div className="text-3xl font-bold text-amber-600">99 ETB</div>
                  <CardDescription>Per month</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="text-sm space-y-2 text-left">
                    <li>✓ Full access</li>
                    <li>✓ Community write</li>
                    <li>✓ Events access</li>
                  </ul>
                </CardContent>
              </Card>
              <Card className="bg-white dark:bg-amber-950 border-amber-300">
                <CardHeader>
                  <CardTitle className="text-xl text-amber-900 dark:text-amber-100">PREMIUM</CardTitle>
                  <div className="text-3xl font-bold text-amber-600">199 ETB</div>
                  <CardDescription>Per month</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="text-sm space-y-2 text-left">
                    <li>✓ All Standard features</li>
                    <li>✓ Priority support</li>
                    <li>✓ Form access</li>
                  </ul>
                </CardContent>
              </Card>
              <Card className="bg-white dark:bg-amber-950 border-amber-300">
                <CardHeader>
                  <CardTitle className="text-xl text-amber-900 dark:text-amber-100">LIFETIME</CardTitle>
                  <div className="text-3xl font-bold text-amber-600">2999 ETB</div>
                  <CardDescription>One-time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="text-sm space-y-2 text-left">
                    <li>✓ All Premium features</li>
                    <li>✓ Lifetime access</li>
                    <li>✓ No renewals</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="bg-amber-600 hover:bg-amber-700 text-white">
                <Link href="/signup">Subscribe Now</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-amber-600 text-amber-700 dark:text-amber-300">
                <Link href="/subscription">View Plans</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full py-16 md:py-24 bg-primary/10">
        <div className="container mx-auto px-4">
          <Card className="p-8 md:p-12 text-center bg-card shadow-lg border-primary">
            <div className="flex justify-center mb-4">
              <MessageSquareQuote className="w-12 h-12 text-primary" />
            </div>
            <h2 className="text-3xl font-bold mb-4 text-accent">{t.askImamCta.title}</h2>
            <p className="text-foreground/80 max-w-2xl mx-auto mb-6">
              {t.askImamCta.description}
            </p>
            <Button asChild size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
              <Link href="/ask-imam">{t.askImamCta.button}</Link>
            </Button>
          </Card>
        </div>
      </section>
    </div>
  );
}
