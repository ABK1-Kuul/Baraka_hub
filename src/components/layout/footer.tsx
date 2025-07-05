'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { StarAndCrescent } from '../icons';

const TwitterIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 4s-.7 2.1-2 3.4c1.6 1.4 3.3 4.9 2 7.1-1.3 2.2-4.1 4.4-7.5 4.6-3.4.2-6.5-1.4-9.5-4.5s-4.5-6-4.5-9.5c0-3.5 1.4-6.5 4.5-9.5s6-4.5 9.5-4.5c2.1 0 4.9 1.3 7.1 2zm-5 6c-3 3-6 3-9 0" />
  </svg>
);
const FacebookIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);
const InstagramIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);


export default function Footer() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const handleSubscribe = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Newsletter subscription logic would go here
    alert('Thank you for subscribing!');
  };

  return (
    <footer className="bg-background border-t">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col items-start">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <StarAndCrescent className="h-8 w-8 text-primary" />
              <span className="font-headline text-2xl font-bold text-accent">Baraka Hub</span>
            </Link>
            <p className="text-foreground/70 text-sm">A digital platform dedicated to the Ethiopian Muslim Community.</p>
          </div>

          <div className="md:col-span-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <h3 className="font-headline text-lg font-semibold text-accent mb-4">Subscribe to our Newsletter</h3>
                <form onSubmit={handleSubscribe} className="flex gap-2">
                  <Input type="email" placeholder="Enter your email" className="bg-background/80" required />
                  <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">Subscribe</Button>
                </form>
                <p className="text-xs text-foreground/60 mt-2">Get updates on new content and events.</p>
              </div>

              <div>
                <h3 className="font-headline text-lg font-semibold text-accent mb-4">Follow Us</h3>
                <div className="flex gap-4">
                  <Link href="#" className="text-foreground/70 hover:text-primary"><TwitterIcon /></Link>
                  <Link href="#" className="text-foreground/70 hover:text-primary"><FacebookIcon /></Link>
                  <Link href="#" className="text-foreground/70 hover:text-primary"><InstagramIcon /></Link>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t mt-8 pt-6 text-center text-sm text-foreground/60">
          <p>&copy; {year || new Date().getFullYear()} Baraka Hub. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
}