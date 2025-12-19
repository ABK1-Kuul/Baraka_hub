import { Link } from '@/navigation';
import { MoonStar, Mail, Phone, MapPin, Heart } from 'lucide-react';

export default function FooterSimple() {
  const year = new Date().getFullYear();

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
              A digital platform dedicated to the Ethiopian Muslim Community.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-headline text-lg font-semibold text-accent mb-4">Quick Links</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/education" className="text-foreground/70 hover:text-primary transition-colors text-sm flex items-center gap-2 group">
                  <span className="w-1 h-1 rounded-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity"></span>
                  Education
                </Link>
              </li>
              <li>
                <Link href="/community" className="text-foreground/70 hover:text-primary transition-colors text-sm flex items-center gap-2 group">
                  <span className="w-1 h-1 rounded-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity"></span>
                  Community
                </Link>
              </li>
              <li>
                <Link href="/ask-imam" className="text-foreground/70 hover:text-primary transition-colors text-sm flex items-center gap-2 group">
                  <span className="w-1 h-1 rounded-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity"></span>
                  Ask the Imam
                </Link>
              </li>
              <li>
                <Link href="/archive" className="text-foreground/70 hover:text-primary transition-colors text-sm flex items-center gap-2 group">
                  <span className="w-1 h-1 rounded-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity"></span>
                  Archive
                </Link>
              </li>
              <li>
                <Link href="/multimedia" className="text-foreground/70 hover:text-primary transition-colors text-sm flex items-center gap-2 group">
                  <span className="w-1 h-1 rounded-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity"></span>
                  Multimedia
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-headline text-lg font-semibold text-accent mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-sm text-foreground/70">
                <Mail className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                <a href="mailto:info@barakahub.org" className="hover:text-primary transition-colors">
                  info@barakahub.org
                </a>
              </li>
              <li className="flex items-start gap-3 text-sm text-foreground/70">
                <Phone className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                <a href="tel:+251111234567" className="hover:text-primary transition-colors">
                  +251 11 123 4567
                </a>
              </li>
              <li className="flex items-start gap-3 text-sm text-foreground/70">
                <MapPin className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                <span>Addis Ababa, Ethiopia</span>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-headline text-lg font-semibold text-accent mb-4">Subscribe to our Newsletter</h3>
            <p className="text-sm text-foreground/70 mb-4">Get updates on new content and events.</p>
            <form action="#" method="post" className="space-y-3">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="w-full px-3 py-2 rounded-md border border-accent/20 bg-background/80 focus:border-primary focus:outline-none" 
                required 
              />
              <button 
                type="submit" 
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground transition-all hover:shadow-lg px-4 py-2 rounded-md"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t-2 border-accent/30 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-foreground/70 font-medium text-center md:text-left">
              &copy; {year} Baraka Hub. All Rights Reserved.
            </p>
            <div className="flex items-center gap-2 text-sm text-foreground/70 font-medium">
              <span>Made with</span>
              <Heart className="h-4 w-4 text-primary fill-primary animate-pulse" />
              <span>for our community</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

