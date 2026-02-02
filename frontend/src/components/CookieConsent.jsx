import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Cookie, X } from "lucide-react";

const CookieConsent = () => {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Check if user has already made a choice
    const consent = localStorage.getItem('freestays_cookie_consent');
    if (!consent) {
      // Delay showing banner for better UX
      const timer = setTimeout(() => setShowBanner(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('freestays_cookie_consent', 'accepted');
    setShowBanner(false);
  };

  const handleDeny = () => {
    localStorage.setItem('freestays_cookie_consent', 'denied');
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div 
      className="fixed bottom-0 left-0 right-0 z-50 animate-slideInUp"
      data-testid="cookie-consent"
    >
      {/* Slim banner design */}
      <div className="bg-card/95 backdrop-blur-lg border-t border-border shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Left side - Logo + Message */}
            <div className="flex items-center gap-4">
              {/* Freestays Logo */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <img 
                  src="/assets/logo.png" 
                  alt="Freestays" 
                  className="w-8 h-8 object-contain"
                />
                <span className="font-semibold text-sm hidden sm:block">Freestays</span>
              </div>
              
              {/* Divider */}
              <div className="hidden sm:block w-px h-8 bg-border" />
              
              {/* Message */}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Cookie className="w-4 h-4 text-primary flex-shrink-0" />
                <span>
                  We use cookies to enhance your experience. 
                  <span className="hidden md:inline"> By continuing, you agree to our use of cookies.</span>
                </span>
              </div>
            </div>

            {/* Right side - Buttons */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={handleDeny}
                className="text-muted-foreground hover:text-foreground rounded-full px-4 text-xs"
              >
                Deny
              </Button>
              <Button 
                size="sm"
                onClick={handleAccept}
                className="rounded-full px-6 bg-primary hover:bg-primary/90 text-xs font-semibold shadow-md"
              >
                Accept All
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookieConsent;
