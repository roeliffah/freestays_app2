import React, { useState, useEffect, useRef } from 'react';
import { X, Gift, Sparkles, CheckCircle, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Map country codes to language codes (fallback)
const COUNTRY_TO_LANGUAGE = {
  'NL': 'nl', 'DE': 'de', 'AT': 'de', 'CH': 'de', 'BE': 'nl',
  'FR': 'fr', 'ES': 'es', 'IT': 'it', 'PL': 'pl', 'SE': 'sv',
  'NO': 'no', 'DK': 'da', 'TR': 'tr', 'GB': 'en', 'US': 'en',
  'IE': 'en', 'AU': 'en', 'CA': 'en', 'PT': 'es', 'MX': 'es', 'AR': 'es',
};

const WelcomePopup = ({ onClose, apiUrl }) => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [loadingStatus, setLoadingStatus] = useState('loading');
  const [canClose, setCanClose] = useState(false);
  const [geoData, setGeoData] = useState(null);
  const [content, setContent] = useState(null);
  const [settings, setSettings] = useState(null);
  const autoCloseTimerRef = useRef(null);

  useEffect(() => {
    const warmupSite = async () => {
      try {
        // Step 1: Load popup settings from database
        const settingsResponse = await fetch(`${apiUrl}/api/popup/settings`);
        const popupSettings = await settingsResponse.json();
        setSettings(popupSettings);
        
        // Check if popup is enabled
        if (!popupSettings.enabled) {
          onClose();
          return;
        }

        // Step 2: Geo-based pre-caching
        setLoadingStatus('detectingLocation');
        const geoResponse = await fetch(`${apiUrl}/api/warmup/geo`);
        const geoResult = await geoResponse.json();
        setGeoData(geoResult);
        
        // Get language from geo result or fallback
        const detectedLanguage = geoResult.language || COUNTRY_TO_LANGUAGE[geoResult.country_code] || 'en';
        
        // Get content for detected language (fallback to English)
        const langContent = popupSettings.content?.[detectedLanguage] || popupSettings.content?.['en'] || {};
        setContent(langContent);
        
        // Step 3: Site warmup
        setLoadingStatus('loadingDeals');
        await fetch(`${apiUrl}/api/warmup/site`);
        
        // Step 4: Pre-cache
        setLoadingStatus('preparingSearch');
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Done
        setLoadingStatus('ready');
        setIsLoading(false);
        
        // Allow closing after minimum display time
        setTimeout(() => setCanClose(true), 500);
        
        // Auto-close timer
        const autoCloseSeconds = popupSettings.autoCloseSeconds || 5;
        if (autoCloseSeconds > 0) {
          autoCloseTimerRef.current = setTimeout(() => {
            handleClose(langContent?.ctaLink || '/');
          }, autoCloseSeconds * 1000);
        }
        
      } catch (error) {
        console.error('Warmup error:', error);
        setIsLoading(false);
        setCanClose(true);
      }
    };

    warmupSite();

    // Minimum display time (5 seconds)
    const minTimer = setTimeout(() => setCanClose(true), 5000);
    
    return () => {
      clearTimeout(minTimer);
      if (autoCloseTimerRef.current) {
        clearTimeout(autoCloseTimerRef.current);
      }
    };
  }, [apiUrl]);

  const handleClose = (link = null) => {
    if (autoCloseTimerRef.current) {
      clearTimeout(autoCloseTimerRef.current);
    }
    // Mark popup as seen in localStorage
    localStorage.setItem('welcomePopupSeen', Date.now().toString());
    onClose();
    
    // Navigate to link if provided
    if (link && link !== '/') {
      navigate(link);
    }
  };

  const handleGeoLinkClick = () => {
    if (!canClose) return;
    let link = content?.geoLink || '/';
    // Replace variables in link
    if (geoData) {
      link = link
        .replace('{country}', geoData.country_name || '')
        .replace('{country_id}', geoData.destination_id || '')
        .replace('{language}', geoData.language || 'en');
    }
    handleClose(link);
  };

  const handleCtaClick = () => {
    if (!canClose) return;
    handleClose(content?.ctaLink || '/');
  };

  // Get loading status text
  const getLoadingText = () => {
    if (!content) return 'Loading...';
    switch (loadingStatus) {
      case 'detectingLocation': return content.detectingText || 'Detecting your location...';
      case 'loadingDeals': return content.loadingDealsText || 'Loading best deals...';
      case 'preparingSearch': return content.preparingText || 'Preparing search...';
      case 'ready': return content.readyText || 'Ready!';
      default: return content.loadingText || 'Loading...';
    }
  };

  // Don't render if no content yet
  if (!content && !isLoading) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="relative w-full max-w-lg mx-4 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-2xl shadow-2xl border border-amber-500/20 overflow-hidden">
        
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500" />
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl" />
        
        {/* Close button - always visible */}
        <button
          onClick={() => handleClose()}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer transition-all duration-300 z-10"
          data-testid="welcome-popup-close"
        >
          <X size={20} />
        </button>
        
        {/* Content */}
        <div className="relative p-8 text-center">
          {/* Icon */}
          <div className="inline-flex items-center justify-center w-20 h-20 mb-6 rounded-full bg-gradient-to-br from-amber-500 to-yellow-600 shadow-lg shadow-amber-500/30">
            <Gift size={36} className="text-white" />
          </div>
          
          {/* Title */}
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">
            {content?.title || 'Welcome to'} <span className="text-amber-400">{content?.brand || 'Freestays'}</span>
          </h2>
          
          {/* Subtitle */}
          <p className="text-amber-200/80 mb-6 flex items-center justify-center gap-2">
            <Sparkles size={16} className="text-amber-400" />
            {content?.subtitle || 'Exclusive Offer Just for You'}
            <Sparkles size={16} className="text-amber-400" />
          </p>
          
          {/* Offer Box */}
          <div className="bg-white/5 backdrop-blur rounded-xl p-6 mb-6 border border-amber-500/20">
            <div className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-300 mb-2">
              {content?.headline || 'FREE HOTEL NIGHTS'}
            </div>
            <p className="text-white/80 text-lg mb-4">
              {content?.description || 'Book with meal packages & your room is'}{' '}
              <span className="text-amber-400 font-bold">{content?.freeWord || 'FREE'}</span>
            </p>
            
            {/* Benefits */}
            <div className="space-y-2 text-left max-w-xs mx-auto">
              <div className="flex items-center gap-2 text-white/90">
                <CheckCircle size={18} className="text-green-400 flex-shrink-0" />
                <span>{content?.benefit1 || '450,000+ hotels worldwide'}</span>
              </div>
              <div className="flex items-center gap-2 text-white/90">
                <CheckCircle size={18} className="text-green-400 flex-shrink-0" />
                <span>{content?.benefit2 || 'No booking fees with Freestays Pass'}</span>
              </div>
              <div className="flex items-center gap-2 text-white/90">
                <CheckCircle size={18} className="text-green-400 flex-shrink-0" />
                <span>{content?.benefit3 || 'Save up to 50% on every stay'}</span>
              </div>
            </div>
          </div>
          
          {/* Geo-personalized message - clickable link */}
          {geoData?.country_name && (
            <button
              onClick={handleGeoLinkClick}
              disabled={!canClose}
              className={`text-amber-300/70 text-sm mb-4 hover:text-amber-300 transition-colors ${
                canClose ? 'underline cursor-pointer' : 'cursor-not-allowed'
              }`}
            >
              🌍 {geoData.destinations?.length || 0}+ {content?.geoText || 'destinations ready in'} {geoData.country_name}
            </button>
          )}
          
          {/* Loading/Ready status */}
          <div className="flex items-center justify-center gap-2 text-sm">
            {isLoading ? (
              <>
                <Loader2 size={16} className="text-amber-400 animate-spin" />
                <span className="text-white/60">{getLoadingText()}</span>
              </>
            ) : (
              <>
                <CheckCircle size={16} className="text-green-400" />
                <span className="text-green-400">{getLoadingText()}</span>
              </>
            )}
          </div>
          
          {/* CTA Button - clickable link */}
          <button
            onClick={handleCtaClick}
            disabled={!canClose}
            className={`mt-6 w-full py-4 px-8 rounded-xl font-bold text-lg transition-all duration-300 ${
              canClose
                ? 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-900 shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 transform hover:scale-[1.02]'
                : 'bg-white/10 text-white/40 cursor-not-allowed'
            }`}
            data-testid="welcome-popup-cta"
          >
            {canClose ? `🎉 ${content?.ctaText || 'Start Exploring Now!'}` : (content?.pleaseWaitText || 'Please wait...')}
          </button>
          
          {/* Skip text */}
          {!canClose && (
            <p className="mt-3 text-white/40 text-xs">
              {content?.loadingPersonalizedText || 'Loading your personalized experience...'}
            </p>
          )}
          
          {/* Auto-close indicator */}
          {canClose && settings?.autoCloseSeconds > 0 && (
            <p className="mt-3 text-white/30 text-xs">
              Auto-closing in {settings.autoCloseSeconds}s
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default WelcomePopup;
