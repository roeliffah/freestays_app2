import React, { useState } from "react";
import { useTranslation } from 'react-i18next';
import { useNavigate, Link } from 'react-router-dom';

// UI Components
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

// Compact Search Bar
import { CompactSearchBar } from "@/components/CompactSearchBar";

// Dynamic Banner
import { DynamicPageBanner } from "@/components/DynamicPageBanner";

// Animated Background
import AnimatedBackground from "@/components/AnimatedBackground";

// Icons
import { 
  Sparkles, Check, ArrowRight, XCircle, CheckCircle, Euro,
  Home, ChevronRight
} from "lucide-react";

// Reusable HowItWorksTabs component (same as homepage)
const HowItWorksTabs = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('discover');
  
  const tabs = [
    { id: 'discover', label: t('howItWorks.tabs.discover', 'Discover') },
    { id: 'activate', label: t('howItWorks.tabs.activatePass', 'Activate Pass') },
    { id: 'save', label: t('howItWorks.tabs.saveBig', 'Save Big') },
    { id: 'book', label: t('howItWorks.tabs.bookEnjoy', 'Book & Enjoy') },
  ];
  
  const tabContent = {
    discover: (
      <div className="space-y-4">
        <p className="text-muted-foreground">
          {t('howItWorks.discover.intro', 'Hotels keep their revenue instead of losing up to 30% to booking platforms. This allows them to:')}
        </p>
        <ul className="space-y-2 text-muted-foreground">
          <li className="flex items-center gap-2">
            <Check className="w-4 h-4 text-accent" />
            {t('howItWorks.discover.benefit1', 'Offer better value')}
          </li>
          <li className="flex items-center gap-2">
            <Check className="w-4 h-4 text-accent" />
            {t('howItWorks.discover.benefit2', 'Invest in service and quality')}
          </li>
          <li className="flex items-center gap-2">
            <Check className="w-4 h-4 text-accent" />
            {t('howItWorks.discover.benefit3', 'Keep prices fair and competitive')}
          </li>
        </ul>
        <p className="font-medium text-foreground">
          {t('howItWorks.discover.conclusion', 'Freestays saves hotels money — without cutting corners.')}
        </p>
      </div>
    ),
    activate: (
      <div className="grid md:grid-cols-3 gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white font-bold">1</div>
            <h4 className="font-semibold">{t('howItWorks.activate.step1Title', 'Choose Your Freestays Pass')}</h4>
          </div>
          <p className="text-muted-foreground text-sm pl-11">
            {t('howItWorks.activate.step1Desc', 'Search 450,000+ Hotels Worldwide. Use our powerful search to find your perfect hotel anywhere in the world.')}
          </p>
          <p className="text-muted-foreground text-sm pl-11">
            {t('howItWorks.activate.step1Desc2', 'Real-time availability and instant pricing from our hotel network.')}
          </p>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white font-bold">2</div>
            <h4 className="font-semibold">{t('howItWorks.activate.step2Title', 'Instant Activation')}</h4>
          </div>
          <p className="text-muted-foreground text-sm pl-11">
            {t('howItWorks.activate.step2Desc', 'Your pass is activated immediately after purchase.')}
          </p>
          <p className="text-muted-foreground text-sm pl-11">
            {t('howItWorks.activate.step2Desc2', 'Start booking right away with exclusive member pricing.')}
          </p>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white font-bold">3</div>
            <h4 className="font-semibold">{t('howItWorks.activate.step3Title', 'No Booking Fees')}</h4>
          </div>
          <p className="text-muted-foreground text-sm pl-11">
            {t('howItWorks.activate.step3Desc', 'New Pass holders never pay the first €15 booking fee.')}
          </p>
          <p className="text-muted-foreground text-sm pl-11">
            {t('howItWorks.activate.step3Desc2', 'Enjoy unlimited searches and bookings with your pass.')}
          </p>
        </div>
      </div>
    ),
    save: (
      <div className="grid md:grid-cols-3 gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white font-bold">1</div>
            <h4 className="font-semibold">{t('howItWorks.save.step1Title', 'Hotels Pay 0% Commission')}</h4>
          </div>
          <p className="text-muted-foreground text-sm pl-11">
            {t('howItWorks.save.step1Desc', 'Traditional platforms charge hotels 15-30% commission.')}
          </p>
          <p className="text-muted-foreground text-sm pl-11">
            {t('howItWorks.save.step1Desc2', 'We charge hotels nothing — they pass the savings to YOU.')}
          </p>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white font-bold">2</div>
            <h4 className="font-semibold">{t('howItWorks.save.step2Title', 'No Markup')}</h4>
          </div>
          <p className="text-muted-foreground text-sm pl-11">
            {t('howItWorks.save.step2Desc', 'While other platforms add 20%+ markup, we add zero.')}
          </p>
          <p className="text-muted-foreground text-sm pl-11 font-medium text-primary">
            {t('howItWorks.save.step2Desc2', 'The result? Your room is essentially FREE — you only pay for meals!')}
          </p>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white font-bold">3</div>
            <h4 className="font-semibold">{t('howItWorks.save.step3Title', 'Transparent Pricing')}</h4>
          </div>
          <p className="text-muted-foreground text-sm pl-11">
            {t('howItWorks.save.step3Desc', 'See the full price breakdown before you book.')}
          </p>
          <p className="text-muted-foreground text-sm pl-11">
            {t('howItWorks.save.step3Desc2', 'Your Pass calculates your Net price + one time booking costs (including VAT) = Your total. No surprises ever.')}
          </p>
        </div>
      </div>
    ),
    book: (
      <div className="grid md:grid-cols-3 gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white font-bold">1</div>
            <h4 className="font-semibold">{t('howItWorks.book.step1Title', 'Secure Payment')}</h4>
          </div>
          <p className="text-muted-foreground text-sm pl-11">
            {t('howItWorks.book.step1Desc', 'Pay securely through Stripe with your credit card, iDEAL and more.')}
          </p>
          <p className="text-muted-foreground text-sm pl-11">
            {t('howItWorks.book.step1Desc2', 'Your booking is confirmed instantly with the hotel.')}
          </p>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white font-bold">2</div>
            <h4 className="font-semibold">{t('howItWorks.book.step2Title', 'Instant Confirmation')}</h4>
          </div>
          <p className="text-muted-foreground text-sm pl-11">
            {t('howItWorks.book.step2Desc', 'Receive your booking confirmation and voucher by email.')}
          </p>
          <p className="text-muted-foreground text-sm pl-11">
            {t('howItWorks.book.step2Desc2', 'All details ready for your trip — no waiting, no hassle.')}
          </p>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white font-bold">3</div>
            <h4 className="font-semibold">{t('howItWorks.book.step3Title', 'Travel & Save')}</h4>
          </div>
          <p className="text-muted-foreground text-sm pl-11">
            {t('howItWorks.book.step3Desc', 'Show your voucher at check-in and enjoy your stay.')}
          </p>
          <p className="text-muted-foreground text-sm pl-11">
            {t('howItWorks.book.step3Desc2', 'Refer friends and earn €15 credit to apply on booking costs, for each referral!')}
          </p>
        </div>
      </div>
    ),
  };
  
  return (
    <div className="bg-card rounded-3xl p-6 md:p-8 shadow-lg border border-border/50">
      {/* Tab Headers */}
      <div className="flex flex-wrap justify-center gap-2 mb-8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            data-testid={`how-it-works-tab-${tab.id}`}
            className={`px-6 py-3 rounded-full font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-accent text-white shadow-lg'
                : 'bg-secondary hover:bg-secondary/80 text-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      
      {/* Tab Content */}
      <div className="min-h-[200px] animate-fadeInUp">
        {tabContent[activeTab]}
      </div>
    </div>
  );
};

const HowItWorksPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen pt-20" data-testid="how-it-works-page">
      {/* Animated Background */}
      <AnimatedBackground variant="full" opacity={0.6} />
      
      {/* Dynamic Banner from Admin Panel */}
      <div className="relative z-10">
        <DynamicPageBanner page="how-it-works" />
      </div>
      
      {/* Compact Search Bar */}
      <div className="relative z-10">
        <CompactSearchBar />
      </div>
      
      {/* Breadcrumbs */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 relative z-10">
        <nav className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link to="/" className="flex items-center gap-1 hover:text-foreground transition-colors">
            <Home className="w-4 h-4" />
            {t('breadcrumbs.home', 'Home')}
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-foreground font-medium">{t('howItWorks.pageTitle', 'How It Works')}</span>
        </nav>
      </div>

      {/* 4-Tab Navigation Section */}
      <section className="py-16 md:py-20 bg-background/90 backdrop-blur-sm relative z-10">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
              {t('howItWorks.exploreTitle', 'Explore the Freestays Way')}
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {t('howItWorks.exploreSubtitle', 'Click through the tabs to learn how we make your room essentially FREE')}
            </p>
          </div>

          {/* The Tabs Component */}
          <HowItWorksTabs />

          {/* 3 Comparison Squares */}
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <Card className="p-6 rounded-2xl bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800">
              <h4 className="font-semibold text-red-700 dark:text-red-400 mb-3 flex items-center gap-2">
                <XCircle className="w-5 h-5" />
                {t('howItWorks.otherPlatforms', 'Other Platforms')}
              </h4>
              <p className="text-red-600 dark:text-red-300 text-sm">
                {t('howItWorks.otherPlatformsDesc', 'Charge hotels 15-30% commission, add 20%+ markup to your price')}
              </p>
            </Card>
            
            <Card className="p-6 rounded-2xl bg-primary/10 dark:bg-primary/20 border-primary/30 dark:border-primary/40">
              <h4 className="font-semibold text-primary dark:text-primary mb-3 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Freestays
              </h4>
              <p className="text-primary/80 dark:text-primary/70 text-sm">
                {t('howItWorks.freestaysDesc', '0% hotel commission, 0% customer commission — Your room is FREE!')}
              </p>
            </Card>
            
            <Card className="p-6 rounded-2xl bg-accent/10 border-accent/30">
              <h4 className="font-semibold text-accent-foreground mb-3 flex items-center gap-2">
                <Euro className="w-5 h-5" />
                {t('howItWorks.yourSavings', 'Your Savings')}
              </h4>
              <p className="text-muted-foreground text-sm">
                {t('howItWorks.yourSavingsDesc', 'Average 30% savings on every booking. Room = FREE, you only pay for meals!')}
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Blue Bottom CTA Banner */}
      <section className="bg-gradient-to-r from-primary via-primary to-blue-600 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/4 w-48 h-48 bg-blue-400/20 rounded-full blur-3xl" />
        </div>
        
        <div className="max-w-4xl mx-auto px-4 md:px-8 py-16 md:py-20 relative z-10 text-center">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-white mb-4">
            {t('howItWorks.ctaTitle', 'Ready to Start Saving?')}
          </h2>
          <p className="text-xl text-white/90 mb-8">
            {t('howItWorks.ctaSubtitle', 'Join thousands of smart travelers who book smarter with Freestays.')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="rounded-full px-8 bg-white text-primary hover:bg-white/90 font-bold shadow-xl"
              onClick={() => navigate('/search')}
              data-testid="how-it-works-search-btn"
            >
              {t('common.searchHotels', 'Search Hotels')}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="rounded-full px-8 border-2 border-white text-white hover:bg-white/10 font-bold"
              onClick={() => navigate('/?signup=true')}
              data-testid="how-it-works-signup-btn"
            >
              {t('common.getStarted', 'Get Started Free')}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HowItWorksPage;
