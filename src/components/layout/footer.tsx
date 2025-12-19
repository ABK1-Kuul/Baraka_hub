'use client';

import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Link } from '@/navigation';
import { MoonStar, Mail, Phone, MapPin, Heart } from 'lucide-react';
import { useTranslations } from 'next-intl';

const TwitterIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />
  </svg>
);
const FacebookIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);
const InstagramIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);
const YoutubeIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
  </svg>
);

export default function Footer() {
  const [year, setYear] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  // Get translations - this hook must be called unconditionally
  const t = useTranslations('Footer');

  useEffect(() => {
    setYear(new Date().getFullYear());
    setMounted(true);
  }, []);

  const handleSubscribe = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    alert('Thank you for subscribing!');
  };

  // Safe translation getter with fallbacks
  const getTranslation = (key: string, fallback: string) => {
    try {
      if (!t || typeof t !== 'function') return fallback;
      const translated = t(key);
      return translated && translated !== key ? translated : fallback;
    } catch {
      return fallback;
    }
  };

  // Fallback values in case translations fail
  const tagline = getTranslation('tagline', 'A digital platform dedicated to the Ethiopian Muslim Community.');
  const quickLinks = getTranslation('quickLinks', 'Quick Links');
  const contact = getTranslation('contact', 'Contact Us');
  const subscribeTitle = getTranslation('subscribeTitle', 'Subscribe to our Newsletter');
  const subscribePlaceholder = getTranslation('subscribePlaceholder', 'Enter your email');
  const subscribeButton = getTranslation('subscribeButton', 'Subscribe');
  const subscribeDescription = getTranslation('subscribeDescription', 'Get updates on new content and events.');
  const copyright = getTranslation('copyright', 'Baraka Hub. All Rights Reserved.');
  const madeWith = getTranslation('madeWith', 'Made with');
  const forCommunity = getTranslation('forCommunity', 'for our community');

  return (
    <footer className="relative w-full bg-gradient-to-b from-accent/50 via-accent/40 to-background border-t-4 border-accent shadow-[0_-8px_16px_-2px_rgba(0,0,0,0.2)] mt-auto z-10" style={{ minHeight: '400px' }}>
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Section */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2 group">
              <MoonStar className="h-8 w-8 text-primary transition-transform group-hover:rotate-12" />
              <span className="font-headline text-2xl font-bold text-accent">Baraka Hub</span>
            </Link>
            <p className="text-foreground/70 text-sm leading-relaxed max-w-xs">
              {tagline}
            </p>
            <div className="flex gap-3 pt-2">
              <Link 
                href="#" 
                className="text-foreground/60 hover:text-primary transition-colors p-2 rounded-full hover:bg-primary/10"
                aria-label="Twitter"
              >
                <TwitterIcon />
              </Link>
              <Link 
                href="#" 
                className="text-foreground/60 hover:text-primary transition-colors p-2 rounded-full hover:bg-primary/10"
                aria-label="Facebook"
              >
                <FacebookIcon />
              </Link>
              <Link 
                href="#" 
                className="text-foreground/60 hover:text-primary transition-colors p-2 rounded-full hover:bg-primary/10"
                aria-label="Instagram"
              >
                <InstagramIcon />
              </Link>
              <Link 
                href="#" 
                className="text-foreground/60 hover:text-primary transition-colors p-2 rounded-full hover:bg-primary/10"
                aria-label="YouTube"
              >
                <YoutubeIcon />
              </Link>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-headline text-lg font-semibold text-accent mb-4">{quickLinks}</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/education" className="text-foreground/70 hover:text-primary transition-colors text-sm flex items-center gap-2 group">
                  <span className="w-1 h-1 rounded-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity"></span>
                  {getTranslation('links.education', 'Education')}
                </Link>
              </li>
              <li>
                <Link href="/community" className="text-foreground/70 hover:text-primary transition-colors text-sm flex items-center gap-2 group">
                  <span className="w-1 h-1 rounded-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity"></span>
                  {getTranslation('links.community', 'Community')}
                </Link>
              </li>
              <li>
                <Link href="/ask-imam" className="text-foreground/70 hover:text-primary transition-colors text-sm flex items-center gap-2 group">
                  <span className="w-1 h-1 rounded-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity"></span>
                  {getTranslation('links.askImam', 'Ask the Imam')}
                </Link>
              </li>
              <li>
                <Link href="/archive" className="text-foreground/70 hover:text-primary transition-colors text-sm flex items-center gap-2 group">
                  <span className="w-1 h-1 rounded-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity"></span>
                  {getTranslation('links.archive', 'Archive')}
                </Link>
              </li>
              <li>
                <Link href="/multimedia" className="text-foreground/70 hover:text-primary transition-colors text-sm flex items-center gap-2 group">
                  <span className="w-1 h-1 rounded-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity"></span>
                  {getTranslation('links.multimedia', 'Multimedia')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-headline text-lg font-semibold text-accent mb-4">{contact}</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-sm text-foreground/70">
                <Mail className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                <a href={`mailto:${getTranslation('contactEmail', 'info@barakahub.org')}`} className="hover:text-primary transition-colors">
                  {getTranslation('contactEmail', 'info@barakahub.org')}
                </a>
              </li>
              <li className="flex items-start gap-3 text-sm text-foreground/70">
                <Phone className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                <a href={`tel:${getTranslation('contactPhone', '+251 11 123 4567')}`} className="hover:text-primary transition-colors">
                  {getTranslation('contactPhone', '+251 11 123 4567')}
                </a>
              </li>
              <li className="flex items-start gap-3 text-sm text-foreground/70">
                <MapPin className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                <span>{getTranslation('contactAddress', 'Addis Ababa, Ethiopia')}</span>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-headline text-lg font-semibold text-accent mb-4">{subscribeTitle}</h3>
            <p className="text-sm text-foreground/70 mb-4">{subscribeDescription}</p>
            <form onSubmit={handleSubscribe} className="space-y-3">
              <Input 
                type="email" 
                placeholder={subscribePlaceholder} 
                className="bg-background/80 border-accent/20 focus:border-primary" 
                required 
              />
              <Button 
                type="submit" 
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground transition-all hover:shadow-lg"
              >
                {subscribeButton}
              </Button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t-2 border-accent/30 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-foreground/70 font-medium text-center md:text-left">
              &copy; {year || new Date().getFullYear()} {copyright}
            </p>
            <div className="flex items-center gap-2 text-sm text-foreground/70 font-medium">
              <span>{madeWith}</span>
              <Heart className="h-4 w-4 text-primary fill-primary animate-pulse" />
              <span>{forCommunity}</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
