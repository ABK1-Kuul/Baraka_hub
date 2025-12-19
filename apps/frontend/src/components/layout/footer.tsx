import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { MoonStar, Mail, Phone, MapPin, Heart } from 'lucide-react';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      className="w-full bg-gradient-to-b from-amber-100/60 via-background to-background border-t-4 border-amber-500 shadow-[0_-8px_16px_-2px_rgba(0,0,0,0.15)]"
      style={{ minHeight: '360px' }}
    >
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2 group">
              <MoonStar className="h-8 w-8 text-amber-600 transition-transform group-hover:rotate-12" />
              <span className="font-headline text-2xl font-bold text-amber-900">Baraka Hub</span>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
              A digital platform dedicated to the Ethiopian Muslim Community.
            </p>
            <p className="text-xs uppercase tracking-[0.3em] text-amber-600/80">#StayConnected</p>
          </div>

          <div>
            <h3 className="font-headline text-lg font-semibold text-amber-900 mb-4">Quick Links</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {[
                { href: '/education', label: 'Education' },
                { href: '/community', label: 'Community' },
                { href: '/ask-imam', label: 'Ask the Imam' },
                { href: '/archive', label: 'Archive' },
                { href: '/multimedia', label: 'Multimedia' },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="flex items-center gap-2 hover:text-amber-700 transition-colors group"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-headline text-lg font-semibold text-amber-900 mb-4">Contact</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-amber-600" />
                <a href="mailto:info@barakahub.org" className="hover:text-amber-700 transition-colors">
                  info@barakahub.org
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-amber-600" />
                <a href="tel:+251111234567" className="hover:text-amber-700 transition-colors">
                  +251 11 123 4567
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-amber-600 mt-0.5" />
                <span>Addis Ababa, Ethiopia</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-headline text-lg font-semibold text-amber-900 mb-4">Newsletter</h3>
            <p className="text-sm text-muted-foreground mb-4">Get updates on new content and events.</p>
            <form className="space-y-3">
              <Input
                type="email"
                placeholder="Enter your email"
                className="bg-background/90 border-amber-200 focus-visible:ring-amber-500"
                required
              />
              <Button type="submit" className="w-full bg-amber-600 hover:bg-amber-700 text-white">
                Subscribe
              </Button>
            </form>
          </div>
        </div>

        <div className="border-t border-amber-200 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>&copy; {year} Baraka Hub. All Rights Reserved.</p>
          <p className="flex items-center gap-2">
            <span>Made with</span>
            <Heart className="h-4 w-4 text-amber-600 fill-amber-600 animate-pulse" />
            <span>for our community</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

