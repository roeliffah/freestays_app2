import React, { useState, useEffect, createContext, useContext, useRef, useCallback, useMemo } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, useNavigate, useLocation, Link, useParams, useSearchParams } from "react-router-dom";
import { QueryClient, QueryClientProvider, useQuery, useMutation } from "@tanstack/react-query";
import axios from "axios";
import { format, addDays, differenceInDays } from "date-fns";
import { Toaster, toast } from "sonner";
import { useTranslation } from 'react-i18next';
import './i18n';
import { languages } from './i18n';
import { HelmetProvider } from 'react-helmet-async';

// Drag and Drop
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Stripe
import { loadStripe } from "@stripe/stripe-js";

// Extracted Pages (Refactored from monolith)
import ContactPage from "@/pages/ContactPage";
import WhoWeArePage from "@/pages/WhoWeArePage";
import AboutPage from "@/pages/AboutPage";
import ReferFriendPage from "@/pages/ReferFriendPage";
import SurveyPage from "@/pages/SurveyPage";
import HowItWorksPage from "@/pages/HowItWorksPage";
import { NewsListPage, NewsArticlePage } from "@/pages/NewsPage";
import { BlogListPage, BlogArticlePage } from "@/pages/BlogPage";
import CookieConsent from "@/components/CookieConsent";
import WelcomePopup from "@/components/WelcomePopup";

// New UI Components (Freestays Blue Theme)
import { CompactSearchBar } from "@/components/CompactSearchBar";
import { ManifestoBanner } from "@/components/ManifestoBanner";
import { PromoBanner } from "@/components/PromoBanner";
import { DynamicPageBanner } from "@/components/DynamicPageBanner";
import AnimatedBackground from "@/components/AnimatedBackground";

// Admin Panel (Extracted from monolith - 9,500+ lines)
import { AdminDashboardPage } from "@/admin";

// CMS Components
import { 
  CMSProvider, 
  useCMS, 
  CMSLogin, 
  CMSLayout, 
  CMSDashboard, 
  CMSUsers, 
  CMSUserDetail, 
  CMSPasses, 
  CMSPayments, 
  CMSReports, 
  CMSAuditLogs, 
  CMSAdmins,
  // Phase 2
  CMSFraudRules,
  CMSAlerts,
  CMSAnalytics,
  CMSSecurity,
  // B2B
  CMSB2B,
  // Popup Settings
  CMSPopupSettings
} from "@/cms";

// UI Components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger, PopoverClose } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { ScrollArea } from "@/components/ui/scroll-area";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

// Icons
import { 
  Search, MapPin, Calendar as CalendarIcon, Users, Star, Wifi, Car, Utensils, 
  Dumbbell, Waves, Coffee, Heart, ChevronDown, Menu, X, Loader2, Check, 
  CreditCard, Shield, Tag, Copy, LogOut, User, Settings, Ticket, Building2,
  ArrowRight, ArrowLeft, Sparkles, Phone, Mail, Globe, ChevronLeft, ChevronRight,
  Bed, Bath, Mountain, TreePine, UtensilsCrossed, PlaneTakeoff, Clock, Zap, Crown,
  Lock, Trash2, Plus, Edit, BarChart3, DollarSign, Gift, Percent, Info, AlertCircle,
  CheckCircle, XCircle, Send, Euro, Briefcase, LogIn, Share2, MessageCircle, Twitter,
  Languages, Wallet, Plane, ClipboardCheck, CalendarX, CalendarCheck, RefreshCw, MoreVertical,
  Eye, FileText, Download, Printer, UserPlus, Moon, Sun, Database, Camera, Image as ImageIcon, Play,
  ArrowUpDown, Bell, Smartphone, Activity, History, TrendingUp, TrendingDown, Trophy, Save, ExternalLink,
  MessageSquare, ThumbsUp, Home, CircleSlash, GripVertical, Facebook, Instagram, Linkedin, Youtube,
  AlertTriangle, Upload, RotateCcw, ArrowUpCircle, KeyRound, Baby, ChevronsLeft, ChevronsRight, LayoutDashboard, BookOpen, UserCircle,
  Hotel, Expand
} from "lucide-react";

// ==================== BREADCRUMBS COMPONENT ====================
const Breadcrumbs = ({ items }) => {
  const { t } = useTranslation();
  
  if (!items || items.length === 0) return null;
  
  return (
    <nav aria-label="Breadcrumb" className="flex items-center text-sm text-muted-foreground mb-4">
      <ol className="flex items-center flex-wrap gap-1">
        <li className="flex items-center">
          <Link 
            to="/" 
            className="hover:text-foreground transition-colors flex items-center gap-1"
          >
            <Home className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t('common.home', 'Home')}</span>
          </Link>
        </li>
        {items.map((item, index) => (
          <li key={index} className="flex items-center">
            <ChevronRight className="w-4 h-4 mx-1 text-muted-foreground/50" />
            {item.href ? (
              <Link 
                to={item.href} 
                className="hover:text-foreground transition-colors truncate max-w-[150px] sm:max-w-[200px]"
                title={item.label}
              >
                {item.label}
              </Link>
            ) : (
              <span className="text-foreground font-medium truncate max-w-[150px] sm:max-w-[250px]" title={item.label}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const queryClient = new QueryClient();

// ==================== THEME CONTEXT ====================
const ThemeContext = createContext();

const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    // Check localStorage first, then system preference
    const stored = localStorage.getItem('theme');
    if (stored) return stored;
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    return 'light';
  });
  const [darkModeEnabled, setDarkModeEnabled] = useState(true);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  // Fetch dark mode setting from backend
  useEffect(() => {
    const fetchDarkModeSetting = async () => {
      try {
        const response = await axios.get(`${API}/settings/ui`);
        const enabled = response.data?.darkMode_enabled !== false; // Default to true
        setDarkModeEnabled(enabled);
        setSettingsLoaded(true);
        
        // If dark mode is disabled and user was in dark mode, force light mode
        if (!enabled && theme === 'dark') {
          setTheme('light');
        }
      } catch (error) {
        // Default to enabled if fetch fails
        setDarkModeEnabled(true);
        setSettingsLoaded(true);
      }
    };
    fetchDarkModeSetting();
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    if (darkModeEnabled) {
      setTheme(prev => prev === 'light' ? 'dark' : 'light');
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, darkModeEnabled, settingsLoaded }}>
      {children}
    </ThemeContext.Provider>
  );
};

const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
};

// Theme Toggle Button Component
const ThemeToggle = ({ variant = "ghost", size = "sm", showLabel = false }) => {
  const { theme, toggleTheme, darkModeEnabled } = useTheme();
  const { t } = useTranslation();
  
  // Don't render if dark mode is disabled by admin
  if (!darkModeEnabled) {
    return null;
  }
  
  return (
    <Button
      variant={variant}
      size={size}
      onClick={toggleTheme}
      className="gap-2"
      data-testid="theme-toggle"
      title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
    >
      {theme === 'light' ? (
        <Moon className="w-4 h-4" />
      ) : (
        <Sun className="w-4 h-4" />
      )}
      {showLabel && (
        <span className="hidden sm:inline text-sm">
          {theme === 'light' ? t('darkMode', 'Dark') : t('lightMode', 'Light')}
        </span>
      )}
    </Button>
  );
};

// ==================== PWA INSTALL PROMPT ====================
// PWA Install Context for sharing install functionality
const PWAInstallContext = createContext();

const usePWAInstall = () => useContext(PWAInstallContext);

const PWAInstallProvider = ({ children }) => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [canInstall, setCanInstall] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [installId, setInstallId] = useState(() => localStorage.getItem('pwa-install-id'));

  // Subscribe to push notifications
  const subscribeToPush = async () => {
    try {
      // Check if service worker and push are supported
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        console.log('Push notifications not supported');
        return false;
      }

      // Request notification permission
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        console.log('Notification permission denied');
        return false;
      }

      // Get the service worker registration
      const registration = await navigator.serviceWorker.ready;
      
      // Get the VAPID public key from backend
      const vapidResponse = await axios.get(`${API}/push/vapid-public-key`);
      const vapidPublicKey = vapidResponse.data.publicKey;
      
      if (!vapidPublicKey) {
        console.log('VAPID public key not configured');
        return false;
      }

      // Convert VAPID key to Uint8Array
      const urlBase64ToUint8Array = (base64String) => {
        const padding = '='.repeat((4 - base64String.length % 4) % 4);
        const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
        const rawData = window.atob(base64);
        const outputArray = new Uint8Array(rawData.length);
        for (let i = 0; i < rawData.length; ++i) {
          outputArray[i] = rawData.charCodeAt(i);
        }
        return outputArray;
      };

      // Subscribe to push notifications
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey)
      });

      // Send subscription to backend
      const token = localStorage.getItem('token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      await axios.post(`${API}/push/subscribe`, {
        subscription: subscription.toJSON(),
        install_id: localStorage.getItem('pwa-install-id')
      }, { headers });

      console.log('Push notification subscription successful');
      return true;
    } catch (error) {
      console.error('Failed to subscribe to push notifications:', error);
      return false;
    }
  };

  // Track PWA install to backend
  const trackInstall = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      
      // Detect platform and browser
      const ua = navigator.userAgent;
      let platform = 'unknown';
      let browser = 'unknown';
      
      if (/Android/i.test(ua)) platform = 'Android';
      else if (/iPhone|iPad|iPod/i.test(ua)) platform = 'iOS';
      else if (/Windows/i.test(ua)) platform = 'Windows';
      else if (/Mac/i.test(ua)) platform = 'macOS';
      else if (/Linux/i.test(ua)) platform = 'Linux';
      
      if (/Chrome/i.test(ua) && !/Edge|Edg/i.test(ua)) browser = 'Chrome';
      else if (/Safari/i.test(ua) && !/Chrome/i.test(ua)) browser = 'Safari';
      else if (/Firefox/i.test(ua)) browser = 'Firefox';
      else if (/Edge|Edg/i.test(ua)) browser = 'Edge';
      
      const response = await axios.post(`${API}/pwa/track-install`, {
        platform,
        browser,
        device_info: {
          screen_width: window.screen.width,
          screen_height: window.screen.height,
          standalone: window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone
        },
        app_version: '2.0.0'
      }, { headers });
      
      if (response.data.install_id) {
        localStorage.setItem('pwa-install-id', response.data.install_id);
        setInstallId(response.data.install_id);
        
        // Try to subscribe to push notifications after install tracking
        // Small delay to ensure service worker is ready
        setTimeout(() => {
          subscribeToPush();
        }, 2000);
      }
    } catch (error) {
      console.error('Failed to track PWA install:', error);
    }
  };

  // Track activity heartbeat
  const trackActivity = async () => {
    const storedInstallId = localStorage.getItem('pwa-install-id');
    if (!storedInstallId) return;
    
    try {
      await axios.post(`${API}/pwa/track-activity`, { install_id: storedInstallId });
    } catch (error) {
      // Silent fail for activity tracking
    }
  };

  useEffect(() => {
    // Detect iOS
    const ua = navigator.userAgent;
    const iOS = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
    setIsIOS(iOS);
    
    // Check if already installed (standalone mode) - works for both iOS and Android/Desktop
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    
    if (isStandalone) {
      setIsInstalled(true);
      // Track activity for installed apps
      trackActivity();
      
      // Try to subscribe to push notifications if not already subscribed
      // Check if already subscribed to avoid duplicate subscriptions
      const pushSubscribed = localStorage.getItem('push-subscribed');
      if (!pushSubscribed) {
        setTimeout(() => {
          subscribeToPush().then(success => {
            if (success) {
              localStorage.setItem('push-subscribed', 'true');
            }
          });
        }, 3000);
      }
      
      // Periodic activity tracking every 10 minutes
      const activityInterval = setInterval(trackActivity, 10 * 60 * 1000);
      return () => clearInterval(activityInterval);
    }

    // Check if banner was dismissed recently
    const checkBannerDismissal = () => {
      const dismissed = localStorage.getItem('pwa-install-dismissed');
      if (dismissed) {
        const dismissedTime = parseInt(dismissed);
        // Show again after 3 days
        if (Date.now() - dismissedTime < 3 * 24 * 60 * 60 * 1000) {
          return true; // Still dismissed
        }
      }
      return false; // Can show banner
    };

    // Check if this is a first-time visitor (never seen banner before)
    const isFirstVisit = !localStorage.getItem('pwa-banner-shown');
    
    // Always enable install capability for ALL platforms
    setCanInstall(true);
    
    // Show banner for new visitors regardless of platform (iOS or not)
    if (!checkBannerDismissal()) {
      // For first-time visitors, show immediately after 3 seconds
      // For returning visitors, show after 5 seconds
      const delay = isFirstVisit ? 3000 : 5000;
      setTimeout(() => {
        setShowInstallBanner(true);
        localStorage.setItem('pwa-banner-shown', 'true');
      }, delay);
    }

    // For Android/Desktop: Listen for beforeinstallprompt to enable native install
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Native install prompt is now available
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    
    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setShowInstallBanner(false);
      setDeferredPrompt(null);
      setCanInstall(false);
      // Track the install to backend
      trackInstall();
    });

    // Listen for service worker updates
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'SW_UPDATED') {
          console.log('App updated to version:', event.data.version);
        }
      });

      // Check for updates periodically (every 30 minutes)
      const checkForUpdates = () => {
        navigator.serviceWorker.ready.then(registration => {
          registration.update();
        });
      };
      
      // Initial check after 5 seconds
      setTimeout(checkForUpdates, 5000);
      
      // Periodic check
      const updateInterval = setInterval(checkForUpdates, 30 * 60 * 1000);
      
      return () => {
        window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
        clearInterval(updateInterval);
      };
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstall = async () => {
    // For iOS, we can't programmatically install - just track the intent
    if (isIOS) {
      trackInstall();
      return true; // Return true to keep showing instructions
    }
    
    if (!deferredPrompt) return false;
    
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setShowInstallBanner(false);
      setCanInstall(false);
      // Track install immediately
      trackInstall();
    }
    setDeferredPrompt(null);
    return outcome === 'accepted';
  };

  const dismissBanner = () => {
    setShowInstallBanner(false);
    localStorage.setItem('pwa-install-dismissed', Date.now().toString());
  };

  // Force show banner for testing/admin purposes
  const forceShowBanner = () => {
    setShowInstallBanner(true);
  };

  return (
    <PWAInstallContext.Provider value={{ 
      canInstall, 
      isInstalled, 
      showInstallBanner,
      handleInstall, 
      dismissBanner,
      forceShowBanner,
      installId,
      isIOS,
      deferredPrompt
    }}>
      {children}
    </PWAInstallContext.Provider>
  );
};

const InstallAppPrompt = () => {
  const { showInstallBanner, handleInstall, dismissBanner, isInstalled, isIOS, deferredPrompt } = usePWAInstall();
  const { t } = useTranslation();
  const [showIOSInstructions, setShowIOSInstructions] = useState(false);
  const [showDesktopInstructions, setShowDesktopInstructions] = useState(false);

  if (isInstalled || !showInstallBanner) return null;

  // Detect browser for specific instructions
  const ua = navigator.userAgent;
  const isChrome = /Chrome/i.test(ua) && !/Edge|Edg/i.test(ua);
  const isEdge = /Edge|Edg/i.test(ua);
  const isSafari = /Safari/i.test(ua) && !/Chrome/i.test(ua);
  const isFirefox = /Firefox/i.test(ua);
  const isSamsung = /SamsungBrowser/i.test(ua);

  // iOS-specific install instructions
  if (isIOS) {
    return (
      <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50 animate-slideInRight" data-testid="pwa-banner-ios">
        <Card className="shadow-2xl border-primary/20 bg-background/95 backdrop-blur-lg">
          <CardContent className="p-4">
            <div className="flex items-start gap-4">
              <img 
                src="/assets/logo.png" 
                alt="Freestays" 
                className="w-14 h-14 rounded-xl object-contain flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-base mb-1">{t('pwa.installTitle', 'Install Freestays App')}</h3>
                {!showIOSInstructions ? (
                  <>
                    <p className="text-sm text-muted-foreground mb-3">
                      {t('pwa.installDescIOS', 'Add Freestays to your home screen for quick access!')}
                    </p>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        onClick={() => {
                          setShowIOSInstructions(true);
                          handleInstall(); // Track the click
                        }} 
                        className="rounded-full gap-2"
                        data-testid="pwa-show-instructions-btn"
                      >
                        <Download className="w-4 h-4" />
                        {t('pwa.showHowTo', 'Show How')}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={dismissBanner} className="rounded-full">
                        {t('pwa.notNow', 'Not Now')}
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-primary">{t('pwa.iosInstructions', 'To install:')}</p>
                    <ol className="text-sm text-muted-foreground space-y-2">
                      <li className="flex items-center gap-2">
                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary text-white text-xs font-bold">1</span>
                        <span>{t('pwa.iosStep1', 'Tap the Share button')} <Share2 className="w-4 h-4 inline text-primary" /></span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary text-white text-xs font-bold">2</span>
                        <span>{t('pwa.iosStep2', 'Scroll and tap "Add to Home Screen"')}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary text-white text-xs font-bold">3</span>
                        <span>{t('pwa.iosStep3', 'Tap "Add" to install')}</span>
                      </li>
                    </ol>
                    <Button size="sm" variant="outline" onClick={dismissBanner} className="rounded-full w-full mt-2">
                      {t('pwa.gotIt', 'Got it!')}
                    </Button>
                  </div>
                )}
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 flex-shrink-0" 
                onClick={dismissBanner}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Android/Desktop install prompt
  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50 animate-slideInRight" data-testid="pwa-banner">
      <Card className="shadow-2xl border-primary/20 bg-background/95 backdrop-blur-lg">
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <img 
              src="/assets/logo.png" 
              alt="Freestays" 
              className="w-14 h-14 rounded-xl object-contain flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-base mb-1">{t('pwa.installTitle', 'Install Freestays App')}</h3>
              {!showDesktopInstructions ? (
                <>
                  <p className="text-sm text-muted-foreground mb-3">
                    {t('pwa.installDesc', 'Get quick access, offline support & push notifications for deals!')}
                  </p>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      onClick={async () => {
                        const installed = await handleInstall();
                        // If no native prompt available, show instructions
                        if (!installed && !deferredPrompt) {
                          setShowDesktopInstructions(true);
                        }
                      }} 
                      className="rounded-full gap-2"
                      data-testid="pwa-install-btn"
                    >
                      <Download className="w-4 h-4" />
                      {t('pwa.install', 'Install')}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={dismissBanner} className="rounded-full">
                      {t('pwa.notNow', 'Not Now')}
                    </Button>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm font-medium text-primary">
                    {isChrome || isSamsung ? 'To install in Chrome:' : 
                     isEdge ? 'To install in Edge:' :
                     isSafari ? 'To install in Safari:' :
                     isFirefox ? 'Firefox doesn\'t support PWA. Use Chrome/Edge.' :
                     'To install:'}
                  </p>
                  {(isChrome || isEdge || isSamsung) && (
                    <ol className="text-sm text-muted-foreground space-y-2">
                      <li className="flex items-center gap-2">
                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary text-white text-xs font-bold">1</span>
                        <span>Click the install icon in the address bar</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary text-white text-xs font-bold">2</span>
                        <span>Or click ⋮ menu → "Install Freestays"</span>
                      </li>
                    </ol>
                  )}
                  {isSafari && (
                    <ol className="text-sm text-muted-foreground space-y-2">
                      <li className="flex items-center gap-2">
                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary text-white text-xs font-bold">1</span>
                        <span>Click File → Add to Dock</span>
                      </li>
                    </ol>
                  )}
                  <Button size="sm" variant="outline" onClick={dismissBanner} className="rounded-full w-full mt-2">
                    {t('pwa.gotIt', 'Got it!')}
                  </Button>
                </div>
              )}
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 flex-shrink-0" 
              onClick={dismissBanner}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// ==================== LANGUAGE SELECTOR COMPONENT ====================
const LanguageSelector = () => {
  const { i18n } = useTranslation();
  const currentLang = languages.find(l => l.code === i18n.language) || languages[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2 h-9 px-3">
          <span className="text-lg">{currentLang.flag}</span>
          <span className="hidden sm:inline text-sm">{currentLang.code.toUpperCase()}</span>
          <ChevronDown className="w-3 h-3 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 max-h-80 overflow-y-auto">
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => i18n.changeLanguage(lang.code)}
            className={`flex items-center gap-3 cursor-pointer ${i18n.language === lang.code ? 'bg-primary/10 text-primary' : ''}`}
          >
            <span className="text-lg">{lang.flag}</span>
            <span className="flex-1">{lang.name}</span>
            {i18n.language === lang.code && <Check className="w-4 h-4 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

// ==================== PRICING CONSTANTS ====================
const MARKUP_RATE = 0.16;
const VAT_RATE = 0.21;
const FREESTAYS_DISCOUNT = 0.15;
const BOOKING_FEE = 15.00;
const PASS_ONE_TIME_PRICE = 35.00;
const PASS_ANNUAL_PRICE = 129.00;

// ==================== HELPER FUNCTIONS ====================
const isPackageBoard = (boardType) => {
  if (!boardType) return false;
  const lower = boardType.toLowerCase();
  return ['half board', 'full board', 'all inclusive', 'halfboard', 'fullboard', 'allinclusive'].some(pkg => lower.includes(pkg));
};

const calculatePricing = (nettPrice, hasValidPass, passPurchaseType = null, referralDiscount = 0) => {
  const markup = nettPrice * MARKUP_RATE;
  const vatOnMarkup = markup * VAT_RATE;
  const priceBeforeDiscount = nettPrice + markup + vatOnMarkup;
  
  const applyDiscount = hasValidPass || passPurchaseType;
  let discountAmount = 0;
  let roomTotal = priceBeforeDiscount;
  
  if (applyDiscount) {
    discountAmount = priceBeforeDiscount * FREESTAYS_DISCOUNT;
    roomTotal = priceBeforeDiscount - discountAmount;
  }
  
  // Booking fee is waived if: buying a pass OR has referral discount
  const hasReferralDiscount = referralDiscount > 0;
  const bookingFee = (passPurchaseType || hasReferralDiscount) ? 0 : BOOKING_FEE;
  
  let passPrice = 0;
  if (passPurchaseType === 'one_time') passPrice = PASS_ONE_TIME_PRICE;
  if (passPurchaseType === 'annual') passPrice = PASS_ANNUAL_PRICE;
  
  const finalTotal = roomTotal + bookingFee + passPrice;
  
  return {
    nettPrice,
    markup,
    vatOnMarkup,
    priceBeforeDiscount,
    discountApplied: applyDiscount,
    discountAmount,
    roomTotal,
    bookingFee,
    passPrice,
    finalTotal,
    potentialSavings: applyDiscount ? 0 : priceBeforeDiscount * FREESTAYS_DISCOUNT,
    referralDiscountApplied: hasReferralDiscount,
    referralDiscountAmount: hasReferralDiscount ? BOOKING_FEE : 0
  };
};

// ==================== AUTH CONTEXT ====================
const AuthContext = createContext(null);

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem("freestays_token"));

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const savedToken = localStorage.getItem("freestays_token");
      if (savedToken) {
        const response = await axios.get(`${API}/auth/me`, {
          headers: { Authorization: `Bearer ${savedToken}` },
          withCredentials: true
        });
        setUser(response.data);
        setToken(savedToken);
      }
    } catch (e) {
      localStorage.removeItem("freestays_token");
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const response = await axios.post(`${API}/auth/login`, { email, password }, { withCredentials: true });
    setUser(response.data.user);
    setToken(response.data.token);
    localStorage.setItem("freestays_token", response.data.token);
    return response.data;
  };

  const register = async (email, password, name, referralCode = null) => {
    const response = await axios.post(`${API}/auth/register`, { 
      email, 
      password, 
      name,
      referral_code: referralCode 
    });
    setUser(response.data.user);
    setToken(response.data.token);
    localStorage.setItem("freestays_token", response.data.token);
    return response.data;
  };

  const loginWithGoogle = () => {
    const redirectUrl = window.location.origin + '/auth/callback';
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const logout = async () => {
    try {
      await axios.post(`${API}/auth/logout`, {}, { withCredentials: true });
    } catch (e) {}
    setUser(null);
    setToken(null);
    localStorage.removeItem("freestays_token");
  };

  const hasValidPass = () => {
    if (!user) return false;
    return user.pass_type === 'one_time' || user.pass_type === 'annual' || user.pass_type === 'b2b';
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, loginWithGoogle, setUser, setToken, checkAuth, hasValidPass }}>
      {children}
    </AuthContext.Provider>
  );
};

// ==================== DESTINATION SEARCH HOOK ====================
const useDestinationSearch = () => {
  const [query, setQuery] = useState("");
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDestination, setSelectedDestination] = useState(null);
  const debounceRef = useRef(null);

  const searchDestinations = useCallback(async (searchQuery) => {
    if (searchQuery.length < 2) {
      setDestinations([]);
      return;
    }
    
    setLoading(true);
    try {
      const response = await axios.get(`${API}/destinations/search`, {
        params: { q: searchQuery }
      });
      setDestinations(response.data.destinations || []);
    } catch (e) {
      console.error("Destination search error:", e);
      setDestinations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      searchDestinations(query);
    }, 300);
    return () => clearTimeout(debounceRef.current);
  }, [query, searchDestinations]);

  return { query, setQuery, destinations, loading, selectedDestination, setSelectedDestination };
};

// ==================== HEADER ====================
const Header = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { canInstall, isInstalled, handleInstall } = usePWAInstall();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/20" data-testid="header">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link to="/" className="flex items-center gap-2" data-testid="logo">
            <img 
              src="/assets/logo.png" 
              alt="Freestays" 
              className="h-10 md:h-12 w-auto object-contain"
            />
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors" data-testid="nav-search">
              {t('header.searchHotels', 'Search Hotels')}
            </Link>
            <Link to="/last-minute" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-1">
              <Zap className="w-4 h-4" /> {t('header.lastMinute')}
            </Link>
            <Link to="/how-it-works" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              {t('header.howItWorks', 'How It Works')}
            </Link>
            <Link to="/who-we-are" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              {t('header.whoWeAre', 'Who We Are')}
            </Link>
            <Link to="/refer-a-friend" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-1" data-testid="nav-refer">
              <Gift className="w-4 h-4" /> {t('header.referFriend', 'Refer a Friend')}
            </Link>
            <Link to="/contact" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors" data-testid="nav-contact">
              {t('footer.contact', 'Contact')}
            </Link>
            <Link to="/news" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-1" data-testid="nav-news">
              <FileText className="w-4 h-4" /> {t('header.news', 'News')}
            </Link>
            <Link to="/blog" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-1" data-testid="nav-blog">
              <BookOpen className="w-4 h-4" /> {t('header.blog', 'Blog')}
            </Link>
            {user && (
              <Link to="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors" data-testid="nav-dashboard">
                {t('dashboard.myBookings')}
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-2 md:gap-4">
            {/* Theme Toggle */}
            <ThemeToggle />
            
            {/* Language Selector */}
            <LanguageSelector />
            
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2" data-testid="user-menu">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={user.picture} />
                      <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                        {user.name?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden md:block text-sm font-medium">{user.name?.split(' ')[0]}</span>
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-3 py-2">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                    {user.pass_type && user.pass_type !== 'free' && (
                      <Badge className="mt-1 bg-accent text-accent-foreground text-xs">
                        <Crown className="w-3 h-3 mr-1" />
                        {user.pass_type === 'annual' ? t('pass.annualPass') : t('pass.oneTimePass')}
                      </Badge>
                    )}
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/dashboard')} data-testid="menu-dashboard">
                    <Ticket className="w-4 h-4 mr-2" /> {t('dashboard.myBookings')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/dashboard?tab=passcode')} data-testid="menu-passcode">
                    <Tag className="w-4 h-4 mr-2" /> {t('dashboard.myPass')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/refer-a-friend')} data-testid="menu-refer">
                    <Gift className="w-4 h-4 mr-2" /> {t('header.referFriend', 'Refer a Friend')}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="text-destructive" data-testid="menu-logout">
                    <LogOut className="w-4 h-4 mr-2" /> {t('auth.signIn', 'Log Out').includes('Log') ? 'Log Out' : 'Uitloggen'}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="ghost" className="hidden md:flex" data-testid="login-btn">{t('header.signIn')}</Button>
                  </DialogTrigger>
                  <AuthDialog />
                </Dialog>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="rounded-full px-6" data-testid="signup-btn">{t('hero.getFreeRoom')}</Button>
                  </DialogTrigger>
                  <AuthDialog defaultTab="register" />
                </Dialog>
              </div>
            )}

            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>
                    <img 
                      src="/assets/logo.png" 
                      alt="Freestays" 
                      className="h-10 w-auto object-contain"
                    />
                  </SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-4 mt-8">
                  <Link to="/" className="text-lg font-medium flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
                    <Search className="w-5 h-5" /> {t('header.searchHotels', 'Search Hotels')}
                  </Link>
                  <Link to="/last-minute" className="text-lg font-medium flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
                    <Zap className="w-5 h-5" /> {t('header.lastMinute')}
                  </Link>
                  <Link to="/how-it-works" className="text-lg font-medium flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
                    <Info className="w-5 h-5" /> {t('header.howItWorks', 'How It Works')}
                  </Link>
                  <Link to="/who-we-are" className="text-lg font-medium flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
                    <Users className="w-5 h-5" /> {t('header.whoWeAre', 'Who We Are')}
                  </Link>
                  <Link to="/refer-a-friend" className="text-lg font-medium flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
                    <Gift className="w-5 h-5" /> {t('header.referFriend', 'Refer a Friend')}
                  </Link>
                  <Link to="/contact" className="text-lg font-medium flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
                    <Phone className="w-5 h-5" /> {t('footer.contact', 'Contact')}
                  </Link>
                  <Link to="/news" className="text-lg font-medium flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
                    <FileText className="w-5 h-5" /> {t('header.news', 'News')}
                  </Link>
                  <Link to="/blog" className="text-lg font-medium flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
                    <BookOpen className="w-5 h-5" /> {t('header.blog', 'Blog')}
                  </Link>
                  
                  {/* Install App Link */}
                  {canInstall && !isInstalled && (
                    <button 
                      className="text-lg font-medium flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
                      onClick={async () => {
                        await handleInstall();
                        setMobileMenuOpen(false);
                      }}
                    >
                      <Download className="w-5 h-5" /> {t('pwa.installApp', 'Install App')}
                    </button>
                  )}
                  
                  {/* Login/Sign Up for non-logged-in users */}
                  {!user && (
                    <>
                      <Separator className="my-1" />
                      <button 
                        className="text-lg font-medium flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          setShowAuth(true);
                        }}
                      >
                        <LogIn className="w-5 h-5" /> {t('auth.signIn', 'Sign In')}
                      </button>
                      <button 
                        className="text-lg font-medium flex items-center gap-2 hover:text-primary transition-colors"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          setShowAuth(true);
                        }}
                      >
                        <UserPlus className="w-5 h-5" /> {t('auth.signUp', 'Sign Up')}
                      </button>
                    </>
                  )}
                  
                  {user && (
                    <>
                      <Separator className="my-1" />
                      <Link to="/dashboard" className="text-lg font-medium flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
                        <Ticket className="w-5 h-5" /> {t('dashboard.myBookings')}
                      </Link>
                      <Link to="/dashboard?tab=favorites" className="text-lg font-medium flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
                        <Heart className="w-5 h-5" /> {t('dashboard.favorites')}
                      </Link>
                      <Link to="/dashboard?tab=passcode" className="text-lg font-medium flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
                        <Crown className="w-5 h-5" /> {t('dashboard.myPass')}
                      </Link>
                      <Link to="/refer-a-friend" className="text-lg font-medium flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
                        <Gift className="w-5 h-5" /> {t('header.referFriend', 'Refer a Friend')}
                      </Link>
                    </>
                  )}
                  
                  {/* Mobile Language Selector */}
                  <Separator className="my-2" />
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground flex items-center gap-2">
                      <Languages className="w-4 h-4" /> {t('common.language', 'Language')}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {languages.map((lang) => (
                        <Button
                          key={lang.code}
                          variant={i18n.language === lang.code ? "default" : "outline"}
                          size="sm"
                          className="justify-start gap-2"
                          onClick={() => {
                            i18n.changeLanguage(lang.code);
                            setMobileMenuOpen(false);
                          }}
                        >
                          <span>{lang.flag}</span>
                          <span className="truncate">{lang.name}</span>
                        </Button>
                      ))}
                    </div>
                  </div>
                  
                  {/* Theme Toggle */}
                  <div className="pt-2 border-t border-border/50">
                    <p className="text-sm text-muted-foreground flex items-center gap-2 mb-2">
                      <Sun className="w-4 h-4" /> {t('common.theme', 'Theme')}
                    </p>
                    <ThemeToggle variant="outline" size="default" showLabel={true} />
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
};

// ==================== AUTH DIALOG ====================
// Auth Dialog Content - reusable for both trigger-based and controlled dialogs
const AuthDialogContent = ({ defaultTab = "login", onClose }) => {
  const { t } = useTranslation();
  const [tab, setTab] = useState(defaultTab);
  const { login, register, loginWithGoogle } = useAuth();
  const { canInstall, isInstalled, handleInstall } = usePWAInstall();
  const [loading, setLoading] = useState(false);
  const [resendingVerification, setResendingVerification] = useState(false);
  const [showVerificationError, setShowVerificationError] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "", name: "", referralCode: "" });
  const navigate = useNavigate();

  const handleResendVerification = async () => {
    setResendingVerification(true);
    try {
      await axios.post(`${API}/auth/resend-verification`, { email: formData.email });
      toast.success(t('auth.verificationEmailSent', 'Verification email sent! Please check your inbox.'));
      setShowVerificationError(false);
    } catch (error) {
      toast.error(error.response?.data?.detail || t('auth.resendFailed', 'Failed to resend verification email'));
    } finally {
      setResendingVerification(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setShowVerificationError(false);
    try {
      if (tab === "login") {
        await login(formData.email, formData.password);
        toast.success(t('auth.welcomeBack'));
      } else {
        await register(formData.email, formData.password, formData.name, formData.referralCode || null);
        toast.success(t('auth.accountCreated'));
      }
      // Close dialog on success
      if (onClose) onClose();
      // Navigate to dashboard after successful login
      navigate('/dashboard');
    } catch (error) {
      const errorMessage = error.response?.data?.detail || '';
      const statusCode = error.response?.status;
      // Check if it's an email verification error (403 status or message contains "verify")
      if (statusCode === 403 || errorMessage.toLowerCase().includes('verify')) {
        setShowVerificationError(true);
        toast.error(t('auth.emailNotVerified', 'Please verify your email before logging in.'));
      } else {
        toast.error(errorMessage || t('auth.authFailed'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    if (onClose) onClose();
    setTimeout(() => {
      window.location.href = '/forgot-password';
    }, 100);
  };

  const handleGoogleLogin = () => {
    loginWithGoogle();
    if (onClose) onClose();
  };

  return (
    <>
      {/* Header with gradient */}
      <div className="bg-gradient-to-br from-primary to-primary/80 p-4 sm:p-8 text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-accent/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        <div className="relative">
          <div className="w-14 h-14 sm:w-20 sm:h-20 bg-white/90 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-2 sm:mb-4 p-1.5 sm:p-2">
            <img src="/assets/logo.png" alt="Freestays" className="h-full w-auto object-contain" />
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-primary-foreground mb-1">
            {tab === "login" ? t('auth.welcomeBack') : t('auth.joinFreestays')}
          </h2>
          <p className="text-primary-foreground/80 text-xs sm:text-sm">
            {tab === "login" ? t('auth.signInSubtitle') : t('auth.createSubtitle')}
          </p>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid w-full grid-cols-2 bg-secondary/50 rounded-full p-1">
            <TabsTrigger value="login" className="rounded-full text-sm">{t('auth.signIn')}</TabsTrigger>
            <TabsTrigger value="register" className="rounded-full text-sm">{t('auth.createAccount')}</TabsTrigger>
          </TabsList>

          <form onSubmit={handleSubmit} className="mt-4 sm:mt-6 space-y-3 sm:space-y-4">
            {tab === "register" && (
              <div>
                <Label htmlFor="name-content" className="text-sm font-medium">{t('auth.fullName')}</Label>
                <Input id="name-content" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder={t('auth.namePlaceholder')} required={tab === "register"} className="h-10 sm:h-12 rounded-xl mt-1" />
              </div>
            )}
            <div>
              <Label htmlFor="email-content" className="text-sm font-medium">{t('auth.emailAddress')}</Label>
              <Input id="email-content" type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} placeholder={t('auth.emailPlaceholder')} required className="h-10 sm:h-12 rounded-xl mt-1" />
            </div>
            <div>
              <Label htmlFor="password-content" className="text-sm font-medium">{t('auth.password')}</Label>
              <Input id="password-content" type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} placeholder={t('auth.passwordPlaceholder')} required minLength={6} className="h-10 sm:h-12 rounded-xl mt-1" />
              {tab === "login" && (
                <button type="button" onClick={handleForgotPassword} className="text-xs text-primary hover:underline mt-2 block text-right w-full">
                  {t('auth.forgotPassword')}
                </button>
              )}
            </div>
            
            {tab === "register" && (
              <div>
                <Label htmlFor="referralCode-content" className="text-sm font-medium">{t('auth.referralCode')}</Label>
                <Input id="referralCode-content" value={formData.referralCode} onChange={(e) => setFormData({...formData, referralCode: e.target.value.toUpperCase()})} placeholder={t('auth.referralCodePlaceholder')} className="h-10 sm:h-12 rounded-xl mt-1" />
                <p className="text-xs text-muted-foreground mt-1">{t('auth.referralCodeHint')}</p>
              </div>
            )}

            {/* Email Verification Error Message */}
            {showVerificationError && tab === "login" && (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                      {t('auth.emailNotVerifiedTitle', 'Email Not Verified')}
                    </p>
                    <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                      {t('auth.emailNotVerifiedDesc', 'Please check your inbox and click the verification link.')}
                    </p>
                    <Button 
                      type="button"
                      variant="outline" 
                      size="sm" 
                      className="mt-2 h-8 text-xs border-amber-300 text-amber-700 hover:bg-amber-100 dark:border-amber-700 dark:text-amber-300 dark:hover:bg-amber-900/50"
                      onClick={handleResendVerification}
                      disabled={resendingVerification}
                    >
                      {resendingVerification ? (
                        <><Loader2 className="w-3 h-3 animate-spin mr-1" /> {t('auth.sending', 'Sending...')}</>
                      ) : (
                        <><Send className="w-3 h-3 mr-1" /> {t('auth.resendVerification', 'Resend Verification Email')}</>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            <Button type="submit" className="w-full rounded-full h-10 sm:h-12 font-semibold shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all" disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {tab === "login" ? t('auth.signIn') : t('auth.createAccount')}
            </Button>
          </form>

          <div className="relative my-4 sm:my-6">
            <div className="absolute inset-0 flex items-center"><Separator /></div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-3 text-muted-foreground">{t('auth.orContinueWith')}</span>
            </div>
          </div>

          <Button variant="outline" className="w-full rounded-full h-10 sm:h-12 font-medium hover:bg-secondary/80 transition-all" onClick={handleGoogleLogin}>
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </Button>
        </Tabs>
      </div>
    </>
  );
};

const AuthDialog = ({ defaultTab = "login" }) => {
  const { t } = useTranslation();
  const [tab, setTab] = useState(defaultTab);
  const { login, register, loginWithGoogle } = useAuth();
  const { canInstall, isInstalled, handleInstall } = usePWAInstall();
  const [loading, setLoading] = useState(false);
  const [resendingVerification, setResendingVerification] = useState(false);
  const [showVerificationError, setShowVerificationError] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "", name: "", referralCode: "" });
  const dialogCloseRef = useRef(null);

  const handleResendVerification = async () => {
    setResendingVerification(true);
    try {
      await axios.post(`${API}/auth/resend-verification`, { email: formData.email });
      toast.success(t('auth.verificationEmailSent', 'Verification email sent! Please check your inbox.'));
      setShowVerificationError(false);
    } catch (error) {
      toast.error(error.response?.data?.detail || t('auth.resendFailed', 'Failed to resend verification email'));
    } finally {
      setResendingVerification(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setShowVerificationError(false);
    try {
      if (tab === "login") {
        await login(formData.email, formData.password);
        toast.success(t('auth.welcomeBack'));
      } else {
        await register(formData.email, formData.password, formData.name, formData.referralCode || null);
        toast.success(t('auth.accountCreated'));
      }
      // Close dialog on success
      dialogCloseRef.current?.click();
    } catch (error) {
      const errorMessage = error.response?.data?.detail || '';
      const statusCode = error.response?.status;
      // Check if it's an email verification error (403 status or message contains "verify")
      if (statusCode === 403 || errorMessage.toLowerCase().includes('verify')) {
        setShowVerificationError(true);
        toast.error(t('auth.emailNotVerified', 'Please verify your email before logging in.'));
      } else {
        toast.error(errorMessage || t('auth.authFailed'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    // Close the dialog first
    if (dialogCloseRef.current) {
      dialogCloseRef.current.click();
    }
    // Navigate after a small delay to ensure dialog closes
    setTimeout(() => {
      window.location.href = '/forgot-password';
    }, 100);
  };

  return (
    <DialogContent className="sm:max-w-md rounded-3xl p-0 overflow-hidden max-h-[90vh] overflow-y-auto">
      {/* Hidden close button for programmatic closing */}
      <DialogClose ref={dialogCloseRef} className="hidden" />
      {/* Header with gradient - compact on mobile */}
      <div className="bg-gradient-to-br from-primary to-primary/80 p-4 sm:p-8 text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-accent/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        <div className="relative">
          <div className="w-14 h-14 sm:w-20 sm:h-20 bg-white/90 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-2 sm:mb-4 p-1.5 sm:p-2">
            <img 
              src="/assets/logo.png" 
              alt="Freestays" 
              className="h-full w-auto object-contain"
            />
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-primary-foreground mb-1">
            {tab === "login" ? t('auth.welcomeBack') : t('auth.joinFreestays')}
          </h2>
          <p className="text-primary-foreground/80 text-xs sm:text-sm">
            {tab === "login" ? t('auth.signInSubtitle') : t('auth.createSubtitle')}
          </p>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid w-full grid-cols-2 bg-secondary/50 rounded-full p-1">
            <TabsTrigger value="login" className="rounded-full text-sm">{t('auth.signIn')}</TabsTrigger>
            <TabsTrigger value="register" className="rounded-full text-sm">{t('auth.createAccount')}</TabsTrigger>
          </TabsList>

          <form onSubmit={handleSubmit} className="mt-4 sm:mt-6 space-y-3 sm:space-y-4">
            {tab === "register" && (
              <div>
                <Label htmlFor="name" className="text-sm font-medium">{t('auth.fullName')}</Label>
                <Input 
                  id="name" 
                  value={formData.name} 
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder={t('auth.namePlaceholder')}
                  required={tab === "register"}
                  className="h-10 sm:h-12 rounded-xl mt-1"
                  data-testid="input-name"
                />
              </div>
            )}
            <div>
              <Label htmlFor="email" className="text-sm font-medium">{t('auth.emailAddress')}</Label>
              <Input 
                id="email" 
                type="email"
                value={formData.email} 
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder={t('auth.emailPlaceholder')}
                required
                className="h-10 sm:h-12 rounded-xl mt-1"
                data-testid="input-email"
              />
            </div>
            <div>
              <Label htmlFor="password" className="text-sm font-medium">{t('auth.password')}</Label>
              <Input 
                id="password" 
                type="password"
                value={formData.password} 
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                placeholder={t('auth.passwordPlaceholder')}
                required
                minLength={6}
                className="h-10 sm:h-12 rounded-xl mt-1"
                data-testid="input-password"
              />
              {tab === "login" && (
                <button 
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs text-primary hover:underline mt-2 block text-right w-full"
                >
                  {t('auth.forgotPassword')}
                </button>
              )}
            </div>
            
            {tab === "register" && (
              <div>
                <Label htmlFor="referralCode" className="text-sm font-medium">{t('auth.referralCode')}</Label>
                <Input 
                  id="referralCode" 
                  value={formData.referralCode} 
                  onChange={(e) => setFormData({...formData, referralCode: e.target.value.toUpperCase()})}
                  placeholder={t('auth.referralCodePlaceholder')}
                  className="h-10 sm:h-12 rounded-xl mt-1"
                  data-testid="input-referral-code"
                />
                <p className="text-xs text-muted-foreground mt-1">{t('auth.referralCodeHint')}</p>
              </div>
            )}

            {/* Email Verification Error Message */}
            {showVerificationError && tab === "login" && (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                      {t('auth.emailNotVerifiedTitle', 'Email Not Verified')}
                    </p>
                    <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                      {t('auth.emailNotVerifiedDesc', 'Please check your inbox and click the verification link.')}
                    </p>
                    <Button 
                      type="button"
                      variant="outline" 
                      size="sm" 
                      className="mt-2 h-8 text-xs border-amber-300 text-amber-700 hover:bg-amber-100 dark:border-amber-700 dark:text-amber-300 dark:hover:bg-amber-900/50"
                      onClick={handleResendVerification}
                      disabled={resendingVerification}
                      data-testid="resend-verification-btn"
                    >
                      {resendingVerification ? (
                        <><Loader2 className="w-3 h-3 animate-spin mr-1" /> {t('auth.sending', 'Sending...')}</>
                      ) : (
                        <><Send className="w-3 h-3 mr-1" /> {t('auth.resendVerification', 'Resend Verification Email')}</>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full rounded-full h-10 sm:h-12 font-semibold shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all" 
              disabled={loading} 
              data-testid="submit-auth"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {tab === "login" ? t('auth.signIn') : t('auth.createAccount')}
            </Button>
          </form>

          <div className="relative my-4 sm:my-6">
            <div className="absolute inset-0 flex items-center"><Separator /></div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-3 text-muted-foreground">{t('auth.orContinueWith')}</span>
            </div>
          </div>

          <Button 
            variant="outline" 
            className="w-full rounded-full h-10 sm:h-12 font-medium hover:bg-secondary/80 transition-all" 
            onClick={loginWithGoogle} 
            data-testid="google-login"
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </Button>

          {/* Benefits reminder - hidden on very small screens */}
          <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-accent/10 rounded-2xl hidden xs:block">
            <p className="text-xs text-center text-muted-foreground mb-2">With a Freestays account you get:</p>
            <div className="flex justify-center gap-3 sm:gap-4 text-xs">
              <span className="flex items-center gap-1 text-primary font-medium">
                <Gift className="w-3.5 h-3.5" /> Free Rooms
              </span>
              <span className="flex items-center gap-1 text-primary font-medium">
                <Percent className="w-3.5 h-3.5" /> No Fees
              </span>
              <span className="flex items-center gap-1 text-primary font-medium">
                <Shield className="w-3.5 h-3.5" /> Secure
              </span>
            </div>
          </div>
          
          {/* PWA Install Prompt */}
          {canInstall && !isInstalled && (
            <div className="mt-3 sm:mt-4 p-2 sm:p-3 bg-primary/5 border border-primary/20 rounded-xl">
              {tab === "register" ? (
                // Register tab - Download to start
                <button 
                  onClick={handleInstall}
                  className="w-full flex items-center justify-center gap-2 text-xs sm:text-sm text-primary hover:text-primary/80 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>{t('pwa.downloadToStart', 'Download our Freestays app to get started!')}</span>
                </button>
              ) : (
                // Login tab - Already downloaded?
                <button 
                  onClick={handleInstall}
                  className="w-full flex items-center justify-center gap-2 text-xs sm:text-sm text-primary hover:text-primary/80 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>{t('pwa.alreadyDownloaded', 'Did you download our Freestays app already?')}</span>
                </button>
              )}
            </div>
          )}
        </Tabs>
      </div>
    </DialogContent>
  );
};

// ==================== AUTH CALLBACK ====================
const AuthCallback = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { setUser, setToken } = useAuth();
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processAuth = async () => {
      const hash = location.hash;
      const sessionId = new URLSearchParams(hash.slice(1)).get('session_id');
      
      if (sessionId) {
        try {
          const response = await axios.get(`${API}/auth/session`, {
            headers: { "X-Session-ID": sessionId }
          });
          
          setUser(response.data);
          if (response.data.session_token) {
            setToken(response.data.session_token);
            localStorage.setItem("freestays_token", response.data.session_token);
          }
          
          toast.success("Welcome to Freestays!");
          navigate('/dashboard', { replace: true });
        } catch (error) {
          toast.error("Authentication failed");
          navigate('/', { replace: true });
        }
      } else {
        navigate('/', { replace: true });
      }
    };

    processAuth();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
        <p className="mt-4 text-muted-foreground">Completing sign in...</p>
      </div>
    </div>
  );
};

// ==================== VERIFY EMAIL PAGE ====================
const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [message, setMessage] = useState('');
  const hasVerified = useRef(false);

  useEffect(() => {
    if (hasVerified.current) return;
    hasVerified.current = true;

    const verifyEmail = async () => {
      const token = searchParams.get('token');
      if (!token) {
        setStatus('error');
        setMessage('Invalid verification link.');
        return;
      }

      try {
        const response = await axios.post(`${API}/auth/verify-email`, { token });
        setStatus('success');
        setMessage(response.data.message);
        setTimeout(() => navigate('/'), 3000);
      } catch (error) {
        setStatus('error');
        setMessage(error.response?.data?.detail || 'Verification failed. Please try again.');
      }
    };

    verifyEmail();
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-secondary/5 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 ${
            status === 'success' ? 'bg-green-100' : status === 'error' ? 'bg-red-100' : 'bg-primary/10'
          }`}>
            {status === 'verifying' && <Loader2 className="w-8 h-8 animate-spin text-primary" />}
            {status === 'success' && <CheckCircle className="w-8 h-8 text-green-600" />}
            {status === 'error' && <XCircle className="w-8 h-8 text-red-600" />}
          </div>
          <CardTitle className="font-serif text-2xl">
            {status === 'verifying' && 'Verifying Email...'}
            {status === 'success' && 'Email Verified!'}
            {status === 'error' && 'Verification Failed'}
          </CardTitle>
          <CardDescription>{message}</CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          {status === 'success' && (
            <p className="text-sm text-muted-foreground mb-4">Redirecting to homepage...</p>
          )}
          {status === 'error' && (
            <Button onClick={() => navigate('/')} className="mt-4">
              Go to Homepage
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

// ==================== FORGOT PASSWORD PAGE ====================
const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(`${API}/auth/forgot-password`, { email });
      setSent(true);
      toast.success('Password reset email sent!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-secondary/5 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 p-2 shadow-sm border">
            <img src="/assets/logo.png" alt="Freestays" className="h-full w-auto object-contain" />
          </div>
          <CardTitle className="font-serif text-2xl">Forgot Password</CardTitle>
          <CardDescription>
            {sent 
              ? "Check your email for a password reset link" 
              : "Enter your email and we'll send you a reset link"
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sent ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <Mail className="w-8 h-8 text-green-600" />
              </div>
              <p className="text-sm text-muted-foreground">
                If an account exists with <strong>{email}</strong>, you'll receive an email with instructions to reset your password.
              </p>
              <Link to="/">
                <Button variant="outline" className="w-full mt-4">
                  Back to Homepage
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="reset-email">Email Address</Label>
                <Input
                  id="reset-email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-12 rounded-xl mt-1.5"
                />
              </div>
              <Button type="submit" className="w-full h-12 rounded-full" disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Mail className="w-4 h-4 mr-2" />}
                Send Reset Link
              </Button>
              <Link to="/" className="block text-center">
                <Button variant="link" className="text-sm">
                  Back to Sign In
                </Button>
              </Link>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

// ==================== RESET PASSWORD PAGE ====================
const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const token = searchParams.get('token');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      await axios.post(`${API}/auth/reset-password`, { token, new_password: password });
      setSuccess(true);
      toast.success('Password reset successfully!');
      setTimeout(() => navigate('/'), 3000);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-secondary/5 px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
            <CardTitle className="font-serif text-2xl">Invalid Link</CardTitle>
            <CardDescription>This password reset link is invalid or has expired.</CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Link to="/forgot-password">
              <Button className="mt-4">Request New Link</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-secondary/5 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 p-2 shadow-sm border">
            <img src="/assets/logo.png" alt="Freestays" className="h-full w-auto object-contain" />
          </div>
          <CardTitle className="font-serif text-2xl">
            {success ? 'Password Reset!' : 'Reset Password'}
          </CardTitle>
          <CardDescription>
            {success ? 'Your password has been reset successfully' : 'Enter your new password below'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {success ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <p className="text-sm text-muted-foreground">Redirecting to homepage...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="new-password">New Password</Label>
                <Input
                  id="new-password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="h-12 rounded-xl mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="confirm-password">Confirm Password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  className="h-12 rounded-xl mt-1.5"
                />
              </div>
              <Button type="submit" className="w-full h-12 rounded-full" disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Lock className="w-4 h-4 mr-2" />}
                Reset Password
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

// ==================== CHILDREN AGES DIALOG ====================
const ChildrenAgesDialog = ({ open, onOpenChange, childrenCount, childrenAges, onAgesChange, onConfirm }) => {
  const { t } = useTranslation();
  
  // Initialize ages based on childrenCount, ensuring proper defaults
  const getInitialAges = (count, existingAges) => {
    const newAges = [...(existingAges || [])];
    while (newAges.length < count) {
      newAges.push(5); // Default age
    }
    while (newAges.length > count) {
      newAges.pop();
    }
    return newAges;
  };

  const [ages, setAges] = useState(() => getInitialAges(childrenCount, childrenAges));

  // Update ages when dialog opens with different childrenCount
  useEffect(() => {
    if (open) {
      setAges(getInitialAges(childrenCount, childrenAges));
    }
  }, [open, childrenCount, childrenAges]);

  const updateAge = (index, newAge) => {
    const newAges = [...ages];
    newAges[index] = newAge;
    setAges(newAges);
  };

  const handleConfirm = () => {
    onAgesChange(ages);
    onConfirm?.();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="children-ages-dialog">
        <DialogHeader>
          <DialogTitle className="font-serif flex items-center gap-2">
            <Users className="w-5 h-5" />
            Children&apos;s Ages
          </DialogTitle>
          <DialogDescription>
            Please select the age of each child (0-17 years)
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {Array.from({ length: childrenCount }).map((_, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
              <span className="font-medium">{t('search.childNumber', 'Child {{number}}').replace('{{number}}', index + 1)}</span>
              <Select 
                value={String(ages[index] ?? 5)} 
                onValueChange={(value) => updateAge(index, parseInt(value))}
              >
                <SelectTrigger className="w-32" data-testid={`child-age-select-${index}`}>
                  <SelectValue placeholder={t('search.agePlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 18 }).map((_, age) => (
                    <SelectItem key={age} value={String(age)}>
                      {age === 0 ? t('search.underOneYear', 'Under 1 year') : age === 1 ? t('search.oneYear', '1 year') : t('search.years', '{{age}} years').replace('{{age}}', age)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{t('common.cancel', 'Cancel')}</Button>
          <Button onClick={handleConfirm} data-testid="confirm-children-ages">
            Confirm Ages
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// ==================== GUEST SELECTOR WITH CHILDREN AGES ====================
const GuestSelector = ({ guests, setGuests, childrenAges, setChildrenAges, variant = "default" }) => {
  const [showAgesDialog, setShowAgesDialog] = useState(false);

  const handleChildrenChange = (newCount) => {
    const updatedGuests = { ...guests, children: newCount };
    setGuests(updatedGuests);
    
    // If increasing children, show ages dialog
    if (newCount > 0 && newCount > guests.children) {
      setShowAgesDialog(true);
    }
    
    // Adjust ages array
    if (newCount === 0) {
      setChildrenAges([]);
    } else if (newCount < childrenAges.length) {
      setChildrenAges(childrenAges.slice(0, newCount));
    }
  };

  const buttonClass = variant === "outline" 
    ? "h-11" 
    : "h-12 rounded-xl bg-white/50 border-0 px-4";

  return (
    <>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" className={buttonClass} data-testid="guest-selector">
            <Users className="mr-2 h-5 w-5 text-muted-foreground" />
            {guests.adults} Adults, {guests.children} Children
            <ChevronDown className="ml-2 w-4 h-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80" align="start">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-medium">Adults</span>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="h-8 w-8" 
                  onClick={() => setGuests({...guests, adults: Math.max(1, guests.adults - 1)})}
                >-</Button>
                <span className="w-8 text-center">{guests.adults}</span>
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="h-8 w-8" 
                  onClick={() => setGuests({...guests, adults: guests.adults + 1})}
                >+</Button>
              </div>
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div>
                <span className="font-medium">Children</span>
                <p className="text-xs text-muted-foreground">Ages 0-17</p>
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="h-8 w-8" 
                  onClick={() => handleChildrenChange(Math.max(0, guests.children - 1))}
                >-</Button>
                <span className="w-8 text-center">{guests.children}</span>
                <Button 
                  variant="outline" 
                  size="icon" 
                  className="h-8 w-8" 
                  onClick={() => handleChildrenChange(guests.children + 1)}
                >+</Button>
              </div>
            </div>

            {guests.children > 0 && (
              <>
                <Separator />
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Children&apos;s ages:</span>
                    <Button 
                      variant="link" 
                      size="sm" 
                      className="text-primary p-0 h-auto"
                      onClick={() => setShowAgesDialog(true)}
                      data-testid="edit-children-ages"
                    >
                      <Edit className="w-3 h-3 mr-1" />
                      Edit ages
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {childrenAges.map((age, i) => (
                      <Badge key={i} variant="secondary" className="px-3 py-1">
                        Child {i + 1}: {age} {age === 1 ? 'year' : 'years'}
                      </Badge>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </PopoverContent>
      </Popover>

      <ChildrenAgesDialog
        open={showAgesDialog}
        onOpenChange={setShowAgesDialog}
        childrenCount={guests.children}
        childrenAges={childrenAges}
        onAgesChange={setChildrenAges}
      />
    </>
  );
};

// ==================== DESTINATION AUTOCOMPLETE ====================
const DestinationAutocomplete = ({ value, onChange, onSelect, placeholder = "City, region, or hotel name" }) => {
  const { query, setQuery, destinations, loading, setSelectedDestination } = useDestinationSearch();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setQuery(value);
  }, [value, setQuery]);

  const handleSelect = (dest) => {
    setSelectedDestination(dest);
    onChange(dest.name);
    onSelect(dest);
    setOpen(false);
  };

  // Separate destinations and hotels for better display
  const destinationResults = destinations.filter(d => d.type !== 'hotel');
  const hotelResults = destinations.filter(d => d.type === 'hotel');

  return (
    <div className="relative">
      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground z-10" />
      <Input 
        placeholder={placeholder}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        className="pl-10 h-14 rounded-xl bg-white/50 border-0 text-base"
        data-testid="search-destination"
      />
      
      {open && (value.length >= 2) && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-card rounded-xl shadow-lg border z-50 max-h-80 overflow-auto">
          {loading ? (
            <div className="p-4 text-center">
              <Loader2 className="w-5 h-5 animate-spin mx-auto text-muted-foreground" />
            </div>
          ) : destinations.length > 0 ? (
            <>
              {/* Destinations Section */}
              {destinationResults.length > 0 && (
                <div>
                  <div className="px-4 py-2 bg-secondary/50 text-xs font-semibold text-muted-foreground uppercase tracking-wide sticky top-0">
                    Destinations
                  </div>
                  {destinationResults.map((dest) => (
                    <button
                      key={`dest-${dest.id}`}
                      className="w-full px-4 py-3 text-left hover:bg-secondary flex items-center gap-3 transition-colors"
                      onClick={() => handleSelect(dest)}
                      data-testid={`dest-option-${dest.id}`}
                    >
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <MapPin className="w-4 h-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{dest.name}</p>
                        <p className="text-sm text-muted-foreground truncate">{dest.country} • {dest.hotel_count || 0} hotels</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
              
              {/* Hotels Section */}
              {hotelResults.length > 0 && (
                <div>
                  <div className="px-4 py-2 bg-secondary/50 text-xs font-semibold text-muted-foreground uppercase tracking-wide sticky top-0">
                    Hotels
                  </div>
                  {hotelResults.map((dest) => (
                    <button
                      key={`hotel-${dest.hotel_id}`}
                      className="w-full px-4 py-3 text-left hover:bg-secondary flex items-center gap-3 transition-colors"
                      onClick={() => handleSelect(dest)}
                      data-testid={`hotel-option-${dest.hotel_id}`}
                    >
                      {dest.thumbnail ? (
                        <img 
                          src={dest.thumbnail} 
                          alt={dest.name}
                          className="w-12 h-12 rounded-lg object-cover flex-shrink-0 bg-secondary"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div 
                        className={`w-12 h-12 rounded-lg bg-accent/20 items-center justify-center flex-shrink-0 ${dest.thumbnail ? 'hidden' : 'flex'}`}
                      >
                        <Building2 className="w-5 h-5 text-accent-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{dest.name}</p>
                        <p className="text-sm text-muted-foreground truncate">{dest.country}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="p-4 text-center text-muted-foreground">
              No destinations or hotels found
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ==================== LAST MINUTE DEALS SECTION ====================
const LastMinuteDeals = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user, hasValidPass } = useAuth();
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['lastMinuteDeals'],
    queryFn: async () => {
      const response = await axios.get(`${API}/hotels/last-minute`);
      return response.data;
    }
  });

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;
    
    setSubscribing(true);
    try {
      await axios.post(`${API}/newsletter/subscribe`, { email });
      setSubscribed(true);
      toast.success('Successfully subscribed to our newsletter!');
    } catch (error) {
      toast.error('Failed to subscribe. Please try again.');
    } finally {
      setSubscribing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="grid md:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => (
          <Card key={i} className="overflow-hidden">
            <div className="h-48 skeleton" />
            <div className="p-4 space-y-2">
              <div className="h-5 w-32 skeleton rounded" />
              <div className="h-4 w-24 skeleton rounded" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  const hotels = data?.hotels || [];
  const badgeText = data?.badge_text || t('lastMinute.badge', 'Hot Deals');

  // Show "no offers" card when no real last minute deals are available
  if (hotels.length === 0) {
    return (
      <Card className="overflow-hidden bg-gradient-to-br from-accent/10 to-primary/10 border-accent/30">
        <div className="p-8 md:p-12 text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-accent/20 flex items-center justify-center">
            <Clock className="w-10 h-10 text-accent" />
          </div>
          <h3 className="text-2xl font-serif font-semibold mb-3">
            {t('lastMinute.emptyTitle', 'Here we will show you our Last Minute deals')}
          </h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            {t('lastMinute.emptySubtitle', 'Check later for our exclusive offers with up to 30% off selected hotels!')}
          </p>
          
          {!subscribed ? (
            <div className="max-w-sm mx-auto">
              <p className="text-sm font-medium mb-3">
                {t('lastMinute.subscribeTitle', 'Subscribe to get Last Minute deals in your inbox')}
              </p>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <Input
                  type="email"
                  placeholder={t('newsletter.emailPlaceholder')}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1"
                  required
                />
                <Button type="submit" disabled={subscribing} className="shrink-0">
                  {subscribing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Mail className="w-4 h-4 mr-1" />
                      {t('lastMinute.subscribeButton', 'Subscribe')}
                    </>
                  )}
                </Button>
              </form>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 text-green-600">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">You're subscribed! We'll notify you of new deals.</span>
            </div>
          )}
        </div>
      </Card>
    );
  }

  // Dynamically adjust grid columns based on number of hotels
  const gridCols = hotels.length <= 3 ? 'md:grid-cols-3' : hotels.length === 4 ? 'md:grid-cols-4' : 'md:grid-cols-3 lg:grid-cols-5';
  
  return (
    <div className={`grid ${gridCols} gap-6`}>
      {hotels.map(hotel => {
        const pricing = calculatePricing(hotel.min_price, hasValidPass?.());
        
        return (
          <Card key={hotel.hotel_id} className="overflow-hidden card-hover group" data-testid={`lastminute-${hotel.hotel_id}`}>
            <div className="relative h-48 overflow-hidden">
              <img 
                src={hotel.image_url || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400'} 
                alt={hotel.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <Badge className="absolute top-3 left-3 bg-red-500 text-white">
                <Zap className="w-3 h-3 mr-1" />
                {badgeText}
              </Badge>
              <Badge className="absolute top-3 right-3 bg-accent text-accent-foreground">
                -30%
              </Badge>
            </div>
            <div className="p-4">
              <h3 className="font-semibold truncate">{hotel.name}</h3>
              <p className="text-sm text-muted-foreground">{hotel.city}, {hotel.country}</p>
              <div className="flex items-end justify-between mt-3">
                <div>
                  <span className="text-xl font-semibold">€{pricing.roomTotal.toFixed(0)}</span>
                  <span className="text-sm text-muted-foreground">/night</span>
                </div>
                <Button 
                  size="sm" 
                  className="rounded-full"
                  onClick={() => navigate(`/hotel/${hotel.hotel_id}?checkIn=${hotel.last_minute_check_in || format(addDays(new Date(), 1), 'yyyy-MM-dd')}&checkOut=${hotel.last_minute_check_out || format(addDays(new Date(), 3), 'yyyy-MM-dd')}&adults=2&children=0&b2c=1&destinationId=${hotel.fetched_destination_id || hotel.destination_id || ''}&destination=${encodeURIComponent(hotel.fetched_destination || hotel.city || '')}`)}
                >
                  Book Now
                </Button>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
};

// Testimonial Submit Form Component
const TestimonialSubmitForm = ({ isOpen, onClose, bookingId = '', hotelName = '' }) => {
  const { t } = useTranslation();
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error('Please fill in all fields');
      return;
    }
    
    setSubmitting(true);
    try {
      const token = localStorage.getItem('freestays_token');
      if (!token) {
        toast.error('Please log in to submit a review');
        return;
      }
      
      await axios.post(`${API}/testimonials`, {
        booking_id: bookingId,
        hotel_name: hotelName,
        rating,
        title,
        content
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setSubmitted(true);
      toast.success('Thank you! Your review has been submitted for approval.');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500" />
              {submitted ? 'Thank You!' : 'Share Your Experience'}
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {submitted ? (
            <div className="text-center py-6">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Review Submitted!</h3>
              <p className="text-muted-foreground mb-4">
                Your review has been submitted and will be visible after approval.
              </p>
              <Button onClick={onClose}>Close</Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {hotelName && (
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">Reviewing:</p>
                  <p className="font-medium">{hotelName}</p>
                </div>
              )}
              
              {/* Rating */}
              <div className="space-y-2">
                <Label>Your Rating</Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-8 h-8 ${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="review-title">Review Title</Label>
                <Input
                  id="review-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Summarize your experience..."
                  maxLength={100}
                />
              </div>
              
              {/* Content */}
              <div className="space-y-2">
                <Label htmlFor="review-content">Your Review</Label>
                <Textarea
                  id="review-content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Tell us about your stay..."
                  rows={4}
                  maxLength={500}
                />
                <p className="text-xs text-muted-foreground text-right">{content.length}/500</p>
              </div>
              
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Submit Review
                  </>
                )}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

// Testimonials Section Component
const TestimonialsSection = () => {
  const { t } = useTranslation();
  const { user } = useAuth();  // Get user from auth context
  const { data, isLoading } = useQuery({
    queryKey: ['testimonials'],
    queryFn: async () => {
      const response = await axios.get(`${API}/testimonials`);
      return response.data.testimonials;
    }
  });

  const testimonials = data || [];

  if (isLoading) {
    return (
      <section className="py-20 bg-background/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-8 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 md:py-28 bg-background/90 backdrop-blur-sm overflow-hidden" data-testid="testimonials-section">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20">
            <Star className="w-3 h-3 mr-1 fill-current" /> {t('testimonials.badge')}
          </Badge>
          <h2 className="font-serif text-3xl md:text-4xl font-semibold mb-4">
            {t('testimonials.title')}
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            {t('testimonials.subtitle')}
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.slice(0, 4).map((testimonial, index) => (
            <Card 
              key={testimonial.testimonial_id} 
              className="p-6 rounded-2xl border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-card relative overflow-hidden group"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Decorative gradient */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-primary/5 to-transparent rounded-full -translate-y-1/2 translate-x-1/2 group-hover:from-primary/10 transition-all" />
              
              {/* Rating Stars */}
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-4 h-4 ${i < testimonial.rating ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-200 text-gray-200'}`} 
                  />
                ))}
              </div>
              
              {/* Title */}
              <h4 className="font-semibold text-base mb-2 line-clamp-1">{testimonial.title}</h4>
              
              {/* Content */}
              <p className="text-sm text-muted-foreground mb-4 line-clamp-3 leading-relaxed">
                "{testimonial.content}"
              </p>
              
              {/* Author & Hotel */}
              <div className="pt-4 border-t border-border/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-primary-foreground font-semibold text-sm">
                    {testimonial.user_name?.charAt(0) || 'G'}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{testimonial.user_name}</p>
                    {testimonial.hotel_name && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {testimonial.hotel_name}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Stats Bar */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          <div className="text-center p-6 rounded-2xl bg-card shadow-md">
            <div className="text-3xl md:text-4xl font-bold text-primary mb-2">4.9</div>
            <div className="flex justify-center gap-0.5 mb-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            <p className="text-sm text-muted-foreground">{t('testimonials.averageRating')}</p>
          </div>
          <div className="text-center p-6 rounded-2xl bg-card shadow-md">
            <div className="text-3xl md:text-4xl font-bold text-primary mb-2">15K+</div>
            <p className="text-sm text-muted-foreground mt-2">{t('testimonials.happyGuests')}</p>
          </div>
          <div className="text-center p-6 rounded-2xl bg-card shadow-md">
            <div className="text-3xl md:text-4xl font-bold text-primary mb-2">€2.5M</div>
            <p className="text-sm text-muted-foreground mt-2">{t('testimonials.totalSaved')}</p>
          </div>
          <div className="text-center p-6 rounded-2xl bg-card shadow-md">
            <div className="text-3xl md:text-4xl font-bold text-primary mb-2">98%</div>
            <p className="text-sm text-muted-foreground mt-2">{t('testimonials.wouldRecommend')}</p>
          </div>
        </div>
        
        {/* Write Review CTA */}
        <div className="mt-12 text-center">
          <p className="text-muted-foreground mb-4">Have you stayed with us? Share your experience!</p>
          <Button
            variant="outline"
            size="lg"
            onClick={async () => {
              // Check if user is logged in using auth context
              if (!user) {
                toast.error('Please log in to write a review');
                return;
              }
              
              const token = localStorage.getItem('freestays_token');
              if (!token) {
                toast.error('Please log in to write a review');
                return;
              }
              
              // Check if user is eligible to write a review
              try {
                const response = await axios.get(`${API}/testimonials/can-review`, {
                  headers: { Authorization: `Bearer ${token}` }
                });
                
                if (!response.data.can_review) {
                  // Show specific message based on reason
                  if (response.data.reason === 'login_required') {
                    toast.error('Please log in to write a review');
                  } else {
                    toast.error(response.data.message || 'You need a completed stay to write a review');
                  }
                  return;
                }
                
                // User is eligible - open the review form with their completed bookings
                window.dispatchEvent(new CustomEvent('openReviewForm', { 
                  detail: { completedBookings: response.data.completed_bookings }
                }));
              } catch (error) {
                console.error('Review eligibility check failed:', error);
                // Check if it's an auth error
                if (error.response?.status === 401) {
                  toast.error('Please log in to write a review');
                } else {
                  toast.error(error.response?.data?.detail || error.response?.data?.message || 'Unable to verify review eligibility. Please try again.');
                }
              }
            }}
            className="gap-2"
          >
            <Edit className="w-4 h-4" />
            Write a Review
          </Button>
        </div>
      </div>
    </section>
  );
};

// How It Works Tabbed Component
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

// Last Minute Section with dynamic settings
const LastMinuteSection = () => {
  const { t } = useTranslation();
  const { data, isLoading } = useQuery({
    queryKey: ['lastMinuteDeals'],
    queryFn: async () => {
      const response = await axios.get(`${API}/hotels/last-minute`);
      return response.data;
    }
  });

  // Use settings from API response directly (not from translation)
  const title = data?.title || t('lastMinute.sectionTitle', 'Last Minute Offers');
  const subtitle = data?.subtitle || t('lastMinute.sectionSubtitle', 'Book now and save up to 50% on selected hotels');
  const badgeText = data?.badge_text || t('lastMinute.badge', 'Hot Deals');
  
  // Get dates from the first hotel's stored dates (from admin fetch)
  const hotels = data?.hotels || [];
  const firstHotel = hotels[0];
  const checkIn = firstHotel?.last_minute_check_in || data?.check_in;
  const checkOut = firstHotel?.last_minute_check_out || data?.check_out;

  return (
    <section className="py-16 md:py-20 bg-red-50/80 dark:bg-red-950/20 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <Badge className="mb-2 bg-red-500 text-white">
              <Zap className="w-3 h-3 mr-1" /> {badgeText}
            </Badge>
            <h2 className="font-serif text-3xl font-semibold">{title}</h2>
            <p className="text-muted-foreground">{subtitle}</p>
            {checkIn && checkOut && (
              <p className="text-sm text-red-600 mt-1">
                {t('lastMinute.travelDates', 'Travel dates')}: {format(new Date(checkIn), 'MMM d, yyyy')} - {format(new Date(checkOut), 'MMM d, yyyy')}
              </p>
            )}
          </div>
          <Link to="/last-minute" className="hidden md:flex items-center text-sm font-medium text-primary hover:underline">
            {t('lastMinute.viewAll', 'View all')} <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>
        <LastMinuteDeals />
      </div>
    </section>
  );
};

// ==================== HOME PAGE ====================
const HomePage = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [destination, setDestination] = useState("");
  const [destinationId, setDestinationId] = useState("");
  const [resortId, setResortId] = useState("");
  const [checkIn, setCheckIn] = useState(addDays(new Date(), 7));
  const [checkOut, setCheckOut] = useState(addDays(new Date(), 10));
  const [guests, setGuests] = useState({ adults: 2, children: 0, rooms: 1 });
  const [childrenAges, setChildrenAges] = useState([]);
  const [selectedHotel, setSelectedHotel] = useState(null); // For direct hotel selection
  const [showLoginDialog, setShowLoginDialog] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  
  // Country-aware destination for "View all" link
  const [userCountryDestination, setUserCountryDestination] = useState(null);
  
  // Detect user's country and get corresponding destination ID
  useEffect(() => {
    const detectCountryDestination = async () => {
      try {
        // Get user's country from backend geolocation endpoint (proxy to avoid CORS)
        const geoRes = await axios.get(`${API}/geolocation`);
        const countryName = geoRes.data?.country;
        const countryCode = geoRes.data?.countryCode;
        
        if (countryName) {
          // Map common country names to Sunhotels search terms
          const countryMapping = {
            'United States': 'USA',
            'United Kingdom': 'England', // Sunhotels uses England, Scotland, Wales separately
            'Great Britain': 'England',
            'The Netherlands': 'Netherlands',
            'Czech Republic': 'Czechia',
            'Czechia': 'Czech Republic',
          };
          
          const searchTerm = countryMapping[countryName] || countryName;
          
          // Search for the country destination to get its ID
          const destRes = await axios.get(`${API}/destinations/search?q=${encodeURIComponent(searchTerm)}`);
          const destinations = destRes.data?.destinations || [];
          
          // Find a destination that matches the user's country (type=country)
          const countryDest = destinations.find(d => 
            d.type === 'country' && 
            (d.name?.toLowerCase() === searchTerm?.toLowerCase() ||
             d.name?.toLowerCase() === countryName?.toLowerCase())
          );
          
          if (countryDest) {
            setUserCountryDestination({
              destinationId: countryDest.id || countryDest.destination_id,
              name: countryDest.name
            });
          }
        }
      } catch (err) {
        console.log('Could not detect country destination:', err);
      }
    };
    
    detectCountryDestination();
  }, []);
  
  // Listen for review form open event
  useEffect(() => {
    const handleOpenReview = () => setShowReviewForm(true);
    window.addEventListener('openReviewForm', handleOpenReview);
    return () => window.removeEventListener('openReviewForm', handleOpenReview);
  }, []);

  // Handle URL params for login trigger (from pass expiration email links)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const shouldLogin = params.get('login') === 'true';
    const renewType = params.get('renew');
    const upgradeType = params.get('upgrade');
    
    if (shouldLogin && !user) {
      setShowLoginDialog(true);
      // Clean up URL params after handling
      const newParams = new URLSearchParams(location.search);
      newParams.delete('login');
      const newUrl = newParams.toString() ? `${location.pathname}?${newParams.toString()}` : location.pathname;
      window.history.replaceState({}, '', newUrl);
    }
    
    // If user is already logged in and wants to renew/upgrade, redirect to dashboard
    if (user && (renewType || upgradeType)) {
      navigate('/dashboard');
    }
  }, [location, user, navigate]);

  const handleSearch = () => {
    // If a specific hotel is selected, go directly to hotel page
    if (selectedHotel) {
      const checkInStr = format(checkIn, 'yyyy-MM-dd');
      const checkOutStr = format(checkOut, 'yyyy-MM-dd');
      const destIdParam = selectedHotel.dest_id ? `&destinationId=${selectedHotel.dest_id}` : '';
      const resortIdParam = selectedHotel.resort_id ? `&resortId=${selectedHotel.resort_id}` : '';
      navigate(`/hotel/${selectedHotel.hotel_id}?checkIn=${checkInStr}&checkOut=${checkOutStr}&adults=${guests.adults}&children=${guests.children}${destIdParam}${resortIdParam}`);
      return;
    }
    
    const params = new URLSearchParams({
      destination,
      destinationId: destinationId || '',
      resortId: resortId || '',
      checkIn: format(checkIn, 'yyyy-MM-dd'),
      checkOut: format(checkOut, 'yyyy-MM-dd'),
      adults: guests.adults.toString(),
      children: guests.children.toString(),
      childrenAges: childrenAges.join(','),
      rooms: guests.rooms.toString()
    });
    navigate(`/search?${params.toString()}`);
  };

  const handleDestinationSelect = (dest) => {
    // If it's a hotel, store hotel info and let user pick dates
    if (dest.type === 'hotel' && dest.hotel_id) {
      setSelectedHotel({
        hotel_id: dest.hotel_id,
        name: dest.name,
        dest_id: dest.id,
        resort_id: dest.resort_id || '',
        thumbnail: dest.thumbnail
      });
      setDestination(dest.name);
      setDestinationId(dest.id);
      return;
    }
    // Otherwise, set destination for search
    setSelectedHotel(null); // Clear any selected hotel
    setDestination(dest.name);
    setDestinationId(dest.id);
    setResortId(dest.resort_id || '');
  };

  const clearSelectedHotel = () => {
    setSelectedHotel(null);
    setDestination('');
    setDestinationId('');
  };

  const [featuredDestinations, setFeaturedDestinations] = useState([
    { name: "Santorini", country: "Greece", image: "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=600", hotels: "1,240+", destination_id: "16330" },
    { name: "Barcelona", country: "Spain", image: "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=600", hotels: "2,100+", destination_id: "17429" },
    { name: "Vienna", country: "Austria", image: "https://images.unsplash.com/photo-1516550893923-42d28e5677af?w=600", hotels: "890+", destination_id: "18180" },
    { name: "Amalfi", country: "Italy", image: "https://images.unsplash.com/photo-1612698093158-e07ac200d44e?w=600", hotels: "450+", destination_id: "10515" }
  ]);
  const [destinationsCount, setDestinationsCount] = useState(4);
  
  // Footer settings state
  const [footerSettings, setFooterSettings] = useState(null);

  // Fetch popular destinations from API
  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        const response = await axios.get(`${API}/destinations`);
        if (response.data?.destinations?.length > 0) {
          setFeaturedDestinations(response.data.destinations);
          setDestinationsCount(response.data.display_count || 4);
        }
      } catch (error) {
        console.error("Failed to fetch destinations:", error);
      }
    };
    fetchDestinations();
  }, []);

  // Fetch footer settings from API
  useEffect(() => {
    const fetchFooterSettings = async () => {
      try {
        const response = await axios.get(`${API}/settings/footer`);
        setFooterSettings(response.data);
      } catch (error) {
        console.error("Failed to fetch footer settings:", error);
      }
    };
    fetchFooterSettings();
  }, []);

  return (
    <div className="min-h-screen" data-testid="home-page">
      {/* Animated Network Background - Full page */}
      <AnimatedBackground variant="full" opacity={0.7} />
      
      {/* Login Dialog triggered from URL params (pass expiration emails) */}
      <Dialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
        <DialogContent className="sm:max-w-md rounded-3xl p-0 overflow-hidden max-h-[90vh] overflow-y-auto">
          <AuthDialogContent onClose={() => setShowLoginDialog(false)} />
        </DialogContent>
      </Dialog>
      
      {/* Hero Section - Premium Design */}
      <section className="relative min-h-[100vh] flex items-center overflow-hidden z-10">
        {/* Background Image with Ken Burns effect */}
        <div 
          className="absolute inset-0 bg-cover bg-center animate-[scale_20s_ease-in-out_infinite_alternate]"
          style={{ 
            backgroundImage: `url('https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1920')`,
            transform: 'scale(1.1)',
            opacity: 0.4
          }}
        />
        {/* Premium gradient overlay - adjusted for animated background */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/20" />
        
        {/* Animated accent elements */}
        <div className="absolute top-20 right-20 w-96 h-96 bg-primary/10 rounded-full blur-[100px] animate-pulse hidden lg:block" />
        <div className="absolute bottom-20 left-20 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] animate-pulse hidden lg:block" style={{ animationDelay: '1s' }} />

        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 w-full py-20 md:py-24">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            {/* Left: Hero Content - Shows SECOND on mobile, FIRST on desktop */}
            <div className="text-center lg:text-left order-2 lg:order-1 space-y-6 md:space-y-8">
              {/* Premium Badge */}
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md text-white px-5 py-2.5 rounded-full text-sm font-medium border border-white/20 shadow-xl" data-testid="hero-badge">
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                {t('hero.badge')}
              </div>
              
              {/* Main Headline with text shadow */}
              <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white font-bold leading-[1.05] tracking-tight text-shadow-lg">
                <span className="block">{t('hero.title1')}</span>
                <span className="block bg-gradient-to-r from-primary via-blue-400 to-primary bg-clip-text text-transparent">{t('hero.title2')}</span>
              </h1>
              
              {/* Subtitle */}
              <p className="text-lg md:text-xl text-white/80 max-w-lg mx-auto lg:mx-0 leading-relaxed">
                {t('hero.subtitle')}
              </p>

              {/* Value highlights - Horizontal pills */}
              <div className="flex flex-wrap justify-center lg:justify-start gap-3">
                <div className="flex items-center gap-2 bg-emerald-500/20 backdrop-blur-sm px-4 py-2 rounded-full border border-emerald-500/30">
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-white text-sm font-medium">{t('hero.pillar1Title')}</span>
                </div>
                <div className="flex items-center gap-2 bg-primary/20 backdrop-blur-sm px-4 py-2 rounded-full border border-primary/30">
                  <Check className="w-4 h-4 text-primary" />
                  <span className="text-white text-sm font-medium">{t('hero.pillar2Title')}</span>
                </div>
                <div className="flex items-center gap-2 bg-amber-500/20 backdrop-blur-sm px-4 py-2 rounded-full border border-amber-500/30">
                  <Check className="w-4 h-4 text-amber-400" />
                  <span className="text-white text-sm font-medium">{t('hero.pillar3Title')}</span>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="lg" className="rounded-full bg-white text-slate-900 hover:bg-white/90 font-bold shadow-2xl hover:shadow-white/20 hover:scale-105 transition-all h-14 px-8 text-base">
                      <Search className="mr-2 w-5 h-5" />
                      {t('hero.primaryCta')}
                    </Button>
                  </DialogTrigger>
                  <AuthDialog defaultTab="register" />
                </Dialog>
                <Link to="/about">
                  <Button size="lg" variant="outline" className="rounded-full h-14 px-8 text-base bg-white/10 border-white/30 text-white hover:bg-white/20 backdrop-blur-sm">
                    {t('hero.secondaryCta')}
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
              </div>
              
              {/* Trust indicators - simplified */}
              <div className="flex flex-wrap gap-6 justify-center lg:justify-start text-sm text-white/60 pt-4">
                <span className="flex items-center gap-2">
                  <Shield className="w-4 h-4" /> {t('hero.trust1')}
                </span>
                <span className="flex items-center gap-2">
                  <Check className="w-4 h-4" /> {t('hero.trust2')}
                </span>
              </div>
            </div>

            {/* Right: Search Card - Shows FIRST on mobile, SECOND on desktop */}
            <Card className="rounded-3xl p-6 md:p-8 shadow-2xl border-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl order-1 lg:order-2" data-testid="search-card">
              <div className="text-center mb-6">
                <h3 className="font-serif text-2xl font-bold mb-2">{t('search.title')}</h3>
                <p className="text-muted-foreground text-sm">{t('cta.hotels')} • {t('cta.bestPrice')}</p>
              </div>
              
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium text-foreground mb-2 block">{t('search.destination')}</Label>
                  {selectedHotel ? (
                    /* Selected Hotel Card */
                    <div className="relative p-3 rounded-xl bg-primary/10 border-2 border-primary/30">
                      <div className="flex items-center gap-3">
                        {selectedHotel.thumbnail && (
                          <img 
                            src={selectedHotel.thumbnail} 
                            alt={selectedHotel.name}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{selectedHotel.name}</p>
                          <p className="text-xs text-primary flex items-center gap-1">
                            <Building2 className="w-3 h-3" />
                            {t('search.hotelSelected', 'Hotel selected - pick your dates')}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                          onClick={clearSelectedHotel}
                        >
                          <XCircle className="w-5 h-5" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <DestinationAutocomplete 
                      value={destination}
                      onChange={setDestination}
                      onSelect={handleDestinationSelect}
                    />
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-foreground mb-2 block">{t('search.checkIn')}</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full h-14 rounded-xl bg-secondary/50 border-border justify-start text-left font-normal hover:bg-secondary transition-all" data-testid="search-checkin">
                          <CalendarIcon className="mr-2 h-5 w-5 text-muted-foreground" />
                          {format(checkIn, "MMM d")}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={checkIn}
                          onSelect={(date) => date && setCheckIn(date)}
                          disabled={(date) => date < new Date()}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-foreground mb-2 block">{t('search.checkOut')}</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full h-14 rounded-xl bg-secondary/50 border-border justify-start text-left font-normal hover:bg-secondary transition-all" data-testid="search-checkout">
                          <CalendarIcon className="mr-2 h-5 w-5 text-muted-foreground" />
                          {format(checkOut, "MMM d")}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={checkOut}
                          onSelect={(date) => date && setCheckOut(date)}
                          disabled={(date) => date <= checkIn}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                <GuestSelector 
                  guests={guests}
                  setGuests={setGuests}
                  childrenAges={childrenAges}
                  setChildrenAges={setChildrenAges}
                />

                <Button 
                  onClick={handleSearch} 
                  size="lg" 
                  className="w-full rounded-xl h-14 text-lg font-bold btn-primary-enhanced shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all"
                  data-testid="search-btn"
                >
                  {selectedHotel ? (
                    <>
                      <Building2 className="mr-2 w-5 h-5" />
                      {t('search.viewHotel', 'View Hotel')}
                    </>
                  ) : (
                    <>
                      <Search className="mr-2 w-5 h-5" />
                      {t('search.searchButton')}
                    </>
                  )}
                </Button>
              </div>

              {/* Trust Badges */}
              <div className="mt-6 pt-6 border-t border-border">
                <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Shield className="w-4 h-4" />
                    <span>{t('cta.securePayment')}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Check className="w-4 h-4" />
                    <span>{t('cta.bestPrice')}</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Last Minute Deals - MOVED UP (was block 3, now block 2) */}
      <div className="relative z-10">
        <LastMinuteSection />
      </div>

      {/* Freestays Concept - HIDDEN (already on About page) */}
      {/* How It Works section hidden - use /how-it-works page for info */}

      {/* Partner Affiliates Section - HIDDEN (Complete Your Trip) */}
      {/* <PartnersBannerSection /> */}

      {/* Value Proposition - Freestays Pass */}
      <section className="relative z-10 py-20 md:py-28 bg-background/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center mb-16">
            <h2 className="font-serif text-3xl md:text-4xl font-semibold mb-4">{t('pass.sectionTitle', 'Your Freestays Pass')}</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {t('pass.sectionSubtitle', 'Unlock free rooms and exclusive savings. Choose the pass that fits your travel style.')}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* One-Time Pass */}
            <Card className="rounded-3xl bg-card border-2 border-border shadow-lg card-hover relative overflow-hidden">
              <img 
                src={`/assets/pass/onetime-${['de', 'fr', 'nl'].includes(i18n.language) ? i18n.language : 'en'}.jpg`}
                alt="Freestays One-Time Pass" 
                className="w-full h-auto object-cover"
              />
              <div className="p-6">
                <h3 className="font-serif text-2xl font-semibold mb-2">{t('pass.oneTimePass', 'One-Time Pass')}</h3>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-4xl font-bold text-primary">€35</span>
                  <span className="text-muted-foreground">{t('pass.perBooking', '/booking')}</span>
                </div>
                <p className="text-muted-foreground mb-4 text-sm">
                  {t('pass.oneTimeDesc', 'Perfect for a single trip. Get your room free on your next booking.')}
                </p>
                <div className="space-y-2 text-sm mb-6">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary" />
                    <span>{t('pass.roomFree', 'Room price = FREE')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary" />
                    <span>{t('pass.onlyPayMeals', 'Only pay for meals (HB/FB/AI)')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary" />
                    <span>{t('pass.noBookingFee', 'New Pass holders never pay the first €15 booking fee')}</span>
                  </div>
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="w-full rounded-xl" variant="outline">{t('pass.getPass', 'Get Pass')}</Button>
                  </DialogTrigger>
                  <AuthDialog defaultTab="register" />
                </Dialog>
              </div>
            </Card>

            {/* Annual Pass - Featured */}
            <Card className="rounded-3xl bg-gradient-to-br from-primary to-primary/90 border-0 shadow-2xl card-hover relative overflow-hidden">
              <div className="absolute top-4 right-4 z-10">
                <Badge className="bg-accent text-accent-foreground font-bold">{t('pass.bestValue', 'BEST VALUE')}</Badge>
              </div>
              <img 
                src={`/assets/pass/annual-${['de', 'fr', 'nl'].includes(i18n.language) ? i18n.language : 'en'}.jpg`}
                alt="Freestays Annual Pass" 
                className="w-full h-auto object-cover"
              />
              <div className="p-6">
                <h3 className="font-serif text-2xl font-semibold mb-2 text-primary-foreground">{t('pass.annualPass', 'Annual Pass')}</h3>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-4xl font-bold text-primary-foreground">€129</span>
                  <span className="text-primary-foreground/70">{t('pass.perYear', '/year')}</span>
                </div>
                <p className="text-primary-foreground/80 mb-4 text-sm">
                  {t('pass.annualDesc', 'Unlimited free rooms for a whole year. For frequent travelers.')}
                </p>
                <div className="space-y-2 text-sm mb-6 text-primary-foreground">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    <span>{t('pass.unlimitedFreeRooms', 'Unlimited FREE rooms')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    <span>{t('pass.onlyPayMeals', 'Only pay for meals (HB/FB/AI)')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    <span>{t('pass.noBookingFeeEver', 'New Pass holders never pay the first €15 booking fee')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    <span>{t('pass.prioritySupport', 'Priority customer support')}</span>
                  </div>
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="w-full rounded-xl bg-white text-primary hover:bg-white/90 font-bold">
                      {t('pass.getAnnualPass', 'Get Annual Pass')}
                    </Button>
                  </DialogTrigger>
                  <AuthDialog defaultTab="register" />
                </Dialog>
              </div>
            </Card>
          </div>
          
          {/* Guest Booking Info */}
          <div className="mt-8 text-center">
            <p className="text-muted-foreground text-sm">
              {t('pass.noPassOption', 'No pass? No problem! Book as a guest with just a €15 booking fee.')}
            </p>
          </div>
        </div>
      </section>

      {/* Featured Destinations */}
      <section className="relative z-10 py-20 md:py-28 bg-background/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <Badge className="mb-3 bg-secondary text-secondary-foreground">{t('destinations.badge', 'Popular Destinations')}</Badge>
              <h2 className="font-serif text-3xl md:text-4xl font-semibold mb-2">{t('destinations.title', 'Where Will Your Free Room Be?')}</h2>
              <p className="text-muted-foreground">{t('destinations.subtitle', 'Discover stunning destinations with commission-free stays')}</p>
            </div>
            <Link 
              to={userCountryDestination 
                ? `/search?destination=${encodeURIComponent(userCountryDestination.name)}&destinationId=${userCountryDestination.destinationId}&checkIn=${format(addDays(new Date(), 1), 'yyyy-MM-dd')}&checkOut=${format(addDays(new Date(), 4), 'yyyy-MM-dd')}&adults=2&children=0&rooms=1`
                : "/search"
              } 
              className="hidden md:flex items-center text-sm font-medium text-primary hover:underline"
              data-testid="destinations-view-all"
            >
              {t('destinations.viewAll', 'View all')} <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {featuredDestinations.slice(0, destinationsCount).map((dest, idx) => {
              // Default dates: tomorrow to 3 days later
              const defaultCheckIn = format(addDays(new Date(), 1), 'yyyy-MM-dd');
              const defaultCheckOut = format(addDays(new Date(), 4), 'yyyy-MM-dd');
              // Make first 2 items larger on desktop
              const isLarge = idx < 2;
              return (
              <Link 
                key={dest.name} 
                to={`/search?destination=${encodeURIComponent(dest.name)}&destinationId=${dest.destination_id}&checkIn=${defaultCheckIn}&checkOut=${defaultCheckOut}&adults=2&children=0&rooms=1`}
                className={`group relative rounded-2xl md:rounded-3xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-500 hover:-translate-y-1 ${isLarge ? 'md:col-span-2 aspect-[16/10]' : 'aspect-[4/5]'}`}
                data-testid={`destination-${dest.name.toLowerCase()}`}
              >
                <img 
                  src={dest.image} 
                  alt={dest.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute top-3 right-3 md:top-4 md:right-4">
                  <Badge className="bg-white/20 backdrop-blur-md text-white border-white/20 text-xs px-3 py-1">
                    {dest.hotels} {t('destinations.hotels', 'hotels')}
                  </Badge>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6">
                  <h3 className={`font-serif text-white font-bold mb-1 ${isLarge ? 'text-2xl md:text-3xl' : 'text-lg md:text-2xl'}`}>{dest.name}</h3>
                  <p className="text-white/80 text-sm flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {dest.country}
                  </p>
                </div>
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/10 transition-colors duration-300" />
              </Link>
            );
            })}
          </div>
        </div>
      </section>

      {/* Limited Time Pass Offer - NO BLUE BANNER */}
      <section className="relative z-10 py-20 md:py-28 bg-secondary/40 backdrop-blur-sm overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent rounded-full blur-3xl" />
        </div>
        
        <div className="max-w-4xl mx-auto px-4 md:px-8 text-center relative">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Gift className="w-4 h-4" />
            {t('pass.limitedTime', 'Limited Time: Get Your First Room FREE')}
          </div>
          <h2 className="font-serif text-3xl md:text-5xl font-bold text-foreground mb-6">
            {t('cta.heroTitle', 'Ready for Your Free Stay?')}
          </h2>
          <p className="text-muted-foreground text-lg mb-10 max-w-2xl mx-auto">
            {t('cta.heroSubtitle', 'Join thousands of smart travelers who get their rooms for FREE. Start with €35 one-time pass or go unlimited with €129/year.')}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Dialog>
              <DialogTrigger asChild>
                <Button size="lg" className="rounded-full px-10 h-14 text-lg bg-primary hover:bg-primary/90 text-white font-bold shadow-xl hover:shadow-2xl hover:scale-105 transition-all" data-testid="cta-signup">
                  <Sparkles className="mr-2 w-5 h-5" />
                  {t('cta.createAccount', 'Create Free Account')}
                </Button>
              </DialogTrigger>
              <AuthDialog defaultTab="register" />
            </Dialog>
            <Link to="/about">
              <Button size="lg" variant="outline" className="rounded-full px-10 h-14 text-lg border-2 border-primary/30 text-primary hover:bg-primary/5">
                {t('cta.learnMore', 'Learn More')}
              </Button>
            </Link>
          </div>
          
          {/* Trust Indicators */}
          <div className="mt-12 pt-8 border-t border-border flex flex-wrap justify-center gap-8 text-muted-foreground text-sm">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              <span>{t('cta.securePayment', 'Secure Payment')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              <span>{t('cta.hotels', '450,000+ Hotels')}</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-primary" />
              <span>{t('cta.bestPrice', 'Best Price Guarantee')}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Write Review Section - MOVED UP (was block 9, now block 8) */}
      <TestimonialSubmitForm 
        isOpen={showReviewForm} 
        onClose={() => setShowReviewForm(false)} 
      />
      
      {/* Testimonials Section - MOVED DOWN (was block 8, now block 9) */}
      <div className="relative z-10">
        <TestimonialsSection />
      </div>

      {/* Hotel Brand Partners + Manifesto Banner - COMBINED IN BLUE THEME (blocks 9+10) */}
      <section className="relative z-10 bg-gradient-to-br from-primary via-primary to-blue-600 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-400/20 rounded-full blur-3xl" />
        </div>
        
        {/* Hotel Brand Partners - Inside Blue Banner */}
        <div className="py-12 relative z-10 border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 md:px-8 text-center">
            <p className="mb-8 text-white/80 text-sm font-medium">{t('brands.title', 'Trusted by guests at world-class hotel brands')}</p>
            <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12">
              <img src="/assets/brands/marriott.webp" alt="Marriott" className="h-10 md:h-12 w-auto object-contain opacity-70 hover:opacity-100 transition-opacity brightness-0 invert" />
              <img src="/assets/brands/sheraton.webp" alt="Sheraton" className="h-10 md:h-12 w-auto object-contain opacity-70 hover:opacity-100 transition-opacity brightness-0 invert" />
              <img src="/assets/brands/holidayinn.webp" alt="Holiday Inn" className="h-10 md:h-12 w-auto object-contain opacity-70 hover:opacity-100 transition-opacity brightness-0 invert" />
              <img src="/assets/brands/conrad.webp" alt="Conrad" className="h-10 md:h-12 w-auto object-contain opacity-70 hover:opacity-100 transition-opacity brightness-0 invert" />
              <img src="/assets/brands/radisson.webp" alt="Radisson" className="h-10 md:h-12 w-auto object-contain opacity-70 hover:opacity-100 transition-opacity brightness-0 invert" />
              <img src="/assets/brands/hyatt.webp" alt="Hyatt" className="h-10 md:h-12 w-auto object-contain opacity-70 hover:opacity-100 transition-opacity brightness-0 invert" />
              <img src="/assets/brands/ritz.webp" alt="Ritz-Carlton" className="h-10 md:h-12 w-auto object-contain opacity-70 hover:opacity-100 transition-opacity brightness-0 invert" />
              <img src="/assets/brands/hilton.webp" alt="Hilton" className="h-10 md:h-12 w-auto object-contain opacity-70 hover:opacity-100 transition-opacity brightness-0 invert" />
            </div>
          </div>
        </div>
        
        {/* Manifesto Content */}
        <div className="py-16 md:py-24 relative z-10">
          <div className="max-w-4xl mx-auto px-4 md:px-8 text-center">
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
              <div className="space-y-3 max-w-xl mx-auto">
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
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-16 bg-background/95 backdrop-blur-sm border-t border-border" data-testid="site-footer">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid md:grid-cols-4 gap-10">
            {/* Column 1 - Company Info */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <img 
                  src="/assets/logo.png" 
                  alt="Freestays" 
                  className="h-12 w-auto object-contain"
                />
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                {footerSettings?.column1_tagline || t('footer.tagline')}
              </p>
              <p className="text-xs text-muted-foreground">
                {footerSettings?.column1_company || t('footer.company')}
              </p>
            </div>
            
            {/* Column 2 - Quick Links */}
            <div>
              <h4 className="font-semibold mb-4">{footerSettings?.column2_title || t('footer.quickLinks')}</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {(footerSettings?.column2_links || [
                  { label: t('footer.about'), url: '/who-we-are' },
                  { label: t('footer.referFriend'), url: '/refer-a-friend' },
                  { label: t('footer.contact'), url: '/contact' }
                ]).map((link, idx) => (
                  <li key={idx}>
                    {link.url.startsWith('http') ? (
                      <a href={link.url} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
                        {link.label}
                      </a>
                    ) : (
                      <Link to={link.url} className="hover:text-primary transition-colors">
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            
            {/* Column 3 - Legal */}
            <div>
              <h4 className="font-semibold mb-4">{footerSettings?.column3_title || t('footer.legal')}</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {(footerSettings?.column3_links || [
                  { label: t('footer.privacy'), url: '/about' },
                  { label: t('footer.terms'), url: '/about' }
                ]).map((link, idx) => (
                  <li key={idx}>
                    {link.url.startsWith('http') ? (
                      <a href={link.url} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
                        {link.label}
                      </a>
                    ) : (
                      <Link to={link.url} className="hover:text-primary transition-colors">
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            
            {/* Column 4 - Social Links */}
            <div>
              <h4 className="font-semibold mb-4">{footerSettings?.column4_title || 'Connect'}</h4>
              <div className="flex gap-3 flex-wrap">
                {(footerSettings?.social_links || [
                  { type: 'website', url: 'https://freestays.eu' },
                  { type: 'email', url: 'mailto:hello@freestays.eu' }
                ]).map((social, idx) => {
                  const getSocialIcon = (type) => {
                    switch (type) {
                      case 'facebook': return <Facebook className="w-5 h-5" />;
                      case 'twitter': return <Twitter className="w-5 h-5" />;
                      case 'instagram': return <Instagram className="w-5 h-5" />;
                      case 'linkedin': return <Linkedin className="w-5 h-5" />;
                      case 'youtube': return <Youtube className="w-5 h-5" />;
                      case 'email': return <Mail className="w-5 h-5" />;
                      default: return <Globe className="w-5 h-5" />;
                    }
                  };
                  return (
                    <a 
                      key={idx}
                      href={social.url} 
                      target={social.type !== 'email' ? '_blank' : undefined}
                      rel={social.type !== 'email' ? 'noopener noreferrer' : undefined}
                      className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-all"
                      data-testid={`footer-social-${social.type}`}
                    >
                      {getSocialIcon(social.type)}
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
          <Separator className="my-10" />
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">
              {(footerSettings?.copyright || t('footer.copyright', { year: new Date().getFullYear() })).replace('{{year}}', new Date().getFullYear())}
            </p>
            <div className="flex gap-6 text-sm text-muted-foreground">
              {(footerSettings?.column3_links || [
                { label: t('footer.privacy'), url: '/about' },
                { label: t('footer.terms'), url: '/about' }
              ]).map((link, idx) => (
                link.url.startsWith('http') ? (
                  <a key={idx} href={link.url} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
                    {link.label}
                  </a>
                ) : (
                  <Link key={idx} to={link.url} className="hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                )
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

// ==================== SEARCH PAGE ====================
const SearchPage = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { hasValidPass, user } = useAuth();
  
  const [destination, setDestination] = useState(searchParams.get('destination') || '');
  const [destinationId, setDestinationId] = useState(searchParams.get('destinationId') || '');
  const [resortId, setResortId] = useState(searchParams.get('resortId') || '');
  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') ? new Date(searchParams.get('checkIn')) : addDays(new Date(), 7));
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') ? new Date(searchParams.get('checkOut')) : addDays(new Date(), 10));
  const [guests, setGuests] = useState({
    adults: parseInt(searchParams.get('adults') || '2'),
    children: parseInt(searchParams.get('children') || '0'),
    rooms: parseInt(searchParams.get('rooms') || '1')
  });
  // Parse children ages from URL
  const initialChildrenAges = searchParams.get('childrenAges') 
    ? searchParams.get('childrenAges').split(',').filter(a => a).map(a => parseInt(a))
    : [];
  const [childrenAges, setChildrenAges] = useState(initialChildrenAges);
  const [selectedHotel, setSelectedHotel] = useState(null); // For direct hotel selection
  
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [starFilter, setStarFilter] = useState([]);
  const [themeFilter, setThemeFilter] = useState([]);
  const [amenityFilter, setAmenityFilter] = useState([]);
  const [sortBy, setSortBy] = useState("recommended");
  
  // Email capture popup state
  const [showEmailCapture, setShowEmailCapture] = useState(false);
  const [captureEmail, setCaptureEmail] = useState('');
  const [emailCaptureSubmitted, setEmailCaptureSubmitted] = useState(false);
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const HOTELS_PER_PAGE = 12;

  const { data: searchResults, isLoading } = useQuery({
    queryKey: ['hotels', resortId || destinationId || destination, format(checkIn, 'yyyy-MM-dd'), format(checkOut, 'yyyy-MM-dd'), guests.adults, guests.children, guests.rooms, childrenAges.join(',')],
    queryFn: async () => {
      const response = await axios.post(`${API}/hotels/search`, {
        destination: destination,
        destination_id: destinationId || null,
        resort_id: resortId || null,
        check_in: format(checkIn, 'yyyy-MM-dd'),
        check_out: format(checkOut, 'yyyy-MM-dd'),
        adults: guests.adults,
        children: guests.children,
        children_ages: childrenAges.length > 0 ? childrenAges : null,
        rooms: guests.rooms,
        currency: 'EUR',
        b2c: 0
      });
      return response.data;
    },
    enabled: destination.length > 0 || destinationId.length > 0 || resortId.length > 0,
    staleTime: 0,
    refetchOnMount: true
  });

  // Show email capture popup for non-logged-in users when comparison data is available
  useEffect(() => {
    const hasShownPopup = sessionStorage.getItem('email_capture_shown');
    if (!user && searchResults?.comparison_data?.hotels_with_savings > 0 && !hasShownPopup && !emailCaptureSubmitted) {
      // Show popup after a short delay
      const timer = setTimeout(() => {
        setShowEmailCapture(true);
        sessionStorage.setItem('email_capture_shown', 'true');
      }, 3000); // Show after 3 seconds
      return () => clearTimeout(timer);
    }
  }, [user, searchResults, emailCaptureSubmitted]);

  const handleEmailCapture = async (e) => {
    e.preventDefault();
    if (!captureEmail) return;
    
    try {
      // Save comparison with visitor email
      await axios.post(`${API}/price-comparison/save`, {
        comparison_data: searchResults.comparison_data,
        visitor_email: captureEmail
      });
      setEmailCaptureSubmitted(true);
      toast.success(t('priceComparison.subscribed'));
      setShowEmailCapture(false);
    } catch (error) {
      toast.error("Failed to save. Please try again.");
    }
  };

  const nights = differenceInDays(checkOut, checkIn);
  
  let filteredHotels = searchResults?.hotels || [];
  
  // Apply star filter
  if (starFilter.length > 0) {
    filteredHotels = filteredHotels.filter(h => starFilter.includes(Math.floor(h.star_rating)));
  }
  
  // Apply price filter
  filteredHotels = filteredHotels.filter(h => h.min_price >= priceRange[0] && h.min_price <= priceRange[1]);
  
  // Apply theme filter
  if (themeFilter.length > 0) {
    filteredHotels = filteredHotels.filter(h => {
      const hotelThemes = h.themes || [];
      return themeFilter.some(t => hotelThemes.some(ht => ht.toLowerCase().includes(t.toLowerCase())));
    });
  }
  
  // Apply amenity filter
  if (amenityFilter.length > 0) {
    filteredHotels = filteredHotels.filter(h => {
      const hotelAmenities = h.amenities || [];
      return amenityFilter.every(a => hotelAmenities.some(ha => ha.toLowerCase().includes(a.toLowerCase())));
    });
  }
  
  // Apply sorting
  if (sortBy === 'price_low') {
    filteredHotels = [...filteredHotels].sort((a, b) => a.min_price - b.min_price);
  } else if (sortBy === 'price_high') {
    filteredHotels = [...filteredHotels].sort((a, b) => b.min_price - a.min_price);
  } else if (sortBy === 'rating') {
    filteredHotels = [...filteredHotels].sort((a, b) => b.review_score - a.review_score);
  } else if (sortBy === 'stars') {
    filteredHotels = [...filteredHotels].sort((a, b) => b.star_rating - a.star_rating);
  }

  // Pagination calculations
  const totalHotels = filteredHotels.length;
  const totalPages = Math.ceil(totalHotels / HOTELS_PER_PAGE);
  const startIndex = (currentPage - 1) * HOTELS_PER_PAGE;
  const endIndex = startIndex + HOTELS_PER_PAGE;
  const paginatedHotels = filteredHotels.slice(startIndex, endIndex);
  
  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [starFilter, themeFilter, amenityFilter, priceRange, sortBy, searchResults]);

  const handleSearch = () => {
    // If a specific hotel is selected, go directly to hotel page
    if (selectedHotel) {
      const checkInStr = format(checkIn, 'yyyy-MM-dd');
      const checkOutStr = format(checkOut, 'yyyy-MM-dd');
      const destIdParam = selectedHotel.dest_id ? `&destinationId=${selectedHotel.dest_id}` : '';
      const resortIdParam = selectedHotel.resort_id ? `&resortId=${selectedHotel.resort_id}` : '';
      navigate(`/hotel/${selectedHotel.hotel_id}?checkIn=${checkInStr}&checkOut=${checkOutStr}&adults=${guests.adults}&children=${guests.children}${destIdParam}${resortIdParam}`);
      return;
    }
    
    // Update URL params - the query will auto-refetch due to queryKey change
    const params = new URLSearchParams({
      destination,
      destinationId: destinationId || '',
      resortId: resortId || '',
      checkIn: format(checkIn, 'yyyy-MM-dd'),
      checkOut: format(checkOut, 'yyyy-MM-dd'),
      adults: guests.adults.toString(),
      children: guests.children.toString(),
      childrenAges: childrenAges.join(','),
      rooms: guests.rooms.toString()
    });
    setSearchParams(params);
    // Reset to first page when search params change
    setCurrentPage(1);
  };

  const handleDestinationSelect = (dest) => {
    // If it's a hotel, store hotel info and let user pick dates
    if (dest.type === 'hotel' && dest.hotel_id) {
      setSelectedHotel({
        hotel_id: dest.hotel_id,
        name: dest.name,
        dest_id: dest.id,
        resort_id: dest.resort_id || '',
        thumbnail: dest.thumbnail
      });
      setDestination(dest.name);
      setDestinationId(dest.id);
      return;
    }
    // Otherwise, set destination for search
    setSelectedHotel(null);
    setDestination(dest.name);
    setDestinationId(dest.id);
    setResortId(dest.resort_id || '');
  };
  
  const clearSelectedHotel = () => {
    setSelectedHotel(null);
    setDestination('');
    setDestinationId('');
  };

  return (
    <div className="min-h-screen bg-background" data-testid="search-page">
      {/* Search Header - Premium Design */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 pt-20">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-6">
          {/* Breadcrumbs */}
          <Breadcrumbs items={[
            { label: t('search.searchTitle', 'Search Results'), href: null }
          ]} />
          
          {/* Search Summary */}
          <div className="mt-4 flex flex-wrap items-center gap-4 text-white">
            <h1 className="font-serif text-2xl md:text-3xl font-bold">
              {destination || t('search.hotels', 'Hotels')}
            </h1>
            <div className="flex items-center gap-2 text-white/70 text-sm">
              <span>{format(checkIn, "MMM d")} - {format(checkOut, "MMM d, yyyy")}</span>
              <span>•</span>
              <span>{guests.adults} {t('search.adults')} {guests.children > 0 && `, ${guests.children} ${t('search.children')}`}</span>
              <span>•</span>
              <span>{nights} {t('search.nights', 'nights')}</span>
            </div>
          </div>

          {/* Compact Search Bar */}
          <div className="mt-4 flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              {selectedHotel ? (
                <div className="relative p-2 rounded-xl bg-white/10 border border-white/20 backdrop-blur-sm">
                  <div className="flex items-center gap-2">
                    {selectedHotel.thumbnail && (
                      <img 
                        src={selectedHotel.thumbnail} 
                        alt={selectedHotel.name}
                        className="w-10 h-10 rounded-lg object-cover"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-white truncate">{selectedHotel.name}</p>
                      <p className="text-xs text-primary-foreground/70">{t('search.hotelSelected', 'Hotel selected')}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0 text-white hover:bg-white/10"
                      onClick={clearSelectedHotel}
                    >
                      <XCircle className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl">
                  <DestinationAutocomplete 
                    value={destination}
                    onChange={setDestination}
                    onSelect={handleDestinationSelect}
                    placeholder={t('search.whereTo')}
                  />
                </div>
              )}
            </div>
            
            <Button onClick={handleSearch} className="h-11 rounded-xl bg-white text-slate-900 hover:bg-white/90 font-semibold shadow-lg" data-testid="search-submit">
              {selectedHotel ? (
                <>
                  <Building2 className="w-4 h-4 mr-2" />
                  {t('search.viewHotel', 'View Hotel')}
                </>
              ) : (
                <>
                  <Search className="w-4 h-4 mr-2" />
                  {t('search.updateSearch', 'Update')}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Date & Guests Selector Row - Sticky */}
      <div className="bg-white dark:bg-slate-900 border-b shadow-sm sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3">
          <div className="flex flex-wrap items-center gap-3 justify-center md:justify-start">
            {/* Date Range Selector */}
            <div className="flex items-center gap-1 bg-secondary/50 rounded-xl p-1">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" className="h-10 px-3 hover:bg-white dark:hover:bg-slate-800 rounded-lg" data-testid="checkin-picker">
                    <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
                    <div className="text-left">
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wide">{t('search.checkIn')}</div>
                      <div className="font-semibold text-sm">{format(checkIn, "EEE, MMM d")}</div>
                    </div>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={checkIn}
                    onSelect={(date) => {
                      if (date) {
                        setCheckIn(date);
                        if (date >= checkOut) {
                          setCheckOut(addDays(date, 1));
                        }
                      }
                    }}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>

              <ArrowRight className="w-4 h-4 text-muted-foreground mx-1" />

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" className="h-10 px-3 hover:bg-white dark:hover:bg-slate-800 rounded-lg" data-testid="checkout-picker">
                    <CalendarIcon className="mr-2 h-4 w-4 text-primary" />
                    <div className="text-left">
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wide">{t('search.checkOut')}</div>
                      <div className="font-semibold text-sm">{format(checkOut, "EEE, MMM d")}</div>
                    </div>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={checkOut}
                    onSelect={(date) => date && setCheckOut(date)}
                    disabled={(date) => date <= checkIn}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>

              <div className="h-8 w-px bg-border mx-1" />

              <div className="px-3 py-1 text-center">
                <div className="text-xs text-muted-foreground">Nights</div>
                <div className="font-semibold text-primary">{nights}</div>
              </div>
            </div>

            {/* Guest Selector */}
            <GuestSelector 
              guests={guests}
              setGuests={setGuests}
              childrenAges={childrenAges}
              setChildrenAges={setChildrenAges}
              variant="outline"
            />

            {/* Update Search Button */}
            <Button 
              onClick={handleSearch} 
              size="sm" 
              className="rounded-full px-6"
              data-testid="update-search-btn"
            >
              <Search className="w-4 h-4 mr-2" />
              Update
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 md:py-8">
        {/* Mobile Compact Filter Bar */}
        <div className="md:hidden mb-4">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {/* Price Dropdown */}
            <Popover>
              <PopoverTrigger asChild>
                <Button 
                  variant={priceRange[0] > 0 || priceRange[1] < 1000 ? "default" : "outline"} 
                  size="sm" 
                  className="flex-shrink-0 h-9 rounded-full gap-1"
                >
                  <Euro className="w-3.5 h-3.5" />
                  {priceRange[0] > 0 || priceRange[1] < 1000 
                    ? `€${priceRange[0]}-${priceRange[1] === 1000 ? '1000+' : priceRange[1]}`
                    : t('search.price', 'Price')
                  }
                  <ChevronDown className="w-3.5 h-3.5" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 p-3" align="start">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t('search.price', 'Price')}</span>
                    <span className="font-medium">€{priceRange[0]} - €{priceRange[1] === 1000 ? '1000+' : priceRange[1]}</span>
                  </div>
                  <Slider
                    value={priceRange}
                    onValueChange={setPriceRange}
                    max={1000}
                    step={25}
                  />
                  <div className="grid grid-cols-4 gap-1">
                    {[100, 200, 300, 500].map(price => (
                      <Button
                        key={price}
                        variant={priceRange[1] === price ? "default" : "outline"}
                        size="sm"
                        className="text-xs h-7 px-2"
                        onClick={() => setPriceRange([0, price])}
                      >
                        &lt;€{price}
                      </Button>
                    ))}
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            {/* Stars Dropdown */}
            <Popover>
              <PopoverTrigger asChild>
                <Button 
                  variant={starFilter.length > 0 ? "default" : "outline"} 
                  size="sm" 
                  className="flex-shrink-0 h-9 rounded-full gap-1"
                >
                  <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                  {starFilter.length > 0 
                    ? `${starFilter.length} ${t('search.selected', 'selected')}`
                    : t('search.stars', 'Stars')
                  }
                  <ChevronDown className="w-3.5 h-3.5" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-48 p-3" align="start">
                <div className="space-y-2">
                  {[5, 4, 3, 2].map(star => (
                    <Button
                      key={star}
                      variant={starFilter.includes(star) ? "default" : "outline"}
                      size="sm"
                      className="w-full h-9 justify-start gap-2"
                      onClick={() => {
                        if (starFilter.includes(star)) {
                          setStarFilter(starFilter.filter(s => s !== star));
                        } else {
                          setStarFilter([...starFilter, star]);
                        }
                      }}
                    >
                      {Array.from({ length: star }).map((_, i) => (
                        <Star key={i} className={`w-3 h-3 ${starFilter.includes(star) ? 'fill-white text-white' : 'fill-yellow-400 text-yellow-400'}`} />
                      ))}
                    </Button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>

            {/* Hotel Type Dropdown */}
            <Popover>
              <PopoverTrigger asChild>
                <Button 
                  variant={themeFilter.length > 0 ? "default" : "outline"} 
                  size="sm" 
                  className="flex-shrink-0 h-9 rounded-full gap-1"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  {themeFilter.length > 0 
                    ? `${themeFilter.length} types`
                    : t('search.hotelType', 'Type')
                  }
                  <ChevronDown className="w-3.5 h-3.5" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-56 p-3" align="start">
                <ScrollArea className="h-48">
                  <div className="space-y-1">
                    {[
                      { id: 'family', icon: '👨‍👩‍👧‍👦', label: t('themes.family', 'Family') },
                      { id: 'romantic', icon: '💑', label: t('themes.romantic', 'Romantic') },
                      { id: 'business', icon: '💼', label: t('themes.business', 'Business') },
                      { id: 'beach', icon: '🏖️', label: t('themes.beach', 'Beach') },
                      { id: 'spa', icon: '🧖', label: t('themes.spa', 'Spa & Wellness') },
                      { id: 'budget', icon: '💰', label: t('themes.budget', 'Budget') }
                    ].map(theme => (
                      <Button
                        key={theme.id}
                        variant={themeFilter.includes(theme.id) ? "default" : "ghost"}
                        size="sm"
                        className="w-full h-8 justify-start gap-2 text-sm"
                        onClick={() => {
                          if (themeFilter.includes(theme.id)) {
                            setThemeFilter(themeFilter.filter(t => t !== theme.id));
                          } else {
                            setThemeFilter([...themeFilter, theme.id]);
                          }
                        }}
                      >
                        <span>{theme.icon}</span>
                        {theme.label}
                      </Button>
                    ))}
                  </div>
                </ScrollArea>
              </PopoverContent>
            </Popover>

            {/* Sort Dropdown */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="flex-shrink-0 h-9 rounded-full gap-1">
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  {t('search.sort', 'Sort')}
                  <ChevronDown className="w-3.5 h-3.5" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-48 p-2" align="start">
                {[
                  { value: 'recommended', label: t('search.recommended', 'Recommended') },
                  { value: 'price_low', label: t('search.priceAsc', 'Price: Low to High') },
                  { value: 'price_high', label: t('search.priceDesc', 'Price: High to Low') },
                  { value: 'rating', label: t('search.rating', 'Rating') },
                  { value: 'stars', label: t('search.stars', 'Stars') }
                ].map(option => (
                  <Button
                    key={option.value}
                    variant={sortBy === option.value ? "default" : "ghost"}
                    size="sm"
                    className="w-full h-8 justify-start text-sm"
                    onClick={() => setSortBy(option.value)}
                  >
                    {option.label}
                  </Button>
                ))}
              </PopoverContent>
            </Popover>

            {/* Clear Filters - Only show if filters active */}
            {(starFilter.length > 0 || themeFilter.length > 0 || priceRange[0] > 0 || priceRange[1] < 1000) && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="flex-shrink-0 h-9 text-xs text-muted-foreground"
                onClick={() => {
                  setStarFilter([]);
                  setThemeFilter([]);
                  setAmenityFilter([]);
                  setPriceRange([0, 1000]);
                }}
              >
                <XCircle className="w-3.5 h-3.5 mr-1" />
                {t('search.clear', 'Clear')}
              </Button>
            )}
          </div>
          
          {/* Results count for mobile */}
          <div className="text-sm text-muted-foreground">
            {filteredHotels.length} {t('search.hotelsFound', 'hotels found')}
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Enhanced Filter Sidebar - Hidden on Mobile */}
          <aside className="hidden md:block w-80 flex-shrink-0">
            <Card className="p-6 sticky top-24 shadow-lg border-0">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-serif text-lg font-semibold flex items-center gap-2">
                  <Settings className="w-5 h-5 text-primary" />
                  {t('search.filters')}
                </h3>
                {(starFilter.length > 0 || themeFilter.length > 0 || amenityFilter.length > 0 || priceRange[0] > 0 || priceRange[1] < 1000) && (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="text-xs text-muted-foreground hover:text-primary"
                    onClick={() => {
                      setStarFilter([]);
                      setThemeFilter([]);
                      setAmenityFilter([]);
                      setPriceRange([0, 1000]);
                    }}
                  >
                    {t('search.clearFilters')}
                  </Button>
                )}
              </div>
              
              <div className="space-y-5">
                {/* Price Range Filter - Enhanced */}
                <div className="bg-secondary/30 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <Label className="text-sm font-semibold flex items-center gap-2">
                      <Euro className="w-4 h-4 text-primary" />
                      {t('search.price')}
                    </Label>
                    <span className="text-sm font-medium text-primary">
                      €{priceRange[0]} - €{priceRange[1] === 1000 ? '1000+' : priceRange[1]}
                    </span>
                  </div>
                  <Slider
                    value={priceRange}
                    onValueChange={setPriceRange}
                    max={1000}
                    step={25}
                    className="mb-3"
                  />
                  <div className="flex gap-2">
                    {[100, 200, 300, 500].map(price => (
                      <Button
                        key={price}
                        variant={priceRange[1] <= price ? "default" : "outline"}
                        size="sm"
                        className="flex-1 text-xs h-8"
                        onClick={() => setPriceRange([0, price])}
                      >
                        &lt;€{price}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Star Rating Filter - Interactive Stars */}
                <div className="bg-secondary/30 rounded-xl p-4">
                  <Label className="text-sm font-semibold mb-3 flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    {t('search.stars')}
                  </Label>
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    {[5, 4, 3, 2].map(star => (
                      <Button
                        key={star}
                        variant={starFilter.includes(star) ? "default" : "outline"}
                        size="sm"
                        className={`h-10 justify-start gap-1 ${starFilter.includes(star) ? 'bg-primary' : 'hover:bg-primary/10'}`}
                        onClick={() => {
                          if (starFilter.includes(star)) {
                            setStarFilter(starFilter.filter(s => s !== star));
                          } else {
                            setStarFilter([...starFilter, star]);
                          }
                        }}
                      >
                        {Array.from({ length: star }).map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${starFilter.includes(star) ? 'fill-white text-white' : 'fill-yellow-400 text-yellow-400'}`} />
                        ))}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Hotel Type Filter - Dropdown with Popup */}
                <div className="bg-secondary/30 rounded-xl p-4">
                  <Label className="text-sm font-semibold mb-3 flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-primary" />
                    Hotel Type
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-between h-10 mt-2">
                        <span className="text-sm">
                          {themeFilter.length === 0 
                            ? 'All types' 
                            : `${themeFilter.length} selected`}
                        </span>
                        <ChevronDown className="w-4 h-4 ml-2" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-72 p-4" align="start">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between pb-2 border-b">
                          <span className="font-semibold text-sm">Select Hotel Types</span>
                          {themeFilter.length > 0 && (
                            <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => setThemeFilter([])}>
                              Clear
                            </Button>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                          {[
                            { name: 'Beach', icon: '🏖️' },
                            { name: 'City', icon: '🏙️' },
                            { name: 'Spa', icon: '💆' },
                            { name: 'Business', icon: '💼' },
                            { name: 'Family', icon: '👨‍👩‍👧‍👦' },
                            { name: 'Romantic', icon: '💕' },
                            { name: 'Budget', icon: '💰' },
                            { name: 'Luxury', icon: '👑' },
                            { name: 'Boutique', icon: '🎨' },
                            { name: 'Resort', icon: '🌴' }
                          ].map(theme => (
                            <Button
                              key={theme.name}
                              variant={themeFilter.includes(theme.name) ? "default" : "outline"}
                              size="sm"
                              className={`justify-start gap-2 h-9 ${themeFilter.includes(theme.name) ? '' : 'hover:bg-primary/10'}`}
                              onClick={() => {
                                if (themeFilter.includes(theme.name)) {
                                  setThemeFilter(themeFilter.filter(t => t !== theme.name));
                                } else {
                                  setThemeFilter([...themeFilter, theme.name]);
                                }
                              }}
                            >
                              <span>{theme.icon}</span>
                              <span className="text-xs">{theme.name}</span>
                            </Button>
                          ))}
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>
                  {themeFilter.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {themeFilter.map(theme => (
                        <Badge 
                          key={theme} 
                          variant="secondary" 
                          className="text-xs cursor-pointer hover:bg-destructive hover:text-white transition-colors"
                          onClick={() => setThemeFilter(themeFilter.filter(t => t !== theme))}
                        >
                          {theme} <X className="w-3 h-3 ml-1" />
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* Amenities Filter - Dropdown with Popup */}
                <div className="bg-secondary/30 rounded-xl p-4">
                  <Label className="text-sm font-semibold mb-3 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary" />
                    Amenities
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-between h-10 mt-2">
                        <span className="text-sm">
                          {amenityFilter.length === 0 
                            ? 'Any amenities' 
                            : `${amenityFilter.length} selected`}
                        </span>
                        <ChevronDown className="w-4 h-4 ml-2" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-72 p-4" align="start">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between pb-2 border-b">
                          <span className="font-semibold text-sm">Must-have Amenities</span>
                          {amenityFilter.length > 0 && (
                            <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => setAmenityFilter([])}>
                              Clear
                            </Button>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                          {[
                            { name: 'WiFi', icon: <Wifi className="w-4 h-4" /> },
                            { name: 'Pool', icon: '🏊' },
                            { name: 'Parking', icon: <Car className="w-4 h-4" /> },
                            { name: 'Restaurant', icon: <UtensilsCrossed className="w-4 h-4" /> },
                            { name: 'Gym', icon: '🏋️' },
                            { name: 'Spa', icon: '💆' },
                            { name: 'Air Conditioning', icon: '❄️' },
                            { name: 'Pet Friendly', icon: '🐕' },
                            { name: 'Bar', icon: '🍸' },
                            { name: 'Room Service', icon: '🛎️' }
                          ].map(amenity => (
                            <Button
                              key={amenity.name}
                              variant={amenityFilter.includes(amenity.name) ? "default" : "outline"}
                              size="sm"
                              className={`justify-start gap-2 h-9 ${amenityFilter.includes(amenity.name) ? '' : 'hover:bg-primary/10'}`}
                              onClick={() => {
                                if (amenityFilter.includes(amenity.name)) {
                                  setAmenityFilter(amenityFilter.filter(a => a !== amenity.name));
                                } else {
                                  setAmenityFilter([...amenityFilter, amenity.name]);
                                }
                              }}
                            >
                              <span className="text-sm">{typeof amenity.icon === 'string' ? amenity.icon : amenity.icon}</span>
                              <span className="text-xs">{amenity.name}</span>
                            </Button>
                          ))}
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>
                  {amenityFilter.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {amenityFilter.map(amenity => (
                        <Badge 
                          key={amenity} 
                          variant="secondary" 
                          className="text-xs cursor-pointer hover:bg-destructive hover:text-white transition-colors"
                          onClick={() => setAmenityFilter(amenityFilter.filter(a => a !== amenity))}
                        >
                          {amenity} <X className="w-3 h-3 ml-1" />
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* Active Filters Summary */}
                {(starFilter.length > 0 || themeFilter.length > 0 || amenityFilter.length > 0) && (
                  <div className="bg-primary/5 rounded-xl p-4 border border-primary/20">
                    <div className="flex items-center gap-2 text-sm text-primary font-medium">
                      <CheckCircle className="w-4 h-4" />
                      {starFilter.length + themeFilter.length + amenityFilter.length} filters active
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </aside>

          <main className="flex-1">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
              <div>
                <h1 className="font-serif text-2xl font-semibold">
                  {destination ? `Hotels in ${destination}` : t('search.searchTitle', 'Search Results')}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {t('search.searching', 'Searching...')}
                    </span>
                  ) : (
                    <>{filteredHotels.length} {t('search.hotelsFoundText', 'hotels found')} • {nights} {nights !== 1 ? t('search.nights') : t('search.night')}</>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground hidden sm:inline">{t('search.sortBy')}:</span>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[200px] bg-white shadow-sm" data-testid="sort-select">
                    <SelectValue placeholder={t('search.sortBy')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="recommended">
                      <span className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4" /> Recommended
                      </span>
                    </SelectItem>
                    <SelectItem value="price_low">
                      <span className="flex items-center gap-2">
                        <ArrowRight className="w-4 h-4 rotate-[-90deg]" /> {t('search.price')}: Low to High
                      </span>
                    </SelectItem>
                    <SelectItem value="price_high">
                      <span className="flex items-center gap-2">
                        <ArrowRight className="w-4 h-4 rotate-90" /> {t('search.price')}: High to Low
                      </span>
                    </SelectItem>
                    <SelectItem value="rating">
                      <span className="flex items-center gap-2">
                        <Star className="w-4 h-4" /> {t('search.rating')}
                      </span>
                    </SelectItem>
                    <SelectItem value="stars">
                      <span className="flex items-center gap-2">
                        <Crown className="w-4 h-4" /> {t('search.stars')}
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {isLoading ? (
              <div className="space-y-6">
                {[1, 2, 3].map(i => (
                  <Card key={i} className="overflow-hidden">
                    <div className="flex flex-col md:flex-row">
                      <div className="w-full md:w-72 h-48 skeleton" />
                      <div className="flex-1 p-6 space-y-4">
                        <div className="h-6 w-48 skeleton rounded" />
                        <div className="h-4 w-32 skeleton rounded" />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : paginatedHotels.length > 0 ? (
              <div className="space-y-6">
                {paginatedHotels.map(hotel => (
                  <HotelCard 
                    key={hotel.hotel_id} 
                    hotel={hotel} 
                    nights={nights}
                    checkIn={format(checkIn, 'yyyy-MM-dd')}
                    checkOut={format(checkOut, 'yyyy-MM-dd')}
                    guests={guests}
                    allHotels={filteredHotels}
                    destination={destination}
                    destinationId={destinationId}
                  />
                ))}
                
                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t">
                    <p className="text-sm text-muted-foreground">
                      Showing {startIndex + 1}-{Math.min(endIndex, totalHotels)} of {totalHotels} hotels
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(1)}
                        disabled={currentPage === 1}
                        className="hidden sm:flex"
                      >
                        <ChevronsLeft className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span className="hidden sm:inline ml-1">Previous</span>
                      </Button>
                      
                      <div className="flex items-center gap-1">
                        {/* Page numbers */}
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                          let pageNum;
                          if (totalPages <= 5) {
                            pageNum = i + 1;
                          } else if (currentPage <= 3) {
                            pageNum = i + 1;
                          } else if (currentPage >= totalPages - 2) {
                            pageNum = totalPages - 4 + i;
                          } else {
                            pageNum = currentPage - 2 + i;
                          }
                          return (
                            <Button
                              key={pageNum}
                              variant={currentPage === pageNum ? "default" : "outline"}
                              size="sm"
                              className="w-9 h-9"
                              onClick={() => setCurrentPage(pageNum)}
                            >
                              {pageNum}
                            </Button>
                          );
                        })}
                      </div>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                        disabled={currentPage === totalPages}
                      >
                        <span className="hidden sm:inline mr-1">Next</span>
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(totalPages)}
                        disabled={currentPage === totalPages}
                        className="hidden sm:flex"
                      >
                        <ChevronsRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-serif text-xl font-semibold mb-2">{t('search.noResults')}</h3>
                <p className="text-muted-foreground mb-6">{t('search.tryDifferent')}</p>
                <Button variant="outline" onClick={() => { setPriceRange([0, 1000]); setStarFilter([]); }}>
                  {t('search.clearFilters')}
                </Button>
              </Card>
            )}
          </main>
        </div>
      </div>

      {/* Email Capture Popup for Non-logged-in Users */}
      <Dialog open={showEmailCapture} onOpenChange={setShowEmailCapture}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center font-serif text-2xl">
              {t('priceComparison.title', 'Save Your Price Comparison')}
            </DialogTitle>
            <DialogDescription className="text-center">
              {t('priceComparison.subtitle', 'Get these deals delivered to your inbox!')}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Savings Summary */}
            {searchResults?.comparison_data && (
              <div className="bg-accent/10 rounded-xl p-4 text-center border border-accent/30">
                <p className="text-sm text-muted-foreground mb-2">{t('priceComparison.averageSavings', 'See how much you can save on average per night with Freestays')}</p>
                <p className="text-3xl font-bold text-accent">€{(searchResults.comparison_data.total_savings / Math.max(searchResults.comparison_data.hotels_with_savings, 1))?.toFixed(0)}</p>
                <div className="text-xs text-muted-foreground mt-2 space-y-0.5">
                  <p>• €{(searchResults.comparison_data.total_savings / Math.max(searchResults.comparison_data.hotels_with_savings, 1))?.toFixed(0)} {t('priceComparison.perRoom', 'per room')}</p>
                  <p>• {searchResults.comparison_data.hotels_with_savings} {t('priceComparison.availableHotels', 'available hotels in')} {searchResults.comparison_data.destination} {t('priceComparison.basedOnSelection', 'based on your selection')}</p>
                </div>
              </div>
            )}

            {!emailCaptureSubmitted ? (
              <form onSubmit={handleEmailCapture} className="space-y-4">
                <div>
                  <Label>{t('priceComparison.getEmailAlerts')}</Label>
                  <Input 
                    type="email"
                    placeholder={t('priceComparison.emailPlaceholder')}
                    value={captureEmail}
                    onChange={(e) => setCaptureEmail(e.target.value)}
                    className="mt-2"
                    required
                    data-testid="email-capture-input"
                  />
                </div>
                <Button type="submit" className="w-full rounded-full" data-testid="email-capture-submit">
                  <Mail className="w-4 h-4 mr-2" />
                  {t('priceComparison.subscribe')}
                </Button>
              </form>
            ) : (
              <div className="text-center py-4">
                <CheckCircle className="w-12 h-12 text-primary mx-auto mb-3" />
                <p className="font-semibold text-primary">{t('priceComparison.subscribed')}</p>
              </div>
            )}

            <div className="border-t pt-4">
              <p className="text-sm text-center text-muted-foreground mb-3">
                {t('priceComparison.registerPrompt')}
              </p>
              <div className="flex gap-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="flex-1 rounded-full" data-testid="register-from-popup">
                      <UserPlus className="w-4 h-4 mr-2" />
                      {t('priceComparison.registerNow')}
                    </Button>
                  </DialogTrigger>
                  <AuthDialog defaultTab="register" />
                </Dialog>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="ghost" className="flex-1 rounded-full">
                      {t('priceComparison.login')}
                    </Button>
                  </DialogTrigger>
                  <AuthDialog defaultTab="login" />
                </Dialog>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// ==================== HOTEL CARD ====================
const HotelCard = ({ hotel, nights, checkIn, checkOut, guests, allHotels = [], destination = '', destinationId = '' }) => {
  const navigate = useNavigate();
  const { hasValidPass, user, token } = useAuth();
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  
  const validPass = hasValidPass?.() || false;
  const pricing = calculatePricing(hotel.min_price * nights, validPass);

  // Function to navigate to hotel detail and store nearby hotels for the sidebar
  const goToHotelDetail = () => {
    // Store other hotels from search results for "Hotels nearby" section
    const otherHotels = allHotels.filter(h => h.hotel_id !== hotel.hotel_id);
    sessionStorage.setItem('nearbyHotelsFromSearch', JSON.stringify(otherHotels.slice(0, 10)));
    
    // Build URL with all search params for breadcrumb navigation back
    const destParam = destination ? `&destination=${encodeURIComponent(destination)}` : '';
    const destIdParam = (hotel.dest_id || destinationId) ? `&destinationId=${hotel.dest_id || destinationId}` : '';
    navigate(`/hotel/${hotel.hotel_id}?checkIn=${checkIn}&checkOut=${checkOut}&adults=${guests.adults}&children=${guests.children}${destParam}${destIdParam}`);
  };

  // Check if hotel is favorited
  useEffect(() => {
    if (user && token) {
      axios.get(`${API}/favorites/check/${hotel.hotel_id}`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => setIsFavorite(res.data.is_favorite)).catch(() => {});
    }
  }, [hotel.hotel_id, user, token]);

  const toggleFavorite = async (e) => {
    e.stopPropagation();
    if (!user) {
      toast.error("Please sign in to save favorites");
      return;
    }
    
    setFavoriteLoading(true);
    try {
      if (isFavorite) {
        await axios.delete(`${API}/favorites/${hotel.hotel_id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setIsFavorite(false);
        toast.success("Removed from favorites");
      } else {
        await axios.post(`${API}/favorites`, {
          hotel_id: hotel.hotel_id,
          hotel_name: hotel.name,
          star_rating: hotel.star_rating,
          image_url: hotel.image_url,
          location: `${hotel.city}, ${hotel.country}`,
          min_price: hotel.min_price
        }, { headers: { Authorization: `Bearer ${token}` } });
        setIsFavorite(true);
        toast.success("Added to favorites!");
      }
    } catch (error) {
      toast.error("Failed to update favorites");
    } finally {
      setFavoriteLoading(false);
    }
  };

  // Theme to style mapping (no emojis as per guidelines)
  const themeStyles = {
    'Beach': { icon: Waves, bg: 'bg-blue-50 text-blue-700 border-blue-200' },
    'City': { icon: Building2, bg: 'bg-slate-50 text-slate-700 border-slate-200' },
    'Spa': { icon: Heart, bg: 'bg-pink-50 text-pink-700 border-pink-200' },
    'Business': { icon: Briefcase, bg: 'bg-gray-50 text-gray-700 border-gray-200' },
    'Family': { icon: Users, bg: 'bg-primary/10 text-primary border-primary/30' },
    'Romantic': { icon: Heart, bg: 'bg-rose-50 text-rose-700 border-rose-200' },
    'Budget': { icon: Tag, bg: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
    'Luxury': { icon: Crown, bg: 'bg-amber-50 text-amber-700 border-amber-200' },
    'Boutique': { icon: Sparkles, bg: 'bg-purple-50 text-purple-700 border-purple-200' },
    'Resort': { icon: TreePine, bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
  };

  const getThemeStyle = (theme) => {
    const lowerTheme = theme.toLowerCase();
    for (const [key, style] of Object.entries(themeStyles)) {
      if (lowerTheme.includes(key.toLowerCase())) {
        return style;
      }
    }
    return { icon: Building2, bg: 'bg-secondary text-secondary-foreground border-border' };
  };

  return (
    <Card className="overflow-hidden rounded-2xl border-0 shadow-lg hover:shadow-xl transition-all duration-300 group" data-testid={`hotel-card-${hotel.hotel_id}`}>
      <div className="flex flex-col lg:flex-row">
        {/* Image Section */}
        <div className="relative w-full lg:w-80 h-56 lg:h-auto flex-shrink-0 overflow-hidden bg-secondary">
          <img 
            src={hotel.image_url || hotel.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400'} 
            alt={hotel.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400';
            }}
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          
          {/* Favorite Button */}
          <button
            onClick={toggleFavorite}
            disabled={favoriteLoading}
            className={`absolute top-3 right-3 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
              isFavorite 
                ? 'bg-red-500 text-white shadow-lg scale-110' 
                : 'bg-white/90 text-gray-600 hover:bg-red-50 hover:text-red-500 shadow-md'
            } ${favoriteLoading ? 'opacity-50' : ''}`}
            data-testid={`favorite-btn-${hotel.hotel_id}`}
          >
            <Heart className={`w-5 h-5 transition-transform ${isFavorite ? 'fill-current scale-110' : ''}`} />
          </button>
          
          {/* Badges Container */}
          <div className="absolute top-3 left-3 flex items-start gap-2">
            {hotel.is_last_minute && (
              <Badge className="bg-red-500 text-white font-semibold shadow-lg animate-pulse">
                <Zap className="w-3.5 h-3.5 mr-1" /> Last Minute
              </Badge>
            )}
            
            {validPass ? (
              <Badge className="bg-accent text-accent-foreground font-semibold shadow-lg animate-pulse-glow">
                <Gift className="w-3.5 h-3.5 mr-1" />
                Save €{pricing.discountAmount.toFixed(0)}
              </Badge>
            ) : (
              <Badge className="bg-white/90 text-primary backdrop-blur-sm shadow-lg group-hover:bg-accent group-hover:text-accent-foreground transition-all">
                <Sparkles className="w-3.5 h-3.5 mr-1" />
                Save €{pricing.potentialSavings.toFixed(0)}
              </Badge>
            )}
          </div>
          
          {/* Guest Count Badge */}
          <div className="absolute bottom-3 left-3 bg-black/70 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 shadow-lg">
            <Users className="w-3.5 h-3.5" />
            {guests.adults} Adult{guests.adults !== 1 ? 's' : ''}{guests.children > 0 && `, ${guests.children} Child${guests.children !== 1 ? 'ren' : ''}`}
          </div>

          {/* Star Rating on Image */}
          <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full flex items-center gap-0.5 shadow-lg">
            {Array.from({ length: Math.floor(hotel.star_rating) }).map((_, i) => (
              <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            ))}
          </div>
        </div>

        {/* Content Section */}
        <div className="flex-1 p-5 lg:p-6">
          <div className="flex flex-col h-full">
            <div className="flex-1">
              {/* Header */}
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1">
                  <h3 
                    className="font-serif text-xl font-semibold hover:text-primary cursor-pointer transition-colors line-clamp-1" 
                    onClick={goToHotelDetail}
                  >
                    {hotel.name}
                  </h3>
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {hotel.city}, {hotel.country}
                  </div>
                </div>
                
                {/* Review Score */}
                {hotel.review_score > 0 && (
                  <div className="flex flex-col items-end">
                    <Badge className="bg-primary text-primary-foreground font-bold text-base px-2.5">
                      {hotel.review_score.toFixed(1)}
                    </Badge>
                    <span className="text-xs text-muted-foreground mt-0.5">
                      {hotel.review_score >= 9 ? 'Exceptional' : hotel.review_score >= 8 ? 'Excellent' : 'Very Good'}
                    </span>
                  </div>
                )}
              </div>

              {/* Hotel Themes - With Icons */}
              {hotel.themes && hotel.themes.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {[...new Set(hotel.themes.map(t => t.toLowerCase()))].slice(0, 3).map((themeLower, idx) => {
                    const theme = hotel.themes.find(t => t.toLowerCase() === themeLower) || themeLower;
                    const style = getThemeStyle(theme);
                    const IconComponent = style.icon;
                    return (
                      <Badge key={`theme-${idx}`} variant="outline" className={`text-xs ${style.bg} font-medium`}>
                        <IconComponent className="w-3 h-3 mr-1" />
                        {theme}
                      </Badge>
                    );
                  })}
                </div>
              )}

              {/* Amenities */}
              <div className="flex flex-wrap gap-1.5 mb-3">
                {[...new Set(hotel.amenities?.map(a => a.toLowerCase()))].slice(0, 4).map((amenityLower, idx) => {
                  const amenity = hotel.amenities?.find(a => a.toLowerCase() === amenityLower) || amenityLower;
                  return (
                    <span key={`${amenity}-${idx}`} className="text-xs text-muted-foreground bg-secondary/50 px-2 py-1 rounded-md">
                      {amenity}
                    </span>
                  );
                })}
                {hotel.amenities?.length > 4 && (
                  <span className="text-xs text-primary font-medium px-2 py-1">
                    +{hotel.amenities.length - 4} more
                  </span>
                )}
              </div>

              {/* Distances */}
              {hotel.distances && hotel.distances.length > 0 && (
                <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                  {hotel.distances.slice(0, 2).map((dist, idx) => (
                    <span key={idx} className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-primary" />
                      {dist.name || dist.type}: {dist.distance || dist.value}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Price & CTA */}
            <div className="flex items-end justify-between pt-4 mt-4 border-t border-border/50">
              <div>
                <p className="text-xs text-muted-foreground mb-1">{nights} night{nights !== 1 ? 's' : ''}, {guests.adults} guest{guests.adults !== 1 ? 's' : ''}</p>
                
                {/* Price Comparison Badge */}
                {hotel.price_comparison?.show_comparison && (
                  <div className="mb-2">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className="bg-primary/20 text-primary border-primary/30 text-xs font-semibold">
                        <Check className="w-3 h-3 mr-1" />
                        PRICE CHECK
                      </Badge>
                      <Popover>
                        <PopoverTrigger asChild>
                          <button type="button" className="inline-flex">
                            <Info className="w-3.5 h-3.5 text-muted-foreground hover:text-primary cursor-help" />
                          </button>
                        </PopoverTrigger>
                        <PopoverContent side="top" className="max-w-xs p-3">
                          <div className="flex justify-between items-start gap-2">
                            <div className="flex items-start gap-2">
                              <Badge className="bg-primary/100 text-white text-xs font-bold shrink-0">TIP</Badge>
                              <p className="text-sm">Other platforms show price per person per night instead of the total price per night for this booking</p>
                            </div>
                            <PopoverClose asChild>
                              <button className="text-muted-foreground hover:text-foreground shrink-0">
                                <X className="w-4 h-4" />
                              </button>
                            </PopoverClose>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>
                    <p className="text-xs text-primary font-medium">
                      Save €{hotel.price_comparison.savings_amount?.toFixed(0)} vs other platforms <span className="line-through text-primary">€{hotel.price_comparison.ota_estimated_price?.toFixed(0)}</span>
                    </p>
                  </div>
                )}
                
                <div>
                  <div className="flex items-baseline gap-2">
                    {/* Only show crossed out price here if NO comparison (for pass holders) */}
                    {validPass && !hotel.price_comparison?.show_comparison && (
                      <span className="text-sm text-muted-foreground line-through">€{pricing.priceBeforeDiscount.toFixed(0)}</span>
                    )}
                    {/* Use comparison price if available, otherwise use calculated pricing */}
                    <span className="text-2xl font-bold text-primary">
                      €{hotel.price_comparison?.show_comparison 
                        ? hotel.price_comparison.freestays_price?.toFixed(0) 
                        : pricing.roomTotal.toFixed(0)}
                    </span>
                    <span className="text-xs text-muted-foreground">per night</span>
                  </div>
                </div>
              </div>

              <Button 
                className="rounded-full px-6 h-11 font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all"
                onClick={goToHotelDetail}
              >
                View Deal
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

// ==================== NO ROOMS AVAILABLE COMPONENT ====================
const NoRoomsAvailable = ({ hotelId, hotelName, checkIn, checkOut, adults, children, destinationId }) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [alternatives, setAlternatives] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAlternatives, setShowAlternatives] = useState(false);
  const [findingNextAvailable, setFindingNextAvailable] = useState(false);
  const [nextAvailability, setNextAvailability] = useState(null);
  
  const nights = differenceInDays(new Date(checkOut), new Date(checkIn));

  const findAlternatives = async () => {
    setLoading(true);
    setShowAlternatives(true);
    try {
      const response = await axios.get(`${API}/hotels/${hotelId}/alternatives`, {
        params: {
          check_in: checkIn,
          check_out: checkOut,
          adults: adults,
          children: children,
          destination_id: destinationId
        }
      });
      setAlternatives(response.data.alternatives || []);
    } catch (error) {
      console.error('Error finding alternatives:', error);
      setAlternatives([]);
    } finally {
      setLoading(false);
    }
  };

  const findNextAvailable = async () => {
    setFindingNextAvailable(true);
    setNextAvailability(null);
    try {
      const response = await axios.get(`${API}/hotels/${hotelId}/next-availability`, {
        params: {
          adults: adults,
          children: children,
          b2c: 0,
          max_days: 60  // Search up to 60 days ahead
        }
      });
      setNextAvailability(response.data);
      if (response.data.found) {
        toast.success(t('hotel.foundAvailability', `Found availability starting ${response.data.check_in}!`).replace('${date}', response.data.check_in));
      }
    } catch (error) {
      console.error('Error finding next availability:', error);
      toast.error(t('hotel.errorFindingAvailability', 'Could not find availability'));
    } finally {
      setFindingNextAvailable(false);
    }
  };

  const goToNextAvailable = () => {
    if (nextAvailability?.found) {
      navigate(`/hotel/${hotelId}?checkIn=${nextAvailability.check_in}&checkOut=${nextAvailability.check_out}&adults=${adults}&children=${children}&destinationId=${destinationId || ''}`);
    }
  };

  const tryDifferentDates = () => {
    // Navigate to search page with destination to find availability
    if (destinationId) {
      navigate(`/search?destinationId=${destinationId}&checkIn=${checkIn}&checkOut=${checkOut}&adults=${adults}&children=${children}`);
    } else {
      navigate('/');
    }
  };

  return (
    <Card className="p-8 text-center bg-secondary/30 border-dashed" data-testid="no-rooms-available">
      <div className="max-w-md mx-auto">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
          <CalendarX className="w-8 h-8 text-amber-600 dark:text-amber-400" />
        </div>
        
        <h3 className="font-semibold text-lg mb-2">
          {t('hotel.noRoomsAvailable', 'No Rooms Available')}
        </h3>
        
        <p className="text-muted-foreground mb-6 text-sm">
          {t('hotel.noRoomsMessage', `Unfortunately, ${hotelName || 'this hotel'} has no availability for your selected dates. Try different dates or check out similar hotels nearby.`).replace('${hotelName}', hotelName || 'this hotel')}
        </p>

        <div className="flex flex-col gap-3">
          {/* Primary actions row */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              onClick={findNextAvailable}
              disabled={findingNextAvailable}
              className="rounded-full bg-primary hover:bg-primary/90"
              data-testid="find-next-available-btn"
            >
              {findingNextAvailable ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <CalendarCheck className="w-4 h-4 mr-2" />
              )}
              {t('hotel.findNextAvailable', 'Find Next Available')}
            </Button>
            
            <Button
              variant="outline"
              onClick={tryDifferentDates}
              className="rounded-full"
            >
              <CalendarIcon className="w-4 h-4 mr-2" />
              {t('hotel.tryDifferentDates', 'Try Different Dates')}
            </Button>
            
            <Button
              variant="outline"
              onClick={findAlternatives}
              disabled={loading}
              className="rounded-full"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Building2 className="w-4 h-4 mr-2" />
              )}
              {t('hotel.findNearbyHotels', 'Find Hotels Nearby')}
            </Button>
          </div>
        </div>

        {/* Next Availability Result */}
        {nextAvailability && (
          <div className="mt-6 pt-6 border-t border-border">
            {nextAvailability.found ? (
              <Card className="p-4 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <h4 className="font-semibold text-green-700 dark:text-green-400">
                    {t('hotel.availabilityFound', 'Availability Found!')}
                  </h4>
                </div>
                <div className="text-sm text-muted-foreground mb-3">
                  <p className="font-medium text-foreground">
                    {nextAvailability.check_in} → {nextAvailability.check_out}
                  </p>
                  <p>{nextAvailability.rooms_available} {t('hotel.roomsAvailable', 'rooms available')}</p>
                  <p className="text-green-600 font-semibold mt-1">
                    {t('hotel.fromPrice', 'From')} €{nextAvailability.cheapest_price?.toFixed(2)} / {t('hotel.perNight', 'night')}
                  </p>
                </div>
                <Button onClick={goToNextAvailable} className="rounded-full">
                  <ArrowRight className="w-4 h-4 mr-2" />
                  {t('hotel.viewTheseDates', 'View These Dates')}
                </Button>
              </Card>
            ) : (
              <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                <p className="text-amber-700 dark:text-amber-400 text-sm">
                  {t('hotel.noAvailabilityNext60Days', 'No availability found in the next 60 days. Try searching for alternative hotels.')}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Alternative Hotels Section */}
        {showAlternatives && (
          <div className="mt-8 pt-6 border-t border-border">
            <h4 className="font-medium mb-4 flex items-center justify-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              {t('hotel.alternativeHotels', 'Available Hotels Nearby')}
            </h4>
            
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : alternatives.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {alternatives.slice(0, 4).map(hotel => (
                  <Card 
                    key={hotel.hotel_id} 
                    className="p-4 cursor-pointer hover:shadow-md transition-all text-left"
                    onClick={() => navigate(`/hotel/${hotel.hotel_id}?checkIn=${checkIn}&checkOut=${checkOut}&adults=${adults}&children=${children}&destinationId=${destinationId || ''}`)}
                  >
                    <div className="flex gap-3">
                      <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-secondary">
                        <img 
                          src={hotel.image_url || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=200'}
                          alt={hotel.name}
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=200'; }}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h5 className="font-medium text-sm line-clamp-2">{hotel.name}</h5>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                          <MapPin className="w-3 h-3" />
                          {hotel.city}
                        </div>
                        <div className="flex items-center gap-1 mt-2">
                          {Array.from({ length: Math.floor(hotel.star_rating || 0) }).map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          ))}
                        </div>
                        <p className="text-primary font-semibold text-sm mt-1">
                          €{hotel.min_price?.toFixed(0) || '---'} <span className="text-xs text-muted-foreground font-normal">/ night</span>
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm py-4">
                {t('hotel.noAlternativesFound', 'No alternative hotels found for your dates. Try adjusting your search dates.')}
              </p>
            )}
            
            {alternatives.length > 4 && (
              <Button 
                variant="link" 
                className="mt-4"
                onClick={tryDifferentDates}
              >
                {t('hotel.viewMoreHotels', 'View all available hotels')} →
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
};

// ==================== HOTEL DETAIL PAGE ====================
const HotelDetailPage = () => {
  const { t } = useTranslation();
  const { hotelId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, hasValidPass } = useAuth();
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [roomGalleryOpen, setRoomGalleryOpen] = useState(false);
  const [roomGalleryImages, setRoomGalleryImages] = useState([]);
  const [roomGalleryIndex, setRoomGalleryIndex] = useState(0);
  const [roomGalleryTitle, setRoomGalleryTitle] = useState('');
  
  const checkIn = searchParams.get('checkIn') || format(addDays(new Date(), 7), 'yyyy-MM-dd');
  const checkOut = searchParams.get('checkOut') || format(addDays(new Date(), 10), 'yyyy-MM-dd');
  const adults = parseInt(searchParams.get('adults') || '2');
  const children = parseInt(searchParams.get('children') || '0');
  const b2c = parseInt(searchParams.get('b2c') || '0');  // 1 for last minute deals
  const destinationId = searchParams.get('destinationId') || '';  // City context for room search
  const resortId = searchParams.get('resortId') || '';  // Resort/area context
  const destination = searchParams.get('destination') || '';  // For breadcrumb back navigation
  
  // Build search URL for breadcrumb back navigation
  const searchBackUrl = `/search?destination=${encodeURIComponent(destination)}&destinationId=${destinationId}&checkIn=${checkIn}&checkOut=${checkOut}&adults=${adults}&children=${children}`;
  
  const nights = differenceInDays(new Date(checkOut), new Date(checkIn));
  const validPass = hasValidPass?.() || false;
  
  // Nearby hotels state
  const [nearbyHotels, setNearbyHotels] = useState([]);
  const [loadingNearby, setLoadingNearby] = useState(false);
  const [nearbyHotelsCount, setNearbyHotelsCount] = useState(4);
  
  // Transfer state
  const [transferSettings, setTransferSettings] = useState(null);
  const [transfers, setTransfers] = useState([]);
  const [loadingTransfers, setLoadingTransfers] = useState(false);
  const [transferDialogOpen, setTransferDialogOpen] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState(null);
  const [transferTime, setTransferTime] = useState('12:00');
  const [flightNumber, setFlightNumber] = useState('');
  
  // Return transfer state
  const [returnTransfers, setReturnTransfers] = useState([]);
  const [selectedReturnTransfer, setSelectedReturnTransfer] = useState(null);
  const [returnTransferTime, setReturnTransferTime] = useState('10:00');
  const [returnFlightNumber, setReturnFlightNumber] = useState('');
  const [returnTransferDialogOpen, setReturnTransferDialogOpen] = useState(false);
  const [loadingReturnTransfers, setLoadingReturnTransfers] = useState(false);

  // Booking confirmation dialog state
  const [bookingConfirmOpen, setBookingConfirmOpen] = useState(false);
  const [selectedRoomForBooking, setSelectedRoomForBooking] = useState(null);

  // Load transfer settings and available transfers
  useEffect(() => {
    const loadTransferData = async () => {
      try {
        // First get transfer settings
        const settingsRes = await axios.get(`${API}/transfers/settings`);
        setTransferSettings(settingsRes.data);
        
        // Only search for transfers if enabled and we have a destination ID
        if (settingsRes.data?.enabled && settingsRes.data?.show_on_hotel_page && destinationId) {
          setLoadingTransfers(true);
          setLoadingReturnTransfers(true);
          
          // Search for arrival transfers (airport → hotel)
          const arrivalRes = await axios.post(`${API}/transfers/search`, {
            destination_id: destinationId,
            hotel_id: hotelId,
            arrival_date: checkIn,
            arrival_time: transferTime,
            adults: adults,
            children: children,
            transfer_type: 'arrival'
          });
          
          if (arrivalRes.data?.success) {
            setTransfers(arrivalRes.data.transfers || []);
          }
          
          // Search for return transfers (hotel → airport)
          const departureRes = await axios.post(`${API}/transfers/search`, {
            destination_id: destinationId,
            hotel_id: hotelId,
            arrival_date: checkOut,  // Use checkout date for departure
            arrival_time: returnTransferTime,
            adults: adults,
            children: children,
            transfer_type: 'departure'
          });
          
          if (departureRes.data?.success) {
            setReturnTransfers(departureRes.data.transfers || []);
          }
        }
      } catch (error) {
        console.error('Error loading transfer data:', error);
      } finally {
        setLoadingTransfers(false);
        setLoadingReturnTransfers(false);
      }
    };
    
    loadTransferData();
  }, [hotelId, destinationId, checkIn, checkOut, adults, children]);

  const { data: hotel, isLoading } = useQuery({
    queryKey: ['hotel', hotelId, checkIn, checkOut, adults, children, b2c, destinationId, resortId],
    queryFn: async () => {
      const response = await axios.get(`${API}/hotels/${hotelId}`, {
        params: {
          check_in: checkIn,
          check_out: checkOut,
          adults: adults,
          children: children,
          b2c: b2c,  // Pass b2c flag for last minute availability
          destination_id: destinationId || undefined,  // City context for room search
          resort_id: resortId || undefined  // Resort/area context
        }
      });
      return response.data;
    }
  });

  // Keyboard navigation for gallery
  useEffect(() => {
    if (!galleryOpen || !hotel?.images) return;
    
    const handleKeyDown = (e) => {
      switch (e.key) {
        case 'Escape':
          setGalleryOpen(false);
          break;
        case 'ArrowLeft':
          setGalleryIndex((prev) => (prev === 0 ? hotel.images.length - 1 : prev - 1));
          break;
        case 'ArrowRight':
          setGalleryIndex((prev) => (prev === hotel.images.length - 1 ? 0 : prev + 1));
          break;
        default:
          break;
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    // Prevent body scroll when gallery is open
    document.body.style.overflow = 'hidden';
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [galleryOpen, hotel?.images]);

  // Keyboard navigation for room gallery
  useEffect(() => {
    if (!roomGalleryOpen || roomGalleryImages.length === 0) return;
    
    const handleKeyDown = (e) => {
      switch (e.key) {
        case 'Escape':
          setRoomGalleryOpen(false);
          break;
        case 'ArrowLeft':
          setRoomGalleryIndex((prev) => (prev === 0 ? roomGalleryImages.length - 1 : prev - 1));
          break;
        case 'ArrowRight':
          setRoomGalleryIndex((prev) => (prev === roomGalleryImages.length - 1 ? 0 : prev + 1));
          break;
        default:
          break;
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [roomGalleryOpen, roomGalleryImages]);

  // Load nearby hotels - hybrid approach:
  // 1. First try sessionStorage (from search results page)
  // 2. Fallback to API call if we have destinationId
  useEffect(() => {
    const loadNearbyHotels = async () => {
      if (!hotel) {
        return;
      }
      
      setLoadingNearby(true);
      try {
        // Get admin setting for nearby hotels count
        const settingsRes = await axios.get(`${API}/settings/public`);
        const count = settingsRes.data?.nearby_hotels_count || 4;
        setNearbyHotelsCount(count);
        
        // Check if current hotel is a demo/sample hotel
        const currentIsDemo = String(hotelId).startsWith('demo_');
        const isLastMinute = b2c === 1;
        
        // For Last Minute hotels, try to get from stored last minute offers first
        if (isLastMinute) {
          try {
            const lastMinuteRes = await axios.get(`${API}/hotels/last-minute`);
            const lastMinuteHotels = lastMinuteRes.data?.hotels || [];
            
            // Filter out current hotel and get nearby ones (same destination or city)
            const nearbyLastMinute = lastMinuteHotels
              .filter(h => {
                if (String(h.hotel_id) === String(hotelId)) return false;
                // Prefer hotels from same destination/city
                if (hotel.city && h.city === hotel.city) return true;
                if (hotel.fetched_destination && h.fetched_destination === hotel.fetched_destination) return true;
                return true; // Include all as fallback
              })
              .slice(0, count);
            
            if (nearbyLastMinute.length > 0) {
              setNearbyHotels(nearbyLastMinute);
              setLoadingNearby(false);
              return;
            }
          } catch (err) {
            console.log('Could not fetch last minute nearby hotels');
          }
        }
        
        // Try to get hotels from sessionStorage first (from search results navigation)
        const storedHotels = sessionStorage.getItem('nearbyHotelsFromSearch');
        if (storedHotels) {
          const hotels = JSON.parse(storedHotels);
          // Filter out current hotel and apply demo filter logic
          const filteredHotels = hotels
            .filter(h => {
              const hId = String(h.hotel_id);
              if (hId === String(hotelId)) return false; // Exclude current hotel
              // If current hotel is real, only show real nearby hotels
              // If current hotel is demo, show other demo hotels from same search
              if (!currentIsDemo && hId.startsWith('demo_')) return false;
              return true;
            })
            .slice(0, count);
          
          if (filteredHotels.length > 0) {
            setNearbyHotels(filteredHotels);
            setLoadingNearby(false);
            return;
          }
        }
        
        // Fallback: Make API call if we have destinationId (for direct autocomplete selection)
        if (destinationId) {
          const destinationName = hotel.city || hotel.address || 'nearby';
          const searchRes = await axios.post(`${API}/hotels/search`, {
            destination: destinationName,
            destination_id: destinationId,
            resort_id: resortId || null,
            check_in: checkIn,
            check_out: checkOut,
            adults: adults,
            children: children,
            b2c: 0  // Always use regular search for nearby hotels, not last minute
          });
          
          const hotels = searchRes.data?.hotels || [];
          
          // Filter out current hotel and demo hotels (for real hotel views)
          const realNearbyHotels = hotels
            .filter(h => {
              const hId = String(h.hotel_id);
              return hId !== String(hotelId) && !hId.startsWith('demo_');
            })
            .slice(0, count);
          
          setNearbyHotels(realNearbyHotels);
        } else {
          setNearbyHotels([]);
        }
      } catch (error) {
        console.error('Error loading nearby hotels:', error);
        setNearbyHotels([]);
      } finally {
        setLoadingNearby(false);
      }
    };
    
    loadNearbyHotels();
  }, [hotelId, hotel, destinationId, resortId, checkIn, checkOut, adults, children, b2c]);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-serif text-2xl mb-4">{t('common.error', 'Hotel not found')}</h2>
          <Button onClick={() => navigate('/search')}>{t('common.back', 'Back to Search')}</Button>
        </div>
      </div>
    );
  }

  const handleBookRoom = (room) => {
    // Show confirmation dialog first
    setSelectedRoomForBooking(room);
    setBookingConfirmOpen(true);
  };

  const proceedToCheckout = () => {
    if (!selectedRoomForBooking) return;
    const room = selectedRoomForBooking;
    
    const nettPrice = room.price * nights;
    let url = `/booking/new?hotelId=${hotelId}&roomId=${room.room_id}&checkIn=${checkIn}&checkOut=${checkOut}&adults=${adults}&children=${children}&price=${nettPrice}&roomType=${encodeURIComponent(room.room_type)}&boardType=${encodeURIComponent(room.board_type || 'Room Only')}&sunhotelsRoomTypeId=${room.sunhotels_room_type_id || ''}&sunhotelsBlockId=${room.sunhotels_block_id || ''}`;
    
    // Add destination context for transfers and nearby hotels
    if (destinationId) url += `&destinationId=${destinationId}`;
    if (destination) url += `&destination=${encodeURIComponent(destination)}`;
    if (b2c === 1) url += `&b2c=1`;
    
    // Add arrival transfer data if selected
    if (selectedTransfer) {
      url += `&transferId=${selectedTransfer.transfer_id}&transferPrice=${selectedTransfer.price}&transferVehicle=${encodeURIComponent(selectedTransfer.vehicle_name || selectedTransfer.vehicle_type)}&transferTime=${transferTime}`;
      if (flightNumber) {
        url += `&transferFlight=${flightNumber}`;
      }
    }
    
    // Add return transfer data if selected
    if (selectedReturnTransfer) {
      url += `&returnTransferId=${selectedReturnTransfer.transfer_id}&returnTransferPrice=${selectedReturnTransfer.price}&returnTransferVehicle=${encodeURIComponent(selectedReturnTransfer.vehicle_name || selectedReturnTransfer.vehicle_type)}&returnTransferTime=${returnTransferTime}`;
      if (returnFlightNumber) {
        url += `&returnTransferFlight=${returnFlightNumber}`;
      }
    }
    
    setBookingConfirmOpen(false);
    navigate(url);
  };

  return (
    <div className="min-h-screen bg-background" data-testid="hotel-detail-page">
      {/* Compact Search Bar */}
      <CompactSearchBar />
      
      {/* Hotel Image Gallery - Full Width Hero */}
      <div className="relative h-[45vh] md:h-[55vh] bg-slate-900">
        <div className="h-full max-w-[1920px] mx-auto flex">
          {/* Main Image - 2/3 width */}
          <div 
            className="w-full md:w-2/3 h-full relative overflow-hidden cursor-pointer group"
            onClick={() => { setGalleryIndex(0); setGalleryOpen(true); }}
          >
            <img 
              src={hotel.image_url || hotel.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200'} 
              alt={hotel.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/10" />
            <div className="absolute top-4 left-4 bg-black/40 backdrop-blur-md text-white px-4 py-2 rounded-full text-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 border border-white/10">
              <ImageIcon className="w-4 h-4" />
              {t('hotel.viewAllPhotos', 'View all photos')}
            </div>
          </div>
          
          {/* Thumbnail Gallery - 1/3 width (desktop only) */}
          {hotel.images && hotel.images.length > 1 && (
            <div className="hidden md:flex w-1/3 h-full flex-col gap-1 pl-1 relative">
              <div 
                className="flex-1 flex flex-col gap-1 overflow-y-auto scrollbar-hide"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {hotel.images.slice(1, 4).map((img, idx) => (
                  <div 
                    key={idx} 
                    className="flex-1 min-h-[80px] relative overflow-hidden cursor-pointer group"
                    onClick={() => { setGalleryIndex(idx + 1); setGalleryOpen(true); }}
                  >
                    <img 
                      src={img} 
                      alt={`${hotel.name} - ${idx + 2}`}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />
                  </div>
                ))}
              </div>
              {/* Show more photos button */}
              {hotel.images.length > 4 && (
                <button 
                  className="absolute bottom-3 right-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md text-foreground px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 hover:bg-white dark:hover:bg-slate-800 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5"
                  onClick={() => { setGalleryIndex(0); setGalleryOpen(true); }}
                >
                  <Camera className="w-4 h-4" />
                  +{hotel.images.length - 4} {t('hotel.photos', 'photos')}
                </button>
              )}
            </div>
          )}
          
          {/* Mobile: View photos button */}
          {hotel.images && hotel.images.length > 1 && (
            <button 
              className="md:hidden absolute bottom-24 right-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md text-foreground px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 shadow-xl"
              onClick={() => { setGalleryIndex(0); setGalleryOpen(true); }}
            >
              <Camera className="w-4 h-4" />
              {hotel.images.length} {t('hotel.photos', 'photos')}
            </button>
          )}
        </div>
        
        {/* Hotel Info Overlay - Premium Design */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 pointer-events-none">
          <div className="max-w-7xl mx-auto">
            <div className="md:w-2/3">
              {/* Star Rating */}
              <div className="flex items-center gap-1 mb-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`w-5 h-5 ${i < hotel.star_rating ? 'fill-amber-400 text-amber-400' : 'text-white/30'}`} />
                ))}
                {hotel.star_rating && (
                  <span className="text-white/70 text-sm ml-2">{hotel.star_rating}-star hotel</span>
                )}
              </div>
              {/* Hotel Name */}
              <h1 className="font-serif text-3xl md:text-5xl text-white font-bold mb-3 text-shadow-lg">{hotel.name}</h1>
              {/* Location */}
              <div className="flex items-center gap-2 text-white/90 text-base md:text-lg">
                <MapPin className="w-5 h-5" />
                <span>{hotel.address && `${hotel.address}, `}{hotel.city}{hotel.country && `, ${hotel.country}`}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Breadcrumbs - Below gallery */}
      <div className="bg-secondary/30 border-b">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3">
          <Breadcrumbs items={[
            { label: t('search.searchTitle', 'Search'), href: searchBackUrl },
            { label: hotel.name }
          ]} />
        </div>
      </div>

      {/* Fullscreen Gallery Modal */}
      {galleryOpen && hotel.images && (
        <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
          {/* Close button */}
          <button 
            className="absolute top-4 right-4 text-white/80 hover:text-white z-10 p-2"
            onClick={() => setGalleryOpen(false)}
            title="Close (ESC)"
          >
            <XCircle className="w-8 h-8" />
          </button>
          
          {/* Image counter and keyboard hint */}
          <div className="absolute top-4 left-4 text-white/80 text-sm z-10 flex items-center gap-4">
            <span>{galleryIndex + 1} / {hotel.images.length}</span>
            <span className="hidden md:flex items-center gap-2 text-white/50 text-xs">
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[10px]">←</kbd>
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[10px]">→</kbd>
              <span>navigate</span>
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[10px]">ESC</kbd>
              <span>close</span>
            </span>
          </div>
          
          {/* Previous button */}
          <button 
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white z-10 p-2 bg-black/30 rounded-full hover:bg-black/50 transition-colors"
            onClick={() => setGalleryIndex((prev) => (prev === 0 ? hotel.images.length - 1 : prev - 1))}
            title="Previous (←)"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>
          
          {/* Main image */}
          <img 
            src={hotel.images[galleryIndex]} 
            alt={`${hotel.name} - ${galleryIndex + 1}`}
            className="max-w-full max-h-[85vh] object-contain"
          />
          
          {/* Next button */}
          <button 
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white z-10 p-2 bg-black/30 rounded-full hover:bg-black/50 transition-colors"
            onClick={() => setGalleryIndex((prev) => (prev === hotel.images.length - 1 ? 0 : prev + 1))}
            title="Next (→)"
          >
            <ChevronRight className="w-8 h-8" />
          </button>
          
          {/* Thumbnail strip */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 max-w-[90vw] overflow-x-auto p-2 bg-black/50 rounded-lg">
            {hotel.images.map((img, idx) => (
              <button
                key={idx}
                className={`w-16 h-12 rounded overflow-hidden flex-shrink-0 transition-all ${idx === galleryIndex ? 'ring-2 ring-white scale-110' : 'opacity-60 hover:opacity-100'}`}
                onClick={() => setGalleryIndex(idx)}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Room Gallery Modal */}
      {roomGalleryOpen && roomGalleryImages.length > 0 && (
        <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
          {/* Close button */}
          <button 
            className="absolute top-4 right-4 text-white/80 hover:text-white z-10 p-2"
            onClick={() => setRoomGalleryOpen(false)}
            title="Close (ESC)"
          >
            <XCircle className="w-8 h-8" />
          </button>
          
          {/* Room name and image counter */}
          <div className="absolute top-4 left-4 text-white z-10">
            <p className="font-semibold text-lg">{roomGalleryTitle}</p>
            <p className="text-white/70 text-sm">{roomGalleryIndex + 1} / {roomGalleryImages.length}</p>
          </div>
          
          {/* Previous button */}
          {roomGalleryImages.length > 1 && (
            <button 
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white z-10 p-2 bg-black/30 rounded-full hover:bg-black/50 transition-colors"
              onClick={() => setRoomGalleryIndex((prev) => (prev === 0 ? roomGalleryImages.length - 1 : prev - 1))}
              title="Previous"
            >
              <ChevronLeft className="w-8 h-8" />
            </button>
          )}
          
          {/* Main image */}
          <img 
            src={roomGalleryImages[roomGalleryIndex]} 
            alt={`${roomGalleryTitle} - ${roomGalleryIndex + 1}`}
            className="max-w-full max-h-[85vh] object-contain"
          />
          
          {/* Next button */}
          {roomGalleryImages.length > 1 && (
            <button 
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/80 hover:text-white z-10 p-2 bg-black/30 rounded-full hover:bg-black/50 transition-colors"
              onClick={() => setRoomGalleryIndex((prev) => (prev === roomGalleryImages.length - 1 ? 0 : prev + 1))}
              title="Next"
            >
              <ChevronRight className="w-8 h-8" />
            </button>
          )}
          
          {/* Thumbnail strip */}
          {roomGalleryImages.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 max-w-[90vw] overflow-x-auto p-2 bg-black/50 rounded-lg">
              {roomGalleryImages.map((img, idx) => (
                <button
                  key={idx}
                  className={`w-16 h-12 rounded overflow-hidden flex-shrink-0 transition-all ${idx === roomGalleryIndex ? 'ring-2 ring-white scale-110' : 'opacity-60 hover:opacity-100'}`}
                  onClick={() => setRoomGalleryIndex(idx)}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            {/* Review & Description Card */}
            <Card className="p-6 md:p-8 rounded-2xl">
              {/* Review Score */}
              {hotel.review_score > 0 && (
                <div className="flex items-center gap-4 mb-6 pb-6 border-b">
                  <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-primary/30">
                    {hotel.review_score.toFixed(1)}
                  </div>
                  <div>
                    <p className="font-semibold text-lg">
                      {hotel.review_score >= 9 ? t('hotel.exceptional', 'Exceptional') : hotel.review_score >= 8 ? t('hotel.excellent', 'Excellent') : t('hotel.veryGood', 'Very Good')}
                    </p>
                    <p className="text-sm text-muted-foreground">{t('hotel.basedOn', 'Based on')} {hotel.review_count} {t('hotel.reviews', 'reviews')}</p>
                  </div>
                  <div className="ml-auto hidden md:flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-5 h-5 ${i < Math.round(hotel.review_score / 2) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                    ))}
                  </div>
                </div>
              )}
              
              {/* Description */}
              {hotel.description && (
                <div>
                  <h2 className="font-serif text-xl font-semibold mb-3">{t('hotel.about', 'About this hotel')}</h2>
                  <div className="text-muted-foreground leading-relaxed">
                    <p className={!showFullDescription && hotel.description.length > 300 ? 'line-clamp-3' : ''}>
                      {hotel.description}
                    </p>
                    {hotel.description.length > 300 && (
                      <button 
                        onClick={() => setShowFullDescription(!showFullDescription)}
                        className="text-primary hover:underline text-sm font-medium mt-3 flex items-center gap-1"
                      >
                        {showFullDescription ? t('hotel.readLess', 'Read less') : t('hotel.readMore', 'Read more')}
                        <ChevronDown className={`w-4 h-4 transition-transform ${showFullDescription ? 'rotate-180' : ''}`} />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </Card>

            {/* Facilities Card */}
            <Card className="p-6 md:p-8 rounded-2xl">
              <h2 className="font-serif text-xl font-semibold mb-4">{t('hotel.facilities', 'Facilities')}</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {hotel.amenities?.map(amenity => (
                  <div key={amenity} className="flex items-center gap-2.5 p-2.5 bg-secondary/50 rounded-xl">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Check className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-sm font-medium">{amenity}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Available Rooms Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-serif text-xl font-semibold">
                  {(!hotel.rooms || hotel.rooms.length === 0) 
                    ? t('hotel.noRoomsAvailable', 'No Rooms Available')
                    : t('hotel.roomsAvailable', 'Available Rooms')
                  }
                </h2>
                {hotel.rooms && hotel.rooms.length > 0 && (
                  <Badge variant="secondary" className="text-xs">
                    {hotel.rooms.length} {t('hotel.options', 'options')}
                  </Badge>
                )}
              </div>
              
              {/* Hotel Notes */}
              {hotel.hotel_notes && (
                <Card className="p-4 mb-4 bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 rounded-xl">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center flex-shrink-0">
                      <Info className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-amber-800 dark:text-amber-200 text-sm">{t('hotel.importantInfo', 'Important Information')}</p>
                      <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">{hotel.hotel_notes}</p>
                    </div>
                  </div>
                </Card>
              )}
              
              <div className="space-y-4 max-h-[700px] overflow-y-auto pr-2 scrollbar-thin">
                {hotel.rooms && hotel.rooms.length > 0 ? (
                  hotel.rooms.map(room => {
                  const pricing = calculatePricing(room.price * nights, validPass);
                  const roomImages = room.images && room.images.length > 0 ? room.images : (room.image_url ? [room.image_url] : []);

                  return (
                    <Card key={room.room_id} className="p-5 md:p-6 rounded-2xl hover:shadow-lg transition-shadow" data-testid={`room-${room.room_id}`}>
                      <div className="flex flex-col md:flex-row gap-4">
                        {/* Room Image Thumbnail - Click to open gallery */}
                        {roomImages.length > 0 && (
                          <div className="w-full md:w-56 flex-shrink-0">
                            <div 
                              className="relative group cursor-pointer"
                              onClick={() => {
                                // Process all images for gallery
                                const processedImages = roomImages.map(img => {
                                  if (typeof img === 'object' && img.id) {
                                    return img.id.startsWith('http') 
                                      ? img.id 
                                      : `https://hotelimages.sunhotels.net/HotelInfo/hotelImage.aspx?id=${img.id}`;
                                  } else if (typeof img === 'string' && !img.startsWith('http')) {
                                    return `https://hotelimages.sunhotels.net/HotelInfo/hotelImage.aspx?id=${img}`;
                                  }
                                  return img;
                                });
                                setRoomGalleryImages(processedImages);
                                setRoomGalleryTitle(room.room_type);
                                setRoomGalleryIndex(0);
                                setRoomGalleryOpen(true);
                              }}
                            >
                              {/* Main thumbnail image */}
                              <div className="w-full h-36 rounded-lg overflow-hidden bg-secondary">
                                <img 
                                  src={(() => {
                                    const img = roomImages[0];
                                    if (typeof img === 'object' && img.id) {
                                      return img.id.startsWith('http') 
                                        ? img.id 
                                        : `https://hotelimages.sunhotels.net/HotelInfo/hotelImage.aspx?id=${img.id}`;
                                    } else if (typeof img === 'string' && !img.startsWith('http')) {
                                      return `https://hotelimages.sunhotels.net/HotelInfo/hotelImage.aspx?id=${img}`;
                                    }
                                    return img;
                                  })()} 
                                  alt={room.room_type}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                  onError={(e) => { e.target.src = '/placeholder-hotel.jpg'; }}
                                  loading="lazy"
                                />
                              </div>
                              {/* Photo count overlay */}
                              {roomImages.length > 1 && (
                                <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2.5 py-1 rounded-full flex items-center gap-1.5 group-hover:bg-primary transition-colors">
                                  <Camera className="w-3.5 h-3.5" />
                                  <span>{roomImages.length} {t('hotel.photos', 'photos')}</span>
                                </div>
                              )}
                              {/* Hover overlay */}
                              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors rounded-lg flex items-center justify-center">
                                <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 dark:bg-black/70 rounded-full p-2">
                                  <Expand className="w-5 h-5" />
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        <div className="flex-1 flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg">{room.room_type}</h3>
                            <p className="text-sm text-muted-foreground mb-2">{room.board_type}</p>
                            
                            {/* Airport Transfer Info Button */}
                            {transferSettings?.enabled && (transfers.length > 0 || returnTransfers.length > 0) && (
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button variant="outline" size="sm" className="mb-2 gap-2 text-xs h-7 rounded-full border-primary/30 text-primary hover:bg-primary/10">
                                    <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center">
                                      <Car className="w-3 h-3 text-primary" />
                                    </div>
                                    <span>{t('transfer.available', 'Transfer Available')}</span>
                                    <Info className="w-3 h-3" />
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-64 p-3" align="start">
                                  <div className="flex items-start gap-2">
                                    <Car className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                                    <div>
                                      <p className="font-medium text-sm mb-1">{t('transfer.title', 'Airport Transfer')}</p>
                                      <p className="text-xs text-muted-foreground">{t('transfer.bookAtCheckout', 'Book also your Airport Transfer at checkout!')}</p>
                                    </div>
                                  </div>
                                </PopoverContent>
                              </Popover>
                            )}
                            
                            {/* Room Amenities */}
                            {room.amenities && room.amenities.length > 0 && (
                              <div className="flex flex-wrap gap-1 mb-3">
                                {room.amenities.slice(0, 6).map((amenity, idx) => (
                                  <Badge key={idx} variant="outline" className="text-xs font-normal">
                                    {amenity}
                                  </Badge>
                                ))}
                              </div>
                            )}
                            
                            <div className="flex flex-wrap items-center gap-2 text-sm mb-3">
                              <span className="flex items-center gap-1">
                                <Users className="w-4 h-4" />
                                Up to {room.max_occupancy} guests
                              </span>
                              
                              {/* Room Size */}
                              {room.size_m2 && (
                                <span className="flex items-center gap-1 text-muted-foreground">
                                  <Bed className="w-4 h-4" />
                                  {room.size_m2} m²
                                </span>
                              )}
                              
                              {/* Cancellation Policy Badge */}
                              <Badge 
                                variant={room.is_refundable ? "outline" : "destructive"} 
                                className={`text-xs ${room.is_refundable ? 'border-primary text-primary bg-primary/10' : ''}`}
                              >
                                {room.is_refundable ? (
                                  <><CheckCircle className="w-3 h-3 mr-1" /> Refundable</>
                                ) : (
                                  'Non-refundable'
                                )}
                              </Badge>
                            </div>
                            
                            {/* Room Description */}
                            {room.description && (
                              <p className="text-sm text-muted-foreground mb-2">{room.description}</p>
                            )}
                          
                          {/* Room Fees (City Tax, etc.) */}
                          {room.fees && room.fees.length > 0 && (
                            <div className="text-xs text-muted-foreground mb-2">
                              {room.fees.map((fee, idx) => (
                                <span key={idx} className="flex items-center gap-1">
                                  <Info className="w-3 h-3" />
                                  {fee.name}: €{fee.amount} {fee.included_in_price ? '(included)' : '(payable at hotel)'}
                                </span>
                              ))}
                            </div>
                          )}
                          
                          {/* Room Notes */}
                          {room.room_notes && (
                            <div className="mt-2 p-2 bg-blue-50 rounded text-xs text-blue-700">
                              <span className="font-medium">Note:</span> {room.room_notes}
                            </div>
                          )}

                          {/* Cancellation Policy Note */}
                          {room.is_refundable && room.cancellation_deadline_display && (
                            <div className="mt-2 p-2 bg-primary/10 rounded text-xs text-primary">
                              <span className="font-medium">Cancellation:</span> Free cancellation until {room.cancellation_deadline_display}
                            </div>
                          )}
                          
                          {/* Cancellation Policy Terms */}
                          <p className="text-xs text-muted-foreground mt-2">
                            Cancellation policy follows the policy and terms of this hotel, you need to accept this at your booking.
                          </p>
                        </div>
                        
                        <div className="text-right min-w-[140px]">
                          <div className="flex items-baseline gap-2 justify-end">
                            {validPass && (
                              <span className="text-sm text-muted-foreground line-through">€{pricing.priceBeforeDiscount.toFixed(0)}</span>
                            )}
                            <span className="text-2xl font-semibold">€{pricing.roomTotal.toFixed(0)}</span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {nights} nights {!validPass && `+ €${BOOKING_FEE} fee`}
                          </p>
                          {validPass ? (
                            <Badge className="bg-accent text-accent-foreground mb-2">
                              <Tag className="w-3 h-3 mr-1" />
                              {t('common.saveMoney', 'Save')} €{pricing.discountAmount.toFixed(0)}
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="mb-2">
                              {t('common.saveMoney', 'Save')} €{pricing.potentialSavings.toFixed(0)} {t('booking.discount', 'with pass')}
                            </Badge>
                          )}
                          <Button 
                            className="w-full md:w-auto rounded-full mt-2"
                            onClick={() => handleBookRoom(room)}
                          >
                            {t('hotel.bookNow')}
                          </Button>
                        </div>
                      </div>
                    </div>
                    </Card>
                  );
                })
                ) : (
                  <NoRoomsAvailable 
                    hotelId={hotelId}
                    hotelName={hotel.name}
                    checkIn={checkIn}
                    checkOut={checkOut}
                    adults={adults}
                    children={children}
                    destinationId={destinationId}
                  />
                )}
              </div>
            </div>

            {/* Transfer Options Section - Only show if transfers are available */}
            {transferSettings?.enabled && transferSettings?.show_on_hotel_page && !loadingTransfers && !loadingReturnTransfers && (transfers.length > 0 || returnTransfers.length > 0) && (
              <Card className="p-6 border-primary/20" data-testid="transfer-section">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <Car className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h2 className="font-serif text-xl font-semibold">{t('transfer.title', 'Airport Transfer')}</h2>
                      <p className="text-sm text-muted-foreground">{t('transfer.roundTrip', 'Book arrival & return transfers')}</p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-6">
                    {/* Arrival Transfer Section */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <PlaneTakeoff className="w-4 h-4 text-primary" />
                          <h3 className="font-medium">{t('transfer.arrivalTransfer', 'Arrival Transfer')}</h3>
                          <Badge variant="outline" className="text-xs">{checkIn}</Badge>
                        </div>
                        {transfers.length > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            {transfers.length} {t('transfer.options', 'options')}
                          </Badge>
                        )}
                      </div>
                      
                      {transfers.length > 0 ? (
                        <>
                          {/* Show top 2 arrival transfers */}
                          <div className="grid gap-2">
                            {transfers.slice(0, 2).map((transfer) => (
                              <div 
                                key={transfer.transfer_id} 
                                className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                                  selectedTransfer?.transfer_id === transfer.transfer_id 
                                    ? 'border-primary bg-primary/5' 
                                    : 'border-border hover:border-primary/50'
                                }`}
                                onClick={() => setSelectedTransfer(transfer)}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <Car className="w-5 h-5 text-muted-foreground" />
                                    <div>
                                      <p className="font-medium text-sm">{transfer.vehicle_name || transfer.vehicle_type}</p>
                                      <p className="text-xs text-muted-foreground">
                                        {t('transfer.maxPassengers', 'Max')} {transfer.max_passengers}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <p className="font-semibold text-primary">€{transfer.price.toFixed(2)}</p>
                                    <p className="text-xs text-muted-foreground">{t('transfer.oneWay', 'one way')}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                          
                          {transfers.length > 2 && (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="w-full text-primary"
                              onClick={() => setTransferDialogOpen(true)}
                            >
                              {t('transfer.viewAllOptions', 'View all')} {transfers.length} {t('transfer.options', 'options')}
                            </Button>
                          )}
                          
                          {selectedTransfer && (
                            <div className="flex items-center justify-between p-2 bg-primary/10 rounded-lg">
                              <div className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-primary" />
                                <span className="text-sm">{selectedTransfer.vehicle_name || selectedTransfer.vehicle_type}</span>
                                <span className="text-sm font-semibold text-primary">€{selectedTransfer.price.toFixed(2)}</span>
                              </div>
                              <Button size="sm" variant="ghost" onClick={() => setSelectedTransfer(null)}>
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          )}
                        </>
                      ) : (
                        <p className="text-sm text-muted-foreground py-2">{t('transfer.noArrivalTransfers', 'No arrival transfers available')}</p>
                      )}
                    </div>
                    
                    <Separator />
                    
                    {/* Return Transfer Section */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Plane className="w-4 h-4 text-primary" />
                          <h3 className="font-medium">{t('transfer.returnTransfer', 'Return Transfer')}</h3>
                          <Badge variant="outline" className="text-xs">{checkOut}</Badge>
                        </div>
                        {returnTransfers.length > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            {returnTransfers.length} {t('transfer.options', 'options')}
                          </Badge>
                        )}
                      </div>
                      
                      {returnTransfers.length > 0 ? (
                        <>
                          {/* Show top 2 return transfers */}
                          <div className="grid gap-2">
                            {returnTransfers.slice(0, 2).map((transfer) => (
                              <div 
                                key={transfer.transfer_id} 
                                className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                                  selectedReturnTransfer?.transfer_id === transfer.transfer_id 
                                    ? 'border-primary bg-primary/5' 
                                    : 'border-border hover:border-primary/50'
                                }`}
                                onClick={() => setSelectedReturnTransfer(transfer)}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <Car className="w-5 h-5 text-muted-foreground" />
                                    <div>
                                      <p className="font-medium text-sm">{transfer.vehicle_name || transfer.vehicle_type}</p>
                                      <p className="text-xs text-muted-foreground">
                                        {t('transfer.maxPassengers', 'Max')} {transfer.max_passengers}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <p className="font-semibold text-primary">€{transfer.price.toFixed(2)}</p>
                                    <p className="text-xs text-muted-foreground">{t('transfer.oneWay', 'one way')}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                          
                          {returnTransfers.length > 2 && (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="w-full text-primary"
                              onClick={() => setReturnTransferDialogOpen(true)}
                            >
                              {t('transfer.viewAllOptions', 'View all')} {returnTransfers.length} {t('transfer.options', 'options')}
                            </Button>
                          )}
                          
                          {selectedReturnTransfer && (
                            <div className="flex items-center justify-between p-2 bg-primary/10 rounded-lg">
                              <div className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-primary" />
                                <span className="text-sm">{selectedReturnTransfer.vehicle_name || selectedReturnTransfer.vehicle_type}</span>
                                <span className="text-sm font-semibold text-primary">€{selectedReturnTransfer.price.toFixed(2)}</span>
                              </div>
                              <Button size="sm" variant="ghost" onClick={() => setSelectedReturnTransfer(null)}>
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          )}
                        </>
                      ) : (
                        <p className="text-sm text-muted-foreground py-2">{t('transfer.noReturnTransfers', 'No return transfers available')}</p>
                      )}
                    </div>
                    
                    {/* Total Transfer Cost */}
                    {(selectedTransfer || selectedReturnTransfer) && (
                      <>
                        <Separator />
                        <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                          <span className="font-medium">{t('transfer.totalTransferCost', 'Total Transfer Cost')}</span>
                          <span className="text-lg font-bold text-primary">
                            €{((selectedTransfer?.price || 0) + (selectedReturnTransfer?.price || 0)).toFixed(2)}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
              </Card>
            )}
            
            {/* Transfer Selection Dialog */}
            <Dialog open={transferDialogOpen} onOpenChange={setTransferDialogOpen}>
              <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Car className="w-5 h-5 text-primary" />
                    {t('transfer.selectArrivalTransfer', 'Select Arrival Transfer')}
                  </DialogTitle>
                  <DialogDescription>
                    {t('transfer.arrivalTransferDesc', 'Airport → Hotel on')} {checkIn}
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4 py-4">
                  {/* Time Selection */}
                  <div className="space-y-2">
                    <Label>{t('transfer.arrivalTime', 'Arrival Time')}</Label>
                    <Input
                      type="time"
                      value={transferTime}
                      onChange={(e) => setTransferTime(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  
                  {/* Flight Number (Optional) */}
                  <div className="space-y-2">
                    <Label>{t('transfer.flightNumber', 'Flight Number')} ({t('common.optional', 'optional')})</Label>
                    <Input
                      placeholder="e.g., KL1234"
                      value={flightNumber}
                      onChange={(e) => setFlightNumber(e.target.value.toUpperCase())}
                    />
                  </div>
                  
                  <Separator />
                  
                  {/* Transfer Options */}
                  <div className="space-y-3">
                    {transfers.map((transfer) => (
                      <div 
                        key={transfer.transfer_id}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          selectedTransfer?.transfer_id === transfer.transfer_id 
                            ? 'border-primary bg-primary/5' 
                            : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => setSelectedTransfer(transfer)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {selectedTransfer?.transfer_id === transfer.transfer_id ? (
                              <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                                <Check className="w-3 h-3 text-white" />
                              </div>
                            ) : (
                              <div className="w-5 h-5 rounded-full border-2 border-muted-foreground/30" />
                            )}
                            <div>
                              <p className="font-medium">{transfer.vehicle_name || transfer.vehicle_type}</p>
                              <p className="text-sm text-muted-foreground">
                                {t('transfer.maxPassengers', 'Max')} {transfer.max_passengers} {t('transfer.passengers', 'passengers')}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-semibold text-primary">€{transfer.price.toFixed(2)}</p>
                          </div>
                        </div>
                        {transfer.description && (
                          <p className="text-xs text-muted-foreground mt-2 ml-8">{transfer.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                
                <DialogFooter className="flex gap-2">
                  <Button variant="outline" onClick={() => setTransferDialogOpen(false)}>
                    {t('common.cancel', 'Cancel')}
                  </Button>
                  <Button 
                    onClick={() => setTransferDialogOpen(false)}
                    disabled={!selectedTransfer}
                  >
                    {selectedTransfer 
                      ? `${t('transfer.confirm', 'Confirm')} (€${selectedTransfer.price.toFixed(2)})` 
                      : t('transfer.selectOption', 'Select an option')}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            
            {/* Return Transfer Selection Dialog */}
            <Dialog open={returnTransferDialogOpen} onOpenChange={setReturnTransferDialogOpen}>
              <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Car className="w-5 h-5 text-primary" />
                    {t('transfer.selectReturnTransfer', 'Select Return Transfer')}
                  </DialogTitle>
                  <DialogDescription>
                    {t('transfer.returnTransferDesc', 'Hotel → Airport on')} {checkOut}
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4 py-4">
                  {/* Time Selection */}
                  <div className="space-y-2">
                    <Label>{t('transfer.departureTime', 'Departure Time')}</Label>
                    <Input
                      type="time"
                      value={returnTransferTime}
                      onChange={(e) => setReturnTransferTime(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  
                  {/* Flight Number (Optional) */}
                  <div className="space-y-2">
                    <Label>{t('transfer.flightNumber', 'Flight Number')} ({t('common.optional', 'optional')})</Label>
                    <Input
                      placeholder="e.g., KL5678"
                      value={returnFlightNumber}
                      onChange={(e) => setReturnFlightNumber(e.target.value.toUpperCase())}
                    />
                  </div>
                  
                  <Separator />
                  
                  {/* Transfer Options */}
                  <div className="space-y-3">
                    {returnTransfers.map((transfer) => (
                      <div 
                        key={transfer.transfer_id}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          selectedReturnTransfer?.transfer_id === transfer.transfer_id 
                            ? 'border-primary bg-primary/5' 
                            : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => setSelectedReturnTransfer(transfer)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {selectedReturnTransfer?.transfer_id === transfer.transfer_id ? (
                              <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                                <Check className="w-3 h-3 text-white" />
                              </div>
                            ) : (
                              <div className="w-5 h-5 rounded-full border-2 border-muted-foreground/30" />
                            )}
                            <div>
                              <p className="font-medium">{transfer.vehicle_name || transfer.vehicle_type}</p>
                              <p className="text-sm text-muted-foreground">
                                {t('transfer.maxPassengers', 'Max')} {transfer.max_passengers} {t('transfer.passengers', 'passengers')}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-semibold text-primary">€{transfer.price.toFixed(2)}</p>
                          </div>
                        </div>
                        {transfer.description && (
                          <p className="text-xs text-muted-foreground mt-2 ml-8">{transfer.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                
                <DialogFooter className="flex gap-2">
                  <Button variant="outline" onClick={() => setReturnTransferDialogOpen(false)}>
                    {t('common.cancel', 'Cancel')}
                  </Button>
                  <Button 
                    onClick={() => setReturnTransferDialogOpen(false)}
                    disabled={!selectedReturnTransfer}
                  >
                    {selectedReturnTransfer 
                      ? `${t('transfer.confirm', 'Confirm')} (€${selectedReturnTransfer.price.toFixed(2)})` 
                      : t('transfer.selectOption', 'Select an option')}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Booking Confirmation Dialog */}
            <Dialog open={bookingConfirmOpen} onOpenChange={setBookingConfirmOpen}>
              <DialogContent className="sm:max-w-md max-h-[85vh] overflow-y-auto p-4 sm:p-6">
                <DialogHeader className="pb-2">
                  <DialogTitle className="flex items-center gap-2 text-base">
                    <Hotel className="w-4 h-4 text-primary" />
                    {t('booking.confirmSelection', 'Confirm Your Selection')}
                  </DialogTitle>
                </DialogHeader>
                
                {selectedRoomForBooking && (
                  <div className="space-y-2 py-2">
                    {/* Hotel Info - Compact */}
                    <div className="flex gap-3 items-start">
                      <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0">
                        <img 
                          src={hotel.image_url || hotel.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=200'} 
                          alt={hotel.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm leading-tight line-clamp-2">{hotel.name}</h4>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate">{hotel.location || hotel.address || destination}</span>
                        </div>
                        {hotel.star_rating && (
                          <div className="flex items-center gap-0.5 mt-0.5">
                            {[...Array(hotel.star_rating)].map((_, i) => (
                              <Star key={i} className="w-3 h-3 text-amber-400 fill-amber-400" />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Room & Stay Details - Compact Grid */}
                    <div className="bg-secondary/50 rounded-lg p-3 space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <Bed className="w-4 h-4 text-primary" />
                          <span className="font-medium truncate max-w-[150px]">{selectedRoomForBooking.room_type}</span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Utensils className="w-3 h-3" />
                          <span>{selectedRoomForBooking.board_type || 'Room Only'}</span>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-4 gap-2 text-xs pt-2 border-t border-border/50">
                        <div>
                          <p className="text-muted-foreground">{t('search.checkIn')}</p>
                          <p className="font-medium">{format(new Date(checkIn), 'MMM d')}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">{t('search.checkOut')}</p>
                          <p className="font-medium">{format(new Date(checkOut), 'MMM d')}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">{t('search.guests')}</p>
                          <p className="font-medium">{adults + children}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">{t('search.nights', 'Nights')}</p>
                          <p className="font-medium">{nights}</p>
                        </div>
                      </div>
                    </div>

                    {/* Transfers Summary - Compact */}
                    {(selectedTransfer || selectedReturnTransfer) && (
                      <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-2 text-xs space-y-1">
                        <p className="font-medium flex items-center gap-1.5">
                          <Car className="w-3 h-3 text-blue-600" />
                          {t('transfer.includedTransfers', 'Transfers')}
                        </p>
                        <div className="flex flex-wrap gap-x-3 text-muted-foreground">
                          {selectedTransfer && (
                            <span>✓ {t('transfer.arrival', 'Arrival')}: €{selectedTransfer.price.toFixed(0)}</span>
                          )}
                          {selectedReturnTransfer && (
                            <span>✓ {t('transfer.return', 'Return')}: €{selectedReturnTransfer.price.toFixed(0)}</span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Price Summary - Compact */}
                    <div className="bg-primary/5 rounded-lg p-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">{t('booking.totalPrice', 'Total')}</span>
                        <span className="text-xl font-bold text-primary">
                          €{((selectedRoomForBooking.price * nights) + (selectedTransfer?.price || 0) + (selectedReturnTransfer?.price || 0)).toFixed(2)}
                        </span>
                      </div>
                      {validPass && (
                        <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                          <Check className="w-3 h-3" />
                          {t('booking.freeStaysPassApplied', 'Freestays Pass applied')}
                        </p>
                      )}
                    </div>
                  </div>
                )}
                
                <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 pt-2">
                  <Button variant="outline" onClick={() => setBookingConfirmOpen(false)} className="w-full sm:w-auto h-9 text-sm">
                    {t('common.cancel', 'Cancel')}
                  </Button>
                  <Button onClick={proceedToCheckout} className="gap-2 w-full sm:w-auto h-9 text-sm">
                    <Check className="w-4 h-4" />
                    {t('booking.agreeAndContinue', 'Continue to Checkout')}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="md:col-span-1">
            <Card className="p-6">
              <h3 className="font-semibold mb-4">{t('booking.title', 'Your Stay')}</h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('search.checkIn')}</span>
                  <span className="font-medium">{format(new Date(checkIn), 'EEE, MMM d, yyyy')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('search.checkOut')}</span>
                  <span className="font-medium">{format(new Date(checkOut), 'EEE, MMM d, yyyy')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('search.guests')}</span>
                  <span className="font-medium">{adults} {t('search.adults')}{children > 0 ? `, ${children} ${t('search.children')}` : ''}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('search.nights', 'Nights')}</span>
                  <span className="font-medium">{nights}</span>
                </div>
              </div>

              <Separator className="my-4" />

              {validPass ? (
                <div className="bg-accent/20 rounded-lg p-4 text-center">
                  <Crown className="w-6 h-6 mx-auto mb-2 text-accent-foreground" />
                  <p className="text-sm font-medium">{t('pass.yourPass', 'Freestays Pass Active')}</p>
                  <p className="text-xs text-muted-foreground">{t('booking.noBookingFee', 'No booking fee')}</p>
                </div>
              ) : (
                <div className="bg-secondary rounded-lg p-4 text-center">
                  <p className="text-sm font-medium mb-2">Get your Freestays Benefits With the</p>
                  <p className="text-xs text-muted-foreground">€35 {t('pass.oneTimePass')} or €129 {t('pass.annualPass')}</p>
                </div>
              )}
            </Card>
            
            {/* Hotels Nearby Section - Always visible in sidebar */}
            <Card className="p-4 mt-4" data-testid="nearby-hotels-sidebar">
              <h3 className="font-semibold mb-3 flex items-center gap-2 text-sm">
                <Building2 className="w-4 h-4 text-primary" />
                {t('hotel.nearbyHotels', 'Hotels nearby:')}
              </h3>
              
              {loadingNearby ? (
                <div className="flex justify-center py-4">
                  <Loader2 className="w-5 h-5 animate-spin text-primary" />
                </div>
              ) : nearbyHotels.length > 0 ? (
                <>
                  {/* Desktop: Compact list view */}
                  <div className="hidden lg:block space-y-3">
                    {nearbyHotels.map((nearbyHotel) => {
                      const nearbyNettPrice = (nearbyHotel.min_price || 0) * nights;
                      const nearbyPricing = calculatePricing(nearbyNettPrice, validPass);
                      return (
                        <div 
                          key={nearbyHotel.hotel_id} 
                          className="flex gap-3 p-2 rounded-lg hover:bg-secondary/50 cursor-pointer transition-colors group"
                          onClick={() => navigate(`/hotel/${nearbyHotel.hotel_id}?checkIn=${checkIn}&checkOut=${checkOut}&adults=${adults}&children=${children}&destination=${encodeURIComponent(destination)}&destinationId=${destinationId}`)}
                          data-testid={`nearby-hotel-${nearbyHotel.hotel_id}`}
                        >
                          <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                            <img 
                              src={nearbyHotel.image_url || nearbyHotel.images?.[0] || '/placeholder-hotel.jpg'} 
                              alt={nearbyHotel.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              onError={(e) => { e.target.src = '/placeholder-hotel.jpg'; }}
                            />
                            {nearbyHotel.star_rating && (
                              <div className="absolute bottom-0.5 left-0.5 bg-black/70 text-white px-1 py-0.5 rounded text-[10px] flex items-center gap-0.5">
                                <Star className="w-2.5 h-2.5 fill-yellow-400 text-yellow-400" />
                                {nearbyHotel.star_rating}
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-sm line-clamp-1">{nearbyHotel.name}</h4>
                            <p className="text-xs text-muted-foreground line-clamp-1">{nearbyHotel.city || nearbyHotel.address}</p>
                            <p className="text-sm font-bold text-primary mt-1">
                              €{(nearbyPricing.finalTotal || 0).toFixed(0)}
                              <span className="text-xs font-normal text-muted-foreground ml-1">/ {nights} {t('search.nights', 'nights')}</span>
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  {/* Mobile: Large card view like search results */}
                  <div className="lg:hidden space-y-4">
                    {nearbyHotels.map((nearbyHotel) => {
                      const nearbyNettPrice = (nearbyHotel.min_price || 0) * nights;
                      const nearbyPricing = calculatePricing(nearbyNettPrice, validPass);
                      return (
                        <Card 
                          key={nearbyHotel.hotel_id} 
                          className="overflow-hidden cursor-pointer hover:shadow-lg transition-all"
                          onClick={() => navigate(`/hotel/${nearbyHotel.hotel_id}?checkIn=${checkIn}&checkOut=${checkOut}&adults=${adults}&children=${children}&destination=${encodeURIComponent(destination)}&destinationId=${destinationId}`)}
                          data-testid={`nearby-hotel-mobile-${nearbyHotel.hotel_id}`}
                        >
                          {/* Large Image */}
                          <div className="relative aspect-[16/10] w-full overflow-hidden">
                            <img 
                              src={nearbyHotel.image_url || nearbyHotel.images?.[0] || '/placeholder-hotel.jpg'} 
                              alt={nearbyHotel.name}
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                              onError={(e) => { e.target.src = '/placeholder-hotel.jpg'; }}
                            />
                            {/* Star rating badge */}
                            {nearbyHotel.star_rating && (
                              <div className="absolute top-2 left-2 bg-black/70 text-white px-2 py-1 rounded-md text-xs flex items-center gap-1">
                                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                {nearbyHotel.star_rating}
                              </div>
                            )}
                          </div>
                          
                          {/* Hotel Info */}
                          <div className="p-3">
                            <h4 className="font-semibold text-base line-clamp-1">{nearbyHotel.name}</h4>
                            <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                              <MapPin className="w-3.5 h-3.5" />
                              <span className="line-clamp-1">{nearbyHotel.city || nearbyHotel.address}</span>
                            </div>
                            
                            {/* Price */}
                            <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/50">
                              <div>
                                <p className="text-lg font-bold text-primary">
                                  €{(nearbyPricing.finalTotal || 0).toFixed(0)}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {nights} {t('search.nights', 'nights')}
                                </p>
                              </div>
                              <Button size="sm" variant="outline" className="text-xs">
                                {t('hotel.viewDetails', 'View')}
                              </Button>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </>
              ) : (
                <p className="text-xs text-muted-foreground text-center py-2">
                  {t('hotel.noNearbyHotels', 'No nearby hotels found')}
                </p>
              )}
            </Card>
            
            {/* Location Map Section */}
            {hotel && (hotel.latitude || hotel.longitude) && (
              <Card className="p-4 mt-4" data-testid="hotel-location-map">
                <h3 className="font-semibold mb-3 flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-primary" />
                  {t('hotel.location', 'Location')}
                </h3>
                
                {/* Hotel Address */}
                {hotel.address && (
                  <p className="text-sm text-muted-foreground mb-3">
                    {hotel.address}{hotel.city ? `, ${hotel.city}` : ''}{hotel.country ? `, ${hotel.country}` : ''}
                  </p>
                )}
                
                {/* Google Map */}
                <div className="rounded-lg overflow-hidden mb-3" style={{ height: '200px' }}>
                  <div 
                    id="hotel-map" 
                    className="w-full h-full bg-secondary"
                    ref={(el) => {
                      if (el && window.google && window.google.maps && hotel.latitude && hotel.longitude) {
                        const lat = parseFloat(hotel.latitude);
                        const lng = parseFloat(hotel.longitude);
                        if (!isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0) {
                          const map = new window.google.maps.Map(el, {
                            center: { lat, lng },
                            zoom: 15,
                            mapTypeControl: false,
                            streetViewControl: false,
                            fullscreenControl: false,
                            styles: [
                              { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] }
                            ]
                          });
                          new window.google.maps.Marker({
                            position: { lat, lng },
                            map: map,
                            title: hotel.name,
                            icon: {
                              url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="#1e3a5f" stroke="#ffffff" stroke-width="2">
                                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                                  <circle cx="12" cy="10" r="3" fill="#ffffff"/>
                                </svg>
                              `),
                              scaledSize: new window.google.maps.Size(40, 40),
                              anchor: new window.google.maps.Point(20, 40)
                            }
                          });
                        }
                      }
                    }}
                  />
                </div>
                
                {/* View on Google Maps Link */}
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full text-xs"
                  onClick={() => {
                    const lat = hotel.latitude;
                    const lng = hotel.longitude;
                    window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, '_blank');
                  }}
                >
                  <ExternalLink className="w-3 h-3 mr-2" />
                  {t('hotel.viewOnGoogleMaps', 'View on Google Maps')}
                </Button>
                
                {/* Places of Interest */}
                {hotel.points_of_interest && hotel.points_of_interest.length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <h4 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
                      {t('hotel.placesOfInterest', 'Places of interest')}
                    </h4>
                    <div className="space-y-1.5">
                      {hotel.points_of_interest.slice(0, 5).map((poi, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground truncate flex-1">{poi.name}</span>
                          <span className="font-medium ml-2">{poi.distance}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Airports */}
                {hotel.airports && hotel.airports.length > 0 && (
                  <div className="mt-3 pt-3 border-t">
                    <h4 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide flex items-center gap-1">
                      <Plane className="w-3 h-3" />
                      {t('hotel.airports', 'Airports')}
                    </h4>
                    <div className="space-y-1.5">
                      {hotel.airports.slice(0, 3).map((airport, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground truncate flex-1">{airport.name}</span>
                          <span className="font-medium ml-2">{airport.distance}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== MOBILE BOOKING SUMMARY ====================
const MobileBookingSummary = ({ hotel, checkIn, checkOut, roomType, room, adults, children, currentBoardType, nights, pricing, hasDiscount, t }) => {
  const [expanded, setExpanded] = useState(false);
  
  if (!hotel) return null;
  
  return (
    <Card className="sticky top-16 z-40 rounded-2xl border-0 shadow-lg bg-white dark:bg-slate-900 overflow-hidden">
      {/* Collapsed View - Always Visible */}
      <div 
        className="p-4 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <img 
            src={hotel.image_url || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=100'} 
            alt={hotel.name}
            className="w-16 h-16 rounded-xl object-cover shadow-sm"
          />
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm leading-tight line-clamp-1">{hotel.name}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {format(new Date(checkIn), 'MMM d')} - {format(new Date(checkOut), 'MMM d')} • {nights} {t('search.nights', 'nights')}
            </p>
            <div className="flex items-center justify-between mt-1">
              <span className="text-lg font-bold text-primary">€{pricing.finalTotal.toFixed(2)}</span>
              {hasDiscount && (
                <Badge variant="secondary" className="text-xs bg-success/10 text-success">
                  -{t('common.save', 'Save')} €{pricing.discountAmount.toFixed(0)}
                </Badge>
              )}
            </div>
          </div>
          <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${expanded ? 'rotate-180' : ''}`} />
        </div>
      </div>
      
      {/* Expanded Details */}
      {expanded && (
        <div className="px-4 pb-4 pt-0 border-t">
          <div className="pt-3 space-y-3">
            {/* Room & Meal */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{t('booking.room', 'Room')}</span>
              <span className="font-medium text-right max-w-[60%] truncate">{roomType || room?.room_type}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{t('booking.mealplan', 'Mealplan')}</span>
              <span className="font-medium">{currentBoardType}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{t('search.guests', 'Guests')}</span>
              <span className="font-medium">{adults + children}</span>
            </div>
            
            <Separator />
            
            {/* Price Breakdown */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t('booking.roomPrice', 'Room')} × {nights}</span>
                <span>€{pricing.priceBeforeDiscount.toFixed(2)}</span>
              </div>
              {hasDiscount && (
                <div className="flex justify-between text-sm text-success">
                  <span>{t('booking.discount', 'Discount')}</span>
                  <span>-€{pricing.discountAmount.toFixed(2)}</span>
                </div>
              )}
              {pricing.bookingFee > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t('booking.bookingFee', 'Booking fee')}</span>
                  <span>€{pricing.bookingFee.toFixed(2)}</span>
                </div>
              )}
            </div>
            
            <Separator />
            
            <div className="flex justify-between items-center">
              <span className="font-semibold">{t('booking.total', 'Total')}</span>
              <span className="text-xl font-bold text-primary">€{pricing.finalTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};

// ==================== BOOKING PAGE ====================
const BookingPage = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, hasValidPass } = useAuth();
  
  const hotelId = searchParams.get('hotelId');
  const roomId = searchParams.get('roomId');
  const checkIn = searchParams.get('checkIn');
  const checkOut = searchParams.get('checkOut');
  const adults = parseInt(searchParams.get('adults') || '2');
  const children = parseInt(searchParams.get('children') || '0');
  const nettPrice = parseFloat(searchParams.get('price') || '0');
  const roomType = decodeURIComponent(searchParams.get('roomType') || '');
  const boardType = decodeURIComponent(searchParams.get('boardType') || '');
  const sunhotelsRoomTypeId = searchParams.get('sunhotelsRoomTypeId') || '';
  const sunhotelsBlockId = searchParams.get('sunhotelsBlockId') || '';
  const initialPassPurchase = searchParams.get('passPurchase'); // 'one_time' or 'annual'
  const b2c = parseInt(searchParams.get('b2c') || '0');  // 1 for last minute deals
  const destinationId = searchParams.get('destinationId') || '';
  const destination = decodeURIComponent(searchParams.get('destination') || '');
  
  // Arrival Transfer params from hotel detail page
  const transferId = searchParams.get('transferId') || '';
  const transferPrice = parseFloat(searchParams.get('transferPrice') || '0');
  const transferVehicle = decodeURIComponent(searchParams.get('transferVehicle') || '');
  const transferTime = searchParams.get('transferTime') || '';
  const transferFlight = searchParams.get('transferFlight') || '';
  
  // Return Transfer params from hotel detail page
  const returnTransferId = searchParams.get('returnTransferId') || '';
  const returnTransferPrice = parseFloat(searchParams.get('returnTransferPrice') || '0');
  const returnTransferVehicle = decodeURIComponent(searchParams.get('returnTransferVehicle') || '');
  const returnTransferTime = searchParams.get('returnTransferTime') || '';
  const returnTransferFlight = searchParams.get('returnTransferFlight') || '';
  
  // Check if this is a pass-only purchase (no hotel booking)
  const isPassOnlyPurchase = !hotelId && initialPassPurchase;
  
  const nights = (checkIn && checkOut) ? differenceInDays(new Date(checkOut), new Date(checkIn)) : 0;
  const validPass = hasValidPass?.() || false;
  const referralDiscount = user?.referral_discount || 0;

  const [formData, setFormData] = useState({
    firstName: user?.first_name || user?.name?.split(' ')[0] || '',
    lastName: user?.last_name || user?.name?.split(' ').slice(1).join(' ') || '',
    email: user?.email || '',
    phone: user?.phone || '',
    specialRequests: '',
    // Additional guests (guest 2 onwards)
    additionalGuests: []
  });

  // Load profile data on mount if user is logged in
  useEffect(() => {
    if (user?.user_id) {
      // Pre-fill from user profile data if available
      setFormData(prev => ({
        ...prev,
        firstName: user?.first_name || prev.firstName || user?.name?.split(' ')[0] || '',
        lastName: user?.last_name || prev.lastName || user?.name?.split(' ').slice(1).join(' ') || '',
        email: user?.email || prev.email,
        phone: user?.phone || prev.phone
      }));
    }
  }, [user]);

  // Initialize additional guests when adults/children change
  useEffect(() => {
    const totalGuests = adults + children;
    if (totalGuests > 1) {
      const additionalGuestsNeeded = totalGuests - 1;
      const currentAdditional = formData.additionalGuests || [];
      if (currentAdditional.length !== additionalGuestsNeeded) {
        const newAdditionalGuests = [];
        for (let i = 0; i < additionalGuestsNeeded; i++) {
          const existing = currentAdditional[i] || {};
          newAdditionalGuests.push({
            firstName: existing.firstName || '',
            lastName: existing.lastName || '',
            isChild: i >= (adults - 1),  // First (adults-1) are adults, rest are children
            age: existing.age || ''
          });
        }
        setFormData(prev => ({...prev, additionalGuests: newAdditionalGuests}));
      }
    }
  }, [adults, children]);

  const updateAdditionalGuest = (index, field, value) => {
    const newGuests = [...formData.additionalGuests];
    newGuests[index] = {...newGuests[index], [field]: value};
    setFormData({...formData, additionalGuests: newGuests});
  };

  const [existingPassCode, setExistingPassCode] = useState('');
  const [passCodeValid, setPassCodeValid] = useState(false);
  const [passCodeChecking, setPassCodeChecking] = useState(false);
  const [passPurchaseType, setPassPurchaseType] = useState(initialPassPurchase || null); // null, 'one_time', 'annual'
  const [loading, setLoading] = useState(false);
  const [showDiscountPopup, setShowDiscountPopup] = useState(false);
  
  // Transfer state from URL params
  const [includeTransfer, setIncludeTransfer] = useState(!!transferId);
  const [includeReturnTransfer, setIncludeReturnTransfer] = useState(!!returnTransferId);

  // Calculate pricing based on pass status and referral discount
  const hasDiscount = validPass || passCodeValid || passPurchaseType;
  const pricing = calculatePricing(nettPrice, validPass || passCodeValid, passPurchaseType, referralDiscount);
  
  // Calculate total with transfers
  const arrivalTransferAmount = includeTransfer ? transferPrice : 0;
  const returnTransferAmount = includeReturnTransfer ? returnTransferPrice : 0;
  const totalTransferAmount = arrivalTransferAmount + returnTransferAmount;
  const totalWithTransfer = pricing.finalTotal + totalTransferAmount;

  const { data: hotel } = useQuery({
    queryKey: ['hotel', hotelId],
    queryFn: async () => {
      const response = await axios.get(`${API}/hotels/${hotelId}`);
      return response.data;
    },
    enabled: !!hotelId && !isPassOnlyPurchase
  });

  const room = hotel?.rooms?.find(r => r.room_id === roomId);
  
  // Determine if this is a package board type (must come after room is defined)
  const isPackage = isPackageBoard(boardType || room?.board_type);
  const currentBoardType = boardType || room?.board_type || 'Room Only';

  // Show popup when discount is applied
  useEffect(() => {
    if (hasDiscount && pricing.discountAmount > 0) {
      setShowDiscountPopup(true);
    }
  }, [hasDiscount, pricing.discountAmount]);

  const validatePassCode = async () => {
    if (!existingPassCode || existingPassCode.length < 4) return;
    
    setPassCodeChecking(true);
    try {
      const response = await axios.post(`${API}/pass-code/validate`, {
        pass_code: existingPassCode
      });
      
      if (response.data.valid && response.data.has_discount) {
        setPassCodeValid(true);
        setPassPurchaseType(null); // Don't need to buy pass if valid code
        toast.success(response.data.message);
      } else {
        setPassCodeValid(false);
        toast.error(response.data.message || "Invalid pass code");
      }
    } catch (error) {
      setPassCodeValid(false);
      toast.error("Could not validate pass code");
    } finally {
      setPassCodeChecking(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const bookingResponse = await axios.post(`${API}/bookings`, {
        hotel_id: hotelId,
        room_id: roomId,
        hotel_name: hotel?.name,
        room_type: roomType || room?.room_type,
        check_in: checkIn,
        check_out: checkOut,
        adults,
        children,
        guest_first_name: formData.firstName,
        guest_last_name: formData.lastName,
        guest_email: formData.email,
        guest_phone: formData.phone,
        special_requests: formData.specialRequests,
        total_price: nettPrice,
        currency: 'EUR',
        pass_code: passCodeValid ? existingPassCode : (validPass ? user?.pass_code : null),
        pass_purchase_type: passPurchaseType,
        board_type: currentBoardType,
        sunhotels_room_type_id: sunhotelsRoomTypeId,
        sunhotels_block_id: sunhotelsBlockId,
        use_referral_discount: referralDiscount > 0,
        is_last_minute: b2c === 1,  // b2c=1 for Last Minute deals
        // Arrival Transfer details if selected
        transfer_selected: includeTransfer,
        transfer_id: includeTransfer ? transferId : null,
        transfer_price: includeTransfer ? transferPrice : null,
        transfer_pickup: includeTransfer ? 'Airport' : null,
        transfer_dropoff: includeTransfer ? hotel?.name : null,
        transfer_date: includeTransfer ? checkIn : null,
        transfer_time: includeTransfer ? transferTime : null,
        transfer_flight_number: includeTransfer ? transferFlight : null,
        // Return Transfer details if selected
        return_transfer_selected: includeReturnTransfer,
        return_transfer_id: includeReturnTransfer ? returnTransferId : null,
        return_transfer_price: includeReturnTransfer ? returnTransferPrice : null,
        return_transfer_pickup: includeReturnTransfer ? hotel?.name : null,
        return_transfer_dropoff: includeReturnTransfer ? 'Airport' : null,
        return_transfer_date: includeReturnTransfer ? checkOut : null,
        return_transfer_time: includeReturnTransfer ? returnTransferTime : null,
        return_transfer_flight_number: includeReturnTransfer ? returnTransferFlight : null
      }, {
        headers: user ? { Authorization: `Bearer ${localStorage.getItem('freestays_token')}` } : {}
      });

      // Calculate total amount including all transfers
      const totalAmount = bookingResponse.data.final_price + totalTransferAmount;

      const paymentResponse = await axios.post(`${API}/payments/create-checkout`, {
        booking_id: bookingResponse.data.booking_id,
        amount: totalAmount,
        currency: 'EUR'
      });

      window.location.href = paymentResponse.data.url;

    } catch (error) {
      toast.error(error.response?.data?.detail || "Booking failed. Please try again.");
      setLoading(false);
    }
  };

  // Handle pass-only purchase
  const handlePassOnlyPurchase = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/payments/purchase-pass`, {
        pass_type: passPurchaseType,
        user_email: user?.email || formData.email
      }, {
        headers: user ? { Authorization: `Bearer ${localStorage.getItem('freestays_token')}` } : {}
      });
      
      // Redirect to Stripe hosted checkout
      if (response.data.url) {
        window.location.href = response.data.url;
      } else {
        toast.error("Failed to create checkout session. Please try again.");
        setLoading(false);
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || "Purchase failed. Please try again.");
      setLoading(false);
    }
  };

  // If pass-only purchase and no hotel, show pass purchase UI
  if (isPassOnlyPurchase) {
    const passPrice = passPurchaseType === 'annual' ? 129 : 35;
    const passName = passPurchaseType === 'annual' ? 'Annual Pass' : 'One-Time Pass';
    
    return (
      <div className="min-h-screen pt-24 pb-20">
        <Header />
        <div className="max-w-2xl mx-auto px-4">
          <Card className="rounded-3xl overflow-hidden shadow-xl">
            <div className="bg-gradient-to-br from-primary to-primary/80 p-8 text-center text-primary-foreground">
              <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-4">
                <CreditCard className="w-10 h-10" />
              </div>
              <h1 className="font-serif text-3xl font-bold mb-2">Purchase {passName}</h1>
              <p className="text-primary-foreground/80">Get 15% discount on all your hotel bookings</p>
            </div>
            
            <div className="p-8">
              <div className="bg-secondary/30 rounded-2xl p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-semibold">{passName}</span>
                  <span className="text-2xl font-bold text-primary">€{passPrice}</span>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary" />
                    15% discount on hotel room costs
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary" />
                    No booking fees
                  </li>
                  {passPurchaseType === 'annual' ? (
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-primary" />
                      Valid for 1 year with unlimited bookings
                    </li>
                  ) : (
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-primary" />
                      Valid for your next booking
                    </li>
                  )}
                </ul>
              </div>
              
              {!user && (
                <div className="mb-6">
                  <Label className="text-sm font-medium">Your Email</Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    placeholder={t('booking.emailPlaceholder')}
                    className="h-12 rounded-xl mt-1.5"
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-1">Your pass code will be sent to this email</p>
                </div>
              )}
              
              <Button
                onClick={handlePassOnlyPurchase}
                disabled={loading || (!user && !formData.email)}
                className="w-full h-14 rounded-xl text-lg font-semibold"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <CreditCard className="w-5 h-5 mr-2" />}
                Pay €{passPrice} Now
              </Button>
              
              <p className="text-xs text-center text-muted-foreground mt-4">
                Secure payment powered by Stripe
              </p>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Discount message based on board type
  const DiscountMessage = () => {
    if (!hasDiscount || pricing.discountAmount <= 0) return null;
    
    if (isPackage) {
      return (
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center mx-auto mb-4">
            <Gift className="w-10 h-10 text-white" />
          </div>
          <h3 className="font-serif text-2xl font-semibold mb-2 text-primary">
            Your room is for FREE!
          </h3>
          <p className="text-primary font-medium mb-2">That's Freestays!</p>
          <p className="text-muted-foreground">
            With {currentBoardType}, your discount of <strong>€{pricing.discountAmount.toFixed(2)}</strong> covers the room cost!
          </p>
        </div>
      );
    }
    
    return (
      <div className="text-center">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mx-auto mb-4">
          <Tag className="w-10 h-10 text-white" />
        </div>
        <h3 className="font-serif text-2xl font-semibold mb-2 text-amber-700">
          Your discount is €{pricing.discountAmount.toFixed(2)}
        </h3>
        <p className="text-muted-foreground">
          Freestays discount on your {currentBoardType} booking
        </p>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-background to-background dark:from-slate-900 dark:via-background" data-testid="booking-page">
      {/* Discount Popup */}
      <Dialog open={showDiscountPopup} onOpenChange={setShowDiscountPopup}>
        <DialogContent className="sm:max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-center font-serif text-xl">
              {isPackage ? 'Amazing Deal!' : 'Great Savings!'}
            </DialogTitle>
          </DialogHeader>
          <div className="py-6">
            <DiscountMessage />
          </div>
          <DialogFooter>
            <Button onClick={() => setShowDiscountPopup(false)} className="w-full rounded-full h-12 font-semibold">
              Continue Booking
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Header Section */}
      <div className="bg-white dark:bg-slate-900 border-b shadow-sm pt-20">
        <div className="max-w-5xl mx-auto px-4 md:px-8 py-6">
          {/* Breadcrumbs */}
          <Breadcrumbs items={[
            { label: t('search.searchTitle', 'Search'), href: '/search' },
            hotel ? { label: hotel.name, href: `/hotel/${hotelId}?checkIn=${checkIn}&checkOut=${checkOut}&adults=${adults}&children=${children}` } : null,
            { label: t('booking.title', 'Booking') }
          ].filter(Boolean)} />
          
          {/* Premium Progress Stepper */}
          <div className="mt-6">
            <div className="flex items-center justify-center max-w-xl mx-auto">
              {/* Step 1: Select Room - Completed */}
              <div className="flex flex-col items-center flex-1">
                <div className="w-12 h-12 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg shadow-primary/30">
                  <Check className="w-6 h-6" />
                </div>
                <span className="text-xs font-medium mt-2 text-primary">{t('booking.step1', 'Room')}</span>
              </div>
              
              {/* Connector 1 */}
              <div className="flex-1 h-1 bg-primary rounded-full mx-2 -mt-4" />
              
              {/* Step 2: Guest Details - Active */}
              <div className="flex flex-col items-center flex-1">
                <div className="w-12 h-12 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg shadow-primary/30 ring-4 ring-primary/20">
                  <span className="text-lg font-bold">2</span>
                </div>
                <span className="text-xs font-medium mt-2 text-primary">{t('booking.step2', 'Details')}</span>
              </div>
              
              {/* Connector 2 */}
              <div className="flex-1 h-1 bg-border rounded-full mx-2 -mt-4" />
              
              {/* Step 3: Payment - Pending */}
              <div className="flex flex-col items-center flex-1">
                <div className="w-12 h-12 rounded-2xl bg-secondary text-muted-foreground flex items-center justify-center">
                  <span className="text-lg font-bold">3</span>
                </div>
                <span className="text-xs font-medium mt-2 text-muted-foreground">{t('booking.step3', 'Payment')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 md:px-8 py-8">
        {/* Page Title */}
        <div className="text-center mb-8 hidden lg:block">
          <h1 className="font-serif text-3xl md:text-4xl font-bold mb-2">{t('booking.title')}</h1>
          <p className="text-muted-foreground">{t('booking.subtitle', "You're almost there! Complete your details below.")}</p>
        </div>

        {/* Mobile: Summary at Top (Sticky) */}
        <div className="lg:hidden mb-6">
          <MobileBookingSummary 
            hotel={hotel}
            checkIn={checkIn}
            checkOut={checkOut}
            roomType={roomType}
            room={room}
            adults={adults}
            children={children}
            currentBoardType={currentBoardType}
            nights={nights}
            pricing={pricing}
            hasDiscount={hasDiscount}
            t={t}
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Form Column */}
          <div className="lg:col-span-2">
            {/* Mobile Title */}
            <div className="text-center mb-6 lg:hidden">
              <h1 className="font-serif text-2xl font-bold mb-1">{t('booking.completeBooking', 'Complete your booking')}</h1>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Guest Details Card */}
              <Card className="p-6 md:p-8 rounded-2xl border-0 shadow-lg">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-lg">{t('booking.guestDetails')}</h2>
                    <p className="text-sm text-muted-foreground">{adults} {t('booking.adults', 'adults')}{children > 0 ? `, ${children} ${t('booking.children', 'children')}` : ''}</p>
                  </div>
                </div>
                
                {/* Lead Guest (Guest 1) */}
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Badge variant="secondary" className="text-xs">{t('booking.leadGuest', 'Lead Guest')}</Badge>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName" className="text-sm font-medium">{t('booking.firstName')}</Label>
                      <Input 
                        id="firstName"
                        value={formData.firstName}
                        onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                        required
                        className="h-12 rounded-xl mt-1.5"
                        placeholder="John"
                        data-testid="input-firstname"
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName" className="text-sm font-medium">{t('booking.lastName')}</Label>
                      <Input 
                        id="lastName"
                        value={formData.lastName}
                        onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                        required
                        className="h-12 rounded-xl mt-1.5"
                        placeholder="Doe"
                        data-testid="input-lastname"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email" className="text-sm font-medium">{t('booking.email')}</Label>
                      <Input 
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        required
                        className="h-12 rounded-xl mt-1.5"
                        placeholder="john@example.com"
                        data-testid="input-booking-email"
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone" className="text-sm font-medium">{t('booking.phone')}</Label>
                      <Input 
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        required
                        className="h-12 rounded-xl mt-1.5"
                        placeholder="+31 6 12345678"
                        data-testid="input-phone"
                      />
                    </div>
                  </div>
                </div>
                
                {/* Additional Guests */}
                {formData.additionalGuests && formData.additionalGuests.length > 0 && (
                  <div className="space-y-4 pt-4 border-t">
                    <p className="text-sm font-medium text-muted-foreground">{t('booking.additionalGuests', 'Additional Guests')}</p>
                    {formData.additionalGuests.map((guest, index) => {
                      const guestNumber = index + 2;
                      const isChild = index >= (adults - 1);
                      return (
                        <div key={index} className="p-4 bg-secondary/30 rounded-xl">
                          <div className="flex items-center gap-2 mb-3">
                            <Badge variant={isChild ? "secondary" : "outline"} className="text-xs">
                              {isChild ? <Baby className="w-3 h-3 mr-1" /> : <User className="w-3 h-3 mr-1" />}
                              {isChild 
                                ? t('booking.childGuest', 'Child {{num}}', {num: index - (adults - 2)})
                                : t('booking.guestNum', 'Guest {{num}}', {num: guestNumber})
                              }
                            </Badge>
                          </div>
                          <div className="grid md:grid-cols-3 gap-3">
                            <div>
                              <Label className="text-xs">{t('booking.firstName')}</Label>
                              <Input 
                                value={guest.firstName}
                                onChange={(e) => updateAdditionalGuest(index, 'firstName', e.target.value)}
                                required
                                className="h-10 rounded-xl mt-1"
                                placeholder={t('booking.firstNamePlaceholder', 'First name')}
                              />
                            </div>
                            <div>
                              <Label className="text-xs">{t('booking.lastName')}</Label>
                              <Input 
                                value={guest.lastName}
                                onChange={(e) => updateAdditionalGuest(index, 'lastName', e.target.value)}
                                required
                                className="h-10 rounded-lg mt-1"
                                placeholder={t('booking.lastNamePlaceholder', 'Last name')}
                              />
                            </div>
                            {isChild && (
                              <div>
                                <Label>{t('booking.childAge', 'Age')}</Label>
                                <Input 
                                  type="number"
                                  min="0"
                                  max="17"
                                  value={guest.age}
                                  onChange={(e) => updateAdditionalGuest(index, 'age', e.target.value)}
                                  required
                                  className="h-10 rounded-lg mt-1"
                                  placeholder="0-17"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="mt-4">
                  <Label htmlFor="specialRequests">{t('booking.specialRequests')} ({t('booking.optional')})</Label>
                  <Textarea 
                    id="specialRequests"
                    value={formData.specialRequests}
                    onChange={(e) => setFormData({...formData, specialRequests: e.target.value})}
                    placeholder={t('booking.specialRequests', 'Any special requests for the hotel...')}
                  />
                </div>
              </Card>

              {/* Pass Code / Pass Purchase Section - Premium Design */}
              {!validPass && (
                <Card className="p-6 md:p-8 rounded-2xl border-0 shadow-lg overflow-hidden relative">
                  {/* Decorative gradient accent */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-accent to-gold" />
                  
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold to-gold-dark flex items-center justify-center shadow-gold">
                      <Crown className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h2 className="font-semibold text-lg">{t('booking.passTitle', 'Freestays Pass - No commissions')}</h2>
                      <p className="text-sm text-muted-foreground">{t('booking.passSubtitle', 'Unlock exclusive savings')}</p>
                    </div>
                  </div>

                  {/* Existing Pass Code */}
                  <div className="mb-6 p-4 bg-secondary/30 rounded-xl">
                    <Label className="mb-2 block text-sm font-medium">{t('booking.havePassCode', 'Have a pass code?')}</Label>
                    <div className="flex gap-2">
                      <Input 
                        placeholder={t('booking.passCodePlaceholder', 'Enter pass code (e.g., GOLD-XXXXXXXX)')}
                        value={existingPassCode}
                        onChange={(e) => {
                          setExistingPassCode(e.target.value.toUpperCase());
                          setPassCodeValid(false);
                        }}
                        disabled={passPurchaseType !== null}
                        className="h-12 rounded-xl font-mono"
                        data-testid="input-passcode"
                      />
                      <Button 
                        type="button" 
                        variant="outline"
                        onClick={validatePassCode}
                        disabled={passCodeChecking || existingPassCode.length < 4 || passPurchaseType !== null}
                        className="h-12 rounded-xl px-6"
                      >
                        {passCodeChecking ? <Loader2 className="w-4 h-4 animate-spin" /> : t('common.apply', 'Apply')}
                      </Button>
                    </div>
                    {passCodeValid && (
                      <div className="mt-3 flex items-center gap-2 text-sm text-success font-medium bg-success/10 p-3 rounded-lg">
                        <div className="w-5 h-5 rounded-full bg-success flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                        {t('booking.passApplied', 'Pass code applied! Your Freestays advantages are active.')}
                      </div>
                    )}
                  </div>

                  <div className="relative flex items-center gap-4 my-6">
                    <Separator className="flex-1" />
                    <span className="text-sm text-muted-foreground bg-card px-3">{t('common.or', 'or')}</span>
                    <Separator className="flex-1" />
                  </div>

                  {/* Buy Pass Options */}
                  <div>
                    <Label className="mb-4 block text-sm font-medium">{t('booking.buyPass', 'Get a Freestays Pass now:')}</Label>
                    <RadioGroup 
                      value={passPurchaseType || ''} 
                      onValueChange={(val) => {
                        setPassPurchaseType(val || null);
                        if (val) {
                          setExistingPassCode('');
                          setPassCodeValid(false);
                        }
                      }}
                      disabled={passCodeValid}
                    >
                      <div className="space-y-3">
                        {/* One-Time Pass */}
                        <label className={`group flex items-start gap-4 p-5 rounded-xl border-2 cursor-pointer transition-all duration-200 ${passPurchaseType === 'one_time' ? 'border-primary bg-primary/5 shadow-md' : 'border-border hover:border-primary/40 hover:bg-secondary/50'}`}>
                          <RadioGroupItem value="one_time" id="one_time" className="mt-1" />
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-semibold">{t('pass.oneTime', 'One-Time Pass')}</span>
                              <span className="font-bold text-lg">€{PASS_ONE_TIME_PRICE}</span>
                            </div>
                            <ul className="text-sm text-muted-foreground space-y-1.5">
                              <li className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-success shrink-0" />
                                {t('pass.bookWorldwide', 'Book worldwide at any hotel')}
                              </li>
                              <li className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-success shrink-0" />
                                {t('pass.singleUse', 'Single use during this booking')}
                              </li>
                              <li className="flex items-center gap-2">
                                <Gift className="w-4 h-4 text-primary shrink-0" />
                                <span className="text-primary font-medium">{t('pass.noBookingFee', 'No €15 booking costs')}</span>
                              </li>
                            </ul>
                          </div>
                        </label>

                        {/* Annual Pass - Featured */}
                        <label className={`group relative flex items-start gap-4 p-5 rounded-xl border-2 cursor-pointer transition-all duration-200 ${passPurchaseType === 'annual' ? 'border-accent bg-accent/5 shadow-lg shadow-accent/20' : 'border-accent/50 hover:border-accent hover:bg-accent/5'}`}>
                          {/* Best Value Badge */}
                          <div className="absolute -top-3 right-4">
                            <Badge className="bg-accent text-accent-foreground text-xs font-semibold px-3 py-1 shadow-success">
                              <Sparkles className="w-3 h-3 mr-1" />
                              {t('pass.bestValue', 'Best Value')}
                            </Badge>
                          </div>
                          <RadioGroupItem value="annual" id="annual" className="mt-1" />
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-semibold">{t('pass.annual', 'Annual Pass')}</span>
                              <span className="font-bold text-lg text-accent">€{PASS_ANNUAL_PRICE}</span>
                            </div>
                            <ul className="text-sm text-muted-foreground space-y-1.5">
                              <li className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-success shrink-0" />
                                {t('pass.bookWorldwide', 'Book worldwide at any hotel')}
                              </li>
                              <li className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-success shrink-0" />
                                {t('pass.unlimitedUse', 'Unlimited use for 12 months')}
                              </li>
                              <li className="flex items-center gap-2">
                                <Gift className="w-4 h-4 text-accent shrink-0" />
                                <span className="text-accent font-medium">{t('pass.noBookingFee', 'No €15 booking costs')}</span>
                              </li>
                            </ul>
                          </div>
                        </label>

                        {/* No Pass */}
                        <label className={`group flex items-start gap-4 p-5 rounded-xl border-2 cursor-pointer transition-all duration-200 ${passPurchaseType === null && !passCodeValid ? 'border-muted-foreground/30 bg-secondary/30' : 'border-border hover:border-muted-foreground/30 hover:bg-secondary/30'}`}>
                          <RadioGroupItem value="" id="none" className="mt-1" />
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-semibold text-muted-foreground">{t('pass.noPass', 'No Pass')}</span>
                              <span className="font-semibold text-muted-foreground">€{BOOKING_FEE} {t('common.fee', 'fee')}</span>
                            </div>
                            <p className="text-sm text-muted-foreground">{t('pass.standardBooking', 'Standard booking with €15 booking fee.')}</p>
                          </div>
                        </label>
                      </div>
                    </RadioGroup>
                  </div>
                </Card>
              )}

              {/* Secure Payment Card - Premium Design */}
              <Card className="p-6 md:p-8 rounded-2xl border-0 shadow-lg bg-gradient-to-br from-slate-50 to-slate-100/50 dark:from-slate-800 dark:to-slate-900">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-lg">{t('booking.securePayment', 'Secure Payment')}</h2>
                    <p className="text-sm text-muted-foreground">{t('booking.poweredByStripe', 'Powered by Stripe')}</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  {t('booking.paymentNote', "You'll be redirected to Stripe for secure payment.")} <strong>{t('booking.noBookingUntilConfirmed', 'No booking is made with the hotel until payment is confirmed.')}</strong>
                </p>
                {/* Trust Badges */}
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Lock className="w-3.5 h-3.5" />
                    <span>{t('booking.encrypted', '256-bit SSL')}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Shield className="w-3.5 h-3.5" />
                    <span>{t('booking.pciCompliant', 'PCI Compliant')}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>{t('booking.secureCheckout', 'Secure Checkout')}</span>
                  </div>
                </div>
              </Card>

              {/* Submit Button - Premium Design */}
              <Button 
                type="submit" 
                size="lg" 
                className="w-full h-14 rounded-2xl text-base font-semibold shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 transition-all duration-300 hover:scale-[1.02]"
                disabled={loading}
                data-testid="submit-booking"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                ) : (
                  <Lock className="w-5 h-5 mr-2" />
                )}
                {t('booking.payNow', 'Pay Now')} — €{pricing.finalTotal.toFixed(2)}
              </Button>
            </form>
          </div>

          {/* Summary Sidebar - Premium Design (Desktop Only) */}
          <div className="hidden lg:block">
            <Card className="p-6 md:p-7 sticky top-24 rounded-2xl border-0 shadow-xl bg-white dark:bg-slate-900">
              {/* Hotel Preview */}
              <div className="flex gap-4 mb-5">
                <div className="relative">
                  <img 
                    src={hotel.image_url || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=200'} 
                    alt={hotel.name}
                    className="w-24 h-24 rounded-xl object-cover shadow-md"
                  />
                  <div className="absolute -bottom-2 -right-2 bg-white dark:bg-slate-800 rounded-lg px-1.5 py-0.5 shadow-sm flex items-center gap-0.5">
                    {Array.from({ length: Math.floor(hotel.star_rating) }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-gold text-gold" />
                    ))}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-serif font-semibold text-lg leading-tight line-clamp-2">{hotel.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {hotel.city}, {hotel.country}
                  </p>
                </div>
              </div>

              {/* Booking Details */}
              <div className="bg-secondary/40 rounded-xl p-4 mb-5">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">{t('search.checkIn')}</p>
                    <p className="font-medium">{format(new Date(checkIn), 'EEE, MMM d')}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">{t('search.checkOut')}</p>
                    <p className="font-medium">{format(new Date(checkOut), 'EEE, MMM d')}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">{t('booking.room', 'Room')}</p>
                    <p className="font-medium truncate">{roomType || room?.room_type}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">{t('search.guests')}</p>
                    <p className="font-medium">{adults + children} {t('common.guest', 'guest')}{adults + children > 1 ? 's' : ''}</p>
                  </div>
                </div>
                <Separator className="my-3" />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t('booking.mealplan', 'Mealplan')}</span>
                  <span className="font-medium">{currentBoardType}</span>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">{t('booking.priceDetails', 'Price Details')}</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t('booking.roomPrice')} × {nights} {t('search.nights')}</span>
                    <span>€{pricing.priceBeforeDiscount.toFixed(2)}</span>
                  </div>
                  {hasDiscount && (
                    <div className="flex justify-between text-sm text-success">
                      <span className="flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5" />
                        {t('booking.discount', 'Freestays Discount')}
                      </span>
                      <span className="font-medium">-€{pricing.discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  {pricing.bookingFee > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{t('booking.bookingFee')}</span>
                      <span>€{pricing.bookingFee.toFixed(2)}</span>
                    </div>
                  )}
                  {pricing.referralDiscountApplied && (
                    <div className="flex justify-between text-sm text-success">
                      <span className="flex items-center gap-1.5">
                        <Gift className="w-3.5 h-3.5" />
                        {t('booking.referralDiscount', 'Referral Discount')}
                      </span>
                      <span className="font-medium">-€{BOOKING_FEE.toFixed(2)}</span>
                    </div>
                  )}
                  {pricing.passPrice > 0 && (
                    <div className="flex justify-between text-sm text-primary">
                      <span>{passPurchaseType === 'annual' ? t('pass.annualPass') : t('pass.oneTimePass')}</span>
                      <span>€{pricing.passPrice.toFixed(2)}</span>
                    </div>
                  )}
                </div>
                
                {/* Transfer Section */}
                {(transferId || returnTransferId) && (
                  <>
                    <Separator className="my-3" />
                    <div className="space-y-3">
                      <p className="text-sm font-medium flex items-center gap-2">
                        <Car className="w-4 h-4 text-primary" />
                        {t('transfer.airportTransfers', 'Airport Transfers')}
                      </p>
                      
                      {/* Arrival Transfer */}
                      {transferId && (
                        <div className="space-y-2 pl-3 border-l-2 border-primary/30 rounded-r-lg bg-primary/5 py-2 pr-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Checkbox 
                                id="include-transfer"
                                checked={includeTransfer}
                                onCheckedChange={setIncludeTransfer}
                              />
                              <Label htmlFor="include-transfer" className="text-sm cursor-pointer flex items-center gap-2">
                                <PlaneTakeoff className="w-3.5 h-3.5 text-primary" />
                                {t('transfer.arrival', 'Arrival')} ({checkIn})
                              </Label>
                            </div>
                            <span className="text-sm font-semibold">€{transferPrice.toFixed(2)}</span>
                          </div>
                          {includeTransfer && (
                            <div className="ml-6 text-xs text-muted-foreground space-y-1">
                              <p>{transferVehicle}</p>
                              {transferTime && <p>{t('transfer.pickupTime', 'Pickup')}: {transferTime}</p>}
                              {transferFlight && <p>{t('transfer.flight', 'Flight')}: {transferFlight}</p>}
                            </div>
                          )}
                        </div>
                      )}
                      
                      {/* Return Transfer */}
                      {returnTransferId && (
                        <div className="space-y-2 pl-3 border-l-2 border-primary/30 rounded-r-lg bg-primary/5 py-2 pr-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Checkbox 
                                id="include-return-transfer"
                                checked={includeReturnTransfer}
                                onCheckedChange={setIncludeReturnTransfer}
                              />
                              <Label htmlFor="include-return-transfer" className="text-sm cursor-pointer flex items-center gap-2">
                                <Plane className="w-3.5 h-3.5 text-primary" />
                                {t('transfer.return', 'Return')} ({checkOut})
                              </Label>
                            </div>
                            <span className="text-sm font-semibold">€{returnTransferPrice.toFixed(2)}</span>
                          </div>
                          {includeReturnTransfer && (
                            <div className="ml-6 text-xs text-muted-foreground space-y-1">
                              <p>{returnTransferVehicle}</p>
                              {returnTransferTime && <p>{t('transfer.departureTime', 'Departure')}: {returnTransferTime}</p>}
                              {returnTransferFlight && <p>{t('transfer.flight', 'Flight')}: {returnTransferFlight}</p>}
                            </div>
                          )}
                        </div>
                      )}
                      
                      {/* Transfer subtotal */}
                      {(includeTransfer || includeReturnTransfer) && (
                        <div className="flex justify-between text-sm pt-2 border-t border-dashed">
                          <span className="text-muted-foreground">{t('transfer.transferSubtotal', 'Transfer subtotal')}</span>
                          <span className="font-semibold">€{totalTransferAmount.toFixed(2)}</span>
                        </div>
                      )}
                    </div>
                  </>
                )}
                
                {/* Total */}
                <div className="mt-4 pt-4 border-t-2 border-primary/20">
                  <div className="flex justify-between items-center">
                    <span className="font-serif text-lg font-semibold">{t('booking.total')}</span>
                    <span className="font-serif text-2xl font-bold text-primary">€{totalWithTransfer.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Savings & Referral Banners */}
              {pricing.referralDiscountApplied && (
                <div className="mt-5 bg-gradient-to-r from-success/10 to-success/5 border border-success/30 rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-success/20 flex items-center justify-center">
                      <Gift className="w-5 h-5 text-success" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-success-dark dark:text-success">
                        {t('booking.referralApplied', 'Referral discount applied!')}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {t('booking.referralSaved', '€15 booking fee waived')}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {hasDiscount && (
                <div className="mt-5 bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-primary">
                        {t('common.save', 'You\'re saving')} €{pricing.discountAmount.toFixed(2)}!
                      </p>
                      {(passPurchaseType === 'one_time' || passPurchaseType === 'annual') && (
                        <p className="text-xs text-muted-foreground">
                          + €15 {t('booking.noBookingFee', 'no booking fee')}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {!hasDiscount && !pricing.referralDiscountApplied && (
                <div className="mt-5 bg-gradient-to-r from-gold/10 to-gold-light/10 border border-gold/30 rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center">
                      <Crown className="w-5 h-5 text-gold-dark" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gold-dark">
                        {t('booking.getPass', 'Get a Freestays Pass')}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {t('booking.saveUpTo', 'Save up to')} €{pricing.potentialSavings.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Change Booking Button */}
              <Button 
                variant="ghost" 
                className="w-full mt-5 rounded-xl text-muted-foreground hover:text-foreground"
                onClick={() => {
                  let url = `/hotel/${hotelId}?checkIn=${checkIn}&checkOut=${checkOut}&adults=${adults}&children=${children}`;
                  if (destinationId) url += `&destinationId=${destinationId}`;
                  if (destination) url += `&destination=${encodeURIComponent(destination)}`;
                  if (b2c === 1) url += `&b2c=1`;
                  navigate(url);
                }}
                data-testid="change-booking-btn"
              >
                <Edit className="w-4 h-4 mr-2" />
                {t('booking.changeBooking', 'Change Booking')}
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== BOOKING SUCCESS ====================
const BookingSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const sessionId = searchParams.get('session_id');
  const bookingId = searchParams.get('booking_id');

  const { data: paymentStatus, isLoading } = useQuery({
    queryKey: ['payment', sessionId],
    queryFn: async () => {
      const response = await axios.get(`${API}/payments/status/${sessionId}`);
      return response.data;
    },
    enabled: !!sessionId,
    refetchInterval: (data) => data?.payment_status === 'paid' ? false : 2000
  });

  const { data: booking } = useQuery({
    queryKey: ['booking', bookingId],
    queryFn: async () => {
      const response = await axios.get(`${API}/bookings/${bookingId}`);
      return response.data;
    },
    enabled: !!bookingId && paymentStatus?.payment_status === 'paid'
  });

  if (isLoading || paymentStatus?.payment_status !== 'paid') {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <h2 className="font-serif text-2xl mb-2">Processing Payment...</h2>
          <p className="text-muted-foreground">Please wait while we confirm your booking</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16" data-testid="booking-success">
      <div className="max-w-lg mx-auto px-4 text-center">
        <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
          <Check className="w-10 h-10 text-primary" />
        </div>
        
        <h1 className="font-serif text-3xl font-semibold mb-4">Booking Confirmed!</h1>
        <p className="text-muted-foreground mb-8">
          Your booking has been confirmed. A confirmation email has been sent to your email address.
        </p>

        <Card className="p-6 mb-8 text-left">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Booking Reference</span>
              <Badge variant="outline" className="font-mono">{bookingId}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Amount Paid</span>
              <span className="font-semibold">€{(paymentStatus.amount_total || 0).toFixed(2)}</span>
            </div>
            {booking?.confirmation_number && (
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Confirmation #</span>
                <Badge className="font-mono">{booking.confirmation_number}</Badge>
              </div>
            )}
            {booking?.new_pass_code && (
              <>
                <Separator />
                <div className="bg-accent/20 rounded-lg p-4">
                  <p className="text-sm font-medium mb-2 flex items-center gap-2">
                    <Crown className="w-4 h-4" />
                    Your New Freestays Pass Code:
                  </p>
                  <p className="font-mono text-lg font-semibold">{booking.new_pass_code}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {booking.pass_purchase_type === 'annual' ? 'Valid for 1 year' : 'Used for this booking'}
                  </p>
                </div>
              </>
            )}
          </div>
        </Card>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button onClick={() => navigate('/dashboard')} className="rounded-full" data-testid="view-bookings-btn">
            View My Bookings
          </Button>
          <Button variant="outline" onClick={() => navigate('/')} className="rounded-full">
            Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
};

// ==================== PARTNER OFFER PAGE ====================
const PartnerOfferPage = () => {
  const { pageId, lang } = useParams();
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Use URL language or current i18n language
  const displayLang = lang || i18n.language || 'en';
  
  useEffect(() => {
    const loadPage = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await axios.get(`${API}/partner-page/${pageId}/${displayLang}`);
        setPageData(response.data);
      } catch (err) {
        console.error('Failed to load partner page:', err);
        setError('Page not found or not available in this language');
      } finally {
        setLoading(false);
      }
    };
    
    if (pageId) {
      loadPage();
    }
  }, [pageId, displayLang]);
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background flex items-center justify-center">
        <AnimatedBackground variant="full" opacity={0.6} />
        <Loader2 className="w-12 h-12 animate-spin text-primary relative z-10" />
      </div>
    );
  }
  
  if (error || !pageData) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background flex items-center justify-center">
        <AnimatedBackground variant="full" opacity={0.6} />
        <Card className="max-w-md mx-auto text-center p-8 relative z-10">
          <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-500" />
          <h1 className="text-2xl font-bold mb-2">Page Not Found</h1>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={() => navigate('/')}>
            <Home className="w-4 h-4 mr-2" />
            Go Home
          </Button>
        </Card>
      </div>
    );
  }
  
  const content = pageData.content;
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background">
      {/* Animated Background */}
      <AnimatedBackground variant="full" opacity={0.6} />
      
      {/* Header with language selector */}
      <div className="bg-card/95 backdrop-blur-sm border-b sticky top-0 z-40">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
            <img src="/icons/icon-192x192.png" alt="Freestays" className="w-10 h-10" />
            <span className="font-bold text-xl">Freestays</span>
          </div>
          <div className="flex items-center gap-2">
            {['en', 'nl', 'de', 'fr', 'es'].map(l => (
              <Button
                key={l}
                variant={displayLang === l ? 'default' : 'ghost'}
                size="sm"
                onClick={() => navigate(`/offers/${pageId}/${l}`)}
              >
                {l.toUpperCase()}
              </Button>
            ))}
          </div>
        </div>
      </div>
      
      {/* Compact Search Bar */}
      <div className="relative z-10">
        <CompactSearchBar />
      </div>
      
      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 max-w-4xl relative z-10">
        {/* Banner Image */}
        {content.banner_image && (
          <div className="mb-8 rounded-2xl overflow-hidden shadow-xl">
            <img
              src={content.banner_image}
              alt={content.title}
              className="w-full h-auto"
            />
          </div>
        )}
        
        {/* Title */}
        <h1 className="text-4xl md:text-5xl font-bold text-center mb-6">
          {content.title}
        </h1>
        
        {/* Pricing */}
        {(content.price || content.original_price) && (
          <div className="flex items-center justify-center gap-4 mb-8">
            {content.original_price && (
              <span className="text-2xl text-muted-foreground line-through">
                {content.original_price}
              </span>
            )}
            {content.price && (
              <span className="text-4xl font-bold text-green-600">
                {content.price}
              </span>
            )}
          </div>
        )}
        
        {/* Description (HTML) */}
        {content.description && (
          <Card className="mb-8">
            <CardContent className="p-6 md:p-8 prose prose-lg max-w-none">
              <div 
                dangerouslySetInnerHTML={{ __html: content.description }}
                className="[&>p]:mb-4 [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:mb-4 [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:mb-4 [&>li]:mb-2 [&>h2]:text-2xl [&>h2]:font-bold [&>h2]:mb-4 [&>h3]:text-xl [&>h3]:font-semibold [&>h3]:mb-3 [&>img]:max-w-full [&>img]:rounded-lg [&>img]:my-4"
              />
            </CardContent>
          </Card>
        )}
        
        {/* CTA Button */}
        {content.stripe_link && (
          <div className="text-center">
            <a
              href={content.stripe_link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold text-xl px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
            >
              {content.cta_text || 'Get Your Pass Now'}
              <ExternalLink className="w-5 h-5" />
            </a>
          </div>
        )}
        
        {/* Footer */}
        <div className="mt-12 pt-8 border-t text-center text-muted-foreground">
          <p className="text-sm">
            © {new Date().getFullYear()} TravelAR Group BV. All rights reserved.
          </p>
          <div className="mt-4">
            <Button variant="link" onClick={() => navigate('/')}>
              Back to Freestays
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== PASS PURCHASE SUCCESS ====================
const PassSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { checkAuth } = useAuth();
  const sessionId = searchParams.get('session_id');
  const purchaseId = searchParams.get('purchase_id');
  const [retryCount, setRetryCount] = useState(0);
  const [error, setError] = useState(null);
  const maxRetries = 10; // Max 10 retries (20 seconds total)

  const { data: passData, isLoading, isError } = useQuery({
    queryKey: ['pass-verify', sessionId, retryCount],
    queryFn: async () => {
      const response = await axios.get(`${API}/pass/verify/${sessionId}`, {
        headers: localStorage.getItem('freestays_token') 
          ? { Authorization: `Bearer ${localStorage.getItem('freestays_token')}` } 
          : {}
      });
      return response.data;
    },
    enabled: !!sessionId && retryCount < maxRetries,
    retry: false,
    onError: (err) => {
      console.error("Verification error:", err);
      if (retryCount < maxRetries) {
        setTimeout(() => setRetryCount(r => r + 1), 2000);
      } else {
        setError("Unable to verify payment. Please check your dashboard or contact support.");
      }
    }
  });

  // Retry if payment not yet completed
  useEffect(() => {
    if (passData && !passData.success && retryCount < maxRetries) {
      const timer = setTimeout(() => setRetryCount(r => r + 1), 2000);
      return () => clearTimeout(timer);
    }
  }, [passData, retryCount]);

  useEffect(() => {
    if (passData?.success) {
      // Refresh user data to get updated pass info
      checkAuth();
    }
  }, [passData?.success, checkAuth]);

  // Show error after max retries
  if (error || (retryCount >= maxRetries && !passData?.success)) {
    return (
      <div className="min-h-screen pt-24 pb-16">
        <Header />
        <div className="max-w-lg mx-auto px-4 text-center">
          <div className="w-24 h-24 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-12 h-12 text-amber-600" />
          </div>
          <h1 className="font-serif text-3xl font-semibold mb-4">Payment Processing</h1>
          <p className="text-muted-foreground mb-8">
            Your payment is being processed. This may take a few moments. 
            If you've completed payment, your pass will be activated shortly.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={() => navigate('/dashboard')} className="rounded-full">
              Go to Dashboard
            </Button>
            <Button variant="outline" onClick={() => window.location.reload()} className="rounded-full">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading || !passData?.success) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <Header />
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <h2 className="font-serif text-2xl mb-2">Processing Your Purchase...</h2>
          <p className="text-muted-foreground">Please wait while we activate your pass</p>
          <p className="text-xs text-muted-foreground mt-4">Attempt {retryCount + 1} of {maxRetries}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16" data-testid="pass-success">
      <Header />
      <div className="max-w-lg mx-auto px-4 text-center">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-6 animate-bounce-gentle">
          <Crown className="w-12 h-12 text-white" />
        </div>
        
        <h1 className="font-serif text-3xl font-semibold mb-4">Welcome to Freestays!</h1>
        <p className="text-muted-foreground mb-8">
          {passData.message}
        </p>

        <Card className="p-6 mb-8 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Your Pass Code</p>
              <p className="font-mono text-2xl font-bold text-primary tracking-wider">{passData.pass_code}</p>
            </div>
            <Separator />
            <div className="flex items-center justify-center gap-2 text-sm">
              <Badge className={passData.pass_type === 'annual' ? 'bg-accent' : 'bg-primary'}>
                {passData.pass_type === 'annual' ? 'Annual Pass' : 'One-Time Pass'}
              </Badge>
              {passData.pass_type === 'annual' && (
                <span className="text-muted-foreground">Valid for 1 year</span>
              )}
            </div>
          </div>
        </Card>

        <div className="bg-secondary/30 rounded-xl p-4 mb-8 text-left">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <Check className="w-5 h-5 text-primary" />
            What You Get
          </h3>
          {passData.pass_type === 'annual' ? (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Unlimited free rooms for a whole year. For frequent travelers.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-primary rounded-full"></span>
                  <span className="font-semibold text-primary">Unlimited FREE rooms</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-primary rounded-full"></span>
                  <span>Only pay for meals (HB/FB/AI)</span>
                </li>
              </ul>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Perfect for a single trip. Get your room free on your next booking.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-primary rounded-full"></span>
                  <span className="font-semibold text-primary">Room price = FREE</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-primary rounded-full"></span>
                  <span>Only pay for meals (HB/FB/AI)</span>
                </li>
              </ul>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button onClick={() => navigate('/')} className="rounded-full" data-testid="start-booking-btn">
            <Search className="w-4 h-4 mr-2" />
            Start Booking Hotels
          </Button>
          <Button variant="outline" onClick={() => navigate('/dashboard')} className="rounded-full">
            View Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
};

// ==================== CHECKOUT PAGE REMOVED ====================
// Dead code removed - application uses Stripe Hosted Checkout instead of Embedded Checkout
// Original code: ~157 lines (CheckoutPage component)
// Removal date: December 2025

// ==================== LAST MINUTE PAGE ====================
const LastMinutePage = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { hasValidPass } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ['lastMinuteAll'],
    queryFn: async () => {
      const response = await axios.get(`${API}/hotels/last-minute`);
      return response.data;
    }
  });

  const hotels = data?.hotels || [];
  
  // Use settings from API response
  const title = data?.title || t('lastMinute.title', 'Last Minute Deals');
  const subtitle = data?.subtitle || t('lastMinute.subtitle', 'Save up to 30% on hotels with immediate availability');
  const badgeText = data?.badge_text || t('lastMinute.limitedOffers', 'Limited Time Offers');
  
  // Use dates from first hotel or fallback
  const firstHotel = hotels[0];
  const checkIn = firstHotel?.last_minute_check_in || data?.check_in || format(addDays(new Date(), 1), 'yyyy-MM-dd');
  const checkOut = firstHotel?.last_minute_check_out || data?.check_out || format(addDays(new Date(), 3), 'yyyy-MM-dd');

  return (
    <div className="min-h-screen pt-20" data-testid="lastminute-page">
      {/* Animated Background */}
      <AnimatedBackground variant="full" opacity={0.6} />
      
      {/* Dynamic Banner from Admin Panel */}
      <div className="relative z-10">
        <DynamicPageBanner page="last-minute" />
      </div>
      
      {/* Compact Search Bar */}
      <div className="relative z-10">
        <CompactSearchBar />
      </div>
      
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 relative z-10">
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-primary text-white px-4 py-1.5">
            <Zap className="w-4 h-4 mr-2" />
            {badgeText}
          </Badge>
          <h1 className="font-serif text-4xl font-semibold mb-4">{title}</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            {subtitle}
          </p>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <Card key={i} className="overflow-hidden">
                <div className="h-48 skeleton" />
                <div className="p-4 space-y-2">
                  <div className="h-5 w-32 skeleton rounded" />
                  <div className="h-4 w-24 skeleton rounded" />
                </div>
              </Card>
            ))}
          </div>
        ) : hotels.length === 0 ? (
          <Card className="p-12 text-center">
            <Zap className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-serif text-xl font-semibold mb-2">{t('lastMinute.noDeals')}</h3>
            <p className="text-muted-foreground mb-6">{t('lastMinute.checkBack')}</p>
            <Button onClick={() => navigate('/')}>{t('common.back')}</Button>
          </Card>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {hotels.map(hotel => {
              const pricing = calculatePricing(hotel.min_price * 2, hasValidPass?.() || false);
              
              return (
                <Card key={hotel.hotel_id} className="overflow-hidden card-hover group">
                  <div className="relative h-48 overflow-hidden">
                    <img 
                      src={hotel.image_url || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400'} 
                      alt={hotel.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <Badge className="absolute top-3 left-3 bg-red-500 text-white">
                      <Zap className="w-3 h-3 mr-1" />
                      {t('header.lastMinute')}
                    </Badge>
                    <Badge className="absolute top-3 right-3 bg-accent text-accent-foreground">
                      {t('lastMinute.save30')}
                    </Badge>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-1 mb-2">
                      {Array.from({ length: Math.floor(hotel.star_rating) }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <h3 className="font-semibold text-lg truncate">{hotel.name}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{hotel.city}, {hotel.country}</p>
                    
                    {hotel.review_score > 0 && (
                      <div className="flex items-center gap-2 mb-3">
                        <Badge variant="secondary" className="bg-primary/10 text-primary">
                          {hotel.review_score.toFixed(1)}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{hotel.review_count} reviews</span>
                      </div>
                    )}

                    <div className="flex items-end justify-between pt-3 border-t">
                      <div>
                        <span className="text-2xl font-semibold">€{pricing.roomTotal.toFixed(0)}</span>
                        <span className="text-sm text-muted-foreground">/2 nights</span>
                      </div>
                      <Button 
                        size="sm" 
                        className="rounded-full"
                        onClick={() => navigate(`/hotel/${hotel.hotel_id}?checkIn=${hotel.last_minute_check_in || checkIn}&checkOut=${hotel.last_minute_check_out || checkOut}&adults=2&children=0&b2c=1&destinationId=${hotel.fetched_destination_id || hotel.destination_id || ''}&destination=${encodeURIComponent(hotel.fetched_destination || hotel.city || '')}`)}
                      >
                        Book Now
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

// ==================== PARTNER PAGES ====================

// Homepage Partners Banner Section
const PartnersBannerSection = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { data: settings } = useQuery({
    queryKey: ['partnerSettings'],
    queryFn: async () => {
      const res = await axios.get(`${API}/partners/settings`);
      return res.data;
    }
  });

  if (!settings?.section_enabled) return null;

  const partners = [
    {
      id: 'tours',
      icon: '🎭',
      title: t('partners.tours.title', 'Tours & Activities'),
      description: t('partners.tours.description', 'Discover local experiences, guided tours, and unforgettable adventures'),
      cta: t('partners.tours.cta', 'Explore Activities'),
      path: '/tours',
      gradient: 'from-purple-500 to-pink-500',
      enabled: settings?.viator?.enabled
    },
    {
      id: 'cars',
      icon: '🚗',
      title: t('partners.cars.title', 'Rent a Car'),
      description: t('partners.cars.description', 'Freedom to explore with convenient car rentals at the best prices'),
      cta: t('partners.cars.cta', 'Find Your Car'),
      path: '/car-rental',
      gradient: 'from-green-500 to-emerald-500',
      enabled: settings?.discovercars?.enabled
    },
    {
      id: 'flights',
      icon: '✈️',
      title: t('partners.flights.title', 'Book a Flight'),
      description: t('partners.flights.description', 'Find amazing flight deals to your dream destination'),
      cta: t('partners.flights.cta', 'Search Flights'),
      path: '/flights',
      gradient: 'from-blue-500 to-cyan-500',
      enabled: settings?.kiwi?.enabled
    }
  ].filter(p => p.enabled);

  if (partners.length === 0) return null;

  return (
    <section className="py-16 md:py-20 bg-gradient-to-b from-background to-secondary/30">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-primary/10 text-primary">
            <Sparkles className="w-3 h-3 mr-1" />
            {t('partners.badge', 'Complete Your Trip')}
          </Badge>
          <h2 className="font-serif text-3xl md:text-4xl font-semibold mb-4">
            {settings?.section_title || t('partners.sectionTitle', 'Explore More Travel Experiences')}
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            {settings?.section_subtitle || t('partners.sectionSubtitle', 'Book your hotel first to unlock exclusive partner deals and complete your perfect vacation')}
          </p>
        </div>

        <div className={`grid gap-6 ${partners.length === 3 ? 'md:grid-cols-3' : partners.length === 2 ? 'md:grid-cols-2' : 'max-w-md mx-auto'}`}>
          {partners.map((partner) => (
            <Card 
              key={partner.id}
              className="group relative overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer"
              onClick={() => navigate(partner.path)}
            >
              {/* Gradient Background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${partner.gradient} opacity-90`} />
              
              {/* Content */}
              <div className="relative p-8 text-white">
                <div className="text-5xl mb-4 transform group-hover:scale-110 transition-transform">
                  {partner.icon}
                </div>
                <h3 className="text-2xl font-bold mb-2">{partner.title}</h3>
                <p className="text-white/90 mb-6 min-h-[48px]">{partner.description}</p>
                <Button 
                  variant="secondary" 
                  className="w-full bg-white/20 hover:bg-white/30 text-white border-white/30 backdrop-blur-sm"
                >
                  {partner.cta}
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>

              {/* Decorative elements */}
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
              <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
            </Card>
          ))}
        </div>

        {/* Hotel booking encouragement */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-3 bg-primary/5 border border-primary/20 rounded-full px-6 py-3">
            <Gift className="w-5 h-5 text-primary" />
            <span className="text-sm">
              {t('partners.hotelFirst', 'Book your hotel first to get the best partner deals!')}
            </span>
            <Button size="sm" variant="default" className="rounded-full" onClick={() => navigate('/')}>
              {t('partners.searchHotels', 'Search Hotels')}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

// Tours & Activities Page (Viator)
const ToursPage = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [widgetLoaded, setWidgetLoaded] = useState(false);
  
  const { data: settings, isLoading } = useQuery({
    queryKey: ['partnerSettings'],
    queryFn: async () => {
      const res = await axios.get(`${API}/partners/settings`);
      return res.data;
    }
  });

  useEffect(() => {
    if (settings?.viator?.enabled && settings?.viator?.partner_id) {
      // Load Viator widget script
      const existingWidget = document.querySelector('[data-vi-partner-id]');
      if (existingWidget) existingWidget.remove();
      
      const widgetDiv = document.createElement('div');
      widgetDiv.setAttribute('data-vi-partner-id', settings.viator.partner_id);
      widgetDiv.setAttribute('data-vi-widget-ref', settings.viator.widget_ref);
      document.getElementById('viator-widget-container')?.appendChild(widgetDiv);
      
      const script = document.createElement('script');
      script.src = 'https://www.viator.com/orion/partner/widget.js';
      script.async = true;
      script.onload = () => setWidgetLoaded(true);
      document.body.appendChild(script);
      
      return () => {
        script.remove();
        widgetDiv.remove();
      };
    }
  }, [settings]);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!settings?.viator?.enabled) {
    return (
      <div className="min-h-screen pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-3xl font-bold mb-4">{t('partners.notAvailable', 'Service Not Available')}</h1>
          <p className="text-muted-foreground mb-8">{t('partners.checkBack', 'Please check back later')}</p>
          <Button onClick={() => navigate('/')}>{t('common.backToHome', 'Back to Home')}</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-16" data-testid="tours-page">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="max-w-3xl">
            <Badge className="mb-4 bg-white/20 text-white border-white/30">
              <Sparkles className="w-3 h-3 mr-1" />
              {t('partners.tours.badge', 'Powered by Viator')}
            </Badge>
            <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">
              {settings.viator.page_title || t('partners.tours.pageTitle', 'Tours & Activities')}
            </h1>
            <p className="text-xl text-white/90 mb-6">
              {settings.viator.page_subtitle || t('partners.tours.pageSubtitle', 'Discover unforgettable experiences, guided tours, and local adventures at your destination')}
            </p>
            
            {/* Hotel booking CTA */}
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Building2 className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">{t('partners.hotelTip', 'Pro Tip')}</p>
                  <p className="text-sm text-white/80">{t('partners.tours.hotelTip', 'Book your hotel first and explore activities near your stay!')}</p>
                </div>
                <Button variant="secondary" className="bg-white text-purple-600 hover:bg-white/90" onClick={() => navigate('/')}>
                  {t('partners.searchHotels', 'Search Hotels')}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Widget Container */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12">
        <div id="viator-widget-container" className="min-h-[600px]">
          {!widgetLoaded && (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary mr-3" />
              <span className="text-muted-foreground">{t('partners.loadingWidget', 'Loading experiences...')}</span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="bg-secondary/50 py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-semibold mb-4">{t('partners.completeTrip', 'Complete Your Perfect Trip')}</h2>
          <p className="text-muted-foreground mb-6">{t('partners.tours.bottomCta', 'Found amazing activities? Don\'t forget to book your hotel for the best experience!')}</p>
          <div className="flex justify-center gap-4">
            <Button variant="outline" onClick={() => navigate('/car-rental')}>
              <Car className="w-4 h-4 mr-2" />
              {t('partners.cars.title', 'Rent a Car')}
            </Button>
            <Button onClick={() => navigate('/')}>
              <Building2 className="w-4 h-4 mr-2" />
              {t('partners.searchHotels', 'Search Hotels')}
            </Button>
            <Button variant="outline" onClick={() => navigate('/flights')}>
              <Plane className="w-4 h-4 mr-2" />
              {t('partners.flights.title', 'Book a Flight')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Car Rental Page (DiscoverCars)
const CarRentalPage = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [widgetLoaded, setWidgetLoaded] = useState(false);
  
  const { data: settings, isLoading } = useQuery({
    queryKey: ['partnerSettings'],
    queryFn: async () => {
      const res = await axios.get(`${API}/partners/settings`);
      return res.data;
    }
  });

  useEffect(() => {
    if (settings?.discovercars?.enabled) {
      // Load DiscoverCars widget script
      const existingScript = document.getElementById('dchwidget');
      if (existingScript) existingScript.remove();
      
      const script = document.createElement('script');
      script.id = 'dchwidget';
      script.src = 'https://www.discovercars.com/wg.js';
      script.setAttribute('data-dev-env', 'com');
      script.setAttribute('data-location', '');
      script.setAttribute('data-lang', 'en');
      script.setAttribute('data-utm-source', settings.discovercars.utm_source || 'Travelar');
      script.setAttribute('data-utm-medium', settings.discovercars.utm_medium || 'widget');
      script.setAttribute('data-aff-code', settings.discovercars.aff_code || 'a_aid');
      script.setAttribute('data-autocomplete', 'on');
      script.setAttribute('data-style-submit-bg-color', '2563eb'); // Freestays blue
      script.setAttribute('data-style-submit-font-color', 'white');
      script.setAttribute('data-style-form-bg-color', 'f8fafc');
      script.setAttribute('data-style-form-font-color', '1e293b');
      script.setAttribute('data-style-submit-text', t('partners.cars.searchButton', 'Search Cars'));
      script.onload = () => setWidgetLoaded(true);
      
      document.getElementById('discovercars-widget-container')?.appendChild(script);
      
      return () => {
        script.remove();
      };
    }
  }, [settings, t]);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!settings?.discovercars?.enabled) {
    return (
      <div className="min-h-screen pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-3xl font-bold mb-4">{t('partners.notAvailable', 'Service Not Available')}</h1>
          <p className="text-muted-foreground mb-8">{t('partners.checkBack', 'Please check back later')}</p>
          <Button onClick={() => navigate('/')}>{t('common.backToHome', 'Back to Home')}</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-16" data-testid="car-rental-page">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-green-600 via-emerald-500 to-teal-400 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="max-w-3xl">
            <Badge className="mb-4 bg-white/20 text-white border-white/30">
              <Car className="w-3 h-3 mr-1" />
              {t('partners.cars.badge', 'Powered by DiscoverCars')}
            </Badge>
            <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">
              {settings.discovercars.page_title || t('partners.cars.pageTitle', 'Rent a Car')}
            </h1>
            <p className="text-xl text-white/90 mb-6">
              {settings.discovercars.page_subtitle || t('partners.cars.pageSubtitle', 'Explore freely with convenient and affordable car rental options at your destination')}
            </p>
            
            {/* Hotel booking CTA */}
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Building2 className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">{t('partners.hotelTip', 'Pro Tip')}</p>
                  <p className="text-sm text-white/80">{t('partners.cars.hotelTip', 'Book your hotel first and pick up your car nearby!')}</p>
                </div>
                <Button variant="secondary" className="bg-white text-green-600 hover:bg-white/90" onClick={() => navigate('/')}>
                  {t('partners.searchHotels', 'Search Hotels')}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Widget Container */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12">
        <Card className="p-8 border-0 shadow-xl">
          <div id="discovercars-widget-container" className="min-h-[200px]">
            {!widgetLoaded && (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="w-8 h-8 animate-spin text-primary mr-3" />
                <span className="text-muted-foreground">{t('partners.loadingWidget', 'Loading...')}</span>
              </div>
            )}
          </div>
        </Card>
        
        {/* Benefits */}
        <div className="grid md:grid-cols-3 gap-6 mt-12">
          <Card className="p-6 text-center border-0 shadow-md">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold mb-2">{t('partners.cars.benefit1Title', 'Full Insurance')}</h3>
            <p className="text-sm text-muted-foreground">{t('partners.cars.benefit1Desc', 'Drive worry-free with comprehensive coverage options')}</p>
          </Card>
          <Card className="p-6 text-center border-0 shadow-md">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold mb-2">{t('partners.cars.benefit2Title', 'Best Price Guarantee')}</h3>
            <p className="text-sm text-muted-foreground">{t('partners.cars.benefit2Desc', 'Compare prices from top rental companies')}</p>
          </Card>
          <Card className="p-6 text-center border-0 shadow-md">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold mb-2">{t('partners.cars.benefit3Title', 'Free Cancellation')}</h3>
            <p className="text-sm text-muted-foreground">{t('partners.cars.benefit3Desc', 'Cancel or modify your booking anytime')}</p>
          </Card>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="bg-secondary/50 py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-semibold mb-4">{t('partners.completeTrip', 'Complete Your Perfect Trip')}</h2>
          <p className="text-muted-foreground mb-6">{t('partners.cars.bottomCta', 'Found your perfect car? Book your hotel and explore local tours too!')}</p>
          <div className="flex justify-center gap-4">
            <Button variant="outline" onClick={() => navigate('/tours')}>
              <Sparkles className="w-4 h-4 mr-2" />
              {t('partners.tours.title', 'Tours & Activities')}
            </Button>
            <Button onClick={() => navigate('/')}>
              <Building2 className="w-4 h-4 mr-2" />
              {t('partners.searchHotels', 'Search Hotels')}
            </Button>
            <Button variant="outline" onClick={() => navigate('/flights')}>
              <Plane className="w-4 h-4 mr-2" />
              {t('partners.flights.title', 'Book a Flight')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Flights Page (Kiwi.com)
const FlightsPage = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [widgetLoaded, setWidgetLoaded] = useState(false);
  
  const { data: settings, isLoading } = useQuery({
    queryKey: ['partnerSettings'],
    queryFn: async () => {
      const res = await axios.get(`${API}/partners/settings`);
      return res.data;
    }
  });

  useEffect(() => {
    if (settings?.kiwi?.enabled && settings?.kiwi?.affilid) {
      // Create widget holder
      const existingHolder = document.getElementById('widget-holder');
      if (existingHolder) existingHolder.innerHTML = '';
      
      // Load Kiwi widget script
      const existingScript = document.querySelector('[src*="kiwi.com"]');
      if (existingScript) existingScript.remove();
      
      const script = document.createElement('script');
      script.src = 'https://widgets.kiwi.com/scripts/widget-single-iframe.js';
      script.setAttribute('data-currency', settings.kiwi.currency || 'EUR');
      script.setAttribute('data-lang', 'en');
      script.setAttribute('data-affilid', settings.kiwi.affilid);
      script.setAttribute('data-from', settings.kiwi.default_from || 'amsterdam_nl');
      script.setAttribute('data-to', settings.kiwi.default_to || 'london_gb');
      script.onload = () => setWidgetLoaded(true);
      
      document.getElementById('kiwi-widget-container')?.appendChild(script);
      
      return () => {
        script.remove();
      };
    }
  }, [settings]);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!settings?.kiwi?.enabled) {
    return (
      <div className="min-h-screen pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-3xl font-bold mb-4">{t('partners.notAvailable', 'Service Not Available')}</h1>
          <p className="text-muted-foreground mb-8">{t('partners.checkBack', 'Please check back later')}</p>
          <Button onClick={() => navigate('/')}>{t('common.backToHome', 'Back to Home')}</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-16" data-testid="flights-page">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-600 via-cyan-500 to-sky-400 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="max-w-3xl">
            <Badge className="mb-4 bg-white/20 text-white border-white/30">
              <Plane className="w-3 h-3 mr-1" />
              {t('partners.flights.badge', 'Powered by Kiwi.com')}
            </Badge>
            <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">
              {settings.kiwi.page_title || t('partners.flights.pageTitle', 'Book a Flight')}
            </h1>
            <p className="text-xl text-white/90 mb-6">
              {settings.kiwi.page_subtitle || t('partners.flights.pageSubtitle', 'Find the best flight deals to your dream destination with our trusted partner')}
            </p>
            
            {/* Hotel booking CTA */}
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Building2 className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">{t('partners.hotelTip', 'Pro Tip')}</p>
                  <p className="text-sm text-white/80">{t('partners.flights.hotelTip', 'Book your hotel first to plan your perfect arrival!')}</p>
                </div>
                <Button variant="secondary" className="bg-white text-blue-600 hover:bg-white/90" onClick={() => navigate('/')}>
                  {t('partners.searchHotels', 'Search Hotels')}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Widget Container */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12">
        <Card className="p-8 border-0 shadow-xl overflow-hidden">
          <div id="kiwi-widget-container" className="min-h-[500px]">
            <div id="widget-holder"></div>
            {!widgetLoaded && (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-primary mr-3" />
                <span className="text-muted-foreground">{t('partners.loadingWidget', 'Loading flight search...')}</span>
              </div>
            )}
          </div>
        </Card>
        
        {/* Benefits */}
        <div className="grid md:grid-cols-3 gap-6 mt-12">
          <Card className="p-6 text-center border-0 shadow-md">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Globe className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold mb-2">{t('partners.flights.benefit1Title', '500+ Airlines')}</h3>
            <p className="text-sm text-muted-foreground">{t('partners.flights.benefit1Desc', 'Compare flights from hundreds of airlines worldwide')}</p>
          </Card>
          <Card className="p-6 text-center border-0 shadow-md">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold mb-2">{t('partners.flights.benefit2Title', 'Best Price')}</h3>
            <p className="text-sm text-muted-foreground">{t('partners.flights.benefit2Desc', 'Find the cheapest flights with smart search technology')}</p>
          </Card>
          <Card className="p-6 text-center border-0 shadow-md">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold mb-2">{t('partners.flights.benefit3Title', 'Kiwi Guarantee')}</h3>
            <p className="text-sm text-muted-foreground">{t('partners.flights.benefit3Desc', 'Protected bookings with rebooking assistance')}</p>
          </Card>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="bg-secondary/50 py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-semibold mb-4">{t('partners.completeTrip', 'Complete Your Perfect Trip')}</h2>
          <p className="text-muted-foreground mb-6">{t('partners.flights.bottomCta', 'Found your flight? Now book your hotel and plan amazing activities!')}</p>
          <div className="flex justify-center gap-4">
            <Button variant="outline" onClick={() => navigate('/tours')}>
              <Sparkles className="w-4 h-4 mr-2" />
              {t('partners.tours.title', 'Tours & Activities')}
            </Button>
            <Button onClick={() => navigate('/')}>
              <Building2 className="w-4 h-4 mr-2" />
              {t('partners.searchHotels', 'Search Hotels')}
            </Button>
            <Button variant="outline" onClick={() => navigate('/car-rental')}>
              <Car className="w-4 h-4 mr-2" />
              {t('partners.cars.title', 'Rent a Car')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== B2B ORDERS TAB (For Managers) ====================
const B2BOrdersTab = ({ user }) => {
  const { t } = useTranslation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    business_name: '',
    business_address: '',
    business_email: user?.email || '',
    business_phone: '',
    vat_number: '',
    pass_type: 'annual',
    quantity: 1,
    notes: ''
  });

  const PASS_PRICES = {
    one_time: 28.00,
    annual: 99.00
  };

  useEffect(() => {
    fetchMyOrders();
  }, []);

  const fetchMyOrders = async () => {
    try {
      const response = await axios.get(`${API}/b2b/my-orders`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('freestays_token')}` }
      });
      setOrders(response.data.orders || []);
    } catch (error) {
      console.error('Failed to fetch B2B orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await axios.post(`${API}/b2b/orders`, {
        ...formData,
        unit_price: PASS_PRICES[formData.pass_type],
        total_price: PASS_PRICES[formData.pass_type] * formData.quantity
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('freestays_token')}` }
      });
      
      if (response.data.success) {
        toast.success('B2B order submitted successfully! You will receive an invoice by email.');
        setShowOrderForm(false);
        setFormData({
          business_name: '',
          business_address: '',
          business_email: user?.email || '',
          business_phone: '',
          vat_number: '',
          pass_type: 'annual',
          quantity: 1,
          notes: ''
        });
        fetchMyOrders();
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to submit order');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      invoiced: 'bg-blue-100 text-blue-800',
      paid: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return <Badge className={styles[status] || 'bg-gray-100'}>{status}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl font-semibold">B2B Pass Orders</h2>
          <p className="text-muted-foreground">Order passes for your team via invoice</p>
        </div>
        <Dialog open={showOrderForm} onOpenChange={setShowOrderForm}>
          <DialogTrigger asChild>
            <Button className="rounded-full" data-testid="new-b2b-order-btn">
              <Plus className="w-4 h-4 mr-2" />
              New B2B Order
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Request B2B Pass Order</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmitOrder} className="space-y-4">
              <div>
                <Label>Business Name *</Label>
                <Input
                  value={formData.business_name}
                  onChange={(e) => setFormData({...formData, business_name: e.target.value})}
                  placeholder="Your Company Ltd."
                  required
                />
              </div>
              <div>
                <Label>Business Address *</Label>
                <Textarea
                  value={formData.business_address}
                  onChange={(e) => setFormData({...formData, business_address: e.target.value})}
                  placeholder="Street, City, Postal Code, Country"
                  rows={2}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Contact Email *</Label>
                  <Input
                    type="email"
                    value={formData.business_email}
                    onChange={(e) => setFormData({...formData, business_email: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label>Phone *</Label>
                  <Input
                    value={formData.business_phone}
                    onChange={(e) => setFormData({...formData, business_phone: e.target.value})}
                    placeholder="+31 6 1234 5678"
                    required
                  />
                </div>
              </div>
              <div>
                <Label>VAT Number *</Label>
                <Input
                  value={formData.vat_number}
                  onChange={(e) => setFormData({...formData, vat_number: e.target.value})}
                  placeholder="NL123456789B01"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Pass Type</Label>
                  <Select value={formData.pass_type} onValueChange={(v) => setFormData({...formData, pass_type: v})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="one_time">One-Time Pass (€28)</SelectItem>
                      <SelectItem value="annual">Annual Pass (€99)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Quantity</Label>
                  <Input
                    type="number"
                    min="1"
                    value={formData.quantity}
                    onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value) || 1})}
                  />
                </div>
              </div>
              <div className="bg-secondary/50 p-4 rounded-lg">
                <p className="text-sm text-muted-foreground">Estimated Total</p>
                <p className="text-2xl font-bold text-primary">
                  €{(PASS_PRICES[formData.pass_type] * formData.quantity).toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground">ex. VAT • Invoice will be sent to your email</p>
              </div>
              <div>
                <Label>Notes (Optional)</Label>
                <Textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="Any special requirements..."
                  rows={2}
                />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setShowOrderForm(false)}>Cancel</Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Submit Order Request
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map(i => (
            <Card key={i} className="p-6">
              <div className="h-20 skeleton rounded" />
            </Card>
          ))}
        </div>
      ) : orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map(order => (
            <Card key={order.order_id} className="p-6 rounded-2xl">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <Building2 className="w-5 h-5 text-primary" />
                    <h3 className="font-semibold">{order.business_name}</h3>
                    {getStatusBadge(order.status)}
                  </div>
                  <p className="text-sm text-muted-foreground">{order.pass_type} × {order.quantity}</p>
                  {order.invoice_number && (
                    <p className="text-sm text-muted-foreground">Invoice: {order.invoice_number}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary">€{order.total_price?.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">{new Date(order.created_at).toLocaleDateString()}</p>
                </div>
              </div>
              {order.pass_codes && order.pass_codes.length > 0 && (
                <div className="mt-4 pt-4 border-t">
                  <p className="text-sm font-medium mb-2">Pass Codes:</p>
                  <div className="flex flex-wrap gap-2">
                    {order.pass_codes.map((code, i) => (
                      <Badge key={i} variant="outline" className="font-mono">{code}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-16 text-center rounded-3xl border-0 shadow-lg bg-gradient-to-br from-secondary/50 to-background">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Building2 className="w-12 h-12 text-primary/30" />
          </div>
          <h3 className="font-serif text-2xl font-semibold mb-3">No B2B Orders Yet</h3>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            Order passes for your team and receive an invoice for easy business expense tracking.
          </p>
          <Button onClick={() => setShowOrderForm(true)} className="rounded-full px-8 h-12">
            <Plus className="w-5 h-5 mr-2" />
            Create Your First Order
          </Button>
        </Card>
      )}
    </div>
  );
};

// ==================== BOOKING DETAILS DIALOG ====================
const BookingDetailsDialog = ({ booking, open, onOpenChange }) => {
  const { t } = useTranslation();
  
  if (!booking) return null;
  
  const nights = differenceInDays(new Date(booking.check_out), new Date(booking.check_in));
  const isPast = new Date(booking.check_in) < new Date();
  const isUpcoming = new Date(booking.check_in) >= new Date();
  const canRequestCancellation = isUpcoming && booking.status === 'confirmed';
  
  const handlePrint = () => {
    const printContent = `
      <html>
        <head>
          <title>Booking Confirmation - ${booking.hotel_name}</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
            .header { text-align: center; border-bottom: 2px solid #1e3a5f; padding-bottom: 20px; margin-bottom: 30px; }
            .logo { font-size: 28px; font-weight: bold; color: #1e3a5f; }
            .slogan { font-size: 14px; color: #666; margin-top: 5px; }
            .title { font-size: 24px; color: #1e3a5f; margin: 20px 0; }
            .reference { background: #f5f5f5; padding: 15px; border-radius: 8px; text-align: center; margin-bottom: 30px; }
            .reference-code { font-size: 24px; font-weight: bold; letter-spacing: 2px; color: #1e3a5f; }
            .section { margin-bottom: 25px; }
            .section-title { font-size: 16px; font-weight: 600; color: #1e3a5f; margin-bottom: 10px; border-bottom: 1px solid #eee; padding-bottom: 5px; }
            .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f0f0f0; }
            .detail-label { color: #666; }
            .detail-value { font-weight: 500; }
            .total { font-size: 20px; font-weight: bold; color: #059669; }
            .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; color: #666; font-size: 12px; }
            @media print { body { padding: 20px; } }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">Freestays</div>
            <div class="slogan">Commission-free bookings - Your room is FREE!</div>
          </div>
          <div class="title">Booking Confirmation</div>
          <div class="reference">
            <div style="color: #666; font-size: 12px;">Booking Reference</div>
            <div class="reference-code">${booking.booking_id}</div>
            ${booking.sunhotels_booking_id ? `<div style="margin-top: 8px; font-size: 12px; color: #666;">Sunhotels Ref: ${booking.sunhotels_booking_id}</div>` : ''}
          </div>
          
          <div class="section">
            <div class="section-title">Hotel Details</div>
            <div class="detail-row"><span class="detail-label">Hotel</span><span class="detail-value">${booking.hotel_name}</span></div>
            <div class="detail-row"><span class="detail-label">Room Type</span><span class="detail-value">${booking.room_type}</span></div>
            <div class="detail-row"><span class="detail-label">Board Type</span><span class="detail-value">${booking.board_type || 'Room Only'}</span></div>
            <div class="detail-row"><span class="detail-label">Check-in</span><span class="detail-value">${format(new Date(booking.check_in), 'EEEE, MMMM d, yyyy')}</span></div>
            <div class="detail-row"><span class="detail-label">Check-out</span><span class="detail-value">${format(new Date(booking.check_out), 'EEEE, MMMM d, yyyy')}</span></div>
            <div class="detail-row"><span class="detail-label">Duration</span><span class="detail-value">${nights} night${nights !== 1 ? 's' : ''}</span></div>
            <div class="detail-row"><span class="detail-label">Guests</span><span class="detail-value">${booking.adults} Adult${booking.adults !== 1 ? 's' : ''}${booking.children > 0 ? `, ${booking.children} Child${booking.children !== 1 ? 'ren' : ''}` : ''}</span></div>
          </div>
          
          <div class="section">
            <div class="section-title">Guest Details</div>
            <div class="detail-row"><span class="detail-label">Name</span><span class="detail-value">${booking.guest_first_name} ${booking.guest_last_name}</span></div>
            <div class="detail-row"><span class="detail-label">Email</span><span class="detail-value">${booking.guest_email}</span></div>
            <div class="detail-row"><span class="detail-label">Phone</span><span class="detail-value">${booking.guest_phone}</span></div>
          </div>
          
          <div class="section">
            <div class="section-title">Payment Summary</div>
            <div class="detail-row"><span class="detail-label">Total Paid</span><span class="detail-value total">€${booking.final_price?.toFixed(2)}</span></div>
            ${booking.discount_amount > 0 ? `<div class="detail-row"><span class="detail-label">You Saved</span><span class="detail-value" style="color: #059669;">€${booking.discount_amount.toFixed(2)}</span></div>` : ''}
          </div>
          
          ${booking.special_requests ? `
          <div class="section">
            <div class="section-title">Special Requests</div>
            <p>${booking.special_requests}</p>
          </div>
          ` : ''}
          
          <div class="footer">
            <p>Freestays - Van Haersoltelaan 19, Barneveld, Netherlands</p>
            <p>info@freestays.eu | www.freestays.eu</p>
            <p>Thank you for booking with Freestays!</p>
          </div>
        </body>
      </html>
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
  };
  
  const handleRequestCancellation = async () => {
    try {
      const response = await axios.post(`${API}/bookings/${booking.booking_id}/cancellation-request`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('freestays_token')}` }
      });
      toast.success("Cancellation request submitted. We'll contact you shortly.");
      onOpenChange(false);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to submit cancellation request");
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Ticket className="w-5 h-5 text-primary" />
            Booking Details
          </DialogTitle>
          <DialogDescription>
            {isPast ? 'Past stay' : 'Upcoming stay'} at {booking.hotel_name}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Status Banner */}
          <div className={`p-4 rounded-xl flex items-center justify-between ${
            booking.status === 'confirmed' 
              ? 'bg-primary/10 border border-primary/20' 
              : booking.status === 'cancelled'
              ? 'bg-red-50 border border-red-200'
              : 'bg-yellow-50 border border-yellow-200'
          }`}>
            <div className="flex items-center gap-3">
              {booking.status === 'confirmed' ? (
                <CheckCircle className="w-6 h-6 text-primary" />
              ) : booking.status === 'cancelled' ? (
                <XCircle className="w-6 h-6 text-red-500" />
              ) : (
                <Clock className="w-6 h-6 text-yellow-600" />
              )}
              <div>
                <p className="font-semibold capitalize">{booking.status}</p>
                <p className="text-sm text-muted-foreground">Ref: {booking.booking_id}</p>
              </div>
            </div>
            {isUpcoming && (
              <Badge className="bg-accent text-accent-foreground">
                {differenceInDays(new Date(booking.check_in), new Date())} days away
              </Badge>
            )}
          </div>
          
          {/* Hotel Info */}
          <div className="space-y-3">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <Building2 className="w-5 h-5 text-muted-foreground" />
              Hotel Information
            </h3>
            <div className="bg-secondary/50 rounded-xl p-4 space-y-2">
              <p className="font-semibold text-lg">{booking.hotel_name}</p>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Room Type</p>
                  <p className="font-medium">{booking.room_type}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Board Type</p>
                  <p className="font-medium">{booking.board_type || 'Room Only'}</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Dates & Guests */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-secondary/50 rounded-xl p-4">
              <p className="text-muted-foreground text-sm mb-1">Check-in</p>
              <p className="font-semibold">{format(new Date(booking.check_in), 'EEE, MMM d, yyyy')}</p>
            </div>
            <div className="bg-secondary/50 rounded-xl p-4">
              <p className="text-muted-foreground text-sm mb-1">Check-out</p>
              <p className="font-semibold">{format(new Date(booking.check_out), 'EEE, MMM d, yyyy')}</p>
            </div>
            <div className="bg-secondary/50 rounded-xl p-4">
              <p className="text-muted-foreground text-sm mb-1">Duration</p>
              <p className="font-semibold">{nights} Night{nights !== 1 ? 's' : ''}</p>
            </div>
            <div className="bg-secondary/50 rounded-xl p-4">
              <p className="text-muted-foreground text-sm mb-1">Guests</p>
              <p className="font-semibold">
                {booking.adults} Adult{booking.adults !== 1 ? 's' : ''}
                {booking.children > 0 && `, ${booking.children} Child${booking.children !== 1 ? 'ren' : ''}`}
              </p>
            </div>
          </div>
          
          {/* Guest Details */}
          <div className="space-y-3">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <User className="w-5 h-5 text-muted-foreground" />
              Guest Details
            </h3>
            <div className="bg-secondary/50 rounded-xl p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Name</span>
                <span className="font-medium">{booking.guest_first_name} {booking.guest_last_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email</span>
                <span className="font-medium">{booking.guest_email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Phone</span>
                <span className="font-medium">{booking.guest_phone}</span>
              </div>
            </div>
          </div>
          
          {/* Payment Summary */}
          <div className="space-y-3">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-muted-foreground" />
              Payment Summary
            </h3>
            <div className="bg-primary/5 rounded-xl p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Total Paid</span>
                <span className="font-bold text-xl text-primary">€{booking.final_price?.toFixed(2)}</span>
              </div>
              {booking.discount_amount > 0 && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">You Saved</span>
                  <span className="font-semibold text-accent">€{booking.discount_amount.toFixed(2)}</span>
                </div>
              )}
            </div>
          </div>
          
          {/* Special Requests */}
          {booking.special_requests && (
            <div className="space-y-3">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-muted-foreground" />
                Special Requests
              </h3>
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                <p className="text-sm">{booking.special_requests}</p>
              </div>
            </div>
          )}
          
          {/* Sunhotels Reference */}
          {booking.sunhotels_booking_id && (
            <div className="text-sm text-muted-foreground flex items-center gap-2">
              <Info className="w-4 h-4" />
              Sunhotels Reference: {booking.sunhotels_booking_id}
            </div>
          )}
        </div>
        
        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          {canRequestCancellation && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                  <CalendarX className="w-4 h-4 mr-2" />
                  Request Cancellation
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Request Cancellation?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to request cancellation for this booking? Our team will review your request and contact you regarding the cancellation policy and any applicable refunds.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep Booking</AlertDialogCancel>
                  <AlertDialogAction onClick={handleRequestCancellation} className="bg-red-600 hover:bg-red-700">
                    Submit Request
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-2" />
            Print / Download
          </Button>
          {booking.voucher_url && (
            <Button variant="outline" onClick={() => window.open(booking.voucher_url, '_blank')}>
              <FileText className="w-4 h-4 mr-2" />
              View Voucher
            </Button>
          )}
          <Button onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// ==================== DASHBOARD ====================
const DashboardPage = () => {
  const { t } = useTranslation();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tabFromUrl = searchParams.get('tab') || 'bookings';
  const [activeTab, setActiveTab] = useState(tabFromUrl);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Update active tab when URL params change
  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && tab !== activeTab) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const { data: bookingsData, isLoading } = useQuery({
    queryKey: ['bookings'],
    queryFn: async () => {
      const response = await axios.get(`${API}/bookings`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('freestays_token')}` },
        withCredentials: true
      });
      return response.data;
    },
    enabled: !!user
  });

  const { data: favoritesData, isLoading: favoritesLoading, refetch: refetchFavorites } = useQuery({
    queryKey: ['favorites'],
    queryFn: async () => {
      const response = await axios.get(`${API}/favorites`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    },
    enabled: !!user && !!token
  });

  const { data: comparisonsData, isLoading: comparisonsLoading } = useQuery({
    queryKey: ['user-comparisons'],
    queryFn: async () => {
      const response = await axios.get(`${API}/user/price-comparisons`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    },
    enabled: !!user && !!token
  });

  // Travel Credits query
  const { data: creditsData, isLoading: creditsLoading } = useQuery({
    queryKey: ['travel-credits'],
    queryFn: async () => {
      const response = await axios.get(`${API}/user/travel-credits`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    },
    enabled: !!user && !!token
  });

  // Profile Data state
  const [profileData, setProfileData] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    birth_date: '',
    gender: '',
    street: '',
    postal_code: '',
    city: '',
    country: ''
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [passwordData, setPasswordData] = useState({ current: '', new: '', confirm: '' });
  const [changingPassword, setChangingPassword] = useState(false);

  // Load profile data
  useEffect(() => {
    if (user && token && !profileLoaded) {
      axios.get(`${API}/user/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => {
        setProfileData({
          first_name: res.data.first_name || '',
          last_name: res.data.last_name || '',
          phone: res.data.phone || '',
          birth_date: res.data.birth_date || '',
          gender: res.data.gender || '',
          street: res.data.street || '',
          postal_code: res.data.postal_code || '',
          city: res.data.city || '',
          country: res.data.country || ''
        });
        setProfileLoaded(true);
      }).catch(err => console.error('Failed to load profile:', err));
    }
  }, [user, token, profileLoaded]);

  // Save profile function
  const saveProfile = async () => {
    setSavingProfile(true);
    try {
      await axios.put(`${API}/user/profile`, profileData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(t('dashboard.profileSaved', 'Profile saved successfully!'));
    } catch (error) {
      toast.error(t('dashboard.profileSaveError', 'Failed to save profile'));
    } finally {
      setSavingProfile(false);
    }
  };

  const openBookingDetails = (booking) => {
    setSelectedBooking(booking);
    setDetailsOpen(true);
  };

  const removeFavorite = async (hotelId) => {
    try {
      await axios.delete(`${API}/favorites/${hotelId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Removed from favorites");
      refetchFavorites();
    } catch (error) {
      toast.error("Failed to remove from favorites");
    }
  };

  const copyPassCode = () => {
    navigator.clipboard.writeText(user?.pass_code || '');
    toast.success("Pass code copied!");
  };

  // Handle buying extra pass directly (without requiring login redirect)
  const handleBuyExtraPass = async (passType) => {
    try {
      const response = await axios.post(`${API}/payments/purchase-pass`, {
        pass_type: passType,
        user_email: user?.email
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('freestays_token')}` }
      });
      
      if (response.data.url) {
        window.location.href = response.data.url;
      } else {
        toast.error("Failed to create checkout. Please try again.");
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || "Purchase failed. Please try again.");
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center bg-gradient-to-b from-secondary/30 to-background">
        <Card className="p-10 text-center max-w-md rounded-3xl shadow-xl border-0 animate-fadeInUp">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <User className="w-10 h-10 text-primary" />
          </div>
          <h2 className="font-serif text-2xl font-semibold mb-3">Please Sign In</h2>
          <p className="text-muted-foreground mb-8">Sign in to view your bookings and manage your Freestays Pass</p>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="rounded-full px-8 h-12 text-base" data-testid="signin-btn">
                <LogIn className="w-5 h-5 mr-2" />
                Sign In
              </Button>
            </DialogTrigger>
            <AuthDialog />
          </Dialog>
        </Card>
      </div>
    );
  }

  const hasActivePass = user.pass_type === 'one_time' || user.pass_type === 'annual';
  const upcomingBookings = bookingsData?.bookings?.filter(b => new Date(b.check_in) >= new Date()) || [];
  const pastBookings = bookingsData?.bookings?.filter(b => new Date(b.check_in) < new Date()) || [];
  const totalSaved = bookingsData?.bookings?.reduce((acc, b) => acc + (b.discount_amount || 0), 0) || 0;

  return (
    <div className="min-h-screen pt-24 pb-16 bg-gradient-to-b from-secondary/30 to-background" data-testid="dashboard-page">
      <div className="max-w-6xl mx-auto px-4 md:px-8">
        {/* Breadcrumbs */}
        <Breadcrumbs items={[
          { label: t('dashboard.title', 'My Dashboard') }
        ]} />
        
        {/* Hero Profile Section */}
        <div className="relative rounded-3xl bg-gradient-to-r from-primary to-primary/80 p-8 md:p-10 mb-8 overflow-hidden shadow-xl animate-fadeInUp">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative flex flex-col md:flex-row items-start md:items-center gap-6">
            <Avatar className="w-24 h-24 border-4 border-white/30 shadow-xl">
              <AvatarImage src={user.picture} />
              <AvatarFallback className="bg-white text-primary text-3xl font-semibold">
                {user.name?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <h1 className="font-serif text-2xl md:text-3xl font-semibold text-primary-foreground">
                  {t('dashboard.welcome', { name: user.name?.split(' ')[0] })}
                </h1>
                {hasActivePass && (
                  <Badge className="bg-accent text-accent-foreground font-semibold animate-pulse-glow">
                    <Crown className="w-3.5 h-3.5 mr-1" />
                    {user.pass_type === 'annual' ? t('pass.annualPass') : t('pass.oneTimePass')}
                  </Badge>
                )}
              </div>
              <p className="text-primary-foreground/80">{user.email}</p>
            </div>

            {/* Quick Stats */}
            <div className="flex gap-4 md:gap-6">
              <div className="text-center px-4 py-2 bg-white/10 rounded-xl backdrop-blur-sm">
                <p className="text-2xl md:text-3xl font-bold text-primary-foreground">{bookingsData?.bookings?.length || 0}</p>
                <p className="text-xs text-primary-foreground/70">{t('dashboard.myBookings')}</p>
              </div>
              {totalSaved > 0 && (
                <div className="text-center px-4 py-2 bg-accent/30 rounded-xl backdrop-blur-sm">
                  <p className="text-2xl md:text-3xl font-bold text-accent">€{totalSaved.toFixed(0)}</p>
                  <p className="text-xs text-primary-foreground/70">{t('dashboard.totalSaved')}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="animate-fadeInUp stagger-1">
          <TabsList className="mb-8 bg-secondary/50 p-1 rounded-full flex-wrap">
            <TabsTrigger value="bookings" className="rounded-full px-6" data-testid="tab-bookings">
              <Ticket className="w-4 h-4 mr-2" />
              {t('dashboard.myBookings')}
            </TabsTrigger>
            <TabsTrigger value="favorites" className="rounded-full px-6" data-testid="tab-favorites">
              <Heart className="w-4 h-4 mr-2" />
              {t('dashboard.favorites')}
            </TabsTrigger>
            <TabsTrigger value="comparisons" className="rounded-full px-6" data-testid="tab-comparisons">
              <BarChart3 className="w-4 h-4 mr-2" />
              {t('dashboard.myComparisons')}
            </TabsTrigger>
            <TabsTrigger value="passcode" className="rounded-full px-6" data-testid="tab-passcode">
              <Crown className="w-4 h-4 mr-2" />
              {t('dashboard.myPass')}
            </TabsTrigger>
            <TabsTrigger value="credits" className="rounded-full px-6" data-testid="tab-credits">
              <Wallet className="w-4 h-4 mr-2" />
              {t('dashboard.travelCredits', 'Travel Credits')}
            </TabsTrigger>
            <TabsTrigger value="profile" className="rounded-full px-6" data-testid="tab-profile">
              <UserCircle className="w-4 h-4 mr-2" />
              {t('dashboard.personalData', 'Personal Data')}
            </TabsTrigger>
            {(user?.role === 'manager' || user?.role === 'admin' || user?.is_admin || user?.group === 'b2b' || user?.pass_type === 'b2b') && (
              <TabsTrigger value="b2b" className="rounded-full px-6" data-testid="tab-b2b">
                <Building2 className="w-4 h-4 mr-2" />
                B2B Orders
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="bookings">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2].map(i => (
                  <Card key={i} className="p-6 rounded-2xl">
                    <div className="flex gap-4">
                      <div className="w-32 h-24 skeleton rounded-xl" />
                      <div className="flex-1 space-y-3">
                        <div className="h-6 w-48 skeleton rounded" />
                        <div className="h-4 w-32 skeleton rounded" />
                        <div className="h-4 w-64 skeleton rounded" />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : bookingsData?.bookings?.length > 0 ? (
              <div className="space-y-8">
                {/* Trip Statistics Header */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/10 via-accent/10 to-primary/5 dark:from-primary/20 dark:via-accent/15 dark:to-primary/10 p-8 border border-primary/10">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                  <div className="relative z-10">
                    <h2 className="font-serif text-2xl md:text-3xl font-bold mb-2">Your Travel Journey</h2>
                    <p className="text-muted-foreground mb-6">Every stay is a story waiting to be told</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-white/60 dark:bg-card/60 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/50 dark:border-border/50">
                        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                          <Plane className="w-6 h-6 text-primary" />
                        </div>
                        <p className="text-2xl font-bold text-primary">{bookingsData.bookings.length}</p>
                        <p className="text-xs text-muted-foreground">Total Trips</p>
                      </div>
                      <div className="bg-white/60 dark:bg-card/60 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/50 dark:border-border/50">
                        <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-2">
                          <CalendarIcon className="w-6 h-6 text-accent-foreground" />
                        </div>
                        <p className="text-2xl font-bold text-accent-foreground">{upcomingBookings.length}</p>
                        <p className="text-xs text-muted-foreground">Upcoming</p>
                      </div>
                      <div className="bg-white/60 dark:bg-card/60 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/50 dark:border-border/50">
                        <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                          <Euro className="w-6 h-6 text-green-600 dark:text-green-400" />
                        </div>
                        <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                          €{bookingsData.bookings.reduce((acc, b) => acc + (b.discount_amount || 0), 0).toFixed(0)}
                        </p>
                        <p className="text-xs text-muted-foreground">Total Saved</p>
                      </div>
                      <div className="bg-white/60 dark:bg-card/60 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/50 dark:border-border/50">
                        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                          <Clock className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                        </div>
                        <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                          {bookingsData.bookings.reduce((acc, b) => acc + differenceInDays(new Date(b.check_out), new Date(b.check_in)), 0)}
                        </p>
                        <p className="text-xs text-muted-foreground">Nights Booked</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Upcoming Bookings - Premium Design */}
                {upcomingBookings.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="font-serif text-xl md:text-2xl font-semibold flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center shadow-lg">
                          <Sparkles className="w-5 h-5 text-white" />
                        </div>
                        Upcoming Adventures
                      </h2>
                      <Badge className="bg-primary/10 text-primary border-primary/20 px-4 py-1.5 text-sm">
                        {upcomingBookings.length} {upcomingBookings.length === 1 ? 'trip' : 'trips'} ahead
                      </Badge>
                    </div>
                    <div className="space-y-6">
                      {upcomingBookings.map((booking, idx) => {
                        const daysUntil = differenceInDays(new Date(booking.check_in), new Date());
                        const nights = differenceInDays(new Date(booking.check_out), new Date(booking.check_in));
                        return (
                        <Card 
                          key={booking.booking_id} 
                          className="group relative overflow-hidden rounded-3xl border-0 shadow-xl hover:shadow-2xl transition-all duration-500 animate-fadeInUp bg-gradient-to-br from-card to-card/80"
                          style={{ animationDelay: `${idx * 0.1}s` }}
                          data-testid={`booking-${booking.booking_id}`}
                        >
                          {/* Decorative Elements */}
                          <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
                          <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-accent/10 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
                          
                          <div className="relative flex flex-col lg:flex-row">
                            {/* Image/Visual Section */}
                            <div className="lg:w-72 h-56 lg:h-auto relative flex-shrink-0 overflow-hidden">
                              <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/80 to-accent">
                                <div className="absolute inset-0 opacity-20" style={{backgroundImage: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.4"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'}} />
                              </div>
                              <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-6">
                                <div className="text-center">
                                  <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-1.5 mb-4">
                                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                                    <span className="text-sm font-medium">Confirmed</span>
                                  </div>
                                  <div className="text-6xl font-bold mb-1">{daysUntil}</div>
                                  <div className="text-white/80 text-sm">{daysUntil === 1 ? 'day' : 'days'} to go!</div>
                                </div>
                              </div>
                              {/* Corner Badge */}
                              <div className="absolute top-4 left-4">
                                <div className="bg-white/90 backdrop-blur-sm rounded-xl px-3 py-1.5 shadow-lg">
                                  <span className="text-xs font-semibold text-primary">{nights} {nights === 1 ? 'Night' : 'Nights'}</span>
                                </div>
                              </div>
                            </div>
                            
                            {/* Content Section */}
                            <div className="flex-1 p-6 lg:p-8">
                              <div className="flex items-start justify-between mb-5">
                                <div>
                                  <h3 className="font-serif text-xl lg:text-2xl font-bold mb-2 group-hover:text-primary transition-colors">{booking.hotel_name}</h3>
                                  <div className="flex items-center gap-3 text-muted-foreground">
                                    <span className="flex items-center gap-1.5 text-sm">
                                      <Bed className="w-4 h-4" />
                                      {booking.room_type}
                                    </span>
                                    <span className="w-1 h-1 rounded-full bg-muted-foreground/50" />
                                    <span className="flex items-center gap-1.5 text-sm">
                                      <Users className="w-4 h-4" />
                                      {booking.adults} {booking.adults === 1 ? 'Adult' : 'Adults'}{booking.children > 0 ? `, ${booking.children} ${booking.children === 1 ? 'Child' : 'Children'}` : ''}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              
                              {/* Date Timeline */}
                              <div className="relative bg-gradient-to-r from-secondary/80 via-secondary/50 to-secondary/80 dark:from-secondary/50 dark:via-secondary/30 dark:to-secondary/50 rounded-2xl p-5 mb-5">
                                <div className="flex items-center justify-between relative">
                                  <div className="flex-1 text-center">
                                    <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide">Check-in</p>
                                    <p className="text-lg font-bold">{format(new Date(booking.check_in), 'EEE, MMM d')}</p>
                                    <p className="text-xs text-muted-foreground">{format(new Date(booking.check_in), 'yyyy')}</p>
                                  </div>
                                  <div className="flex-shrink-0 px-4">
                                    <div className="w-20 h-0.5 bg-gradient-to-r from-primary/50 via-primary to-primary/50 relative">
                                      <Plane className="w-5 h-5 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-secondary dark:bg-card rounded-full p-0.5" />
                                    </div>
                                  </div>
                                  <div className="flex-1 text-center">
                                    <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide">Check-out</p>
                                    <p className="text-lg font-bold">{format(new Date(booking.check_out), 'EEE, MMM d')}</p>
                                    <p className="text-xs text-muted-foreground">{format(new Date(booking.check_out), 'yyyy')}</p>
                                  </div>
                                </div>
                              </div>

                              {/* Price & Savings */}
                              <div className="flex items-center justify-between pt-5 border-t border-border/50">
                                <div className="flex items-center gap-4">
                                  <div>
                                    <p className="text-xs text-muted-foreground">Total Paid</p>
                                    <p className="text-2xl font-bold text-primary">€{booking.final_price?.toFixed(2)}</p>
                                  </div>
                                  {booking.discount_amount > 0 && (
                                    <div className="bg-green-100 dark:bg-green-900/30 rounded-xl px-3 py-2">
                                      <div className="flex items-center gap-1.5 text-green-600 dark:text-green-400">
                                        <Gift className="w-4 h-4" />
                                        <span className="font-semibold">Saved €{booking.discount_amount.toFixed(2)}</span>
                                      </div>
                                    </div>
                                  )}
                                </div>
                                
                                <div className="flex items-center gap-2">
                                  {/* Reference Info */}
                                  <Popover>
                                    <PopoverTrigger asChild>
                                      <Button size="sm" variant="ghost" className="rounded-full h-9 px-3">
                                        <Info className="w-4 h-4 mr-1" />
                                        Ref
                                      </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-64 p-4" align="end">
                                      <p className="text-sm font-semibold mb-3">Booking References</p>
                                      <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                          <span className="text-muted-foreground">Booking ID:</span>
                                          <span className="font-mono text-xs">{booking.booking_id?.slice(-8)}</span>
                                        </div>
                                        {booking.confirmation_number && (
                                          <div className="flex justify-between">
                                            <span className="text-muted-foreground">Confirmation:</span>
                                            <span className="font-mono text-xs">{booking.confirmation_number}</span>
                                          </div>
                                        )}
                                      </div>
                                    </PopoverContent>
                                  </Popover>
                                  
                                  {/* Share Button */}
                                  <Popover>
                                    <PopoverTrigger asChild>
                                      <Button size="sm" variant="outline" className="rounded-full h-9 px-4">
                                        <Share2 className="w-4 h-4 mr-1.5" />
                                        Share
                                      </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-56 p-2" align="end">
                                      <p className="text-xs text-muted-foreground mb-2 px-2">Share your upcoming trip</p>
                                      <div className="space-y-1">
                                        <button 
                                          onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`I'm going to ${booking.hotel_name} on ${format(new Date(booking.check_in), 'MMM d, yyyy')}! Booked with Freestays - Room was FREE! 🎉`)}`, '_blank')}
                                          className="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
                                        >
                                          <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                                            <MessageCircle className="w-4 h-4 text-white" />
                                          </div>
                                          WhatsApp
                                        </button>
                                        <button 
                                          onClick={() => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(`I'm going to ${booking.hotel_name}! Booked with @Freestays - Room was FREE! 🎉`)}`, '_blank')}
                                          className="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg hover:bg-sky-50 dark:hover:bg-sky-900/20 transition-colors"
                                        >
                                          <div className="w-8 h-8 rounded-full bg-sky-500 flex items-center justify-center">
                                            <Twitter className="w-4 h-4 text-white" />
                                          </div>
                                          Twitter / X
                                        </button>
                                        <button 
                                          onClick={() => {
                                            navigator.clipboard.writeText(`I'm going to ${booking.hotel_name} on ${format(new Date(booking.check_in), 'MMM d, yyyy')}! Booked with Freestays - Room was FREE!`);
                                            toast.success("Copied to clipboard!");
                                          }}
                                          className="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg hover:bg-secondary transition-colors"
                                        >
                                          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                                            <Copy className="w-4 h-4 text-muted-foreground" />
                                          </div>
                                          Copy Text
                                        </button>
                                      </div>
                                    </PopoverContent>
                                  </Popover>
                                  
                                  {/* Details Button */}
                                  <Button 
                                    size="sm" 
                                    className="rounded-full h-9 px-5 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-lg hover:shadow-xl transition-all"
                                    onClick={() => openBookingDetails(booking)}
                                    data-testid={`view-details-${booking.booking_id}`}
                                  >
                                    View Details
                                    <ArrowRight className="w-4 h-4 ml-1.5" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </Card>
                      )})}
                    </div>
                  </div>
                )}

                {/* Past Bookings - Memory Lane Style */}
                {pastBookings.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="font-serif text-xl md:text-2xl font-semibold flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-muted to-muted-foreground/20 rounded-xl flex items-center justify-center">
                          <Clock className="w-5 h-5 text-muted-foreground" />
                        </div>
                        Travel Memories
                      </h2>
                      <span className="text-sm text-muted-foreground">{pastBookings.length} past {pastBookings.length === 1 ? 'trip' : 'trips'}</span>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      {pastBookings.map((booking, idx) => {
                        const nights = differenceInDays(new Date(booking.check_out), new Date(booking.check_in));
                        return (
                        <Card 
                          key={booking.booking_id} 
                          className="group relative overflow-hidden rounded-2xl border border-border/50 hover:border-primary/30 hover:shadow-lg transition-all duration-300 cursor-pointer animate-fadeInUp"
                          style={{ animationDelay: `${idx * 0.05}s` }}
                          data-testid={`booking-past-${booking.booking_id}`}
                          onClick={() => openBookingDetails(booking)}
                        >
                          <div className="absolute inset-0 bg-gradient-to-br from-secondary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                          <div className="relative p-5">
                            <div className="flex items-start gap-4">
                              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                                <Building2 className="w-7 h-7 text-primary/60" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-lg truncate group-hover:text-primary transition-colors">{booking.hotel_name}</h3>
                                <p className="text-sm text-muted-foreground mt-0.5">
                                  {format(new Date(booking.check_in), 'MMM d')} - {format(new Date(booking.check_out), 'MMM d, yyyy')}
                                </p>
                                <div className="flex items-center gap-2 mt-3">
                                  <Badge variant="secondary" className="text-xs">
                                    {nights} {nights === 1 ? 'night' : 'nights'}
                                  </Badge>
                                  {booking.discount_amount > 0 && (
                                    <Badge className="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-xs border-0">
                                      Saved €{booking.discount_amount.toFixed(0)}
                                    </Badge>
                                  )}
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-lg">€{booking.final_price?.toFixed(0)}</p>
                                <div className="mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <ArrowRight className="w-5 h-5 text-primary" />
                                </div>
                              </div>
                            </div>
                          </div>
                        </Card>
                      )})}
                    </div>
                  </div>
                )}

                {/* Book Another Trip CTA */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary via-primary to-accent p-8 text-white">
                  <div className="absolute inset-0 opacity-10" style={{backgroundImage: 'url("data:image/svg+xml,%3Csvg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"%3E%3Cpath d="M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 60c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z" fill="%23ffffff" fill-opacity="1" fill-rule="evenodd"/%3E%3C/svg%3E")'}} />
                  <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div>
                      <h3 className="text-2xl font-bold mb-2">Ready for your next adventure?</h3>
                      <p className="text-white/80">Discover amazing hotels with FREE rooms waiting for you</p>
                    </div>
                    <Button 
                      onClick={() => navigate('/')} 
                      className="bg-white text-primary hover:bg-white/90 rounded-full px-8 h-12 font-semibold shadow-lg hover:shadow-xl transition-all"
                    >
                      <Search className="w-5 h-5 mr-2" />
                      Find Your Next Stay
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              /* Empty State - Inspiring Design */
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/5 via-accent/5 to-primary/10 p-12 text-center">
                <div className="absolute inset-0 overflow-hidden">
                  <div className="absolute top-10 left-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl" />
                  <div className="absolute bottom-10 right-10 w-40 h-40 bg-accent/10 rounded-full blur-3xl" />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
                </div>
                <div className="relative z-10">
                  <div className="w-28 h-28 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl">
                    <Plane className="w-14 h-14 text-white" />
                  </div>
                  <h3 className="font-serif text-3xl font-bold mb-4">Your Journey Begins Here</h3>
                  <p className="text-muted-foreground text-lg mb-8 max-w-lg mx-auto">
                    Imagine waking up in a beautiful hotel room that cost you nothing. 
                    With Freestays, your room is FREE — you only pay for meals.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Button 
                      onClick={() => navigate('/')} 
                      className="rounded-full px-8 h-14 text-lg bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-xl hover:shadow-2xl transition-all" 
                      data-testid="find-hotels-btn"
                    >
                      <Search className="w-5 h-5 mr-2" />
                      Explore Hotels
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => navigate('/about')} 
                      className="rounded-full px-8 h-14 text-lg border-2"
                    >
                      <Info className="w-5 h-5 mr-2" />
                      How It Works
                    </Button>
                  </div>
                  <div className="mt-10 flex items-center justify-center gap-8 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span>450,000+ Hotels</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span>Room is FREE</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span>Instant Booking</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          {/* Favorites Tab */}
          <TabsContent value="favorites">
            {favoritesLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                  <Card key={i} className="rounded-2xl overflow-hidden">
                    <div className="h-48 skeleton" />
                    <div className="p-5 space-y-3">
                      <div className="h-5 w-3/4 skeleton rounded" />
                      <div className="h-4 w-1/2 skeleton rounded" />
                    </div>
                  </Card>
                ))}
              </div>
            ) : favoritesData?.favorites?.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {favoritesData.favorites.map((fav, idx) => (
                  <Card 
                    key={fav.hotel_id} 
                    className="rounded-2xl overflow-hidden shadow-lg border-0 group card-hover animate-fadeInUp"
                    style={{ animationDelay: `${idx * 0.1}s` }}
                    data-testid={`favorite-${fav.hotel_id}`}
                  >
                    <div className="relative h-48 overflow-hidden">
                      <img 
                        src={fav.image_url || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400'} 
                        alt={fav.hotel_name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                      
                      {/* Remove button */}
                      <button
                        onClick={() => removeFavorite(fav.hotel_id)}
                        className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/90 flex items-center justify-center text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-lg"
                        data-testid={`remove-fav-${fav.hotel_id}`}
                      >
                        <Heart className="w-5 h-5 fill-current" />
                      </button>

                      {/* Star Rating */}
                      {fav.star_rating && (
                        <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full flex items-center gap-0.5">
                          {Array.from({ length: Math.floor(fav.star_rating) }).map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          ))}
                        </div>
                      )}

                      {/* Price Badge */}
                      {fav.min_price && (
                        <div className="absolute bottom-3 right-3 bg-primary text-primary-foreground px-3 py-1 rounded-full text-sm font-semibold">
                          From €{fav.min_price?.toFixed(0)}
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      <h3 className="font-semibold text-lg line-clamp-1 mb-1">{fav.hotel_name}</h3>
                      <p className="text-sm text-muted-foreground flex items-center gap-1 mb-4">
                        <MapPin className="w-3.5 h-3.5" />
                        {fav.location}
                      </p>
                      <Button 
                        className="w-full rounded-full"
                        onClick={() => navigate(`/hotel/${fav.hotel_id}?adults=2&children=0`)}
                      >
                        View Hotel
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-16 text-center rounded-3xl border-0 shadow-lg bg-gradient-to-br from-secondary/50 to-background">
                <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Heart className="w-12 h-12 text-red-300" />
                </div>
                <h3 className="font-serif text-2xl font-semibold mb-3">No favorites yet</h3>
                <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                  Click the heart icon on any hotel to save it to your favorites!
                </p>
                <Button onClick={() => navigate('/search')} className="rounded-full px-8 h-12">
                  <Search className="w-5 h-5 mr-2" />
                  Explore Hotels
                </Button>
              </Card>
            )}
          </TabsContent>

          {/* My Price Comparisons Tab */}
          <TabsContent value="comparisons">
            {comparisonsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <Card key={i} className="p-6 rounded-2xl">
                    <div className="flex gap-4">
                      <div className="w-16 h-16 skeleton rounded-xl" />
                      <div className="flex-1 space-y-3">
                        <div className="h-6 w-48 skeleton rounded" />
                        <div className="h-4 w-32 skeleton rounded" />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : comparisonsData?.comparisons?.length > 0 ? (
              <div className="space-y-4">
                {comparisonsData.comparisons.map((comparison, idx) => (
                  <Card 
                    key={comparison.comparison_id} 
                    className="p-0 rounded-2xl overflow-hidden shadow-lg border-0 card-hover animate-fadeInUp cursor-pointer"
                    style={{ animationDelay: `${idx * 0.1}s` }}
                    onClick={() => {
                      // Navigate to search with these parameters
                      navigate(`/search?destination=${encodeURIComponent(comparison.destination)}&destinationId=${comparison.destination_id}&checkIn=${comparison.check_in}&checkOut=${comparison.check_out}&adults=${comparison.adults || 2}&children=${comparison.children || 0}`);
                    }}
                    data-testid={`comparison-${comparison.comparison_id}`}
                  >
                    <div className="flex flex-col md:flex-row">
                      {/* Icon Section */}
                      <div className="md:w-24 h-24 md:h-auto bg-gradient-to-br from-primary/20 to-accent/10 flex items-center justify-center flex-shrink-0">
                        <BarChart3 className="w-10 h-10 text-primary/50" />
                      </div>
                      
                      {/* Content Section */}
                      <div className="flex-1 p-6">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-serif text-lg font-semibold mb-1 flex items-center gap-2">
                              <MapPin className="w-4 h-4 text-primary" />
                              {comparison.destination}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {comparison.check_in} → {comparison.check_out} • {comparison.guests}
                            </p>
                          </div>
                          {comparison.total_savings > 0 && (
                            <Badge className="bg-accent/20 text-accent-foreground font-semibold">
                              Save €{comparison.total_savings?.toFixed(0)}
                            </Badge>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-muted-foreground">
                            {comparison.hotels_count} {t('search.results', 'hotels found').replace('{{count}}', '')}
                          </span>
                          <span className="text-primary font-medium">
                            {comparison.hotels_with_savings} {t('dashboard.hotelsSaved', '{{count}} hotels with savings').replace('{{count}}', '')}
                          </span>
                          <span className="text-xs text-muted-foreground ml-auto">
                            {t('dashboard.searchedOn')}: {new Date(comparison.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      
                      {/* Arrow */}
                      <div className="hidden md:flex items-center px-4">
                        <ArrowRight className="w-5 h-5 text-muted-foreground" />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-16 text-center rounded-3xl border-0 shadow-lg bg-gradient-to-br from-secondary/50 to-background">
                <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <BarChart3 className="w-12 h-12 text-primary/30" />
                </div>
                <h3 className="font-serif text-2xl font-semibold mb-3">{t('dashboard.noComparisons')}</h3>
                <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                  {t('dashboard.noComparisonsDesc')}
                </p>
                <Button onClick={() => navigate('/')} className="rounded-full px-8 h-12">
                  <Search className="w-5 h-5 mr-2" />
                  {t('dashboard.searchHotels')}
                </Button>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="passcode">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Pass Card */}
              <Card className={`p-8 rounded-3xl border-0 shadow-xl overflow-hidden relative ${hasActivePass ? 'bg-gradient-to-br from-primary to-primary/90' : 'bg-card'}`}>
                {hasActivePass && (
                  <>
                    <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-accent/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
                  </>
                )}
                
                <div className="relative">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 ${hasActivePass ? 'bg-white/20' : 'bg-secondary'}`}>
                    {hasActivePass ? (
                      <Crown className="w-8 h-8 text-primary-foreground" />
                    ) : (
                      <Tag className="w-8 h-8 text-muted-foreground" />
                    )}
                  </div>
                  
                  <h2 className={`font-serif text-2xl font-semibold mb-2 ${hasActivePass ? 'text-primary-foreground' : ''}`}>
                    {hasActivePass ? 'Your Freestays Pass' : 'Get Freestays Pass'}
                  </h2>
                  <p className={`mb-6 ${hasActivePass ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                    {hasActivePass 
                      ? 'Your room is FREE on every booking!'
                      : 'Unlock free rooms and exclusive savings'}
                  </p>

                  {hasActivePass && (
                    <>
                      <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 mb-6">
                        <p className="text-sm text-primary-foreground/70 mb-2">Your Pass Code</p>
                        <p className="font-mono text-3xl font-bold tracking-wider text-primary-foreground mb-4" data-testid="user-passcode">
                          {user.pass_code}
                        </p>
                        <Button 
                          variant="secondary" 
                          onClick={copyPassCode} 
                          className="rounded-full bg-white/20 hover:bg-white/30 text-primary-foreground border-0"
                          data-testid="copy-passcode"
                        >
                          <Copy className="w-4 h-4 mr-2" />
                          Copy Code
                        </Button>
                      </div>

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-primary-foreground/70">Pass Type</span>
                        <Badge className="bg-accent text-accent-foreground">
                          {user.pass_type === 'annual' ? 'Annual Pass' : 'One-Time Pass'}
                        </Badge>
                      </div>
                      {user.pass_type === 'annual' && user.pass_expires_at && (
                        <div className="flex items-center justify-between text-sm mt-3">
                          <span className="text-primary-foreground/70">Valid Until</span>
                          <span className="text-primary-foreground font-medium">
                            {format(new Date(user.pass_expires_at), 'MMM d, yyyy')}
                          </span>
                        </div>
                      )}
                    </>
                  )}

                  {/* Buy Extra Pass Section - for users with active pass */}
                  {hasActivePass && (
                    <div className="mt-6 pt-6 border-t border-white/20">
                      <p className="text-sm text-primary-foreground/70 mb-3">Want to buy a pass for someone else?</p>
                      <div className="space-y-3">
                        <Card 
                          className="p-4 border-2 border-white/30 hover:border-white cursor-pointer transition-all rounded-xl group bg-white/10"
                          onClick={() => handleBuyExtraPass('one_time')}
                          data-testid="buy-extra-onetime"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-semibold text-primary-foreground group-hover:text-white transition-colors">One-Time Pass</p>
                              <p className="text-xs text-primary-foreground/60">FREE room on next booking</p>
                            </div>
                            <span className="text-xl font-bold text-primary-foreground">€35</span>
                          </div>
                        </Card>
                        <Card 
                          className="p-4 border-2 border-accent hover:border-accent/80 cursor-pointer transition-all rounded-xl group bg-accent/20"
                          onClick={() => handleBuyExtraPass('annual')}
                          data-testid="buy-extra-annual"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-semibold text-accent-foreground group-hover:text-white transition-colors">Annual Pass</p>
                              <p className="text-xs text-primary-foreground/60">Unlimited FREE rooms for 1 year</p>
                            </div>
                            <span className="text-xl font-bold text-accent-foreground">€129</span>
                          </div>
                        </Card>
                      </div>
                    </div>
                  )}

                  {!hasActivePass && (
                    <div className="space-y-4">
                      <Card 
                        className="p-5 border-2 hover:border-primary cursor-pointer transition-all rounded-2xl group"
                        onClick={() => handleBuyExtraPass('one_time')}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold group-hover:text-primary transition-colors">One-Time Pass</p>
                            <p className="text-sm text-muted-foreground">FREE room on your next booking</p>
                          </div>
                          <span className="text-2xl font-bold text-primary">€35</span>
                        </div>
                      </Card>
                      <Card 
                        className="p-5 border-2 border-primary bg-primary/5 cursor-pointer transition-all rounded-2xl group"
                        onClick={() => handleBuyExtraPass('annual')}
                      >
                        <div className="absolute top-2 right-2">
                          <Badge className="bg-accent text-accent-foreground text-xs">BEST VALUE</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-primary">Annual Pass</p>
                            <p className="text-sm text-muted-foreground">Unlimited FREE rooms for 1 year</p>
                          </div>
                          <span className="text-2xl font-bold text-primary">€129</span>
                        </div>
                      </Card>
                    </div>
                  )}
                </div>
              </Card>

              {/* Referral Card */}
              <Card className="p-8 rounded-3xl border-0 shadow-xl bg-gradient-to-br from-primary/5 to-accent/5">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center">
                    <Gift className="w-6 h-6 text-accent-foreground" />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-semibold">Refer Friends & Earn</h3>
                    <p className="text-sm text-muted-foreground">Share your code and help friends save.</p>
                    <p className="text-sm text-muted-foreground">At your next booking, booking costs (€15) will be covered</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="p-4 bg-white rounded-2xl border shadow-sm">
                    <p className="text-xs text-muted-foreground mb-1">Your Referral Code</p>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-mono font-bold text-primary tracking-wider">{user?.referral_code || 'Loading...'}</span>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => {
                          navigator.clipboard.writeText(user?.referral_code || '');
                          toast.success("Referral code copied!");
                        }}
                      >
                        <Copy className="w-4 h-4 mr-1" />
                        Copy
                      </Button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-4 bg-white rounded-xl text-center">
                      <p className="text-2xl font-bold text-primary">{user?.referral_count || 0}</p>
                      <p className="text-xs text-muted-foreground">Friends Referred</p>
                    </div>
                    <div className="p-4 bg-white rounded-xl text-center">
                      <p className="text-2xl font-bold text-accent">€15</p>
                      <p className="text-xs text-muted-foreground">Per Referral</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      className="flex-1 rounded-full"
                      onClick={() => {
                        const text = `Join Freestays and get €15 off your first booking! Use my code: ${user?.referral_code}. Your room is FREE - you only pay for meals! 🏨✨`;
                        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
                      }}
                    >
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Share on WhatsApp
                    </Button>
                    <Button 
                      variant="outline"
                      className="rounded-full"
                      onClick={() => {
                        const text = `Join Freestays and get €15 off! Use my referral code: ${user?.referral_code}`;
                        navigator.clipboard.writeText(text);
                        toast.success("Share message copied!");
                      }}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>

              {/* Personal Data Summary Card */}
              <Card className="p-6 rounded-3xl border-0 shadow-xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                      <UserCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h3 className="font-serif text-lg font-semibold">{t('dashboard.personalData', 'Personal Data')}</h3>
                  </div>
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={() => setActiveTab('profile')}
                    className="text-primary"
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    {t('common.edit', 'Edit')}
                  </Button>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">{t('checkout.name', 'Name')}:</span>
                    <span className="font-medium">
                      {profileData.first_name || profileData.last_name 
                        ? `${profileData.first_name} ${profileData.last_name}`.trim() 
                        : <span className="text-muted-foreground italic">{t('dashboard.notSet', 'Not set')}</span>}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">{t('checkout.email', 'Email')}:</span>
                    <span className="font-medium">{user?.email || '-'}</span>
                    {user?.email_verified ? (
                      <Badge variant="outline" className="text-green-600 border-green-300 text-xs">
                        <Check className="w-3 h-3 mr-1" />
                        {t('dashboard.verified', 'Verified')}
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-orange-600 border-orange-300 text-xs">
                        <AlertTriangle className="w-3 h-3 mr-1" />
                        {t('dashboard.notVerified', 'Not verified')}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">{t('checkout.phone', 'Phone')}:</span>
                    <span className="font-medium">
                      {profileData.phone || <span className="text-muted-foreground italic">{t('dashboard.notSet', 'Not set')}</span>}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">{t('dashboard.address', 'Address')}:</span>
                    <span className="font-medium">
                      {profileData.city || profileData.country 
                        ? `${profileData.city}${profileData.city && profileData.country ? ', ' : ''}${profileData.country}`.trim() 
                        : <span className="text-muted-foreground italic">{t('dashboard.notSet', 'Not set')}</span>}
                    </span>
                  </div>
                </div>
                
                {(!profileData.first_name || !profileData.phone) && (
                  <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-800">
                    <p className="text-sm text-amber-800 dark:text-amber-200 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      {t('dashboard.completeProfile', 'Complete your profile for faster checkout!')}
                    </p>
                  </div>
                )}
              </Card>

              {/* Benefits Card */}
              <Card className="p-8 rounded-3xl border-0 shadow-xl">
                <h3 className="font-serif text-xl font-semibold mb-6">Get your Freestays Benefits With the</h3>
                <p className="text-sm text-muted-foreground mb-6 -mt-4">€35 One-Time Pass or €129 Annual Pass</p>
                <div className="space-y-4">
                  <div className="flex items-start gap-4 p-4 bg-accent/10 rounded-2xl">
                    <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center flex-shrink-0">
                      <Gift className="w-5 h-5 text-accent-foreground" />
                    </div>
                    <div>
                      <p className="font-semibold">Room = FREE</p>
                      <p className="text-sm text-muted-foreground">We give our commission back to you — that's your room price!</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 p-4 bg-secondary/50 rounded-2xl">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Percent className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold">No Booking Fee</p>
                      <p className="text-sm text-muted-foreground">Skip the €15 booking fee with your pass</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 p-4 bg-secondary/50 rounded-2xl">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold">450,000+ Hotels</p>
                      <p className="text-sm text-muted-foreground">Access to hotels worldwide with no commission</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 p-4 bg-secondary/50 rounded-2xl">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Shield className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold">Best Price Guarantee</p>
                      <p className="text-sm text-muted-foreground">Hotels save 30% vs Booking.com — we pass it to you</p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Travel Credits Tab */}
          <TabsContent value="credits">
            <div className="space-y-6">
              {/* Credits Balance Card */}
              <Card className="rounded-3xl border-0 shadow-xl overflow-hidden">
                <div className="bg-gradient-to-r from-primary to-blue-600 p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white/80 text-sm">{t('dashboard.availableCredits', 'Available Travel Credits')}</p>
                      <p className="text-4xl font-bold mt-1">
                        €{creditsData?.available_credits?.toFixed(2) || '0.00'}
                      </p>
                    </div>
                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
                      <Wallet className="w-8 h-8" />
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-white/20 flex justify-between text-sm">
                    <div>
                      <p className="text-white/60">{t('dashboard.totalEarned', 'Total Earned')}</p>
                      <p className="font-semibold">€{creditsData?.total_credits?.toFixed(2) || '0.00'}</p>
                    </div>
                    <div>
                      <p className="text-white/60">{t('dashboard.used', 'Used')}</p>
                      <p className="font-semibold">€{creditsData?.credits_used?.toFixed(2) || '0.00'}</p>
                    </div>
                    <div>
                      <p className="text-white/60">{t('dashboard.maxCredits', 'Max Credits')}</p>
                      <p className="font-semibold">€{creditsData?.max_credits?.toFixed(2) || '64.50'}</p>
                    </div>
                  </div>
                </div>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
                        creditsData?.tier === 'Diamond' ? 'bg-cyan-100' :
                        creditsData?.tier === 'Elite' ? 'bg-yellow-100' :
                        creditsData?.tier === 'Insider' ? 'bg-slate-100' :
                        creditsData?.tier === 'Explorer' ? 'bg-amber-100' : 'bg-gray-100'
                      }`}>
                        {creditsData?.tier === 'Diamond' ? '💎' :
                         creditsData?.tier === 'Elite' ? '🥇' :
                         creditsData?.tier === 'Insider' ? '🥈' :
                         creditsData?.tier === 'Explorer' ? '🥉' : '⭐'}
                      </div>
                      <div>
                        <p className="font-bold">{creditsData?.tier || 'Starter'} {t('dashboard.tier', 'Tier')}</p>
                        <p className="text-sm text-muted-foreground">{creditsData?.tier_percent || 5}% {t('dashboard.feedback', 'feedback per tier')}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">{t('dashboard.referralCount', 'Referrals')}</p>
                      <p className="text-2xl font-bold text-primary">{creditsData?.referral_count || 0}</p>
                    </div>
                  </div>
                  
                  {!creditsData?.has_annual_pass && (
                    <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-xl p-4 mb-4">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-medium text-amber-800 dark:text-amber-200">{t('dashboard.annualPassRequired', 'Annual Pass Required')}</p>
                          <p className="text-sm text-amber-700 dark:text-amber-300">{t('dashboard.annualPassRequiredDesc', 'Upgrade to Annual Pass to earn travel credits from referrals.')}</p>
                          <Button size="sm" className="mt-2" onClick={() => navigate('/?upgrade=annual')}>
                            {t('dashboard.upgradeNow', 'Upgrade Now')}
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  <Separator className="my-4" />
                  
                  <div>
                    <h4 className="font-semibold mb-3">{t('dashboard.useCreditsFor', 'Use Your Credits For')}</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex items-center gap-2 p-3 bg-secondary/50 rounded-xl">
                        <UtensilsCrossed className="w-5 h-5 text-primary" />
                        <span className="text-sm">{t('dashboard.foodBeverage', 'Food & Beverage')}</span>
                      </div>
                      <div className="flex items-center gap-2 p-3 bg-secondary/50 rounded-xl">
                        <ArrowUpCircle className="w-5 h-5 text-primary" />
                        <span className="text-sm">{t('dashboard.roomUpgrades', 'Room Upgrades')}</span>
                      </div>
                      <div className="flex items-center gap-2 p-3 bg-secondary/50 rounded-xl">
                        <Ticket className="w-5 h-5 text-primary" />
                        <span className="text-sm">{t('dashboard.futureBookings', 'Future Bookings')}</span>
                      </div>
                      <div className="flex items-center gap-2 p-3 bg-secondary/50 rounded-xl">
                        <Sparkles className="w-5 h-5 text-primary" />
                        <span className="text-sm">{t('dashboard.specialServices', 'Special Services')}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Credits History */}
              <Card className="rounded-3xl border-0 shadow-xl">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <History className="w-5 h-5" />
                    {t('dashboard.creditsHistory', 'Credits History')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {creditsData?.history?.length > 0 ? (
                    <div className="space-y-3">
                      {creditsData.history.map((entry, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-secondary/30 rounded-xl">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              entry.amount > 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                            }`}>
                              {entry.amount > 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                            </div>
                            <div>
                              <p className="font-medium">
                                {entry.source === 'referral' ? t('dashboard.referralCredit', 'Referral Credit') : t('dashboard.creditUsed', 'Credit Used')}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {entry.tier && `${entry.tier} • `}
                                {new Date(entry.timestamp).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <p className={`font-bold ${entry.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {entry.amount > 0 ? '+' : ''}€{Math.abs(entry.amount).toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Wallet className="w-12 h-12 mx-auto mb-3 opacity-30" />
                      <p>{t('dashboard.noCreditsYet', 'No credits yet')}</p>
                      <p className="text-sm">{t('dashboard.startReferring', 'Start referring friends to earn travel credits!')}</p>
                      <Button className="mt-4" onClick={() => navigate('/refer-a-friend')}>
                        {t('dashboard.referFriends', 'Refer Friends')}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Personal Data Tab */}
          <TabsContent value="profile">
            <Card className="p-6 rounded-2xl">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <UserCircle className="w-6 h-6 text-primary" />
                  {t('dashboard.personalData', 'Personal Data')}
                </h3>
                {!user?.email_verified && (
                  <Badge variant="outline" className="text-orange-600 border-orange-300">
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    {t('dashboard.emailNotVerified', 'Email not verified')}
                  </Badge>
                )}
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                {/* Personal Information */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-lg border-b pb-2">{t('dashboard.personalInfo', 'Personal Information')}</h4>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="first_name">{t('checkout.firstName', 'First Name')}</Label>
                      <Input
                        id="first_name"
                        value={profileData.first_name}
                        onChange={(e) => setProfileData(prev => ({ ...prev, first_name: e.target.value }))}
                        placeholder={t('checkout.firstName', 'First Name')}
                        data-testid="profile-first-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="last_name">{t('checkout.lastName', 'Last Name')}</Label>
                      <Input
                        id="last_name"
                        value={profileData.last_name}
                        onChange={(e) => setProfileData(prev => ({ ...prev, last_name: e.target.value }))}
                        placeholder={t('checkout.lastName', 'Last Name')}
                        data-testid="profile-last-name"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="email">{t('checkout.email', 'Email')}</Label>
                    <Input
                      id="email"
                      value={user?.email || ''}
                      disabled
                      className="bg-secondary/50"
                    />
                  </div>

                  <div>
                    <Label htmlFor="phone">{t('checkout.phone', 'Phone Number')}</Label>
                    <Input
                      id="phone"
                      value={profileData.phone}
                      onChange={(e) => setProfileData(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="+31 6 12345678"
                      data-testid="profile-phone"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="birth_date">{t('dashboard.birthDate', 'Birth Date')}</Label>
                      <Input
                        id="birth_date"
                        type="date"
                        value={profileData.birth_date}
                        onChange={(e) => setProfileData(prev => ({ ...prev, birth_date: e.target.value }))}
                        data-testid="profile-birth-date"
                      />
                    </div>
                    <div>
                      <Label htmlFor="gender">{t('dashboard.gender', 'Gender')}</Label>
                      <Select value={profileData.gender} onValueChange={(val) => setProfileData(prev => ({ ...prev, gender: val }))}>
                        <SelectTrigger data-testid="profile-gender">
                          <SelectValue placeholder={t('dashboard.selectGender', 'Select gender')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">{t('dashboard.male', 'Male')}</SelectItem>
                          <SelectItem value="female">{t('dashboard.female', 'Female')}</SelectItem>
                          <SelectItem value="other">{t('dashboard.other', 'Other')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Address Information */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-lg border-b pb-2">{t('dashboard.addressInfo', 'Address Information')}</h4>
                  
                  <div>
                    <Label htmlFor="street">{t('dashboard.street', 'Street & Number')}</Label>
                    <Input
                      id="street"
                      value={profileData.street}
                      onChange={(e) => setProfileData(prev => ({ ...prev, street: e.target.value }))}
                      placeholder={t('dashboard.streetPlaceholder', 'Main Street 123')}
                      data-testid="profile-street"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="postal_code">{t('dashboard.postalCode', 'Postal Code')}</Label>
                      <Input
                        id="postal_code"
                        value={profileData.postal_code}
                        onChange={(e) => setProfileData(prev => ({ ...prev, postal_code: e.target.value }))}
                        placeholder="1234 AB"
                        data-testid="profile-postal-code"
                      />
                    </div>
                    <div>
                      <Label htmlFor="city">{t('dashboard.city', 'City')}</Label>
                      <Input
                        id="city"
                        value={profileData.city}
                        onChange={(e) => setProfileData(prev => ({ ...prev, city: e.target.value }))}
                        placeholder={t('dashboard.cityPlaceholder', 'Amsterdam')}
                        data-testid="profile-city"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="country">{t('dashboard.country', 'Country')}</Label>
                    <Input
                      id="country"
                      value={profileData.country}
                      onChange={(e) => setProfileData(prev => ({ ...prev, country: e.target.value }))}
                      placeholder={t('dashboard.countryPlaceholder', 'Netherlands')}
                      data-testid="profile-country"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <Button onClick={saveProfile} disabled={savingProfile} data-testid="save-profile-btn">
                  {savingProfile ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t('common.saving', 'Saving...')}
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      {t('dashboard.saveProfile', 'Save Profile')}
                    </>
                  )}
                </Button>
              </div>
            </Card>
            
            {/* Change Password Card */}
            <Card className="p-6 rounded-2xl mt-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Lock className="w-6 h-6 text-primary" />
                  {t('dashboard.changePassword', 'Change Password')}
                </h3>
              </div>
              
              <div className="max-w-md space-y-4">
                <div>
                  <Label htmlFor="current_password">{t('dashboard.currentPassword', 'Current Password')}</Label>
                  <Input
                    id="current_password"
                    type="password"
                    value={passwordData?.current || ''}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, current: e.target.value }))}
                    placeholder="••••••••"
                    data-testid="current-password"
                  />
                </div>
                
                <div>
                  <Label htmlFor="new_password">{t('dashboard.newPassword', 'New Password')}</Label>
                  <Input
                    id="new_password"
                    type="password"
                    value={passwordData?.new || ''}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, new: e.target.value }))}
                    placeholder="••••••••"
                    data-testid="new-password"
                  />
                  <p className="text-xs text-muted-foreground mt-1">{t('dashboard.passwordRequirements', 'Minimum 8 characters')}</p>
                </div>
                
                <div>
                  <Label htmlFor="confirm_password">{t('dashboard.confirmPassword', 'Confirm New Password')}</Label>
                  <Input
                    id="confirm_password"
                    type="password"
                    value={passwordData?.confirm || ''}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, confirm: e.target.value }))}
                    placeholder="••••••••"
                    data-testid="confirm-password"
                  />
                </div>
                
                <Button 
                  onClick={async () => {
                    if (!passwordData?.current || !passwordData?.new || !passwordData?.confirm) {
                      toast.error(t('dashboard.fillAllFields', 'Please fill in all password fields'));
                      return;
                    }
                    if (passwordData.new !== passwordData.confirm) {
                      toast.error(t('dashboard.passwordsDontMatch', 'New passwords do not match'));
                      return;
                    }
                    if (passwordData.new.length < 8) {
                      toast.error(t('dashboard.passwordTooShort', 'Password must be at least 8 characters'));
                      return;
                    }
                    
                    try {
                      setChangingPassword(true);
                      const response = await axios.post(`${API}/auth/change-password`, {
                        current_password: passwordData.current,
                        new_password: passwordData.new
                      }, {
                        headers: { Authorization: `Bearer ${token}` }
                      });
                      
                      if (response.data.success) {
                        toast.success(t('dashboard.passwordChanged', 'Password changed successfully'));
                        setPasswordData({ current: '', new: '', confirm: '' });
                      }
                    } catch (error) {
                      toast.error(error.response?.data?.detail || t('dashboard.passwordChangeFailed', 'Failed to change password'));
                    } finally {
                      setChangingPassword(false);
                    }
                  }}
                  disabled={changingPassword}
                  data-testid="change-password-btn"
                >
                  {changingPassword ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t('common.saving', 'Saving...')}
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 mr-2" />
                      {t('dashboard.updatePassword', 'Update Password')}
                    </>
                  )}
                </Button>
              </div>
            </Card>
          </TabsContent>

          {/* B2B Orders Tab - For Managers */}
          {(user?.role === 'manager' || user?.role === 'admin' || user?.is_admin) && (
            <TabsContent value="b2b">
              <B2BOrdersTab user={user} />
            </TabsContent>
          )}
        </Tabs>
      </div>
      
      {/* Booking Details Dialog */}
      <BookingDetailsDialog 
        booking={selectedBooking} 
        open={detailsOpen} 
        onOpenChange={setDetailsOpen} 
      />
    </div>
  );
};

// ==================== ABOUT PAGE REMOVED ====================
// Dead code removed - using imported AboutPage from @/pages/AboutPage instead
// Original code: ~147 lines (local AboutPage component)
// Removal date: January 2026

// ==================== REFER A FRIEND PAGE REMOVED ====================
// Dead code removed - using imported ReferFriendPage from @/pages/ReferFriendPage instead
// Original code: ~218 lines (local ReferFriendPage component)
// Removal date: January 2026

// ==================== CONTACT PAGE REMOVED ====================
// Dead code removed - using imported ContactPage from @/pages/ContactPage instead
// Original code: ~207 lines (local ContactPage component)
// Removal date: December 2025

// ==================== WHO WE ARE PAGE REMOVED ====================
// Dead code removed - using imported WhoWeArePage from @/pages/WhoWeArePage instead
// Original code: ~208 lines (local WhoWeArePage component)
// Removal date: December 2025

// ==================== ADMIN PAGES ====================

// Admin Login Page
const AdminLoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.post(`${API}/admin/login`, { email, password });
      
      if (response.data.success) {
        localStorage.setItem('admin_token', response.data.token);
        localStorage.setItem('admin_email', response.data.email);
        toast.success('Admin login successful!');
        navigate('/admin/dashboard');
      }
    } catch (error) {
      toast.error('Invalid admin credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-secondary/5 px-4" data-testid="admin-login-page">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 p-2 shadow-sm border">
            <img 
              src="/assets/logo.png" 
              alt="Freestays" 
              className="h-full w-auto object-contain"
            />
          </div>
          <CardTitle className="font-serif text-2xl">Admin Login</CardTitle>
          <CardDescription>Enter your admin credentials to access the dashboard</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Label htmlFor="admin-email">Email</Label>
              <Input
                id="admin-email"
                type="email"
                placeholder="admin@freestays.eu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                data-testid="admin-email-input"
              />
            </div>
            <div>
              <Label htmlFor="admin-password">Password</Label>
              <Input
                id="admin-password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                data-testid="admin-password-input"
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading} data-testid="admin-login-btn">
              {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Lock className="w-4 h-4 mr-2" />}
              {loading ? 'Logging in...' : 'Login to Admin Panel'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

// ==================== APP ====================

// Email Verification Reminder Banner
const EmailVerificationReminder = () => {
  const { user } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  const [resending, setResending] = useState(false);
  
  // Don't show if no user, already verified, or dismissed this session
  if (!user || user.email_verified || dismissed) return null;
  
  const handleResendVerification = async () => {
    setResending(true);
    try {
      const token = localStorage.getItem('freestays_token');
      await axios.post(`${API}/auth/resend-verification`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Verification email sent! Please check your inbox.');
    } catch (error) {
      toast.error('Failed to send verification email. Please try again.');
    } finally {
      setResending(false);
    }
  };
  
  return (
    <div className="bg-amber-50 dark:bg-amber-900/30 border-b border-amber-200 dark:border-amber-800" data-testid="email-verification-banner">
      <div className="max-w-7xl mx-auto px-4 py-2">
        <div className="flex items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-2 text-amber-800 dark:text-amber-200">
            <Mail className="w-4 h-4 flex-shrink-0" />
            <span>
              Please verify your email address to unlock all features.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-800 text-xs px-3 h-7"
              onClick={handleResendVerification}
              disabled={resending}
            >
              {resending ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <Send className="w-3 h-3 mr-1" />}
              Resend Email
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="w-6 h-6 text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-800"
              onClick={() => setDismissed(true)}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Wrapper for ReferFriendPage to pass user from App.js's internal useAuth
const ReferFriendPageWrapper = () => {
  const { user } = useAuth();
  return <ReferFriendPage user={user} />;
};

// CMS Protected Route - redirects to login if not authenticated
const CMSProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useCMS();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/cms/login');
    }
  }, [isAuthenticated, loading, navigate]);
  
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  return isAuthenticated ? children : null;
};

// CMS App Wrapper with its own routes
const CMSApp = () => {
  return (
    <CMSProvider>
      <Routes>
        <Route path="login" element={<CMSLogin />} />
        <Route path="/*" element={
          <CMSProtectedRoute>
            <CMSLayout />
          </CMSProtectedRoute>
        }>
          <Route path="dashboard" element={<CMSDashboard />} />
          <Route path="users" element={<CMSUsers />} />
          <Route path="users/:userId" element={<CMSUserDetail />} />
          <Route path="passes" element={<CMSPasses />} />
          <Route path="payments" element={<CMSPayments />} />
          <Route path="b2b" element={<CMSB2B />} />
          <Route path="reports" element={<CMSReports />} />
          <Route path="audit-logs" element={<CMSAuditLogs />} />
          <Route path="admins" element={<CMSAdmins />} />
          <Route path="popup" element={<CMSPopupSettings apiUrl={BACKEND_URL} />} />
          {/* Phase 2 Routes */}
          <Route path="fraud-rules" element={<CMSFraudRules />} />
          <Route path="alerts" element={<CMSAlerts />} />
          <Route path="analytics" element={<CMSAnalytics />} />
          <Route path="security" element={<CMSSecurity />} />
          <Route path="" element={<CMSDashboard />} />
        </Route>
      </Routes>
    </CMSProvider>
  );
};

function AppRouter() {
  const location = useLocation();
  
  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);
  
  if (location.hash?.includes('session_id=')) {
    return <AuthCallback />;
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/search" element={<SearchPage />} />
      <Route path="/last-minute" element={<LastMinutePage />} />
      <Route path="/tours" element={<ToursPage />} />
      <Route path="/car-rental" element={<CarRentalPage />} />
      <Route path="/flights" element={<FlightsPage />} />
      <Route path="/hotel/:hotelId" element={<HotelDetailPage />} />
      <Route path="/booking/new" element={<BookingPage />} />
      <Route path="/booking/success" element={<BookingSuccessPage />} />
      <Route path="/pass/success" element={<PassSuccessPage />} />
      {/* CheckoutPage removed - dead code, using Stripe Hosted Checkout instead */}
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/how-it-works" element={<HowItWorksPage />} />
      <Route path="/who-we-are" element={<WhoWeArePage />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/refer-a-friend" element={<ReferFriendPageWrapper />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/survey" element={<SurveyPage />} />
      {/* News/Blog Routes */}
      <Route path="/news" element={<NewsListPage />} />
      <Route path="/news/:slug" element={<NewsArticlePage />} />
      <Route path="/blog" element={<BlogListPage />} />
      <Route path="/blog/:slug" element={<BlogArticlePage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin" element={<AdminLoginPage />} />
      <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
      {/* Partner Offer Pages (Sovendus) */}
      <Route path="/offers/:pageId/:lang" element={<PartnerOfferPage />} />
      <Route path="/offers/:pageId" element={<PartnerOfferPage />} />
      {/* CMS Routes - Separate admin panel for user/pass/payment management */}
      <Route path="/cms/*" element={<CMSApp />} />
    </Routes>
  );
}

// Layout wrapper to conditionally show Header based on route
const AppLayout = () => {
  const location = useLocation();
  const isCMSRoute = location.pathname.startsWith('/cms');
  const isAdminRoute = location.pathname.startsWith('/admin');
  
  // Welcome popup state - show only on first visit to homepage
  const [showWelcomePopup, setShowWelcomePopup] = useState(() => {
    // Don't show on CMS or admin routes
    if (typeof window !== 'undefined') {
      const lastSeen = localStorage.getItem('welcomePopupSeen');
      // Show if never seen or seen more than 24 hours ago
      if (!lastSeen) return true;
      const hoursSinceLastSeen = (Date.now() - parseInt(lastSeen)) / (1000 * 60 * 60);
      return hoursSinceLastSeen > 24;
    }
    return false;
  });
  
  // Only show welcome popup on main site, not CMS/admin
  const shouldShowWelcome = showWelcomePopup && !isCMSRoute && !isAdminRoute && location.pathname === '/';
  
  return (
    <div className="App min-h-screen bg-background text-foreground transition-colors duration-300">
      {shouldShowWelcome && (
        <WelcomePopup 
          onClose={() => setShowWelcomePopup(false)} 
          apiUrl={BACKEND_URL}
        />
      )}
      {!isCMSRoute && <Header />}
      {!isCMSRoute && <EmailVerificationReminder />}
      <AppRouter />
      {!isCMSRoute && <InstallAppPrompt />}
      {!isCMSRoute && <CookieConsent />}
      <Toaster position="top-center" richColors />
    </div>
  );
};

function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <PWAInstallProvider>
              <BrowserRouter>
                <AppLayout />
              </BrowserRouter>
            </PWAInstallProvider>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;
