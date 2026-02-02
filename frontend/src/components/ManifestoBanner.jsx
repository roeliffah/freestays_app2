/**
 * ManifestoBanner Component
 * The revolutionary Freestays manifesto footer banner
 * Blue themed banner with inspiring messaging
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, UserPlus, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';

export const ManifestoBanner = ({ AuthDialog }) => {
  const { t } = useTranslation();

  return (
    <section 
      className="py-20 md:py-28 bg-gradient-to-br from-primary via-primary to-blue-600 relative overflow-hidden"
      data-testid="manifesto-banner"
    >
      {/* Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-400/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-3xl" />
      </div>
      
      <div className="max-w-4xl mx-auto px-4 md:px-8 text-center relative z-10">
        {/* Main Headline */}
        <h2 className="font-serif text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">
          {t('manifesto.headline1', 'This Is Not A Deal.')}
        </h2>
        <h3 className="font-serif text-2xl md:text-4xl lg:text-5xl font-bold text-white/90 mb-10">
          {t('manifesto.headline2', 'This Is A New Way Of Traveling.')}
        </h3>

        {/* Freestays Is For */}
        <div className="mb-10">
          <p className="text-lg md:text-xl text-white/80 font-medium mb-6">
            {t('manifesto.freestaysIsFor', 'Freestays is for:')}
          </p>
          <div className="space-y-3 max-w-xl mx-auto text-left md:text-center">
            <p className="text-white/90 text-base md:text-lg flex items-center gap-3 justify-center">
              <span className="w-2 h-2 bg-white rounded-full flex-shrink-0" />
              {t('manifesto.audience1', 'The fast online booker')}
            </p>
            <p className="text-white/90 text-base md:text-lg flex items-center gap-3 justify-center">
              <span className="w-2 h-2 bg-white rounded-full flex-shrink-0" />
              {t('manifesto.audience2', 'The conscious traveler')}
            </p>
            <p className="text-white/90 text-base md:text-lg flex items-center gap-3 justify-center">
              <span className="w-2 h-2 bg-white rounded-full flex-shrink-0" />
              {t('manifesto.audience3', 'The young explorer')}
            </p>
            <p className="text-white/90 text-base md:text-lg flex items-center gap-3 justify-center">
              <span className="w-2 h-2 bg-white rounded-full flex-shrink-0" />
              {t('manifesto.audience4', 'The experienced bon vivant')}
            </p>
            <p className="text-white/90 text-base md:text-lg flex items-center gap-3 justify-center">
              <span className="w-2 h-2 bg-white rounded-full flex-shrink-0" />
              {t('manifesto.audience5', 'For everyone who feels the old system no longer fits this era.')}
            </p>
          </div>
        </div>

        {/* Call to Action Text */}
        <div className="mb-10 space-y-2">
          <p className="text-xl md:text-2xl text-white font-semibold">
            {t('manifesto.whyQuestion', 'Why would you book any other way?')}
          </p>
          <p className="text-lg md:text-xl text-white/80">
            {t('manifesto.joinUs', 'Join us. Book fairly. Travel smarter.')}
          </p>
          <p className="text-2xl md:text-3xl text-white font-bold mt-4">
            {t('manifesto.welcome', 'Welcome to Freestays.')}
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/search">
            <Button 
              size="lg" 
              className="rounded-full px-8 h-14 text-lg bg-white text-primary hover:bg-white/90 font-bold shadow-xl hover:shadow-2xl hover:scale-105 transition-all"
              data-testid="manifesto-search-btn"
            >
              <Search className="mr-2 w-5 h-5" />
              {t('manifesto.searchHotels', 'Search Hotels')}
            </Button>
          </Link>
          
          {AuthDialog ? (
            <Dialog>
              <DialogTrigger asChild>
                <Button 
                  size="lg" 
                  variant="outline"
                  className="rounded-full px-8 h-14 text-lg bg-transparent border-2 border-white text-white hover:bg-white/10 font-bold"
                  data-testid="manifesto-signup-btn"
                >
                  <UserPlus className="mr-2 w-5 h-5" />
                  {t('manifesto.createAccount', 'Create Free Account')}
                </Button>
              </DialogTrigger>
              <AuthDialog defaultTab="register" />
            </Dialog>
          ) : (
            <Link to="/register">
              <Button 
                size="lg" 
                variant="outline"
                className="rounded-full px-8 h-14 text-lg bg-transparent border-2 border-white text-white hover:bg-white/10 font-bold"
                data-testid="manifesto-signup-btn"
              >
                <UserPlus className="mr-2 w-5 h-5" />
                {t('manifesto.createAccount', 'Create Free Account')}
              </Button>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
};

export default ManifestoBanner;
