/**
 * PromoBanner Component
 * Blue themed promotional banner for Last Minute and other promo pages
 * Clean design without hearts/valentine elements
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Zap, Percent } from 'lucide-react';

export const PromoBanner = ({ 
  title,
  subtitle,
  description,
  showDiscount = true
}) => {
  const { t } = useTranslation();

  return (
    <section 
      className="bg-gradient-to-r from-primary via-primary to-blue-600 relative overflow-hidden"
      data-testid="promo-banner"
    >
      {/* Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-48 h-48 bg-blue-400/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-10 w-32 h-32 bg-white/5 rounded-full blur-2xl" />
      </div>
      
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16 relative z-10">
        <div className="text-center">
          {/* Icon */}
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm mb-6">
            <Zap className="w-8 h-8 text-white" />
          </div>
          
          {/* Title */}
          <h1 className="font-serif text-3xl md:text-5xl font-bold text-white mb-4">
            {title || t('lastMinute.title', 'Last Minute Deals')}
          </h1>
          
          {/* Subtitle */}
          <p className="text-xl md:text-2xl text-white/90 mb-6">
            {subtitle || t('lastMinute.subtitle', 'Save up to 30% on hotels with immediate availability')}
          </p>
          
          {/* Description with discount badge */}
          {showDiscount && description && (
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-5 py-2">
              <Percent className="w-5 h-5 text-white" />
              <span className="text-white font-semibold">
                {description || t('lastMinute.bannerDiscount', 'Book now and save up to 50% on selected hotels')}
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default PromoBanner;
