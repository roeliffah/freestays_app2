import React from 'react';
import { Link } from 'react-router-dom';
import { Separator } from '@/components/ui/separator';
import { Building2, Globe, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="py-16 bg-secondary/50 border-t border-border">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid md:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <Building2 className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="font-serif text-xl font-semibold text-primary">Freestays</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Commission-free hotel bookings. Travel more, pay less.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/about" className="hover:text-primary">About Us</Link></li>
              <li><Link to="/about" className="hover:text-primary">How It Works</Link></li>
              <li><a href="mailto:hello@freestays.eu" className="hover:text-primary">Contact</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/about" className="hover:text-primary">Help Center</Link></li>
              <li><Link to="/about" className="hover:text-primary">Cancellation Policy</Link></li>
              <li><Link to="/about" className="hover:text-primary">Terms of Service</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Connect</h4>
            <div className="flex gap-3">
              <a href="https://freestays.eu" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <Globe className="w-5 h-5" />
              </a>
              <a href="mailto:hello@freestays.eu" className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
        <Separator className="my-10" />
        <p className="text-sm text-muted-foreground text-center">
          © {new Date().getFullYear()} Freestays.eu. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
