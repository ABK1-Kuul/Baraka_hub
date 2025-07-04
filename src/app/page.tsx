import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Archive, BookOpen, Calendar, Clapperboard, MessageSquareQuote } from 'lucide-react';

const featureCards = [
  {
    title: 'Digital Archive',
    description: 'Explore historical photos, documents, and stories from Ethiopian Muslim communities.',
    href: '/archive',
    icon: <Archive className="w-8 h-8" />,
    image: 'https://placehold.co/600x400.png',
    aiHint: 'ethiopian manuscript',
  },
  {
    title: 'Islamic Education',
    description: 'Access Quran, Hadith, Fiqh articles, and more educational resources.',
    href: '/education',
    icon: <BookOpen className="w-8 h-8" />,
    image: 'https://placehold.co/600x400.png',
    aiHint: 'quran open',
  },
  {
    title: 'Community News & Events',
    description: 'Stay updated on prayer times, local events, and community announcements.',
    href: '/community',
    icon: <Calendar className="w-8 h-8" />,
    image: 'https://placehold.co/600x400.png',
    aiHint: 'community gathering',
  },
  {
    title: 'Multimedia',
    description: 'Listen to audio sermons, watch video interviews, and explore oral histories.',
    href: '/multimedia',
    icon: <Clapperboard className="w-8 h-8" />,
    image: 'https://placehold.co/600x400.png',
    aiHint: 'video production',
  },
];

export default function Home() {
  return (
    <div className="flex flex-col items-center">
      <section className="w-full py-20 md:py-32 bg-primary/10">
        <div className="container mx-auto text-center px-4">
          <h1 className="text-4xl md:text-6xl font-headline font-bold text-accent">Welcome to Baraka Hub</h1>
          <p className="mt-4 text-lg md:text-xl max-w-2xl mx-auto text-foreground/80">
            Preserving our heritage, enriching our future. A digital home for the Ethiopian Muslim Community.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Link href="/archive">Explore Archive</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-accent text-accent hover:bg-accent/10">
              <Link href="/education">Learn More</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="w-full py-16 md:py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-headline font-bold text-center mb-12 text-accent">Our Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {featureCards.map((feature) => (
              <Link href={feature.href} key={feature.title} className="block group">
                <Card className="h-full overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-2 border-transparent hover:border-primary bg-background/50">
                  <CardHeader>
                    <div className="relative h-40 w-full mb-4">
                      <Image src={feature.image} alt={feature.title} layout="fill" objectFit="cover" className="rounded-t-lg" data-ai-hint={feature.aiHint} />
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-primary">{feature.icon}</div>
                      <CardTitle className="font-headline text-2xl text-accent">{feature.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-foreground/70">{feature.description}</p>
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
            <h2 className="text-3xl font-headline font-bold mb-4 text-accent">Have a Question?</h2>
            <p className="text-foreground/80 max-w-2xl mx-auto mb-6">
              Use our AI-powered tool to get answers to your religious inquiries, guided by Islamic knowledge.
            </p>
            <Button asChild size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
              <Link href="/ask-imam">Ask the Imam</Link>
            </Button>
          </Card>
        </div>
      </section>
    </div>
  );
}
