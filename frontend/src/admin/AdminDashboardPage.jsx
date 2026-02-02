/**
 * Admin Dashboard Page
 * Extracted from monolithic App.js for better maintainability
 */

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { format, addDays, differenceInDays } from "date-fns";
import { toast } from "sonner";
import { useTranslation } from 'react-i18next';
import { languages } from '../i18n';

// News Management Component
import NewsManagement from './NewsManagement';

// AI Blog Management Component
import AIBlogManagement from './AIBlogManagement';

// Drag and Drop
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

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

// CMS Components
import { CMSPopupSettings } from "@/cms";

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
  AlertTriangle, Upload, RotateCcw, ArrowUpCircle, KeyRound, Baby, ChevronsLeft, ChevronsRight, LayoutDashboard,
  Newspaper, Bot
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Helper to safely extract error message from API responses (handles Pydantic validation errors)
const getErrorMessage = (error, fallback = 'An error occurred') => {
  try {
    const detail = error?.response?.data?.detail;
    if (typeof detail === 'string') return String(detail);
    if (Array.isArray(detail)) {
      return detail.map(e => {
        if (typeof e === 'string') return e;
        if (e && typeof e.msg === 'string') return e.msg;
        return String(fallback);
      }).join(', ');
    }
    return String(fallback);
  } catch (e) {
    return String(fallback);
  }
};

// Safe toast wrapper to ensure we never pass objects to toast
const safeToast = {
  error: (msg) => toast.error(typeof msg === 'string' ? msg : 'An error occurred'),
  success: (msg) => toast.success(typeof msg === 'string' ? msg : 'Success'),
  info: (msg) => toast.info(typeof msg === 'string' ? msg : 'Info'),
};

// Helper to convert filter values for API (skip 'all' values)
const getFilterParam = (value) => value === 'all' ? '' : value;

// Sortable Destination Item Component (for drag and drop)
const SortableDestinationItem = ({ id, dest, index, updateDestination, removeDestination, handleDestImageUpload, uploadingDestImage, t }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-start gap-4 p-4 border rounded-lg bg-card"
    >
      {/* Drag Handle */}
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab hover:bg-secondary/50 p-1 rounded mt-2"
      >
        <GripVertical className="w-5 h-5 text-muted-foreground" />
      </div>

      {/* Image */}
      <div className="relative w-24 h-16 flex-shrink-0">
        {dest.image ? (
          <img 
            src={dest.image} 
            alt={dest.name} 
            className="w-full h-full object-cover rounded"
          />
        ) : (
          <div className="w-full h-full bg-secondary rounded flex items-center justify-center">
            <ImageIcon className="w-6 h-6 text-muted-foreground" />
          </div>
        )}
        <label className="absolute bottom-1 right-1 cursor-pointer">
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleDestImageUpload(e, index)}
            disabled={uploadingDestImage}
          />
          <div className="bg-background/80 hover:bg-background p-1 rounded">
            {uploadingDestImage === index ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Camera className="w-3 h-3" />
            )}
          </div>
        </label>
      </div>

      {/* Details */}
      <div className="flex-1 space-y-2">
        <div className="flex gap-2">
          <Input
            placeholder="City name"
            value={dest.name}
            onChange={(e) => updateDestination(index, 'name', e.target.value)}
            className="flex-1"
          />
          <Input
            placeholder="Country"
            value={dest.country}
            onChange={(e) => updateDestination(index, 'country', e.target.value)}
            className="w-32"
          />
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="# Hotels (e.g. 150+)"
            value={dest.hotels}
            onChange={(e) => updateDestination(index, 'hotels', e.target.value)}
            className="flex-1"
          />
          <Input
            placeholder="Destination ID"
            value={dest.destination_id}
            onChange={(e) => updateDestination(index, 'destination_id', e.target.value)}
            className="flex-1"
          />
        </div>
      </div>

      {/* Remove Button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => removeDestination(index)}
        className="text-destructive hover:text-destructive hover:bg-destructive/10"
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  );
};

const AdminDashboardPage = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  
  // Helper to safely extract error message from API responses (handles Pydantic validation errors)
  const getErrorMessage = (error, fallback = 'An error occurred') => {
    try {
      const detail = error?.response?.data?.detail;
      if (typeof detail === 'string') return String(detail);
      if (Array.isArray(detail)) {
        return detail.map(e => {
          if (typeof e === 'string') return e;
          if (e && typeof e.msg === 'string') return e.msg;
          return String(fallback);
        }).join(', ');
      }
      return String(fallback);
    } catch (e) {
      return String(fallback);
    }
  };
  
  // Safe toast wrapper to ensure we never pass objects to toast
  const safeToast = {
    error: (msg) => toast.error(typeof msg === 'string' ? msg : 'An error occurred'),
    success: (msg) => toast.success(typeof msg === 'string' ? msg : 'Success'),
    info: (msg) => toast.info(typeof msg === 'string' ? msg : 'Info'),
  };
  
  const [settings, setSettings] = useState(null);
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [bookingsFilter, setBookingsFilter] = useState('all');
  const [bookingSearch, setBookingSearch] = useState('');
  const [updatingBookingStatus, setUpdatingBookingStatus] = useState(null);
  const [deletingBooking, setDeletingBooking] = useState(null);
  const [sendingPaymentReminder, setSendingPaymentReminder] = useState(null);
  const [users, setUsers] = useState([]);
  const [passCodes, setPassCodes] = useState([]);
  const [passCodeStats, setPassCodeStats] = useState({ active: 0, used: 0 });
  const [passCodeSearch, setPassCodeSearch] = useState('');
  const [testimonials, setTestimonials] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [referralStats, setReferralStats] = useState(null);
  const [contactSettings, setContactSettings] = useState({
    contact_page_title: 'Get in Touch',
    contact_page_subtitle: 'Have questions? We\'re here to help. Reach out to our team and we\'ll get back to you as soon as possible.',
    contact_email: 'hello@freestays.eu',
    contact_email_note: 'We respond within 24 hours',
    contact_phone: '+31 (0) 123 456 789',
    contact_phone_hours: 'Mon-Fri, 9:00 - 17:00 CET',
    contact_company_name: 'Euro Hotel Cards GmbH',
    contact_address: 'Barneveld, Netherlands',
    contact_support_text: 'Our booking support team is available around the clock for urgent travel assistance.'
  });
  
  // Last Minute Display Settings (with Save button)
  const [lastMinuteDisplaySettings, setLastMinuteDisplaySettings] = useState({
    count: 6,
    badge_text: '',
    title: '',
    subtitle: ''
  });
  const [savingLastMinuteSettings, setSavingLastMinuteSettings] = useState(false);
  
  // Partner Affiliates Settings
  const [partnerSettings, setPartnerSettings] = useState({
    section_enabled: true,
    section_title: '',
    section_subtitle: '',
    viator_enabled: true,
    viator_partner_id: '',
    viator_widget_ref: '',
    viator_page_title: '',
    viator_page_subtitle: '',
    discovercars_enabled: true,
    discovercars_aff_code: '',
    discovercars_utm_source: '',
    discovercars_utm_medium: '',
    discovercars_page_title: '',
    discovercars_page_subtitle: '',
    kiwi_enabled: true,
    kiwi_affilid: '',
    kiwi_default_from: '',
    kiwi_default_to: '',
    kiwi_currency: 'EUR',
    kiwi_page_title: '',
    kiwi_page_subtitle: ''
  });
  const [loadingPartnerSettings, setLoadingPartnerSettings] = useState(false);
  const [savingPartnerSettings, setSavingPartnerSettings] = useState(false);
  
  const [activeTab, setActiveTab] = useState('overview');
  const [generateQuantity, setGenerateQuantity] = useState(1);
  const [generateType, setGenerateType] = useState('one_time');
  const [b2bPrice, setB2bPrice] = useState(0);
  const [b2bCustomerName, setB2bCustomerName] = useState('');
  const [generateGroup, setGenerateGroup] = useState('users');
  const [validateCode, setValidateCode] = useState('');
  const [validationResult, setValidationResult] = useState(null);
  // Filter states for pass codes
  const [filterPassType, setFilterPassType] = useState('all');
  const [filterGroup, setFilterGroup] = useState('all');
  const [filterExpired, setFilterExpired] = useState('all');
  
  // User management state
  const [showEditUserDialog, setShowEditUserDialog] = useState(false);
  const [showDeleteUserDialog, setShowDeleteUserDialog] = useState(false);
  const [showCreateUserDialog, setShowCreateUserDialog] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);
  const [editUserForm, setEditUserForm] = useState({ name: '', email: '', pass_type: 'free', referral_discount: 0, travel_credits: 0, group: 'users' });
  const [createUserForm, setCreateUserForm] = useState({ name: '', email: '', password: '', pass_type: 'free', email_verified: false, newsletter_subscribed: false });
  const [showResetPasswordDialog, setShowResetPasswordDialog] = useState(false);
  const [userToResetPassword, setUserToResetPassword] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [resettingPassword, setResettingPassword] = useState(false);
  
  // Price comparisons state
  const [priceComparisons, setPriceComparisons] = useState([]);
  const [selectedComparison, setSelectedComparison] = useState(null);
  const [showComparisonDetail, setShowComparisonDetail] = useState(false);
  const [marketingEmails, setMarketingEmails] = useState('');
  const [followUpStats, setFollowUpStats] = useState({ pending_follow_ups: 0, sent_follow_ups: 0, total_with_email: 0 });
  const [sendingFollowUps, setSendingFollowUps] = useState(false);
  const [cacheStats, setCacheStats] = useState(null);
  const [clearingCache, setClearingCache] = useState(false);
  const [dbSyncStatus, setDbSyncStatus] = useState(null);
  const [syncingDb, setSyncingDb] = useState(false);
  const [syncResults, setSyncResults] = useState(null);
  const [autoSyncSettings, setAutoSyncSettings] = useState(null);
  const [triggeringAutoSync, setTriggeringAutoSync] = useState(false);
  const [testingSunhotels, setTestingSunhotels] = useState(false);
  const [testingMysql, setTestingMysql] = useState(false);
  const [sunhotelsTestResult, setSunhotelsTestResult] = useState(null);
  const [mysqlTestResult, setMysqlTestResult] = useState(null);
  const [showSyncSettings, setShowSyncSettings] = useState(false);
  
  // PWA Analytics state
  const [pwaAnalytics, setPwaAnalytics] = useState(null);
  const [pwaUpdates, setPwaUpdates] = useState([]);
  const [loadingPwaAnalytics, setLoadingPwaAnalytics] = useState(false);
  const [pushingUpdate, setPushingUpdate] = useState(false);
  const [updateMessage, setUpdateMessage] = useState('A new version of Freestays is available! Please refresh the app to get the latest features.');
  
  // Transfer Settings state
  const [transferSettings, setTransferSettings] = useState({
    enabled: true,
    markup_percentage: 5.0,
    show_on_hotel_page: true,
    show_in_checkout: true
  });
  const [transferBookings, setTransferBookings] = useState([]);
  const [loadingTransferSettings, setLoadingTransferSettings] = useState(false);
  const [savingTransferSettings, setSavingTransferSettings] = useState(false);
  
  // Translations state
  const [translationsLanguages, setTranslationsLanguages] = useState([]);
  const [selectedTranslationLang, setSelectedTranslationLang] = useState('nl');
  const [translations, setTranslations] = useState({});
  const [originalTranslations, setOriginalTranslations] = useState({});
  const [missingTranslations, setMissingTranslations] = useState({});
  const [loadingTranslations, setLoadingTranslations] = useState(false);
  const [savingTranslations, setSavingTranslations] = useState(false);
  const [autoTranslating, setAutoTranslating] = useState(false);
  const [translationSearch, setTranslationSearch] = useState('');
  const [translationFilter, setTranslationFilter] = useState('all'); // all, missing, translated
  const [translationsChanged, setTranslationsChanged] = useState(false);
  // Use ref to track pending changes reliably (React state batching can lose rapid updates)
  const pendingTranslationChanges = useRef({});
  const [reloadingFrontend, setReloadingFrontend] = useState(false);
  const [seedingDefaults, setSeedingDefaults] = useState(false);
  
  // Partner Pages state (Sovendus)
  const [partnerPages, setPartnerPages] = useState([]);
  const [selectedPartnerPage, setSelectedPartnerPage] = useState(null);
  const [selectedPartnerLang, setSelectedPartnerLang] = useState('en');
  const [loadingPartnerPages, setLoadingPartnerPages] = useState(false);
  const [savingPartnerPage, setSavingPartnerPage] = useState(false);
  const [partnerPageForm, setPartnerPageForm] = useState({
    enabled: true,
    banner_image: '',
    title: '',
    description: '',
    price: '',
    original_price: '',
    stripe_link: '',
    cta_text: ''
  });
  const [creatingPartnerPage, setCreatingPartnerPage] = useState(false);
  const [newPartnerPageName, setNewPartnerPageName] = useState('');
  const [newPartnerPageId, setNewPartnerPageId] = useState('');
  
  // Import Users Results state
  const [importResultsOpen, setImportResultsOpen] = useState(false);
  const [importResults, setImportResults] = useState(null);
  const [sendingWelcomeEmails, setSendingWelcomeEmails] = useState(false);
  
  // Advanced Import state
  const [advancedImportType, setAdvancedImportType] = useState('regular');
  const [advancedImportFile, setAdvancedImportFile] = useState(null);
  const [advancedImportSendEmails, setAdvancedImportSendEmails] = useState(false);
  const [advancedImportLoading, setAdvancedImportLoading] = useState(false);
  
  // Media Library state
  const [mediaFolders, setMediaFolders] = useState([]);
  const [mediaImages, setMediaImages] = useState([]);
  const [selectedMediaFolder, setSelectedMediaFolder] = useState('');
  const [loadingMedia, setLoadingMedia] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [imagePickerCallback, setImagePickerCallback] = useState(null);
  
  // After Sale state
  const [afterSaleRecords, setAfterSaleRecords] = useState([]);
  const [afterSaleStats, setAfterSaleStats] = useState({ total: 0, pending: 0, contacted: 0, resolved: 0 });
  const [afterSaleTemplates, setAfterSaleTemplates] = useState({
    no_payment: '',
    stop_payment: '',
    not_interested: '',
    new_offers: '',
    auto_send: false
  });
  const [loadingAfterSale, setLoadingAfterSale] = useState(false);
  const [savingAfterSaleTemplates, setSavingAfterSaleTemplates] = useState(false);
  const [sendingAfterSaleEmail, setSendingAfterSaleEmail] = useState(null);
  const [afterSaleLang, setAfterSaleLang] = useState('en');
  const [afterSaleAllTemplates, setAfterSaleAllTemplates] = useState({});
  const [showAfterSaleLinkDialog, setShowAfterSaleLinkDialog] = useState(false);
  const [afterSaleLinkTarget, setAfterSaleLinkTarget] = useState(null);
  const [afterSaleLinkUrl, setAfterSaleLinkUrl] = useState('');
  const [afterSaleLinkText, setAfterSaleLinkText] = useState('');
  const [showAfterSaleMediaPicker, setShowAfterSaleMediaPicker] = useState(false);
  const [afterSaleMediaTarget, setAfterSaleMediaTarget] = useState(null);
  
  // Generic Media Picker for global use (News, etc.)
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [mediaPickerCallback, setMediaPickerCallback] = useState(null);
  
  // Email Templates state (multi-language)
  const [emailTemplatesLang, setEmailTemplatesLang] = useState('en');
  const [welcomeEmailTemplate, setWelcomeEmailTemplate] = useState({
    subject: 'Welcome to Freestays - Your Account is Ready',
    body: ''
  });
  const [savingWelcomeTemplate, setSavingWelcomeTemplate] = useState(false);
  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const [linkDialogTarget, setLinkDialogTarget] = useState(null);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');
  
  // Email Forwarding state
  const [emailForwardingStatus, setEmailForwardingStatus] = useState(null);
  const [forwardedVouchers, setForwardedVouchers] = useState([]);
  const [loadingEmailForwarding, setLoadingEmailForwarding] = useState(false);
  const [triggeringForwarding, setTriggeringForwarding] = useState(false);
  
  // Referral Tiers Management state
  const [referralTiers, setReferralTiers] = useState([
    { name: "Starter", min: 0, max: 1, feedbackPercent: 5, annualCredit: 6.45, oneTimeCredit: 1.75, reward: "5% Travel Credit", emoji: "⭐", perks: [] },
    { name: "Explorer", min: 2, max: 4, feedbackPercent: 10, annualCredit: 12.90, oneTimeCredit: 3.50, reward: "10% Travel Credit", emoji: "🥉", perks: ["earlyAccess"] },
    { name: "Insider", min: 5, max: 9, feedbackPercent: 20, annualCredit: 25.80, oneTimeCredit: 7.00, reward: "20% Travel Credit", emoji: "🥈", perks: ["earlyAccess", "priorityAvailability", "fbAdvantage"] },
    { name: "Elite", min: 10, max: 19, feedbackPercent: 35, annualCredit: 45.15, oneTimeCredit: 12.25, reward: "35% Travel Credit", emoji: "🥇", perks: ["earlyAccess", "priorityAvailability", "fbAdvantage", "upgrades", "premiumSupport"] },
    { name: "Diamond", min: 20, max: 999, feedbackPercent: 50, annualCredit: 64.50, oneTimeCredit: 17.50, reward: "50% Travel Credit (MAX)", emoji: "💎", perks: ["earlyAccess", "priorityAvailability", "fbAdvantage", "upgrades", "premiumSupport", "lifetimeStatus", "vipInventory", "betaAccess"] }
  ]);
  const [savingTiers, setSavingTiers] = useState(false);
  
  // Check-in Reminders state
  const [checkinReminderStatus, setCheckinReminderStatus] = useState(null);
  const [upcomingCheckins, setUpcomingCheckins] = useState([]);
  const [loadingCheckinReminders, setLoadingCheckinReminders] = useState(false);
  const [triggeringReminders, setTriggeringReminders] = useState(false);
  
  // Guest Feedback & Surveys state
  const [feedbackList, setFeedbackList] = useState([]);
  const [feedbackStats, setFeedbackStats] = useState(null);
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const [feedbackFilter, setFeedbackFilter] = useState('all');
  const [updatingFeedbackStatus, setUpdatingFeedbackStatus] = useState(null);
  
  // Newsletter state
  const [newsletterSubscribers, setNewsletterSubscribers] = useState([]);
  const [subscribedUsers, setSubscribedUsers] = useState([]);

  // Destinations state
  const [destinations, setDestinations] = useState([]);
  const [destinationsCount, setDestinationsCount] = useState(4);
  const [loadingDestinations, setLoadingDestinations] = useState(false);
  const [savingDestinations, setSavingDestinations] = useState(false);
  const [newDestination, setNewDestination] = useState({ name: '', country: '', image: '', hotels: '', destination_id: '' });
  const [uploadingDestImage, setUploadingDestImage] = useState(false);
  
  // Footer Settings state
  const [footerSettings, setFooterSettings] = useState({
    column1_tagline: '',
    column1_company: '',
    column2_title: 'Quick Links',
    column2_links: [
      { label: 'About Us', url: '/who-we-are' },
      { label: 'Refer a Friend', url: '/refer-a-friend' },
      { label: 'Contact', url: '/contact' }
    ],
    column3_title: 'Legal',
    column3_links: [
      { label: 'Privacy Policy', url: '/about' },
      { label: 'Terms of Service', url: '/about' }
    ],
    column4_title: 'Connect',
    social_links: [
      { type: 'website', url: 'https://freestays.eu' },
      { type: 'email', url: 'mailto:hello@freestays.eu' }
    ],
    copyright: '© {{year}} Freestays. All rights reserved.'
  });
  const [savingFooter, setSavingFooter] = useState(false);
  
  // Drag and drop sensors for destinations
  const dndSensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const [newsletterLogs, setNewsletterLogs] = useState([]);
  const [loadingNewsletter, setLoadingNewsletter] = useState(false);
  const [newsletterSubject, setNewsletterSubject] = useState('');
  const [newsletterContent, setNewsletterContent] = useState('');
  const [newsletterImageUrl, setNewsletterImageUrl] = useState('');
  const [uploadingNewsletterImage, setUploadingNewsletterImage] = useState(false);
  const [sendingNewsletter, setSendingNewsletter] = useState(false);
  const [includeLastMinute, setIncludeLastMinute] = useState(true);
  
  // Credentials state (saved only on button click, not on every keystroke)
  const [credentials, setCredentials] = useState({
    stripe_test_secret_key: '',
    stripe_test_publishable_key: '',
    stripe_live_secret_key: '',
    stripe_live_publishable_key: '',
    smtp_password: '',
    admin_password: '',
    webhook_secret: '',
    webhook_secret_2: ''
  });
  const [credentialsChanged, setCredentialsChanged] = useState(false);
  const [savingCredentials, setSavingCredentials] = useState(false);
  
  // Last Minute b2c=1 state
  const [lastMinuteFetched, setLastMinuteFetched] = useState([]);
  const [lastMinuteStored, setLastMinuteStored] = useState([]);
  const [fetchingLastMinute, setFetchingLastMinute] = useState(false);
  const [savingLastMinute, setSavingLastMinute] = useState(false);
  const [lastMinuteDestination, setLastMinuteDestination] = useState('');
  const [lastMinuteCheckIn, setLastMinuteCheckIn] = useState('');
  const [lastMinuteCheckOut, setLastMinuteCheckOut] = useState('');
  const [lastMinuteFetchDone, setLastMinuteFetchDone] = useState(false);
  const [lastMinuteFetchInfo, setLastMinuteFetchInfo] = useState(null);
  // Last Minute destination selector state
  const [lastMinuteDestinations, setLastMinuteDestinations] = useState(null);
  const [lastMinuteSelectedRegion, setLastMinuteSelectedRegion] = useState('');
  const [lastMinuteSelectedCity, setLastMinuteSelectedCity] = useState('');
  const [lastMinuteDestSearch, setLastMinuteDestSearch] = useState('');
  
  // Page Banners state
  const [pageBanners, setPageBanners] = useState([]);
  const [selectedBanner, setSelectedBanner] = useState(null);
  const [bannerForm, setBannerForm] = useState({
    page: '',
    enabled: true,
    height: 120,
    image_url: '',
    gradient_opacity: 85,
    translations: {
      en: { title: '', subtitle: '' },
      nl: { title: '', subtitle: '' },
      de: { title: '', subtitle: '' },
      fr: { title: '', subtitle: '' },
      es: { title: '', subtitle: '' },
      it: { title: '', subtitle: '' }
    }
  });
  const [savingBanner, setSavingBanner] = useState(false);
  
  // Sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const adminToken = localStorage.getItem('admin_token');
  const adminEmail = localStorage.getItem('admin_email');

  useEffect(() => {
    if (!adminToken) {
      navigate('/admin/login');
      return;
    }
    loadData();
  }, [adminToken, navigate]);

  // Reload pass codes when filters change
  useEffect(() => {
    if (adminToken) {
      loadPassCodes();
    }
  }, [filterPassType, filterGroup, filterExpired]);
  
  // Helper to convert filter values for API (skip 'all' values)
  const getFilterParam = (value) => value === 'all' ? '' : value;

  const loadPassCodes = async () => {
    const headers = { Authorization: `Bearer ${adminToken}` };
    try {
      const params = new URLSearchParams();
      const passTypeVal = getFilterParam(filterPassType);
      const groupVal = getFilterParam(filterGroup);
      const expiredVal = getFilterParam(filterExpired);
      if (passTypeVal) params.append('pass_type', passTypeVal);
      if (groupVal) params.append('group', groupVal);
      if (expiredVal) params.append('expired', expiredVal);
      
      const res = await axios.get(`${API}/admin/pass-codes?${params.toString()}`, { headers });
      setPassCodes(res.data.codes || []);
      setPassCodeStats(res.data.stats || { active: 0, used: 0 });
    } catch (error) {
      console.error('Error loading pass codes:', error);
    }
  };

  const loadData = async () => {
    const headers = { Authorization: `Bearer ${adminToken}` };
    
    try {
      const [settingsRes, statsRes, bookingsRes, usersRes, passCodesRes, testimonialsRes, referralsRes, referralStatsRes, comparisonsRes, followUpStatsRes, cacheStatsRes] = await Promise.all([
        axios.get(`${API}/admin/settings`, { headers }),
        axios.get(`${API}/admin/stats`, { headers }),
        axios.get(`${API}/admin/bookings`, { headers }),
        axios.get(`${API}/admin/users`, { headers }),
        axios.get(`${API}/admin/pass-codes?${getFilterParam(filterPassType) ? `pass_type=${getFilterParam(filterPassType)}&` : ''}${getFilterParam(filterGroup) ? `group=${getFilterParam(filterGroup)}&` : ''}${getFilterParam(filterExpired) ? `expired=${getFilterParam(filterExpired)}&` : ''}`, { headers }).catch(() => ({ data: { codes: [], stats: { active: 0, used: 0 } } })),
        axios.get(`${API}/admin/testimonials`, { headers }).catch(() => ({ data: { testimonials: [] } })),
        axios.get(`${API}/admin/referrals`, { headers }).catch(() => ({ data: { referrals: [] } })),
        axios.get(`${API}/admin/referral-stats`, { headers }).catch(() => ({ data: {} })),
        axios.get(`${API}/admin/price-comparisons`, { headers }).catch(() => ({ data: { comparisons: [] } })),
        axios.get(`${API}/admin/follow-up-emails/stats`, { headers }).catch(() => ({ data: { pending_follow_ups: 0, sent_follow_ups: 0, total_with_email: 0 } })),
        axios.get(`${API}/admin/cache/stats`, { headers }).catch(() => ({ data: { autocomplete_cache: null } }))
      ]);
      
      setSettings(settingsRes.data);
      setStats(statsRes.data);
      setBookings(bookingsRes.data.bookings || []);
      setUsers(usersRes.data.users || []);
      setPassCodes(passCodesRes.data.codes || []);
      setPassCodeStats(passCodesRes.data.stats || { active: 0, used: 0 });
      setTestimonials(testimonialsRes.data.testimonials || []);
      setReferrals(referralsRes.data.referrals || []);
      setReferralStats(referralStatsRes.data);
      setPriceComparisons(comparisonsRes.data.comparisons || []);
      setFollowUpStats(followUpStatsRes.data || { pending_follow_ups: 0, sent_follow_ups: 0, total_with_email: 0 });
      setCacheStats(cacheStatsRes.data?.autocomplete_cache || null);
      
      // Load DB sync status separately (non-blocking) as it's a heavy query
      axios.get(`${API}/admin/db-sync/status`, { headers, timeout: 30000 })
        .then(res => setDbSyncStatus(res.data))
        .catch(() => setDbSyncStatus({ error: "Failed to load sync status" }));
      
      // Load auto-sync settings
      axios.get(`${API}/admin/db-sync/auto-sync-settings`, { headers })
        .then(res => setAutoSyncSettings(res.data))
        .catch(() => setAutoSyncSettings(null));
      
      // Load PWA analytics (non-blocking)
      axios.get(`${API}/admin/pwa/analytics`, { headers })
        .then(res => setPwaAnalytics(res.data))
        .catch(() => setPwaAnalytics(null));
      
      // Load welcome email template (non-blocking)
      axios.get(`${API}/admin/email-templates/welcome?lang=${emailTemplatesLang}`, { headers })
        .then(res => setWelcomeEmailTemplate(res.data || { subject: '', body: '' }))
        .catch(() => {});
      
      // Load PWA update history
      axios.get(`${API}/admin/pwa/updates`, { headers })
        .then(res => setPwaUpdates(res.data.updates || []))
        .catch(() => setPwaUpdates([]));
      
      // Load contact settings from main settings
      const contactData = {
        contact_page_title: settingsRes.data.contact_page_title || 'Get in Touch',
        contact_page_subtitle: settingsRes.data.contact_page_subtitle || 'Have questions? We\'re here to help. Reach out to our team and we\'ll get back to you as soon as possible.',
        contact_email: settingsRes.data.contact_email || 'hello@freestays.eu',
        contact_email_note: settingsRes.data.contact_email_note || 'We respond within 24 hours',
        contact_phone: settingsRes.data.contact_phone || '+31 (0) 123 456 789',
        contact_phone_hours: settingsRes.data.contact_phone_hours || 'Mon-Fri, 9:00 - 17:00 CET',
        contact_company_name: settingsRes.data.contact_company_name || 'Euro Hotel Cards GmbH',
        contact_address: settingsRes.data.contact_address || 'Barneveld, Netherlands',
        contact_support_text: settingsRes.data.contact_support_text || 'Our booking support team is available around the clock for urgent travel assistance.'
      };
      setContactSettings(contactData);
      
      // Load Last Minute display settings
      const lastMinuteData = {
        count: settingsRes.data.last_minute_count || 6,
        badge_text: settingsRes.data.last_minute_badge_text || '',
        title: settingsRes.data.last_minute_title || '',
        subtitle: settingsRes.data.last_minute_subtitle || ''
      };
      setLastMinuteDisplaySettings(lastMinuteData);
      
      // Load footer settings from main settings
      const footerData = {
        column1_tagline: settingsRes.data.footer_column1_tagline || '',
        column1_company: settingsRes.data.footer_column1_company || '',
        column2_title: settingsRes.data.footer_column2_title || 'Quick Links',
        column2_links: settingsRes.data.footer_column2_links || [
          { label: 'About Us', url: '/who-we-are' },
          { label: 'Refer a Friend', url: '/refer-a-friend' },
          { label: 'Contact', url: '/contact' }
        ],
        column3_title: settingsRes.data.footer_column3_title || 'Legal',
        column3_links: settingsRes.data.footer_column3_links || [
          { label: 'Privacy Policy', url: '/about' },
          { label: 'Terms of Service', url: '/about' }
        ],
        column4_title: settingsRes.data.footer_column4_title || 'Connect',
        social_links: settingsRes.data.footer_social_links || [
          { type: 'website', url: 'https://freestays.eu' },
          { type: 'email', url: 'mailto:hello@freestays.eu' }
        ],
        copyright: settingsRes.data.footer_copyright || '© {{year}} Freestays. All rights reserved.'
      };
      setFooterSettings(footerData);
      
      // Initialize credentials from settings (only if not already modified by user)
      if (!credentialsChanged) {
        setCredentials({
          stripe_test_secret_key: settingsRes.data.stripe_test_secret_key || '',
          stripe_test_publishable_key: settingsRes.data.stripe_test_publishable_key || '',
          stripe_live_secret_key: settingsRes.data.stripe_live_secret_key || '',
          stripe_live_publishable_key: settingsRes.data.stripe_live_publishable_key || '',
          smtp_password: settingsRes.data.smtp_password || '',
          admin_password: settingsRes.data.admin_password || '',
          webhook_secret: settingsRes.data.webhook_secret || '',
          webhook_secret_2: settingsRes.data.webhook_secret_2 || ''
        });
      }
    } catch (error) {
      if (error.response?.status === 401) {
        toast.error('Session expired. Please login again.');
        navigate('/admin/login');
      }
    }
  };
  
  // After Sale functions
  const loadAfterSaleData = async () => {
    setLoadingAfterSale(true);
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      const [recordsRes, templatesRes] = await Promise.all([
        axios.get(`${API}/admin/aftersale`, { headers }),
        axios.get(`${API}/admin/aftersale/templates?lang=${afterSaleLang}`, { headers })
      ]);
      setAfterSaleRecords(recordsRes.data.records || []);
      setAfterSaleStats(recordsRes.data.stats || { total: 0, pending: 0, contacted: 0, resolved: 0 });
      setAfterSaleTemplates(templatesRes.data);
    } catch (error) {
      toast.error('Failed to load after sale data');
    } finally {
      setLoadingAfterSale(false);
    }
  };

  const loadAfterSaleTemplatesForLang = async (lang) => {
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      const response = await axios.get(`${API}/admin/aftersale/templates?lang=${lang}`, { headers });
      setAfterSaleTemplates(response.data);
      // Store in allTemplates cache
      setAfterSaleAllTemplates(prev => ({ ...prev, [lang]: response.data }));
    } catch (error) {
      toast.error(`Failed to load templates for ${lang}`);
    }
  };
  
  const saveAfterSaleTemplates = async () => {
    setSavingAfterSaleTemplates(true);
    try {
      await axios.put(`${API}/admin/aftersale/templates?lang=${afterSaleLang}`, afterSaleTemplates, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      // Update cache
      setAfterSaleAllTemplates(prev => ({ ...prev, [afterSaleLang]: afterSaleTemplates }));
      toast.success(`Email templates saved for ${afterSaleLang.toUpperCase()}`);
    } catch (error) {
      toast.error('Failed to save templates');
    } finally {
      setSavingAfterSaleTemplates(false);
    }
  };
  
  const sendAfterSaleEmail = async (sessionId, reason) => {
    setSendingAfterSaleEmail(sessionId);
    try {
      const response = await axios.post(`${API}/admin/aftersale/${sessionId}/send-email`, 
        { reason },
        { headers: { Authorization: `Bearer ${adminToken}` }}
      );
      if (response.data.success) {
        toast.success('Email sent successfully');
        loadAfterSaleData(); // Refresh the list
      } else {
        toast.error(response.data.error || 'Failed to send email');
      }
    } catch (error) {
      toast.error('Failed to send email');
    } finally {
      setSendingAfterSaleEmail(null);
    }
  };
  
  const updateAfterSaleRecord = async (sessionId, updates) => {
    try {
      await axios.put(`${API}/admin/aftersale/${sessionId}`, updates, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      toast.success('Record updated');
      loadAfterSaleData();
    } catch (error) {
      toast.error('Failed to update record');
    }
  };
  
  // PWA Analytics functions
  const loadPwaAnalytics = async () => {
    setLoadingPwaAnalytics(true);
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      const [analyticsRes, updatesRes] = await Promise.all([
        axios.get(`${API}/admin/pwa/analytics`, { headers }),
        axios.get(`${API}/admin/pwa/updates`, { headers })
      ]);
      setPwaAnalytics(analyticsRes.data);
      setPwaUpdates(updatesRes.data.updates || []);
    } catch (error) {
      toast.error('Failed to load PWA analytics');
    } finally {
      setLoadingPwaAnalytics(false);
    }
  };
  
  const pushUpdateToAll = async () => {
    if (!updateMessage.trim()) {
      toast.error('Please enter an update message');
      return;
    }
    setPushingUpdate(true);
    try {
      const response = await axios.post(`${API}/admin/pwa/push-update`, {
        message: updateMessage,
        title: 'Freestays Update Available'
      }, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      toast.success(response.data.message || 'Update notification sent');
      loadPwaAnalytics(); // Refresh data
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to push update'));
    } finally {
      setPushingUpdate(false);
    }
  };
  
  // Transfer Settings functions
  const loadTransferSettings = async () => {
    setLoadingTransferSettings(true);
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      const [settingsRes, bookingsRes] = await Promise.all([
        axios.get(`${API}/admin/transfers/settings`, { headers }),
        axios.get(`${API}/admin/transfers/bookings`, { headers })
      ]);
      setTransferSettings(settingsRes.data);
      setTransferBookings(bookingsRes.data.bookings || []);
    } catch (error) {
      toast.error('Failed to load transfer settings');
    } finally {
      setLoadingTransferSettings(false);
    }
  };
  
  const saveTransferSettings = async () => {
    setSavingTransferSettings(true);
    try {
      await axios.put(`${API}/admin/transfers/settings`, transferSettings, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      toast.success('Transfer settings saved successfully');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to save transfer settings'));
    } finally {
      setSavingTransferSettings(false);
    }
  };
  
  // Page Banners functions
  const loadPageBanners = async () => {
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      const response = await axios.get(`${API}/admin/page-banners`, { headers });
      setPageBanners(response.data.banners || []);
    } catch (error) {
      toast.error('Failed to load page banners');
    }
  };

  const savePageBanner = async () => {
    if (!bannerForm.page) {
      toast.error('Please select a page');
      return;
    }
    setSavingBanner(true);
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      await axios.post(`${API}/admin/page-banners`, bannerForm, { headers });
      toast.success('Banner saved successfully');
      loadPageBanners();
      setSelectedBanner(null);
      setBannerForm({
        page: '',
        enabled: true,
        height: 120,
        image_url: '',
        gradient_opacity: 85,
        translations: {
          en: { title: '', subtitle: '' },
          nl: { title: '', subtitle: '' },
          de: { title: '', subtitle: '' },
          fr: { title: '', subtitle: '' },
          es: { title: '', subtitle: '' },
          it: { title: '', subtitle: '' }
        }
      });
    } catch (error) {
      toast.error('Failed to save banner');
    } finally {
      setSavingBanner(false);
    }
  };

  const deletePageBanner = async (page) => {
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      await axios.delete(`${API}/admin/page-banners/${page}`, { headers });
      toast.success('Banner deleted');
      loadPageBanners();
    } catch (error) {
      toast.error('Failed to delete banner');
    }
  };

  const availablePages = [
    { value: 'last-minute', label: 'Last Minute Deals' },
    { value: 'how-it-works', label: 'How It Works' },
    { value: 'who-we-are', label: 'Who We Are' },
    { value: 'refer-a-friend', label: 'Refer a Friend' },
    { value: 'contact', label: 'Contact' },
    { value: 'about', label: 'About' },
    { value: 'news', label: 'News' },
    { value: 'blog', label: 'Blog' },
    { value: 'hotel-detail', label: 'Hotel Detail' },
    { value: 'search-results', label: 'Search Results' },
    { value: 'dashboard', label: 'User Dashboard' },
    { value: 'checkout', label: 'Checkout' }
  ];
  
  // Translations functions
  const loadTranslations = async () => {
    setLoadingTranslations(true);
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      
      // Load available languages
      const langRes = await axios.get(`${API}/admin/translations/languages`, { headers });
      setTranslationsLanguages(langRes.data.languages || []);
      
      // Load translations for selected language
      await loadLanguageTranslations(selectedTranslationLang);
      
    } catch (error) {
      toast.error('Failed to load translations');
    } finally {
      setLoadingTranslations(false);
    }
  };
  
  const loadLanguageTranslations = async (lang) => {
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      
      const [transRes, missingRes] = await Promise.all([
        axios.get(`${API}/admin/translations?language=${lang}`, { headers }),
        axios.get(`${API}/admin/translations/missing?language=${lang}`, { headers })
      ]);
      
      setTranslations(transRes.data.translations || {});
      setOriginalTranslations(transRes.data.translations || {});
      setMissingTranslations(missingRes.data.missing_keys || {});
      setTranslationsChanged(false);
      // Clear pending changes when loading new data
      pendingTranslationChanges.current = {};
    } catch (error) {
      toast.error(`Failed to load ${lang} translations`);
    }
  };
  
  const updateTranslation = (key, value) => {
    // Store in ref immediately (synchronous, won't be lost due to batching)
    pendingTranslationChanges.current[key] = value;
    // Also update state for UI display
    setTranslations(prev => ({ ...prev, [key]: value }));
    setTranslationsChanged(true);
  };
  
  const saveTranslations = async () => {
    setSavingTranslations(true);
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      
      // Small delay to ensure all state updates are processed
      await new Promise(resolve => setTimeout(resolve, 150));
      
      // Use ref changes as the source of truth (more reliable than state)
      // Merge with any state changes that might have been captured
      const allChanges = { ...pendingTranslationChanges.current };
      
      // Also check state for any changes that might not be in ref
      for (const [key, value] of Object.entries(translations)) {
        if (originalTranslations[key] !== value && !(key in allChanges)) {
          allChanges[key] = value;
        }
      }
      
      // Filter out unchanged values and empty new keys
      const changes = {};
      for (const [key, value] of Object.entries(allChanges)) {
        // Include if: value differs from original (even if new value is empty string)
        const originalValue = originalTranslations[key];
        // Only skip if both are undefined or both are identical
        if (originalValue !== value) {
          // Don't save empty strings for new keys (missing translations that weren't filled in)
          if (originalValue === undefined && (value === '' || value === undefined)) {
            continue;
          }
          changes[key] = value;
        }
      }
      
      if (Object.keys(changes).length === 0) {
        toast.info('No changes to save');
        setSavingTranslations(false);
        return;
      }
      
      console.log('Saving translations:', changes); // Debug log
      
      const response = await axios.put(`${API}/admin/translations`, {
        language: selectedTranslationLang,
        translations: changes
      }, { headers });
      
      // Show detailed success message with changed keys
      const changedKeys = Object.keys(changes);
      if (changedKeys.length <= 3) {
        toast.success(`Saved: ${changedKeys.join(', ')}`);
      } else {
        toast.success(`Saved ${changedKeys.length} translations`);
      }
      console.log('Successfully saved translations:', changedKeys);
      
      // Clear pending changes ref
      pendingTranslationChanges.current = {};
      
      // Update originalTranslations with the saved values to prevent re-saving same changes
      setOriginalTranslations(prev => ({ ...prev, ...changes }));
      setTranslationsChanged(false);
      
      // Reload to refresh missing keys
      await loadLanguageTranslations(selectedTranslationLang);
      
    } catch (error) {
      console.error('Save translations error:', error);
      toast.error('Failed to save translations');
    } finally {
      setSavingTranslations(false);
    }
  };
  
  const resetTranslations = () => {
    setTranslations({ ...originalTranslations });
    setTranslationsChanged(false);
    toast.success('Translations reset to last saved values');
  };
  
  const reloadFrontendForTranslations = async () => {
    setReloadingFrontend(true);
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      const response = await axios.post(`${API}/admin/translations/reload-frontend`, {}, { headers });
      
      if (response.data.success) {
        toast.success('Frontend restarted! Changes will be visible on the live site in a few seconds.');
        // Wait a bit and then suggest refreshing
        setTimeout(() => {
          toast.info('You can now refresh the page (Ctrl+R) to see the changes.');
        }, 3000);
      } else {
        toast.error(response.data.message || 'Failed to restart frontend');
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to restart frontend'));
    } finally {
      setReloadingFrontend(false);
    }
  };

  const seedDefaultSettings = async () => {
    setSeedingDefaults(true);
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      const response = await axios.post(`${API}/admin/seed-defaults`, {}, { headers });
      
      if (response.data.success) {
        toast.success('Default email templates and settings have been restored!');
        toast.info('Go to "After-Sale" tab to see the restored email templates.');
      } else {
        toast.error(response.data.message || 'Failed to restore defaults');
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to restore default settings'));
    } finally {
      setSeedingDefaults(false);
    }
  };
  
  // Partner Pages functions
  const loadPartnerPages = async () => {
    setLoadingPartnerPages(true);
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      const response = await axios.get(`${API}/admin/partner-pages`, { headers });
      setPartnerPages(response.data.pages || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load partner pages'));
    } finally {
      setLoadingPartnerPages(false);
    }
  };
  
  const selectPartnerPage = (page) => {
    setSelectedPartnerPage(page);
    setSelectedPartnerLang('en');
    // Load the English content by default
    const langData = page.languages?.en || {};
    setPartnerPageForm({
      enabled: langData.enabled ?? true,
      banner_image: langData.banner_image || '',
      title: langData.title || page.name || '',
      description: langData.description || '',
      price: langData.price || '',
      original_price: langData.original_price || '',
      stripe_link: langData.stripe_link || '',
      cta_text: langData.cta_text || 'Get Your Pass'
    });
  };
  
  const selectPartnerLang = (lang) => {
    if (!selectedPartnerPage) return;
    setSelectedPartnerLang(lang);
    const langData = selectedPartnerPage.languages?.[lang] || {};
    setPartnerPageForm({
      enabled: langData.enabled ?? false,
      banner_image: langData.banner_image || '',
      title: langData.title || selectedPartnerPage.name || '',
      description: langData.description || '',
      price: langData.price || '',
      original_price: langData.original_price || '',
      stripe_link: langData.stripe_link || '',
      cta_text: langData.cta_text || 'Get Your Pass'
    });
  };
  
  const savePartnerPageLanguage = async () => {
    if (!selectedPartnerPage) return;
    setSavingPartnerPage(true);
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      await axios.put(
        `${API}/admin/partner-pages/${selectedPartnerPage.page_id}/language/${selectedPartnerLang}`,
        partnerPageForm,
        { headers }
      );
      toast.success(`Saved ${selectedPartnerLang.toUpperCase()} content for ${selectedPartnerPage.name}`);
      
      // Update local state
      setSelectedPartnerPage(prev => ({
        ...prev,
        languages: {
          ...prev.languages,
          [selectedPartnerLang]: { ...partnerPageForm }
        }
      }));
      
      // Refresh the list
      await loadPartnerPages();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to save partner page'));
    } finally {
      setSavingPartnerPage(false);
    }
  };
  
  const createPartnerPage = async () => {
    if (!newPartnerPageId || !newPartnerPageName) {
      toast.error('Page ID and Name are required');
      return;
    }
    setCreatingPartnerPage(true);
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      const response = await axios.post(`${API}/admin/partner-pages`, {
        page_id: newPartnerPageId.toLowerCase().replace(/\s+/g, '-'),
        name: newPartnerPageName
      }, { headers });
      
      toast.success(`Created page: ${newPartnerPageName}`);
      setNewPartnerPageId('');
      setNewPartnerPageName('');
      await loadPartnerPages();
      
      // Select the new page
      if (response.data.page) {
        selectPartnerPage(response.data.page);
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to create partner page'));
    } finally {
      setCreatingPartnerPage(false);
    }
  };
  
  const deletePartnerPage = async (pageId) => {
    if (!window.confirm(`Are you sure you want to delete this page?`)) return;
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      await axios.delete(`${API}/admin/partner-pages/${pageId}`, { headers });
      toast.success('Page deleted');
      if (selectedPartnerPage?.page_id === pageId) {
        setSelectedPartnerPage(null);
      }
      await loadPartnerPages();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to delete page'));
    }
  };
  
  const handlePartnerImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }
    
    // Convert to base64
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result;
      setPartnerPageForm(prev => ({ ...prev, banner_image: base64 }));
      toast.success('Image uploaded - don\'t forget to save!');
    };
    reader.readAsDataURL(file);
  };
  
  // Media Library functions
  const loadMediaLibrary = async () => {
    setLoadingMedia(true);
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      const [foldersRes, imagesRes] = await Promise.all([
        axios.get(`${API}/admin/media/folders`, { headers }),
        axios.get(`${API}/admin/media/images?folder=${selectedMediaFolder}`, { headers })
      ]);
      setMediaFolders(foldersRes.data.folders || []);
      setMediaImages(imagesRes.data.images || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load media library'));
    } finally {
      setLoadingMedia(false);
    }
  };
  
  const loadMediaImages = async (folder = '') => {
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      const response = await axios.get(`${API}/admin/media/images?folder=${folder}`, { headers });
      setMediaImages(response.data.images || []);
      setSelectedMediaFolder(folder);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load images'));
    }
  };
  
  const createMediaFolder = async () => {
    if (!newFolderName.trim()) return;
    setCreatingFolder(true);
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      await axios.post(`${API}/admin/media/folders`, { name: newFolderName }, { headers });
      toast.success(`Folder "${newFolderName}" created`);
      setNewFolderName('');
      await loadMediaLibrary();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to create folder'));
    } finally {
      setCreatingFolder(false);
    }
  };
  
  const deleteMediaFolder = async (folderName) => {
    if (!window.confirm(`Delete folder "${folderName}" and all its images?`)) return;
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      await axios.delete(`${API}/admin/media/folders/${folderName}`, { headers });
      toast.success('Folder deleted');
      if (selectedMediaFolder === folderName) {
        setSelectedMediaFolder('');
      }
      await loadMediaLibrary();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to delete folder'));
    }
  };
  
  const uploadMediaImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image must be less than 10MB');
      return;
    }
    
    setUploadingMedia(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const headers = { Authorization: `Bearer ${adminToken}` };
        const response = await axios.post(`${API}/admin/media/upload`, {
          image: event.target?.result,
          filename: file.name,
          folder: selectedMediaFolder
        }, { headers });
        
        toast.success(`Image "${response.data.image.name}" uploaded`);
        await loadMediaImages(selectedMediaFolder);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Failed to upload image'));
      } finally {
        setUploadingMedia(false);
      }
    };
    reader.readAsDataURL(file);
  };
  
  const deleteMediaImage = async (filename) => {
    if (!window.confirm(`Delete image "${filename}"?`)) return;
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      await axios.delete(`${API}/admin/media/images/${filename}?folder=${selectedMediaFolder}`, { headers });
      toast.success('Image deleted');
      await loadMediaImages(selectedMediaFolder);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to delete image'));
    }
  };
  
  const openImagePicker = (callback) => {
    setImagePickerCallback(() => callback);
    setShowImagePicker(true);
    loadMediaLibrary();
  };
  
  const selectImageFromPicker = (imagePath) => {
    if (imagePickerCallback) {
      imagePickerCallback(imagePath);
    }
    setShowImagePicker(false);
    setImagePickerCallback(null);
  };
  
  const insertImageToDescription = () => {
    openImagePicker((imagePath) => {
      const imgTag = `<img src="${imagePath}" alt="" style="max-width:100%;" />`;
      setPartnerPageForm(prev => ({
        ...prev,
        description: prev.description + '\n' + imgTag
      }));
      toast.success('Image tag inserted into description');
    });
  };
  
  const autoTranslateKeys = async (keys = null) => {
    setAutoTranslating(true);
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      
      // If no specific keys, translate all missing
      const keysToTranslate = keys || Object.keys(missingTranslations);
      
      if (keysToTranslate.length === 0) {
        toast.info('No missing translations to auto-translate');
        setAutoTranslating(false);
        return;
      }
      
      // Limit to 20 keys at a time to avoid timeout
      const batch = keysToTranslate.slice(0, 20);
      
      const response = await axios.post(`${API}/admin/translations/auto-translate`, {
        language: selectedTranslationLang,
        keys: batch
      }, { headers });
      
      if (response.data.success) {
        toast.success(`Auto-translated ${response.data.count} keys`);
        // Reload translations
        await loadLanguageTranslations(selectedTranslationLang);
      }
    } catch (error) {
      toast.error(getErrorMessage(error, 'Auto-translate failed'));
    } finally {
      setAutoTranslating(false);
    }
  };
  
  // Email Forwarding functions
  const loadEmailForwardingData = async () => {
    setLoadingEmailForwarding(true);
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      const [statusRes, historyRes] = await Promise.all([
        axios.get(`${API}/admin/email-forwarding/status`, { headers }),
        axios.get(`${API}/admin/email-forwarding/history?limit=20`, { headers })
      ]);
      setEmailForwardingStatus(statusRes.data);
      setForwardedVouchers(historyRes.data.vouchers || []);
    } catch (error) {
      toast.error('Failed to load email forwarding data');
    } finally {
      setLoadingEmailForwarding(false);
    }
  };
  
  const triggerEmailForwarding = async () => {
    setTriggeringForwarding(true);
    try {
      await axios.post(`${API}/admin/email-forwarding/trigger`, {}, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      toast.success('Email forwarding check started');
      // Refresh after a few seconds
      setTimeout(() => loadEmailForwardingData(), 5000);
    } catch (error) {
      toast.error('Failed to trigger email forwarding');
    } finally {
      setTriggeringForwarding(false);
    }
  };
  
  // Referral Tiers functions
  const loadReferralTiers = async () => {
    try {
      const response = await axios.get(`${API}/admin/referral-tiers`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      if (response.data.tiers && response.data.tiers.length > 0) {
        setReferralTiers(response.data.tiers);
      }
    } catch (error) {
      // Use default tiers if not found
      console.log('Using default referral tiers');
    }
  };
  
  const updateReferralTier = (index, field, value) => {
    const newTiers = [...referralTiers];
    // Handle numeric fields appropriately
    if (['min', 'max', 'feedbackPercent'].includes(field)) {
      newTiers[index] = { ...newTiers[index], [field]: parseInt(value) || 0 };
    } else if (['annualCredit', 'oneTimeCredit'].includes(field)) {
      newTiers[index] = { ...newTiers[index], [field]: parseFloat(value) || 0 };
    } else {
      newTiers[index] = { ...newTiers[index], [field]: value };
    }
    setReferralTiers(newTiers);
  };
  
  const saveReferralTiers = async () => {
    setSavingTiers(true);
    try {
      await axios.post(`${API}/admin/referral-tiers`, { tiers: referralTiers }, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      toast.success('Referral tiers saved successfully');
    } catch (error) {
      toast.error('Failed to save referral tiers');
    } finally {
      setSavingTiers(false);
    }
  };

  // Check-in Reminders functions
  const loadCheckinRemindersData = async () => {
    setLoadingCheckinReminders(true);
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      const [statusRes, upcomingRes] = await Promise.all([
        axios.get(`${API}/admin/checkin-reminders/status`, { headers }),
        axios.get(`${API}/admin/checkin-reminders/upcoming?days=7`, { headers })
      ]);
      setCheckinReminderStatus(statusRes.data);
      setUpcomingCheckins(upcomingRes.data.bookings || []);
    } catch (error) {
      toast.error('Failed to load check-in reminders data');
    } finally {
      setLoadingCheckinReminders(false);
    }
  };
  
  const triggerCheckinReminders = async () => {
    setTriggeringReminders(true);
    try {
      await axios.post(`${API}/admin/checkin-reminders/trigger`, {}, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      toast.success('Check-in reminder check started');
      setTimeout(() => loadCheckinRemindersData(), 5000);
    } catch (error) {
      toast.error('Failed to trigger check-in reminders');
    } finally {
      setTriggeringReminders(false);
    }
  };

  // Guest Feedback functions
  const loadFeedbackData = async () => {
    setLoadingFeedback(true);
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      const [feedbackRes, statsRes] = await Promise.all([
        axios.get(`${API}/admin/feedback${feedbackFilter !== 'all' ? `?status=${feedbackFilter}` : ''}`, { headers }),
        axios.get(`${API}/admin/feedback/stats`, { headers })
      ]);
      setFeedbackList(feedbackRes.data.feedback || []);
      setFeedbackStats(statsRes.data);
    } catch (error) {
      toast.error('Failed to load feedback data');
    } finally {
      setLoadingFeedback(false);
    }
  };

  const updateFeedbackStatus = async (feedbackId, status, makePublic = false) => {
    setUpdatingFeedbackStatus(feedbackId);
    try {
      await axios.put(
        `${API}/admin/feedback/${feedbackId}/status?status=${status}&make_public=${makePublic}`,
        {},
        { headers: { Authorization: `Bearer ${adminToken}` } }
      );
      toast.success(`Feedback ${status}${makePublic ? ' and published' : ''}`);
      loadFeedbackData();
    } catch (error) {
      toast.error('Failed to update feedback status');
    } finally {
      setUpdatingFeedbackStatus(null);
    }
  };

  const triggerFeedbackRequests = async () => {
    try {
      await axios.get(`${API}/admin/feedback/trigger-test`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      toast.success('Feedback request check triggered');
    } catch (error) {
      toast.error('Failed to trigger feedback requests');
    }
  };

  // Newsletter functions
  const loadNewsletterData = async () => {
    setLoadingNewsletter(true);
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      const [subscribersRes, logsRes] = await Promise.all([
        axios.get(`${API}/admin/newsletter/subscribers`, { headers }),
        axios.get(`${API}/admin/newsletter/logs`, { headers })
      ]);
      setNewsletterSubscribers(subscribersRes.data.subscribers || []);
      setSubscribedUsers(subscribersRes.data.subscribed_users || []);
      setNewsletterLogs(logsRes.data.logs || []);
    } catch (error) {
      toast.error('Failed to load newsletter data');
    } finally {
      setLoadingNewsletter(false);
    }
  };

  const toggleUserNewsletterSubscription = async (userId, subscribed) => {
    try {
      await axios.put(`${API}/admin/users/${userId}/newsletter?subscribed=${subscribed}`, {}, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      toast.success(`User ${subscribed ? 'subscribed to' : 'unsubscribed from'} newsletter`);
      loadNewsletterData();
      loadData();
    } catch (error) {
      toast.error('Failed to update user subscription');
    }
  };

  const handleNewsletterImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploadingNewsletterImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await axios.post(`${API}/admin/newsletter/upload-image`, formData, {
        headers: { 
          Authorization: `Bearer ${adminToken}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      setNewsletterImageUrl(res.data.image_url);
      toast.success('Image uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload image');
    } finally {
      setUploadingNewsletterImage(false);
    }
  };

  const sendTestNewsletter = async () => {
    if (!newsletterSubject || !newsletterContent) {
      toast.error('Please fill in subject and content');
      return;
    }
    
    setSendingNewsletter(true);
    try {
      await axios.post(`${API}/admin/newsletter/test`, {
        subject: newsletterSubject,
        content: newsletterContent,
        image_url: newsletterImageUrl,
        include_last_minute: includeLastMinute
      }, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      toast.success('Test newsletter sent to info@freestays.eu');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to send test newsletter'));
    } finally {
      setSendingNewsletter(false);
    }
  };

  const sendNewsletter = async () => {
    if (!newsletterSubject || !newsletterContent) {
      toast.error('Please fill in subject and content');
      return;
    }
    
    const confirmed = window.confirm(`Send newsletter to all subscribers? This cannot be undone.`);
    if (!confirmed) return;
    
    setSendingNewsletter(true);
    try {
      const res = await axios.post(`${API}/admin/newsletter/send`, {
        subject: newsletterSubject,
        content: newsletterContent,
        image_url: newsletterImageUrl,
        include_last_minute: includeLastMinute,
        send_to_all: true
      }, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      toast.success(`Newsletter sent! ${res.data.sent_count} delivered, ${res.data.failed_count} failed`);
      loadNewsletterData();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to send newsletter'));
    } finally {
      setSendingNewsletter(false);
    }
  };

  // Last Minute b2c=1 functions (ISOLATED from b2c=0)
  const loadStoredLastMinute = async () => {
    try {
      const res = await axios.get(`${API}/admin/lastminute/stored`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setLastMinuteStored(res.data.offers || []);
    } catch (error) {
      console.error('Failed to load stored last minute offers');
    }
  };

  // Load Last Minute destinations for the selector
  const loadLastMinuteDestinations = async () => {
    try {
      const res = await axios.get(`${API}/admin/lastminute/destinations`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setLastMinuteDestinations(res.data);
    } catch (error) {
      console.error('Failed to load last minute destinations');
    }
  };

  // Destinations functions
  const loadDestinations = async () => {
    setLoadingDestinations(true);
    try {
      const res = await axios.get(`${API}/admin/destinations`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setDestinations(res.data.destinations || []);
      setDestinationsCount(res.data.display_count || 4);
    } catch (error) {
      toast.error('Failed to load destinations');
    } finally {
      setLoadingDestinations(false);
    }
  };

  const saveDestinations = async () => {
    setSavingDestinations(true);
    try {
      await axios.put(`${API}/admin/destinations`, {
        destinations: destinations,
        display_count: destinationsCount
      }, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      toast.success(t('admin.destinationsSaved', 'Destinations saved successfully'));
    } catch (error) {
      toast.error('Failed to save destinations');
    } finally {
      setSavingDestinations(false);
    }
  };

  const addDestination = () => {
    if (!newDestination.name || !newDestination.country || !newDestination.destination_id) {
      toast.error(t('admin.fillRequiredFields', 'Please fill in name, country, and destination ID'));
      return;
    }
    setDestinations([...destinations, { ...newDestination }]);
    setNewDestination({ name: '', country: '', image: '', hotels: '', destination_id: '' });
    toast.success(t('admin.destinationAdded', 'Destination added'));
  };

  const removeDestination = (index) => {
    const newDest = [...destinations];
    newDest.splice(index, 1);
    setDestinations(newDest);
  };

  const updateDestination = (index, field, value) => {
    const newDest = [...destinations];
    newDest[index] = { ...newDest[index], [field]: value };
    setDestinations(newDest);
  };

  const handleDestImageUpload = async (e, index = null) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploadingDestImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await axios.post(`${API}/admin/destinations/upload-image`, formData, {
        headers: { 
          Authorization: `Bearer ${adminToken}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      const imageUrl = `${API}${res.data.image_url}`;
      if (index !== null) {
        updateDestination(index, 'image', imageUrl);
      } else {
        setNewDestination({ ...newDestination, image: imageUrl });
      }
      toast.success(t('admin.imageUploaded', 'Image uploaded successfully'));
    } catch (error) {
      toast.error('Failed to upload image');
    } finally {
      setUploadingDestImage(false);
    }
  };

  const fetchLastMinuteOffers = async () => {
    // Validate dates are selected
    if (!lastMinuteCheckIn || !lastMinuteCheckOut) {
      safeToast.error('Please select check-in and check-out dates first');
      return;
    }
    
    setFetchingLastMinute(true);
    setLastMinuteDestination(''); // Reset city filter
    setLastMinuteFetchDone(false);
    setLastMinuteFetchInfo(null);
    try {
      // Build request with optional region/destination_id
      const requestBody = {
        check_in: lastMinuteCheckIn,
        check_out: lastMinuteCheckOut
      };
      
      // If a specific city is selected
      if (lastMinuteSelectedCity) {
        requestBody.destination_id = lastMinuteSelectedCity;
      } 
      // If only a region is selected (not a city)
      else if (lastMinuteSelectedRegion) {
        requestBody.region = lastMinuteSelectedRegion;
      }
      // Otherwise, fetch all destinations
      
      const res = await axios.post(`${API}/admin/lastminute/fetch`, requestBody, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setLastMinuteFetched(res.data.hotels || []);
      setLastMinuteFetchInfo({
        total: res.data.total || 0,
        destinations_checked: res.data.destinations_checked || 0,
        cities_found: res.data.cities || {},
        check_in: lastMinuteCheckIn,
        check_out: lastMinuteCheckOut,
        region: lastMinuteSelectedRegion,
        destination_id: lastMinuteSelectedCity
      });
      setLastMinuteFetchDone(true);
      if (res.data.total > 0) {
        const locationDesc = lastMinuteSelectedCity 
          ? `1 city` 
          : lastMinuteSelectedRegion 
            ? `${res.data.destinations_checked} cities in ${lastMinuteSelectedRegion}` 
            : `${res.data.destinations_checked} worldwide destinations`;
        safeToast.success(`Downloaded ${res.data.total} b2c=1 offers from ${locationDesc}`);
      } else {
        safeToast.info(`No b2c=1 offers found for ${lastMinuteCheckIn} to ${lastMinuteCheckOut}`);
      }
    } catch (error) {
      const errorMessage = getErrorMessage(error, 'Failed to download b2c=1 offers');
      safeToast.error(errorMessage);
      setLastMinuteFetchDone(true);
      setLastMinuteFetchInfo({
        total: 0,
        destinations_checked: 0,
        cities_found: {},
        check_in: lastMinuteCheckIn,
        check_out: lastMinuteCheckOut,
        error: true
      });
    } finally {
      setFetchingLastMinute(false);
    }
  };

  const saveLastMinuteOffers = async () => {
    // Filter by city if selected
    const hotelsToSave = lastMinuteDestination 
      ? lastMinuteFetched.filter(h => h.city === lastMinuteDestination)
      : lastMinuteFetched;
    
    if (hotelsToSave.length === 0) {
      toast.error('No offers to save');
      return;
    }
    
    setSavingLastMinute(true);
    try {
      await axios.post(`${API}/admin/lastminute/save`, {
        hotels: hotelsToSave,
        check_in: lastMinuteCheckIn || format(addDays(new Date(), 1), 'yyyy-MM-dd'),
        check_out: lastMinuteCheckOut || format(addDays(new Date(), 3), 'yyyy-MM-dd')
      }, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      toast.success(`Saved ${hotelsToSave.length} offers to frontend`);
      loadStoredLastMinute();
      setLastMinuteFetched([]);
      setLastMinuteDestination('');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to save offers'));
    } finally {
      setSavingLastMinute(false);
    }
  };

  const clearLastMinuteOffers = async () => {
    if (!window.confirm('Clear all stored Last Minute offers?')) return;
    
    try {
      await axios.delete(`${API}/admin/lastminute/clear`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      toast.success('Cleared all Last Minute offers');
      setLastMinuteStored([]);
    } catch (error) {
      toast.error('Failed to clear offers');
    }
  };

  const toggleLastMinuteOffer = async (hotelId, isActive) => {
    try {
      await axios.put(`${API}/admin/lastminute/toggle/${hotelId}?is_active=${isActive}`, {}, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      loadStoredLastMinute();
    } catch (error) {
      toast.error('Failed to toggle offer');
    }
  };

  const updateTestimonialStatus = async (testimonialId, status) => {
    try {
      await axios.put(`${API}/admin/testimonials/${testimonialId}?status=${status}`, {}, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      toast.success(`Testimonial ${status}`);
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update testimonial'));
    }
  };

  const generatePassCodes = async () => {
    try {
      // Validate B2B fields if B2B type selected
      if (generateType === 'b2b') {
        if (!b2bCustomerName.trim()) {
          toast.error('Please enter B2B customer name');
          return;
        }
        if (b2bPrice < 0 || b2bPrice > 129) {
          toast.error('B2B price must be between €0 and €129');
          return;
        }
      }
      
      const requestData = {
        pass_type: generateType,
        quantity: generateQuantity,
        group: generateGroup
      };
      
      // Add B2B specific fields
      if (generateType === 'b2b') {
        requestData.b2b_price = b2bPrice;
        requestData.b2b_customer_name = b2bCustomerName;
      }
      
      const response = await axios.post(`${API}/admin/pass-codes/generate`, requestData, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      toast.success(response.data.message);
      
      // Reset B2B fields after successful generation
      if (generateType === 'b2b') {
        setB2bPrice(0);
        setB2bCustomerName('');
      }
      
      loadData(); // Refresh data
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to generate codes'));
    }
  };

  const validatePassCode = async () => {
    if (!validateCode.trim()) return;
    try {
      const response = await axios.post(`${API}/admin/pass-codes/validate?code=${validateCode}`, {}, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setValidationResult(response.data);
    } catch (error) {
      setValidationResult({ valid: false, message: getErrorMessage(error, 'Validation failed') });
    }
  };

  const deletePassCode = async (code) => {
    if (!confirm(`Delete pass code ${code}?`)) return;
    try {
      await axios.delete(`${API}/admin/pass-codes/${code}`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      toast.success('Pass code deleted');
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to delete code'));
    }
  };

  const searchPassCodes = async (searchTerm) => {
    try {
      const headers = { Authorization: `Bearer ${adminToken}` };
      const params = searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : '';
      const response = await axios.get(`${API}/admin/pass-codes${params}`, { headers });
      setPassCodes(response.data.codes || []);
      setPassCodeStats(response.data.stats || { active: 0, used: 0 });
    } catch (error) {
      console.error('Error searching pass codes:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_email');
    toast.success('Logged out successfully');
    navigate('/admin/login');
  };

  const switchMode = async (mode) => {
    try {
      await axios.put(
        `${API}/admin/settings`,
        { sunhotels_mode: mode },
        { headers: { Authorization: `Bearer ${adminToken}` } }
      );
      toast.success(`Switched to ${mode.toUpperCase()} mode`);
      loadData();
    } catch (error) {
      toast.error('Failed to switch mode');
    }
  };
  
  // Save Last Minute Display Settings (with Save button, not per keystroke)
  const saveLastMinuteDisplaySettings = async () => {
    setSavingLastMinuteSettings(true);
    try {
      await axios.put(
        `${API}/admin/settings`,
        {
          last_minute_count: lastMinuteDisplaySettings.count,
          last_minute_badge_text: lastMinuteDisplaySettings.badge_text,
          last_minute_title: lastMinuteDisplaySettings.title,
          last_minute_subtitle: lastMinuteDisplaySettings.subtitle
        },
        { headers: { Authorization: `Bearer ${adminToken}` } }
      );
      toast.success('Last Minute display settings saved');
      loadData();
    } catch (error) {
      toast.error('Failed to save Last Minute settings');
    } finally {
      setSavingLastMinuteSettings(false);
    }
  };

  // Partner Settings functions
  const loadPartnerSettings = async () => {
    setLoadingPartnerSettings(true);
    try {
      const response = await axios.get(`${API}/admin/partners/settings`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setPartnerSettings(response.data);
    } catch (error) {
      toast.error('Failed to load partner settings');
    } finally {
      setLoadingPartnerSettings(false);
    }
  };

  const savePartnerSettings = async () => {
    setSavingPartnerSettings(true);
    try {
      await axios.put(`${API}/admin/partners/settings`, partnerSettings, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      toast.success('Partner settings saved successfully');
    } catch (error) {
      toast.error('Failed to save partner settings');
    } finally {
      setSavingPartnerSettings(false);
    }
  };

  const updateSetting = async (key, value) => {
    try {
      await axios.put(
        `${API}/admin/settings`,
        { [key]: value },
        { headers: { Authorization: `Bearer ${adminToken}` } }
      );
      toast.success('Setting updated successfully');
      loadData();
    } catch (error) {
      toast.error('Failed to update setting');
    }
  };

  // Save all credentials at once (not on every keystroke)
  const saveCredentials = async () => {
    setSavingCredentials(true);
    try {
      await axios.put(
        `${API}/admin/settings`,
        credentials,
        { headers: { Authorization: `Bearer ${adminToken}` } }
      );
      toast.success('Credentials saved successfully');
      setCredentialsChanged(false);
      loadData();
    } catch (error) {
      toast.error('Failed to save credentials');
    } finally {
      setSavingCredentials(false);
    }
  };

  // Update credential locally (no API call)
  const updateCredential = (key, value) => {
    setCredentials(prev => ({ ...prev, [key]: value }));
    setCredentialsChanged(true);
  };

  // Reset credentials to last saved values
  const resetCredentials = () => {
    setCredentials({
      stripe_test_secret_key: settings.stripe_test_secret_key || '',
      stripe_test_publishable_key: settings.stripe_test_publishable_key || '',
      stripe_live_secret_key: settings.stripe_live_secret_key || '',
      stripe_live_publishable_key: settings.stripe_live_publishable_key || '',
      smtp_password: settings.smtp_password || '',
      admin_password: settings.admin_password || '',
      webhook_secret: settings.webhook_secret || '',
      webhook_secret_2: settings.webhook_secret_2 || ''
    });
    setCredentialsChanged(false);
    toast.success('Credentials reset to last saved values');
  };

  const saveFooterSettings = async () => {
    setSavingFooter(true);
    try {
      await axios.put(
        `${API}/admin/settings`,
        {
          footer_column1_tagline: footerSettings.column1_tagline,
          footer_column1_company: footerSettings.column1_company,
          footer_column2_title: footerSettings.column2_title,
          footer_column2_links: footerSettings.column2_links,
          footer_column3_title: footerSettings.column3_title,
          footer_column3_links: footerSettings.column3_links,
          footer_column4_title: footerSettings.column4_title,
          footer_social_links: footerSettings.social_links,
          footer_copyright: footerSettings.copyright
        },
        { headers: { Authorization: `Bearer ${adminToken}` } }
      );
      toast.success('Footer settings saved successfully');
      loadData();
    } catch (error) {
      toast.error('Failed to save footer settings');
    } finally {
      setSavingFooter(false);
    }
  };

  const addFooterLink = (column) => {
    const key = column === 2 ? 'column2_links' : 'column3_links';
    setFooterSettings(prev => ({
      ...prev,
      [key]: [...prev[key], { label: '', url: '' }]
    }));
  };

  const removeFooterLink = (column, index) => {
    const key = column === 2 ? 'column2_links' : 'column3_links';
    setFooterSettings(prev => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index)
    }));
  };

  const updateFooterLink = (column, index, field, value) => {
    const key = column === 2 ? 'column2_links' : 'column3_links';
    setFooterSettings(prev => ({
      ...prev,
      [key]: prev[key].map((link, i) => i === index ? { ...link, [field]: value } : link)
    }));
  };

  const addSocialLink = () => {
    setFooterSettings(prev => ({
      ...prev,
      social_links: [...prev.social_links, { type: 'website', url: '' }]
    }));
  };

  const removeSocialLink = (index) => {
    setFooterSettings(prev => ({
      ...prev,
      social_links: prev.social_links.filter((_, i) => i !== index)
    }));
  };

  const updateSocialLink = (index, field, value) => {
    setFooterSettings(prev => ({
      ...prev,
      social_links: prev.social_links.map((link, i) => i === index ? { ...link, [field]: value } : link)
    }));
  };

  const runBatchSync = async (limit = 10) => {
    setSyncingDb(true);
    setSyncResults(null);
    try {
      const response = await axios.post(
        `${API}/admin/db-sync/batch?limit=${limit}`,
        {},
        { headers: { Authorization: `Bearer ${adminToken}` } }
      );
      setSyncResults(response.data);
      toast.success(`Synced ${response.data.synced} hotels`);
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Sync failed'));
    } finally {
      setSyncingDb(false);
    }
  };

  const syncSingleHotel = async (hotelId) => {
    try {
      const response = await axios.post(
        `${API}/admin/db-sync/sync-hotel/${hotelId}`,
        {},
        { headers: { Authorization: `Bearer ${adminToken}` } }
      );
      toast.success(response.data.message);
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Sync failed'));
    }
  };

  const updateAutoSyncSettings = async (key, value) => {
    try {
      await axios.put(
        `${API}/admin/db-sync/auto-sync-settings`,
        { [key]: value },
        { headers: { Authorization: `Bearer ${adminToken}` } }
      );
      toast.success('Auto-sync settings updated');
      // Refresh auto-sync settings
      const res = await axios.get(`${API}/admin/db-sync/auto-sync-settings`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      setAutoSyncSettings(res.data);
    } catch (error) {
      toast.error('Failed to update auto-sync settings');
    }
  };

  const triggerAutoSync = async () => {
    setTriggeringAutoSync(true);
    try {
      await axios.post(
        `${API}/admin/db-sync/trigger-auto-sync`,
        {},
        { headers: { Authorization: `Bearer ${adminToken}` } }
      );
      toast.success('Auto-sync job triggered! Check back in a few minutes.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to trigger auto-sync'));
    } finally {
      setTriggeringAutoSync(false);
    }
  };

  const clearCache = async () => {
    setClearingCache(true);
    try {
      await axios.post(`${API}/admin/cache/clear`, {}, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      toast.success('Search cache cleared successfully');
      loadData();
    } catch (error) {
      toast.error('Failed to clear cache');
    } finally {
      setClearingCache(false);
    }
  };

  const testSunhotelsConnection = async () => {
    setTestingSunhotels(true);
    setSunhotelsTestResult(null);
    try {
      const response = await axios.post(
        `${API}/admin/db-sync/test-sunhotels`,
        {},
        { headers: { Authorization: `Bearer ${adminToken}` } }
      );
      setSunhotelsTestResult(response.data);
      if (response.data.success) {
        toast.success('Sunhotels API connection successful');
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      setSunhotelsTestResult({ success: false, message: error.response?.data?.detail || 'Connection test failed' });
      toast.error('Connection test failed');
    } finally {
      setTestingSunhotels(false);
    }
  };

  const testMysqlConnection = async () => {
    setTestingMysql(true);
    setMysqlTestResult(null);
    try {
      const response = await axios.post(
        `${API}/admin/db-sync/test-mysql`,
        {},
        { headers: { Authorization: `Bearer ${adminToken}` } }
      );
      setMysqlTestResult(response.data);
      if (response.data.success) {
        toast.success('MySQL connection successful');
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      setMysqlTestResult({ success: false, message: error.response?.data?.detail || 'Connection test failed' });
      toast.error('Connection test failed');
    } finally {
      setTestingMysql(false);
    }
  };

  if (!settings) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Admin navigation items with icons
  const adminNavItems = [
    { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
    { id: 'settings', icon: Settings, label: 'Settings' },
    { id: 'news', icon: Newspaper, label: 'News' },
    { id: 'ai-blog', icon: Bot, label: 'AI Blog' },
    { id: 'page-banners', icon: ImageIcon, label: 'Page Banners', onClick: loadPageBanners },
    { id: 'aftersale', icon: Gift, label: 'After Sale', onClick: loadAfterSaleData },
    { id: 'destinations', icon: MapPin, label: 'Destinations', onClick: loadDestinations },
    { id: 'comparison', icon: BarChart3, label: 'Price Compare' },
    { id: 'lastminute', icon: Clock, label: 'Last Minute', onClick: () => { loadStoredLastMinute(); loadLastMinuteDestinations(); } },
    { id: 'nearby-hotels', icon: Building2, label: 'Nearby Hotels' },
    { id: 'passcodes', icon: Ticket, label: 'Pass Codes' },
    { id: 'referrals', icon: Users, label: 'Referrals' },
    { id: 'referral-tiers', icon: Trophy, label: 'Referral Tiers', onClick: loadReferralTiers },
    { id: 'testimonials', icon: MessageSquare, label: 'Testimonials' },
    { id: 'feedback', icon: ThumbsUp, label: 'Surveys & Feedback', onClick: loadFeedbackData },
    { id: 'newsletter', icon: Mail, label: 'Newsletter', onClick: loadNewsletterData },
    { id: 'contact', icon: Phone, label: 'Contact Page' },
    { id: 'bookings', icon: CalendarIcon, label: 'Bookings' },
    { id: 'users', icon: User, label: 'Users' },
    { id: 'email-forwarding', icon: Send, label: 'Email Forwarding', onClick: loadEmailForwardingData },
    { id: 'checkin-reminders', icon: Bell, label: 'Check-in Reminders', onClick: loadCheckinRemindersData },
    { id: 'templates', icon: FileText, label: 'Email Templates' },
    { id: 'pwa', icon: Smartphone, label: 'PWA Analytics', onClick: loadPwaAnalytics },
    { id: 'transfers', icon: Plane, label: 'Transfers', onClick: loadTransferSettings },
    { id: 'partners', icon: Briefcase, label: 'Partners', onClick: loadPartnerSettings },
    { id: 'partner-pages', icon: FileText, label: 'Partner Pages', onClick: loadPartnerPages },
    { id: 'media-library', icon: ImageIcon, label: 'Media Library', onClick: loadMediaLibrary },
    { id: 'translations', icon: Languages, label: 'Translations', onClick: loadTranslations },
    { id: 'popup', icon: Sparkles, label: 'Warmup Popup' },
  ];

  return (
    <div className="min-h-screen bg-secondary/10" data-testid="admin-dashboard">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-card border-b px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
          <span className="font-semibold">Admin Panel</span>
        </div>
        <Button variant="outline" size="sm" onClick={handleLogout}>
          <LogOut className="w-4 h-4" />
        </Button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 z-40 h-full bg-card border-r transition-all duration-300
        ${sidebarOpen ? 'w-64' : 'w-20'}
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b">
          {sidebarOpen && (
            <Link to="/admin/dashboard" className="flex items-center gap-2">
              <img src="/assets/logo.png" alt="Freestays" className="h-8 w-auto" />
              <span className="font-bold text-lg">Admin</span>
            </Link>
          )}
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden lg:flex"
          >
            {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </Button>
        </div>

        {/* Admin Info */}
        {sidebarOpen && (
          <div className="px-4 py-3 border-b bg-secondary/30">
            <p className="text-sm font-medium truncate">{adminEmail}</p>
            <Badge variant="outline" className="mt-1 text-xs">Administrator</Badge>
          </div>
        )}

        {/* Navigation */}
        <nav className="p-3 space-y-1 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 180px)' }}>
          {adminNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.onClick) item.onClick();
                  setMobileMenuOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                  ${isActive 
                    ? 'bg-primary text-primary-foreground' 
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  }
                  ${!sidebarOpen ? 'justify-center' : ''}
                `}
                title={!sidebarOpen ? item.label : undefined}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {sidebarOpen && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Logout at bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-3 border-t bg-card">
          <Button 
            variant="ghost" 
            className={`w-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10 ${!sidebarOpen ? 'justify-center' : ''}`}
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4" />
            {sidebarOpen && <span>Logout</span>}
          </Button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 z-30 bg-black/50"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className={`transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-20'} pt-16 lg:pt-0`}>
        <div className="p-6">
          {/* Stats Overview - Always visible */}
          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <Card className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Users className="w-5 h-5 text-primary" />
                  <span className="text-2xl font-bold">{stats.total_users || 0}</span>
                </div>
                <p className="text-sm text-muted-foreground">Total Users</p>
              </Card>
              <Card className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Ticket className="w-5 h-5 text-primary" />
                  <span className="text-2xl font-bold">{stats.total_bookings || 0}</span>
                </div>
                <p className="text-sm text-muted-foreground">Bookings</p>
              </Card>
              <Card className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <DollarSign className="w-5 h-5 text-primary" />
                  <span className="text-2xl font-bold">€{stats.total_revenue?.toFixed(0) || 0}</span>
                </div>
                <p className="text-sm text-muted-foreground">Revenue</p>
              </Card>
              <Card className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Crown className="w-5 h-5 text-primary" />
                  <span className="text-2xl font-bold">{stats.active_passes || 0}</span>
                </div>
                <p className="text-sm text-muted-foreground">Active Passes</p>
              </Card>
            </div>
          )}

          {/* Tab Content */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="hidden">
              {adminNavItems.map(item => (
                <TabsTrigger key={item.id} value={item.id}>{item.label}</TabsTrigger>
              ))}
            </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Sunhotels API Status</CardTitle>
                <CardDescription>Current connection settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
                  <div>
                    <p className="font-semibold">Current Mode</p>
                    <p className="text-sm text-muted-foreground">Active credentials</p>
                  </div>
                  <Badge className={settings.sunhotels_mode === 'live' ? 'bg-primary/100' : 'bg-orange-500'}>
                    {settings.sunhotels_mode?.toUpperCase() || 'LIVE'}
                  </Badge>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button 
                    className="flex-1"
                    variant={settings.sunhotels_mode === 'live' ? 'default' : 'outline'}
                    onClick={() => switchMode('live')}
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Switch to LIVE
                  </Button>
                  <Button 
                    className="flex-1"
                    variant={settings.sunhotels_mode === 'test' ? 'default' : 'outline'}
                    onClick={() => switchMode('test')}
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    Switch to TEST
                  </Button>
                </div>
                <Separator />
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Username:</span>
                    <span className="font-medium">{settings.sunhotels_username}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Password:</span>
                    <span className="font-medium">{settings.sunhotels_password_masked}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Search Cache Performance Widget */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Zap className="w-5 h-5 text-yellow-500" />
                      Search Cache Performance
                    </CardTitle>
                    <CardDescription>Autocomplete search optimization stats</CardDescription>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={clearCache}
                    disabled={clearingCache}
                  >
                    {clearingCache ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <Trash2 className="w-4 h-4 mr-2" />
                    )}
                    Clear Cache
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {cacheStats ? (
                  <div className="space-y-4">
                    {/* Hit Rate Gauge */}
                    <div className="flex items-center justify-center">
                      <div className="relative w-32 h-32">
                        <svg className="w-32 h-32 transform -rotate-90">
                          <circle
                            cx="64"
                            cy="64"
                            r="56"
                            stroke="currentColor"
                            strokeWidth="12"
                            fill="none"
                            className="text-secondary"
                          />
                          <circle
                            cx="64"
                            cy="64"
                            r="56"
                            stroke="currentColor"
                            strokeWidth="12"
                            fill="none"
                            strokeDasharray={`${parseFloat(cacheStats.hit_rate) * 3.51} 351`}
                            className="text-green-500"
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-2xl font-bold">{cacheStats.hit_rate}</span>
                          <span className="text-xs text-muted-foreground">Hit Rate</span>
                        </div>
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg text-center">
                        <p className="text-2xl font-bold text-green-600 dark:text-green-400">{cacheStats.hits}</p>
                        <p className="text-xs text-muted-foreground">Cache Hits</p>
                      </div>
                      <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg text-center">
                        <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{cacheStats.misses}</p>
                        <p className="text-xs text-muted-foreground">Cache Misses</p>
                      </div>
                      <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-center">
                        <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{cacheStats.size}</p>
                        <p className="text-xs text-muted-foreground">Cached Items</p>
                      </div>
                      <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg text-center">
                        <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{cacheStats.max_size}</p>
                        <p className="text-xs text-muted-foreground">Max Capacity</p>
                      </div>
                    </div>

                    {/* Info Bar */}
                    <div className="flex items-center justify-between text-sm text-muted-foreground bg-secondary/30 rounded-lg p-3">
                      <span className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        TTL: {Math.floor(cacheStats.ttl_seconds / 60)} minutes
                      </span>
                      <span className="flex items-center gap-2">
                        <Database className="w-4 h-4" />
                        {((cacheStats.size / cacheStats.max_size) * 100).toFixed(0)}% used
                      </span>
                    </div>

                    {/* Performance Tip */}
                    {parseFloat(cacheStats.hit_rate) > 50 && (
                      <div className="flex items-start gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-green-700 dark:text-green-300">Cache is performing well!</p>
                          <p className="text-xs text-green-600 dark:text-green-400">Most searches are being served from cache (40x faster)</p>
                        </div>
                      </div>
                    )}
                    {parseFloat(cacheStats.hit_rate) <= 50 && cacheStats.hits + cacheStats.misses > 10 && (
                      <div className="flex items-start gap-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                        <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-yellow-700 dark:text-yellow-300">Cache warming up</p>
                          <p className="text-xs text-yellow-600 dark:text-yellow-400">Hit rate will improve as users perform more searches</p>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Database className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Cache statistics unavailable</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Database Sync Widget */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Database className="w-5 h-5 text-blue-500" />
                      Hotel Images Database Sync
                    </CardTitle>
                    <CardDescription>Sync missing hotel images from Sunhotels API to local database</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setShowSyncSettings(!showSyncSettings)}
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      {showSyncSettings ? 'Hide Settings' : 'Settings'}
                    </Button>
                    <Button 
                      variant="default" 
                      size="sm"
                      onClick={() => runBatchSync(10)}
                      disabled={syncingDb}
                    >
                      {syncingDb ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      ) : (
                        <RefreshCw className="w-4 h-4 mr-2" />
                      )}
                      Sync 10 Hotels
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Connection Test Section - Always Visible */}
                {showSyncSettings && (
                  <div className="p-4 bg-secondary/30 rounded-lg space-y-4">
                    <p className="font-semibold text-sm">Connection Tests</p>
                    
                    {/* Sunhotels API Test */}
                    <div className="flex items-center justify-between p-3 bg-background rounded-lg border">
                      <div className="flex items-center gap-3">
                        <Globe className="w-5 h-5 text-blue-500" />
                        <div>
                          <p className="font-medium text-sm">Sunhotels API</p>
                          <p className="text-xs text-muted-foreground">xml.sunhotels.net/15</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {sunhotelsTestResult && (
                          <Badge variant={sunhotelsTestResult.success ? "default" : "destructive"} className="text-xs">
                            {sunhotelsTestResult.success ? "Connected" : "Failed"}
                          </Badge>
                        )}
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={testSunhotelsConnection}
                          disabled={testingSunhotels}
                        >
                          {testingSunhotels ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <Zap className="w-4 h-4 mr-1" />
                              Test
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                    
                    {/* Sunhotels Test Result Details */}
                    {sunhotelsTestResult?.details && (
                      <div className="ml-8 p-2 bg-secondary/50 rounded text-xs space-y-1">
                        <p><span className="text-muted-foreground">Endpoint:</span> {sunhotelsTestResult.details.api_endpoint}</p>
                        <p><span className="text-muted-foreground">Username:</span> {sunhotelsTestResult.details.username}</p>
                        {sunhotelsTestResult.details.test_hotel && (
                          <p><span className="text-muted-foreground">Test Hotel:</span> {sunhotelsTestResult.details.test_hotel} ({sunhotelsTestResult.details.images_found} images)</p>
                        )}
                      </div>
                    )}

                    {/* MySQL Database Test */}
                    <div className="flex items-center justify-between p-3 bg-background rounded-lg border">
                      <div className="flex items-center gap-3">
                        <Database className="w-5 h-5 text-green-500" />
                        <div>
                          <p className="font-medium text-sm">MySQL Database</p>
                          <p className="text-xs text-muted-foreground">Static hotel data</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {mysqlTestResult && (
                          <Badge variant={mysqlTestResult.success ? "default" : "destructive"} className="text-xs">
                            {mysqlTestResult.success ? "Connected" : mysqlTestResult.details?.configured === false ? "Not Configured" : "Failed"}
                          </Badge>
                        )}
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={testMysqlConnection}
                          disabled={testingMysql}
                        >
                          {testingMysql ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <Zap className="w-4 h-4 mr-1" />
                              Test
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                    
                    {/* MySQL Test Result Details */}
                    {mysqlTestResult?.details && mysqlTestResult.success && (
                      <div className="ml-8 p-2 bg-secondary/50 rounded text-xs space-y-1">
                        <p><span className="text-muted-foreground">Host:</span> {mysqlTestResult.details.host}</p>
                        <p><span className="text-muted-foreground">Database:</span> {mysqlTestResult.details.database}</p>
                        <p><span className="text-muted-foreground">Hotels in Lookup:</span> {mysqlTestResult.details.hotels_in_lookup?.toLocaleString()}</p>
                        <p><span className="text-muted-foreground">Hotels with Images:</span> {mysqlTestResult.details.hotels_with_images?.toLocaleString()}</p>
                      </div>
                    )}
                    
                    {/* Configure MySQL Link */}
                    {mysqlTestResult?.details?.configured === false && (
                      <div className="ml-8 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded text-xs">
                        <p className="text-yellow-700 dark:text-yellow-400">
                          MySQL database not configured. Go to <strong>Settings</strong> tab → <strong>Static Database Connection</strong> to configure.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {dbSyncStatus && !dbSyncStatus.error ? (
                  <div className="space-y-4">
                    {/* Coverage Progress */}
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-muted-foreground">Image Coverage</span>
                        <span className="font-semibold">{dbSyncStatus.coverage_percent}%</span>
                      </div>
                      <div className="w-full h-3 bg-secondary rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-500"
                          style={{ width: `${dbSyncStatus.coverage_percent}%` }}
                        />
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-center">
                        <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{dbSyncStatus.total_hotels_in_lookup?.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">Total Hotels</p>
                      </div>
                      <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg text-center">
                        <p className="text-2xl font-bold text-green-600 dark:text-green-400">{dbSyncStatus.lookup_hotels_with_images?.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">With Images</p>
                      </div>
                      <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg text-center">
                        <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{dbSyncStatus.lookup_hotels_missing_images?.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">Missing Images</p>
                      </div>
                      <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg text-center">
                        <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{dbSyncStatus.hotels_with_images_in_bravo?.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">In Bravo Table</p>
                      </div>
                    </div>

                    {/* Batch Sync Options */}
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => runBatchSync(5)} disabled={syncingDb}>
                        Sync 5
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => runBatchSync(20)} disabled={syncingDb}>
                        Sync 20
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => runBatchSync(50)} disabled={syncingDb}>
                        Sync 50
                      </Button>
                    </div>

                    {/* Sync Results */}
                    {syncResults && (
                      <div className="p-3 bg-secondary/30 rounded-lg">
                        <p className="text-sm font-semibold mb-2">Last Sync Results</p>
                        <div className="flex flex-wrap gap-3 text-sm mb-2">
                          <span className="text-green-600 dark:text-green-400">✓ {syncResults.synced} with images</span>
                          {syncResults.no_images > 0 && (
                            <span className="text-yellow-600 dark:text-yellow-400">○ {syncResults.no_images} no images in API</span>
                          )}
                          {syncResults.failed > 0 && (
                            <span className="text-red-600 dark:text-red-400">✗ {syncResults.failed} errors</span>
                          )}
                        </div>
                        {syncResults.message && (
                          <p className="text-xs text-muted-foreground mb-2">{syncResults.message}</p>
                        )}
                        {syncResults.results && syncResults.results.length > 0 && (
                          <ScrollArea className="h-32 mt-2">
                            <div className="space-y-1 text-xs">
                              {syncResults.results.map((r, i) => (
                                <div key={i} className="flex items-center justify-between py-1 border-b border-border/30">
                                  <span className="truncate max-w-[200px]">{r.name}</span>
                                  <Badge 
                                    variant={r.status === 'synced' ? 'default' : r.status === 'no_images_in_api' ? 'outline' : 'secondary'} 
                                    className={`text-xs ${r.status === 'no_images_in_api' ? 'text-yellow-600 border-yellow-400' : ''}`}
                                  >
                                    {r.status === 'synced' ? `${r.images} imgs` : r.status === 'no_images_in_api' ? 'no images' : r.status}
                                  </Badge>
                                </div>
                              ))}
                            </div>
                          </ScrollArea>
                        )}
                      </div>
                    )}

                    {/* Sample Missing Hotels */}
                    {dbSyncStatus.sample_missing && dbSyncStatus.sample_missing.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold mb-2 text-muted-foreground">Hotels Missing Images (sample)</p>
                        <ScrollArea className="h-40">
                          <div className="space-y-1">
                            {dbSyncStatus.sample_missing.map((hotel, i) => (
                              <div key={i} className="flex items-center justify-between py-2 px-3 bg-secondary/20 rounded-lg hover:bg-secondary/40 transition-colors">
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium truncate">{hotel.name}</p>
                                  <p className="text-xs text-muted-foreground">{hotel.country} • ID: {hotel.hotel_id}</p>
                                </div>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => syncSingleHotel(hotel.hotel_id)}
                                  className="h-7 px-2"
                                >
                                  <RefreshCw className="w-3 h-3" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
                      </div>
                    )}
                  </div>
                ) : dbSyncStatus?.error ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-50 text-red-500" />
                    <p className="text-red-500">{dbSyncStatus.error}</p>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Database className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Database sync status unavailable</p>
                    <p className="text-xs mt-1">Configure static database connection in Settings</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Auto-Sync Settings Card */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-green-500" />
                      Scheduled Auto-Sync
                    </CardTitle>
                    <CardDescription>Automatically sync hotel images daily at 3:00 AM UTC</CardDescription>
                  </div>
                  {autoSyncSettings && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        {autoSyncSettings.enabled ? 'Enabled' : 'Disabled'}
                      </span>
                      <Switch
                        checked={autoSyncSettings.enabled}
                        onCheckedChange={(checked) => updateAutoSyncSettings('enabled', checked)}
                      />
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {autoSyncSettings ? (
                  <div className="space-y-4">
                    {/* Batch Size Setting */}
                    <div className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                      <div>
                        <p className="font-medium">Batch Size</p>
                        <p className="text-xs text-muted-foreground">Hotels to sync per run (10-200)</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min="10"
                          max="200"
                          value={autoSyncSettings.batch_size}
                          onChange={(e) => {
                            const val = parseInt(e.target.value);
                            if (val >= 10 && val <= 200) {
                              updateAutoSyncSettings('batch_size', val);
                            }
                          }}
                          className="w-20 h-8"
                        />
                      </div>
                    </div>

                    {/* Last Run Info */}
                    {autoSyncSettings.last_run && (
                      <div className="p-3 bg-secondary/30 rounded-lg">
                        <p className="text-sm font-medium mb-2">Last Auto-Sync</p>
                        <p className="text-xs text-muted-foreground mb-2">
                          {new Date(autoSyncSettings.last_run).toLocaleString()}
                        </p>
                        {autoSyncSettings.last_result && (
                          <div className="space-y-1">
                            <div className="flex flex-wrap gap-3 text-sm">
                              <span className="text-green-600 dark:text-green-400">
                                ✓ {autoSyncSettings.last_result.synced} with images
                              </span>
                              {autoSyncSettings.last_result.no_images > 0 && (
                                <span className="text-yellow-600 dark:text-yellow-400">
                                  ○ {autoSyncSettings.last_result.no_images} no images in API
                                </span>
                              )}
                              {autoSyncSettings.last_result.failed > 0 && (
                                <span className="text-red-600 dark:text-red-400">
                                  ✗ {autoSyncSettings.last_result.failed} errors
                                </span>
                              )}
                            </div>
                            {autoSyncSettings.last_result.message && (
                              <p className="text-xs text-muted-foreground">
                                {autoSyncSettings.last_result.message}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Manual Trigger Button */}
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={triggerAutoSync}
                        disabled={triggeringAutoSync || !autoSyncSettings.enabled}
                      >
                        {triggeringAutoSync ? (
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        ) : (
                          <Play className="w-4 h-4 mr-2" />
                        )}
                        Run Now
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={loadData}
                      >
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Refresh Status
                      </Button>
                    </div>

                    {/* Schedule Info */}
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Next run: Daily at 3:00 AM UTC
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4 text-muted-foreground">
                    <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Loading auto-sync settings...</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {bookings.slice(0, 5).map(booking => (
                    <div key={booking.booking_id} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{booking.hotel_name}</p>
                        <p className="text-sm text-muted-foreground">{booking.guest_email}</p>
                      </div>
                      <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                        {booking.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* After Sale Tab */}
          <TabsContent value="aftersale" className="space-y-6">
            {/* Stats Overview */}
            <div className="grid grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-3xl font-bold">{afterSaleStats.total}</p>
                  <p className="text-sm text-muted-foreground">Total Records</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-3xl font-bold text-yellow-600">{afterSaleStats.pending}</p>
                  <p className="text-sm text-muted-foreground">Pending</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-3xl font-bold text-blue-600">{afterSaleStats.contacted}</p>
                  <p className="text-sm text-muted-foreground">Contacted</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-3xl font-bold text-green-600">{afterSaleStats.resolved}</p>
                  <p className="text-sm text-muted-foreground">Resolved</p>
                </CardContent>
              </Card>
            </div>

            {/* Email Templates */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Mail className="w-5 h-5" />
                      After Sale Email Templates
                    </CardTitle>
                    <CardDescription>Customize follow-up emails for failed/expired payments</CardDescription>
                  </div>
                  {/* Language Selector */}
                  <Select value={afterSaleLang} onValueChange={async (val) => {
                    // Save current templates to cache before switching
                    setAfterSaleAllTemplates(prev => ({ ...prev, [afterSaleLang]: afterSaleTemplates }));
                    setAfterSaleLang(val);
                    // Load templates for new language from cache or API
                    if (afterSaleAllTemplates[val]) {
                      setAfterSaleTemplates(afterSaleAllTemplates[val]);
                    } else {
                      await loadAfterSaleTemplatesForLang(val);
                    }
                  }}>
                    <SelectTrigger className="w-[160px]">
                      <Globe className="w-4 h-4 mr-2" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">🇬🇧 English</SelectItem>
                      <SelectItem value="nl">🇳🇱 Nederlands</SelectItem>
                      <SelectItem value="de">🇩🇪 Deutsch</SelectItem>
                      <SelectItem value="fr">🇫🇷 Français</SelectItem>
                      <SelectItem value="es">🇪🇸 Español</SelectItem>
                      <SelectItem value="it">🇮🇹 Italiano</SelectItem>
                      <SelectItem value="pl">🇵🇱 Polski</SelectItem>
                      <SelectItem value="sv">🇸🇪 Svenska</SelectItem>
                      <SelectItem value="da">🇩🇰 Dansk</SelectItem>
                      <SelectItem value="no">🇳🇴 Norsk</SelectItem>
                      <SelectItem value="tr">🇹🇷 Türkçe</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-4 p-4 bg-secondary/30 rounded-lg">
                  <Switch
                    checked={afterSaleTemplates.auto_send}
                    onCheckedChange={(checked) => setAfterSaleTemplates(prev => ({ ...prev, auto_send: checked }))}
                  />
                  <div>
                    <p className="font-medium">Auto-send emails on payment failure</p>
                    <p className="text-sm text-muted-foreground">Automatically send follow-up email when a payment fails or expires</p>
                  </div>
                </div>

                <div className="grid gap-6">
                  {/* No Payment Template */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-red-500" />
                        No Payment / Payment Failed
                      </Label>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            setAfterSaleLinkTarget('no_payment');
                            setAfterSaleLinkUrl('');
                            setAfterSaleLinkText('');
                            setShowAfterSaleLinkDialog(true);
                          }}
                        >
                          <ExternalLink className="w-4 h-4 mr-1" /> Add Link
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            setAfterSaleMediaTarget('no_payment');
                            loadMediaLibrary();
                            setShowAfterSaleMediaPicker(true);
                          }}
                        >
                          <ImageIcon className="w-4 h-4 mr-1" /> Add Media
                        </Button>
                      </div>
                    </div>
                    <Textarea
                      value={afterSaleTemplates.no_payment}
                      onChange={(e) => setAfterSaleTemplates(prev => ({ ...prev, no_payment: e.target.value }))}
                      placeholder="We noticed your payment didn't go through. Would you like to complete your booking?"
                      rows={4}
                      className="font-mono text-sm"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Supports HTML: &lt;a href="..."&gt;Link&lt;/a&gt;, &lt;img src="..."&gt;</p>
                  </div>

                  {/* Stop Payment Template */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label className="flex items-center gap-2">
                        <XCircle className="w-4 h-4 text-orange-500" />
                        Stop Payment / Cancelled
                      </Label>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            setAfterSaleLinkTarget('stop_payment');
                            setAfterSaleLinkUrl('');
                            setAfterSaleLinkText('');
                            setShowAfterSaleLinkDialog(true);
                          }}
                        >
                          <ExternalLink className="w-4 h-4 mr-1" /> Add Link
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            setAfterSaleMediaTarget('stop_payment');
                            loadMediaLibrary();
                            setShowAfterSaleMediaPicker(true);
                          }}
                        >
                          <ImageIcon className="w-4 h-4 mr-1" /> Add Media
                        </Button>
                      </div>
                    </div>
                    <Textarea
                      value={afterSaleTemplates.stop_payment}
                      onChange={(e) => setAfterSaleTemplates(prev => ({ ...prev, stop_payment: e.target.value }))}
                      placeholder="We understand you stopped your payment. Is there anything we can help you with?"
                      rows={4}
                      className="font-mono text-sm"
                    />
                  </div>

                  {/* Not Interested Template */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label className="flex items-center gap-2">
                        <ThumbsUp className="w-4 h-4 text-gray-500" />
                        Not Interested
                      </Label>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            setAfterSaleLinkTarget('not_interested');
                            setAfterSaleLinkUrl('');
                            setAfterSaleLinkText('');
                            setShowAfterSaleLinkDialog(true);
                          }}
                        >
                          <ExternalLink className="w-4 h-4 mr-1" /> Add Link
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            setAfterSaleMediaTarget('not_interested');
                            loadMediaLibrary();
                            setShowAfterSaleMediaPicker(true);
                          }}
                        >
                          <ImageIcon className="w-4 h-4 mr-1" /> Add Media
                        </Button>
                      </div>
                    </div>
                    <Textarea
                      value={afterSaleTemplates.not_interested}
                      onChange={(e) => setAfterSaleTemplates(prev => ({ ...prev, not_interested: e.target.value }))}
                      placeholder="We're sorry to see you go. Would you like to share feedback about what we could improve?"
                      rows={4}
                      className="font-mono text-sm"
                    />
                  </div>

                  {/* New Offers Template */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-green-500" />
                        New Offers / Promotions
                      </Label>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            setAfterSaleLinkTarget('new_offers');
                            setAfterSaleLinkUrl('');
                            setAfterSaleLinkText('');
                            setShowAfterSaleLinkDialog(true);
                          }}
                        >
                          <ExternalLink className="w-4 h-4 mr-1" /> Add Link
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            setAfterSaleMediaTarget('new_offers');
                            loadMediaLibrary();
                            setShowAfterSaleMediaPicker(true);
                          }}
                        >
                          <ImageIcon className="w-4 h-4 mr-1" /> Add Media
                        </Button>
                      </div>
                    </div>
                    <Textarea
                      value={afterSaleTemplates.new_offers}
                      onChange={(e) => setAfterSaleTemplates(prev => ({ ...prev, new_offers: e.target.value }))}
                      placeholder="We have exciting new offers that might interest you! Check out our latest deals."
                      rows={4}
                      className="font-mono text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button onClick={saveAfterSaleTemplates} disabled={savingAfterSaleTemplates}>
                    {savingAfterSaleTemplates ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
                    ) : (
                      <><Save className="w-4 h-4 mr-2" /> Save Templates ({afterSaleLang.toUpperCase()})</>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Add Link Dialog for After Sale */}
            <Dialog open={showAfterSaleLinkDialog} onOpenChange={setShowAfterSaleLinkDialog}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Link</DialogTitle>
                  <DialogDescription>Insert a hyperlink into your email template</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Link URL</Label>
                    <Input 
                      value={afterSaleLinkUrl}
                      onChange={(e) => setAfterSaleLinkUrl(e.target.value)}
                      placeholder="https://freestays.eu/..."
                    />
                  </div>
                  <div>
                    <Label>Link Text</Label>
                    <Input 
                      value={afterSaleLinkText}
                      onChange={(e) => setAfterSaleLinkText(e.target.value)}
                      placeholder="Click here"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowAfterSaleLinkDialog(false)}>Cancel</Button>
                  <Button onClick={() => {
                    if (afterSaleLinkTarget && afterSaleLinkUrl) {
                      const linkHtml = `<a href="${afterSaleLinkUrl}" style="color:#2563eb;text-decoration:underline;">${afterSaleLinkText || afterSaleLinkUrl}</a>`;
                      setAfterSaleTemplates(prev => ({
                        ...prev,
                        [afterSaleLinkTarget]: (prev[afterSaleLinkTarget] || '') + linkHtml
                      }));
                      setShowAfterSaleLinkDialog(false);
                      safeToast.success('Link added to template');
                    }
                  }}>
                    Insert Link
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Media Picker Dialog for After Sale */}
            <Dialog open={showAfterSaleMediaPicker} onOpenChange={setShowAfterSaleMediaPicker}>
              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Select Image from Media Library</DialogTitle>
                  <DialogDescription>Choose an image to insert into your email template</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  {/* Folder Selection */}
                  <div className="flex gap-2 flex-wrap">
                    <Button 
                      variant={selectedMediaFolder === '' ? 'default' : 'outline'} 
                      size="sm"
                      onClick={() => { setSelectedMediaFolder(''); loadMediaImages(''); }}
                    >
                      Root
                    </Button>
                    {mediaFolders.map(folder => (
                      <Button 
                        key={folder.name}
                        variant={selectedMediaFolder === folder.name ? 'default' : 'outline'} 
                        size="sm"
                        onClick={() => { setSelectedMediaFolder(folder.name); loadMediaImages(folder.name); }}
                      >
                        {folder.name} ({folder.image_count})
                      </Button>
                    ))}
                  </div>
                  
                  {/* Image Grid */}
                  <div className="grid grid-cols-4 gap-4">
                    {mediaImages.map(image => (
                      <div 
                        key={image.name}
                        className="border rounded-lg p-2 cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors"
                        onClick={() => {
                          if (afterSaleMediaTarget) {
                            const imageUrl = `${BACKEND_URL}${image.path}`;
                            
                            // Handle banner image differently - just set the URL
                            if (afterSaleMediaTarget === 'banner_image') {
                              setBannerForm(prev => ({ ...prev, image_url: imageUrl }));
                              setShowAfterSaleMediaPicker(false);
                              safeToast.success('Banner image selected');
                              return;
                            }
                            
                            // For email templates, insert HTML
                            const imgHtml = `<img src="${imageUrl}" alt="" style="max-width:100%;margin:10px 0;" />`;
                            setAfterSaleTemplates(prev => ({
                              ...prev,
                              [afterSaleMediaTarget]: (prev[afterSaleMediaTarget] || '') + imgHtml
                            }));
                            setShowAfterSaleMediaPicker(false);
                            safeToast.success('Image added to template');
                          }
                        }}
                      >
                        <img 
                          src={`${BACKEND_URL}${image.path}`}
                          alt={image.name}
                          className="w-full h-24 object-cover rounded"
                        />
                        <p className="text-xs mt-1 truncate">{image.name}</p>
                      </div>
                    ))}
                    {mediaImages.length === 0 && (
                      <p className="col-span-4 text-center text-muted-foreground py-8">No images in this folder. Upload images in Media Library first.</p>
                    )}
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            {/* Failed Payments List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  Failed/Expired Payments
                </CardTitle>
                <CardDescription>Customers who didn't complete their payment - follow up for after-sale</CardDescription>
              </CardHeader>
              <CardContent>
                {loadingAfterSale ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : afterSaleRecords.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-500" />
                    <p>No failed payments to follow up on</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Customer</TableHead>
                        <TableHead>Hotel</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {afterSaleRecords.map((record) => (
                        <TableRow key={record.session_id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{record.customer_name || 'Unknown'}</p>
                              <p className="text-sm text-muted-foreground">{record.customer_email || 'No email'}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{record.hotel_name || 'N/A'}</p>
                              {record.check_in && (
                                <p className="text-sm text-muted-foreground">{record.check_in} - {record.check_out}</p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>€{record.amount?.toFixed(2) || '0.00'}</TableCell>
                          <TableCell>
                            <Badge variant={record.failure_type === 'expired' ? 'secondary' : 'destructive'}>
                              {record.failure_type === 'expired' ? 'Expired' : 'Payment Failed'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Select
                              value={record.status}
                              onValueChange={(value) => updateAfterSaleRecord(record.session_id, { status: value })}
                            >
                              <SelectTrigger className="w-28">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="contacted">Contacted</SelectItem>
                                <SelectItem value="resolved">Resolved</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(record.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="outline" size="sm" disabled={sendingAfterSaleEmail === record.session_id}>
                                  {sendingAfterSaleEmail === record.session_id ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <><Send className="w-4 h-4 mr-1" /> Send Email</>
                                  )}
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => sendAfterSaleEmail(record.session_id, 'no_payment')}>
                                  <CreditCard className="w-4 h-4 mr-2 text-red-500" />
                                  No Payment
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => sendAfterSaleEmail(record.session_id, 'stop_payment')}>
                                  <XCircle className="w-4 h-4 mr-2 text-orange-500" />
                                  Stop Payment
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => sendAfterSaleEmail(record.session_id, 'not_interested')}>
                                  <ThumbsUp className="w-4 h-4 mr-2 text-gray-500" />
                                  Not Interested
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => sendAfterSaleEmail(record.session_id, 'new_offers')}>
                                  <Tag className="w-4 h-4 mr-2 text-green-500" />
                                  New Offers
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            {/* Domain Settings Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-5 h-5" />
                  Domain Settings
                </CardTitle>
                <CardDescription>Configure the domain used in all emails and links</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 mb-4">
                  <div className="flex gap-2">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-amber-800 dark:text-amber-200">
                      <p className="font-semibold mb-1">Important</p>
                      <p>This domain is used in all transactional emails including: email verification, password reset, welcome emails, booking confirmations, and newsletters.</p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label>Select Domain</Label>
                    <Select
                      value={settings.site_domain || 'freestays'}
                      onValueChange={(value) => {
                        updateSetting('site_domain', value);
                        if (value === 'freestays') {
                          updateSetting('site_url', 'https://freestays.eu');
                        } else if (value === 'traveler') {
                          updateSetting('site_url', 'https://traveler.eu');
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select domain" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="freestays">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-500" />
                            freestays.eu (Default)
                          </div>
                        </SelectItem>
                        <SelectItem value="traveler">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-gray-400" />
                            traveler.eu (Legacy)
                          </div>
                        </SelectItem>
                        <SelectItem value="custom">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-blue-500" />
                            Custom Domain
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {settings.site_domain === 'custom' && (
                    <div>
                      <Label>Custom Domain URL</Label>
                      <Input 
                        placeholder="https://yourdomain.com" 
                        value={settings.site_url || ''}
                        onChange={(e) => updateSetting('site_url', e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground mt-1">Enter the full URL including https://</p>
                    </div>
                  )}
                  
                  <div className="pt-4 border-t">
                    <Label className="text-muted-foreground">Current Active Domain</Label>
                    <p className="text-lg font-mono font-semibold text-primary">{settings.site_url || 'https://freestays.eu'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Static Database Connection</CardTitle>
                <CardDescription>Configure MySQL database with Sunhotels hotel details (room images, amenities, themes, distances)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4">
                  <div className="flex gap-2">
                    <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-blue-800 dark:text-blue-200">
                      <p className="font-semibold mb-1">Required Tables</p>
                      <ul className="list-disc ml-4 space-y-1">
                        <li><code>ghwk_hotel_room_types</code> - Room images</li>
                        <li><code>ghwk_room_note_types</code> - Room descriptions</li>
                        <li><code>ghwk_themes</code> + <code>ghwk_hotel_themes</code> - Hotel themes for filtering</li>
                        <li><code>ghwk_bravo_hotels</code> - Distance info (distance_types_json)</li>
                        <li><code>ghwk_room_facilities</code> - Room size (m²) and amenities</li>
                      </ul>
                    </div>
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Database Host</Label>
                    <Input 
                      placeholder="e.g., static-db.example.com" 
                      value={settings.static_db_host || ''}
                      onChange={(e) => updateSetting('static_db_host', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Database Port</Label>
                    <Input 
                      placeholder="3306" 
                      value={settings.static_db_port || '3306'}
                      onChange={(e) => updateSetting('static_db_port', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Database Name</Label>
                    <Input 
                      placeholder="e.g., sunhotels_static" 
                      value={settings.static_db_name || ''}
                      onChange={(e) => updateSetting('static_db_name', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Database User</Label>
                    <Input 
                      placeholder="Database username" 
                      value={settings.static_db_user || ''}
                      onChange={(e) => updateSetting('static_db_user', e.target.value)}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label>Database Password</Label>
                    <Input 
                      type="password"
                      placeholder="Database password" 
                      value={settings.static_db_password || ''}
                      onChange={(e) => updateSetting('static_db_password', e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Pricing Settings</CardTitle>
                <CardDescription>Manage pass prices and fees</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>One-Time Pass Price (€)</Label>
                    <Input 
                      type="number" 
                      value={settings.pass_one_time_price}
                      onChange={(e) => updateSetting('pass_one_time_price', parseFloat(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Annual Pass Price (€)</Label>
                    <Input 
                      type="number" 
                      value={settings.pass_annual_price}
                      onChange={(e) => updateSetting('pass_annual_price', parseFloat(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Booking Fee (€)</Label>
                    <Input 
                      type="number" 
                      value={settings.booking_fee}
                      onChange={(e) => updateSetting('booking_fee', parseFloat(e.target.value))}
                    />
                  </div>
                  <div>
                    <Label>Discount Rate (%)</Label>
                    <Input 
                      type="number" 
                      value={settings.discount_rate * 100}
                      onChange={(e) => updateSetting('discount_rate', parseFloat(e.target.value) / 100)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>API Credentials</CardTitle>
                <CardDescription>Sunhotels API settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Sunhotels Username</Label>
                  <Input value={settings.sunhotels_username} readOnly />
                </div>
                <div>
                  <Label>Mode</Label>
                  <Select value={settings.sunhotels_mode} onValueChange={(value) => switchMode(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="live">LIVE - Freestays</SelectItem>
                      <SelectItem value="test">TEST - FreestaysTEST</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Stripe Payment Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Payment Settings (Stripe)
                </CardTitle>
                <CardDescription>Configure Stripe API keys for payment processing</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
                  <div>
                    <p className="font-semibold">Stripe Mode</p>
                    <p className="text-sm text-muted-foreground">Switch between test and live environments</p>
                  </div>
                  <Badge className={settings.stripe_mode === 'live' ? 'bg-primary/100' : 'bg-orange-500'}>
                    {settings.stripe_mode?.toUpperCase() || 'TEST'}
                  </Badge>
                </div>
                
                <div>
                  <Label>Stripe Mode</Label>
                  <Select value={settings.stripe_mode || 'test'} onValueChange={(value) => updateSetting('stripe_mode', value)}>
                    <SelectTrigger data-testid="stripe-mode-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="test">TEST Mode (Sandbox)</SelectItem>
                      <SelectItem value="live">LIVE Mode (Production)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                {/* Test Keys Section */}
                <div className="space-y-3 p-4 border border-orange-200 dark:border-orange-800 rounded-lg bg-orange-50/50 dark:bg-orange-900/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-orange-500">TEST</Badge>
                    <span className="font-semibold text-sm">Test Environment Keys</span>
                  </div>
                  
                  <div>
                    <Label>Test Secret Key</Label>
                    <Input 
                      type="password"
                      placeholder="sk_test_..." 
                      value={credentials.stripe_test_secret_key}
                      onChange={(e) => updateCredential('stripe_test_secret_key', e.target.value)}
                      data-testid="stripe-test-secret-key-input"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Backend API key for test mode</p>
                  </div>
                  
                  <div>
                    <Label>Test Publishable Key</Label>
                    <Input 
                      placeholder="pk_test_..." 
                      value={credentials.stripe_test_publishable_key}
                      onChange={(e) => updateCredential('stripe_test_publishable_key', e.target.value)}
                      data-testid="stripe-test-publishable-key-input"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Frontend key for test mode (safe to expose)</p>
                  </div>
                </div>

                <Separator />

                {/* Live Keys Section */}
                <div className="space-y-3 p-4 border border-primary/30 rounded-lg bg-primary/5">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-primary">LIVE</Badge>
                    <span className="font-semibold text-sm">Live Environment Keys</span>
                  </div>
                  
                  <div>
                    <Label>Live Secret Key</Label>
                    <Input 
                      type="password"
                      placeholder="sk_live_..." 
                      value={credentials.stripe_live_secret_key}
                      onChange={(e) => updateCredential('stripe_live_secret_key', e.target.value)}
                      data-testid="stripe-live-secret-key-input"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Backend API key for live mode</p>
                  </div>
                  
                  <div>
                    <Label>Live Publishable Key</Label>
                    <Input 
                      placeholder="pk_live_..." 
                      value={credentials.stripe_live_publishable_key}
                      onChange={(e) => updateCredential('stripe_live_publishable_key', e.target.value)}
                      data-testid="stripe-live-publishable-key-input"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Frontend key for live mode (safe to expose)</p>
                  </div>
                </div>

                {(credentials.stripe_live_secret_key || credentials.stripe_test_secret_key) && (
                  <div className="p-3 bg-primary/10 border border-primary/30 rounded-lg text-sm">
                    <div className="flex items-center gap-2 text-primary">
                      <CheckCircle className="w-4 h-4" />
                      <span>
                        {settings.stripe_mode === 'live' 
                          ? (credentials.stripe_live_secret_key ? 'Live keys configured' : 'Live keys not configured')
                          : (credentials.stripe_test_secret_key ? 'Test keys configured' : 'Test keys not configured')
                        }
                      </span>
                    </div>
                  </div>
                )}

                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 text-sm text-amber-800 dark:text-amber-200">
                  <div className="flex gap-2">
                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Important Security Notice</p>
                      <p>Never share your Stripe secret keys. Live keys will process real payments. Test with TEST mode first.</p>
                    </div>
                  </div>
                </div>
                
                {/* Save Credentials Button */}
                {credentialsChanged && (
                  <div className="flex items-center justify-between p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-300 dark:border-amber-700 rounded-lg">
                    <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
                      <AlertCircle className="w-5 h-5" />
                      <span className="font-medium">You have unsaved credential changes</span>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline"
                        onClick={resetCredentials} 
                        disabled={savingCredentials}
                        className="border-amber-300 text-amber-700 hover:bg-amber-100"
                        data-testid="reset-credentials-btn"
                      >
                        <RotateCcw className="w-4 h-4 mr-2" />
                        Reset
                      </Button>
                      <Button 
                        onClick={saveCredentials} 
                        disabled={savingCredentials}
                        className="bg-amber-600 hover:bg-amber-700"
                        data-testid="save-credentials-btn"
                      >
                        {savingCredentials ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <Save className="w-4 h-4 mr-2" />
                            Save All Credentials
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Email/SMTP Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-5 h-5" />
                  Email Settings (SMTP)
                </CardTitle>
                <CardDescription>Configure email notifications for booking confirmations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
                  <div>
                    <p className="font-semibold">Email Notifications</p>
                    <p className="text-sm text-muted-foreground">Send branded confirmation emails to guests</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={settings.smtp_enabled ? 'bg-primary/100' : 'bg-gray-400'}>
                      {settings.smtp_enabled ? 'ENABLED' : 'DISABLED'}
                    </Badge>
                    <Switch
                      checked={settings.smtp_enabled || false}
                      onCheckedChange={(checked) => updateSetting('smtp_enabled', checked)}
                      data-testid="smtp-enabled-toggle"
                    />
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>SMTP Host</Label>
                    <Input 
                      placeholder="smtp.strato.de" 
                      value={settings.smtp_host || ''}
                      onChange={(e) => updateSetting('smtp_host', e.target.value)}
                      data-testid="smtp-host-input"
                    />
                  </div>
                  <div>
                    <Label>SMTP Port</Label>
                    <Input 
                      type="number"
                      placeholder="587" 
                      value={settings.smtp_port || 587}
                      onChange={(e) => updateSetting('smtp_port', parseInt(e.target.value))}
                      data-testid="smtp-port-input"
                    />
                  </div>
                </div>

                <div>
                  <Label>SMTP Username</Label>
                  <Input 
                    placeholder="your-email@domain.com" 
                    value={settings.smtp_username || ''}
                    onChange={(e) => updateSetting('smtp_username', e.target.value)}
                    data-testid="smtp-username-input"
                  />
                </div>

                <div>
                  <Label>SMTP Password</Label>
                  <Input 
                    type="password"
                    placeholder="••••••••" 
                    value={credentials.smtp_password}
                    onChange={(e) => updateCredential('smtp_password', e.target.value)}
                    data-testid="smtp-password-input"
                  />
                </div>
                
                {/* Save Credentials Button for Email Section */}
                {credentialsChanged && (
                  <div className="flex items-center justify-between p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-300 dark:border-amber-700 rounded-lg">
                    <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
                      <AlertCircle className="w-5 h-5" />
                      <span className="font-medium">You have unsaved credential changes</span>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline"
                        onClick={resetCredentials} 
                        disabled={savingCredentials}
                        className="border-amber-300 text-amber-700 hover:bg-amber-100"
                        data-testid="reset-credentials-email-btn"
                      >
                        <RotateCcw className="w-4 h-4 mr-2" />
                        Reset
                      </Button>
                      <Button 
                        onClick={saveCredentials} 
                        disabled={savingCredentials}
                        className="bg-amber-600 hover:bg-amber-700"
                        data-testid="save-credentials-email-btn"
                      >
                        {savingCredentials ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <Save className="w-4 h-4 mr-2" />
                            Save All Credentials
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}

                <Separator />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>From Email</Label>
                    <Select 
                      value={settings.smtp_from_email || 'booking@freestays.eu'}
                      onValueChange={(value) => updateSetting('smtp_from_email', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select email address" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="booking@freestays.eu">booking@freestays.eu</SelectItem>
                        <SelectItem value="info@freestays.eu">info@freestays.eu</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground mt-1">Email address shown as sender</p>
                  </div>
                  <div>
                    <Label>From Name</Label>
                    <Input 
                      placeholder="Freestays" 
                      value={settings.smtp_from_name || ''}
                      onChange={(e) => updateSetting('smtp_from_name', e.target.value)}
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <Label>Company Logo (for emails)</Label>
                  {settings.company_logo_url ? (
                    <div className="flex items-center gap-4 p-4 border rounded-lg bg-muted/30">
                      <img 
                        src={settings.company_logo_url} 
                        alt="Company Logo" 
                        className="h-12 object-contain"
                        onError={(e) => e.target.style.display = 'none'}
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Logo uploaded</p>
                        <p className="text-xs text-muted-foreground truncate max-w-[300px]">{settings.company_logo_url}</p>
                      </div>
                      <Button 
                        variant="destructive" 
                        size="sm"
                        onClick={async () => {
                          try {
                            await axios.delete(`${API}/admin/delete-logo`, {
                              headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
                            });
                            toast.success('Logo deleted');
                            loadData();
                          } catch (error) {
                            toast.error('Failed to delete logo');
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4 mr-1" /> Remove
                      </Button>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed rounded-lg p-6 text-center">
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/gif,image/webp"
                        id="logo-upload"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          
                          const formData = new FormData();
                          formData.append('file', file);
                          
                          try {
                            toast.loading('Uploading logo...');
                            const response = await axios.post(`${API}/admin/upload-logo`, formData, {
                              headers: { 
                                Authorization: `Bearer ${localStorage.getItem('admin_token')}`,
                                'Content-Type': 'multipart/form-data'
                              }
                            });
                            toast.dismiss();
                            toast.success('Logo uploaded successfully');
                            loadData();
                          } catch (error) {
                            toast.dismiss();
                            toast.error(getErrorMessage(error, 'Failed to upload logo'));
                          }
                        }}
                      />
                      <label htmlFor="logo-upload" className="cursor-pointer">
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                            <Plus className="w-6 h-6 text-primary" />
                          </div>
                          <p className="text-sm font-medium">Upload Logo</p>
                          <p className="text-xs text-muted-foreground">PNG, JPEG, GIF or WebP</p>
                        </div>
                      </label>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">Logo appears in email headers alongside "Commission-free bookings" slogan</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Support Email</Label>
                    <Input 
                      placeholder="info@freestays.eu" 
                      value={settings.company_support_email || ''}
                      onChange={(e) => updateSetting('company_support_email', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Company Website</Label>
                    <Input 
                      placeholder="https://freestays.eu" 
                      value={settings.company_website || ''}
                      onChange={(e) => updateSetting('company_website', e.target.value)}
                    />
                  </div>
                </div>

                <Separator />

                {/* Test Email Section */}
                <div className="p-4 border rounded-lg space-y-3">
                  <div className="flex items-center gap-2">
                    <Send className="w-4 h-4" />
                    <span className="font-medium">Send Test Email</span>
                  </div>
                  <div className="flex gap-2">
                    <Input 
                      placeholder="test@example.com" 
                      id="test-email-input"
                      defaultValue={settings.company_support_email || ''}
                    />
                    <Button 
                      variant="outline"
                      onClick={async () => {
                        const email = document.getElementById('test-email-input').value;
                        if (!email) return;
                        try {
                          const response = await axios.post(`${API}/admin/email/test`, { email }, {
                            headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
                          });
                          toast.success('Test email sent successfully!');
                        } catch (error) {
                          toast.error(getErrorMessage(error, 'Failed to send test email'));
                        }
                      }}
                      data-testid="send-test-email-btn"
                    >
                      <Send className="w-4 h-4 mr-2" />
                      Send Test
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">Make sure to save settings before testing</p>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
                  <div className="flex gap-2">
                    <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Email Flow</p>
                      <p>Confirmation emails are automatically sent to guests after successful payment. You can also manually resend emails from the Bookings tab.</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* UI Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Moon className="w-5 h-5" />
                  UI Settings
                </CardTitle>
                <CardDescription>Configure user interface options</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
                  <div>
                    <p className="font-semibold">Dark Mode</p>
                    <p className="text-sm text-muted-foreground">Allow users to switch between light and dark themes</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={settings.darkMode_enabled !== false ? 'bg-primary/100' : 'bg-gray-400'}>
                      {settings.darkMode_enabled !== false ? 'ENABLED' : 'DISABLED'}
                    </Badge>
                    <Switch
                      checked={settings.darkMode_enabled !== false}
                      onCheckedChange={(checked) => updateSetting('darkMode_enabled', checked)}
                      data-testid="dark-mode-toggle-admin"
                    />
                  </div>
                </div>
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 text-sm text-blue-800 dark:text-blue-200">
                  <div className="flex gap-2">
                    <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Dark Mode Setting</p>
                      <p>When disabled, all users will see the light theme only. The theme toggle button will be hidden from the navigation.</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Footer Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-5 h-5" />
                  Footer Settings
                </CardTitle>
                <CardDescription>Customize website footer content, links, and social media</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Column 1 - Company Info */}
                <div className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2">
                    <span className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-bold text-primary">1</span>
                    Company Info
                  </h4>
                  <div className="grid gap-4 pl-8">
                    <div>
                      <Label>Tagline</Label>
                      <Input
                        placeholder="Your room is FREE — you only pay for meals..."
                        value={footerSettings.column1_tagline}
                        onChange={(e) => setFooterSettings(prev => ({ ...prev, column1_tagline: e.target.value }))}
                        data-testid="footer-tagline-input"
                      />
                      <p className="text-xs text-muted-foreground mt-1">Leave empty to use translation (footer.tagline)</p>
                    </div>
                    <div>
                      <Label>Company Name</Label>
                      <Input
                        placeholder="A product by Euro Hotel Cards GmbH"
                        value={footerSettings.column1_company}
                        onChange={(e) => setFooterSettings(prev => ({ ...prev, column1_company: e.target.value }))}
                        data-testid="footer-company-input"
                      />
                      <p className="text-xs text-muted-foreground mt-1">Leave empty to use translation (footer.company)</p>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Column 2 - Quick Links */}
                <div className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2">
                    <span className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-bold text-primary">2</span>
                    Quick Links Column
                  </h4>
                  <div className="grid gap-4 pl-8">
                    <div>
                      <Label>Column Title</Label>
                      <Input
                        placeholder="Quick Links"
                        value={footerSettings.column2_title}
                        onChange={(e) => setFooterSettings(prev => ({ ...prev, column2_title: e.target.value }))}
                        data-testid="footer-col2-title"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Links</Label>
                      {footerSettings.column2_links.map((link, index) => (
                        <div key={index} className="flex gap-2 items-center">
                          <Input
                            placeholder="Link Label"
                            value={link.label}
                            onChange={(e) => updateFooterLink(2, index, 'label', e.target.value)}
                            className="flex-1"
                          />
                          <Input
                            placeholder="/path or https://..."
                            value={link.url}
                            onChange={(e) => updateFooterLink(2, index, 'url', e.target.value)}
                            className="flex-1"
                          />
                          <Button variant="ghost" size="icon" onClick={() => removeFooterLink(2, index)}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      ))}
                      <Button variant="outline" size="sm" onClick={() => addFooterLink(2)}>
                        <Plus className="w-4 h-4 mr-1" /> Add Link
                      </Button>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Column 3 - Legal Links */}
                <div className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2">
                    <span className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-bold text-primary">3</span>
                    Legal Links Column
                  </h4>
                  <div className="grid gap-4 pl-8">
                    <div>
                      <Label>Column Title</Label>
                      <Input
                        placeholder="Legal"
                        value={footerSettings.column3_title}
                        onChange={(e) => setFooterSettings(prev => ({ ...prev, column3_title: e.target.value }))}
                        data-testid="footer-col3-title"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Links</Label>
                      {footerSettings.column3_links.map((link, index) => (
                        <div key={index} className="flex gap-2 items-center">
                          <Input
                            placeholder="Link Label"
                            value={link.label}
                            onChange={(e) => updateFooterLink(3, index, 'label', e.target.value)}
                            className="flex-1"
                          />
                          <Input
                            placeholder="/path or https://..."
                            value={link.url}
                            onChange={(e) => updateFooterLink(3, index, 'url', e.target.value)}
                            className="flex-1"
                          />
                          <Button variant="ghost" size="icon" onClick={() => removeFooterLink(3, index)}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      ))}
                      <Button variant="outline" size="sm" onClick={() => addFooterLink(3)}>
                        <Plus className="w-4 h-4 mr-1" /> Add Link
                      </Button>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Column 4 - Social Links */}
                <div className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2">
                    <span className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-bold text-primary">4</span>
                    Social Links Column
                  </h4>
                  <div className="grid gap-4 pl-8">
                    <div>
                      <Label>Column Title</Label>
                      <Input
                        placeholder="Connect"
                        value={footerSettings.column4_title}
                        onChange={(e) => setFooterSettings(prev => ({ ...prev, column4_title: e.target.value }))}
                        data-testid="footer-col4-title"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Social Links</Label>
                      {footerSettings.social_links.map((link, index) => (
                        <div key={index} className="flex gap-2 items-center">
                          <Select value={link.type} onValueChange={(value) => updateSocialLink(index, 'type', value)}>
                            <SelectTrigger className="w-36">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="website">Website</SelectItem>
                              <SelectItem value="email">Email</SelectItem>
                              <SelectItem value="facebook">Facebook</SelectItem>
                              <SelectItem value="twitter">Twitter/X</SelectItem>
                              <SelectItem value="instagram">Instagram</SelectItem>
                              <SelectItem value="linkedin">LinkedIn</SelectItem>
                              <SelectItem value="youtube">YouTube</SelectItem>
                            </SelectContent>
                          </Select>
                          <Input
                            placeholder={link.type === 'email' ? 'mailto:hello@example.com' : 'https://...'}
                            value={link.url}
                            onChange={(e) => updateSocialLink(index, 'url', e.target.value)}
                            className="flex-1"
                          />
                          <Button variant="ghost" size="icon" onClick={() => removeSocialLink(index)}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      ))}
                      <Button variant="outline" size="sm" onClick={addSocialLink}>
                        <Plus className="w-4 h-4 mr-1" /> Add Social Link
                      </Button>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Copyright */}
                <div className="space-y-4">
                  <h4 className="font-semibold">Copyright Text</h4>
                  <div>
                    <Input
                      placeholder="© {{year}} Freestays. All rights reserved."
                      value={footerSettings.copyright}
                      onChange={(e) => setFooterSettings(prev => ({ ...prev, copyright: e.target.value }))}
                      data-testid="footer-copyright-input"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Use {"{{year}}"} for auto-updating year. Leave empty to use translation.</p>
                  </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end pt-4">
                  <Button onClick={saveFooterSettings} disabled={savingFooter} data-testid="save-footer-btn">
                    {savingFooter ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Save Footer Settings
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Settings Backup/Restore Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="w-5 h-5" />
                  Settings Backup & Restore
                </CardTitle>
                <CardDescription>Export your admin settings before deployment. Import them after deployment to restore your configuration.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                  <div className="flex gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-amber-800 dark:text-amber-200">
                      <p className="font-semibold mb-1">Important: Save your settings before deployment!</p>
                      <p>Each deployment creates a fresh database. Export your settings to a JSON file, then import after deployment to restore your configuration.</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-4">
                  <Button 
                    variant="outline" 
                    onClick={async () => {
                      try {
                        const response = await axios.get(`${API}/admin/settings/export`, {
                          headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
                        });
                        const blob = new Blob([JSON.stringify(response.data, null, 2)], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `freestays-settings-${new Date().toISOString().split('T')[0]}.json`;
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                        URL.revokeObjectURL(url);
                        toast.success('Settings exported successfully!');
                      } catch (error) {
                        console.error('Export error:', error);
                        toast.error('Failed to export settings: ' + (error.response?.data?.detail || error.message));
                      }
                    }}
                    data-testid="export-settings-btn"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export Settings
                  </Button>
                  
                  <Button 
                    variant="outline"
                    onClick={() => {
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.accept = '.json';
                      input.onchange = async (e) => {
                        const file = e.target.files[0];
                        if (!file) return;
                        
                        try {
                          const text = await file.text();
                          const data = JSON.parse(text);
                          
                          await axios.post(`${API}/admin/settings/import`, data, {
                            headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
                          });
                          
                          toast.success('Settings imported successfully! Refreshing...');
                          setTimeout(() => window.location.reload(), 1500);
                        } catch (error) {
                          toast.error('Failed to import settings: ' + (error.response?.data?.detail || error.message));
                        }
                      };
                      input.click();
                    }}
                    data-testid="import-settings-btn"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Import Settings
                  </Button>
                </div>
                
                <p className="text-xs text-muted-foreground">
                  The backup includes: Stripe keys, SMTP settings, company info, footer settings, destinations, and all other admin configurations.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bookings Tab - Enhanced Management */}
          <TabsContent value="bookings">
            <Card>
              <CardHeader>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <CardTitle>Booking Management</CardTitle>
                    <CardDescription>
                      {bookings.filter(b => 
                        (bookingsFilter === 'all' || b.status === bookingsFilter) &&
                        (bookingSearch === '' || 
                          b.hotel_name?.toLowerCase().includes(bookingSearch.toLowerCase()) ||
                          b.guest_email?.toLowerCase().includes(bookingSearch.toLowerCase()) ||
                          b.guest_first_name?.toLowerCase().includes(bookingSearch.toLowerCase()) ||
                          b.guest_last_name?.toLowerCase().includes(bookingSearch.toLowerCase()) ||
                          b.booking_id?.toLowerCase().includes(bookingSearch.toLowerCase())
                        )
                      ).length} of {bookings.length} bookings
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Input
                      placeholder="Search bookings..."
                      value={bookingSearch}
                      onChange={(e) => setBookingSearch(e.target.value)}
                      className="w-48"
                      data-testid="booking-search-input"
                    />
                    <Select value={bookingsFilter} onValueChange={setBookingsFilter}>
                      <SelectTrigger className="w-40" data-testid="booking-status-filter">
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="pending_payment">Pending Payment</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="refunded">Refunded</SelectItem>
                        <SelectItem value="no_show">No Show</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px]">
                  <div className="space-y-3">
                    {bookings
                      .filter(b => 
                        (bookingsFilter === 'all' || b.status === bookingsFilter) &&
                        (bookingSearch === '' || 
                          b.hotel_name?.toLowerCase().includes(bookingSearch.toLowerCase()) ||
                          b.guest_email?.toLowerCase().includes(bookingSearch.toLowerCase()) ||
                          b.guest_first_name?.toLowerCase().includes(bookingSearch.toLowerCase()) ||
                          b.guest_last_name?.toLowerCase().includes(bookingSearch.toLowerCase()) ||
                          b.booking_id?.toLowerCase().includes(bookingSearch.toLowerCase())
                        )
                      )
                      .map(booking => (
                      <Card key={booking.booking_id} className="p-4 border-l-4" style={{
                        borderLeftColor: booking.status === 'confirmed' ? '#22c55e' : 
                                         booking.status === 'pending_payment' ? '#f59e0b' :
                                         booking.status === 'cancelled' ? '#ef4444' :
                                         booking.status === 'completed' ? '#3b82f6' :
                                         booking.status === 'refunded' ? '#8b5cf6' : '#6b7280'
                      }}>
                        <div className="space-y-3">
                          {/* Header Row */}
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold truncate">{booking.hotel_name}</p>
                              <p className="text-sm text-muted-foreground truncate">{booking.room_type}</p>
                              <p className="text-xs text-muted-foreground font-mono mt-1">ID: {booking.booking_id}</p>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              {/* Status Dropdown */}
                              <Select 
                                value={booking.status} 
                                onValueChange={async (newStatus) => {
                                  if (newStatus === booking.status) return;
                                  setUpdatingBookingStatus(booking.booking_id);
                                  try {
                                    await axios.put(`${API}/admin/bookings/${booking.booking_id}/status`, 
                                      { status: newStatus },
                                      { headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }}
                                    );
                                    safeToast.success(`Status updated to ${newStatus}`);
                                    loadData();
                                  } catch (error) {
                                    safeToast.error(getErrorMessage(error, 'Failed to update status'));
                                  } finally {
                                    setUpdatingBookingStatus(null);
                                  }
                                }}
                                disabled={updatingBookingStatus === booking.booking_id}
                              >
                                <SelectTrigger 
                                  className="w-36 h-8 text-xs"
                                  data-testid={`booking-status-select-${booking.booking_id}`}
                                >
                                  {updatingBookingStatus === booking.booking_id ? (
                                    <RefreshCw className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <SelectValue />
                                  )}
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending_payment">Pending Payment</SelectItem>
                                  <SelectItem value="confirmed">Confirmed</SelectItem>
                                  <SelectItem value="cancelled">Cancelled</SelectItem>
                                  <SelectItem value="completed">Completed</SelectItem>
                                  <SelectItem value="refunded">Refunded</SelectItem>
                                  <SelectItem value="no_show">No Show</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          
                          <Separator />
                          
                          {/* Details Grid */}
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                            <div>
                              <span className="text-muted-foreground text-xs">Guest</span>
                              <p className="font-medium">{booking.guest_first_name} {booking.guest_last_name}</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground text-xs">Email</span>
                              <p className="font-medium truncate text-xs">{booking.guest_email}</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground text-xs">Check-in</span>
                              <p className="font-medium">{booking.check_in}</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground text-xs">Check-out</span>
                              <p className="font-medium">{booking.check_out}</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground text-xs">Total Price</span>
                              <p className="font-medium text-green-600">€{booking.total_price}</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground text-xs">Booked</span>
                              <p className="font-medium">{booking.created_at ? new Date(booking.created_at).toLocaleDateString() : 'N/A'}</p>
                            </div>
                            {booking.voucher_sent && (
                              <div className="col-span-2">
                                <span className="text-muted-foreground text-xs">Voucher</span>
                                <p className="font-medium text-green-600 text-xs flex items-center gap-1">
                                  <Check className="w-3 h-3" /> Sent {booking.voucher_sent_at ? new Date(booking.voucher_sent_at).toLocaleDateString() : ''}
                                </p>
                              </div>
                            )}
                          </div>
                          
                          {/* Actions Row */}
                          <div className="flex flex-wrap items-center gap-2 pt-2 border-t">
                            {/* Email Actions */}
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={async () => {
                                try {
                                  await axios.post(`${API}/admin/email/resend/${booking.booking_id}`, {}, {
                                    headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
                                  });
                                  safeToast.success('Confirmation email resent!');
                                } catch (error) {
                                  safeToast.error(getErrorMessage(error, 'Failed to send email'));
                                }
                              }}
                              title="Resend confirmation email"
                              data-testid={`resend-email-${booking.booking_id}`}
                            >
                              <Mail className="w-3 h-3 mr-1" /> Resend Email
                            </Button>
                            
                            {/* Sunhotels Confirmation */}
                            {booking.sunhotels_booking_id && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                className="text-blue-600 border-blue-200 hover:bg-blue-50"
                                onClick={async () => {
                                  try {
                                    safeToast.info('Fetching from Sunhotels...');
                                    const result = await axios.post(`${API}/admin/bookings/${booking.booking_id}/send-confirmation`, {}, {
                                      headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
                                    });
                                    if (result.data.confirmation_sent && result.data.voucher_sent) {
                                      safeToast.success('Confirmation + Voucher sent!');
                                    } else if (result.data.confirmation_sent) {
                                      safeToast.success('Confirmation sent! (No voucher)');
                                    }
                                    loadData();
                                  } catch (error) {
                                    safeToast.error(getErrorMessage(error, 'Failed'));
                                  }
                                }}
                                title="Fetch from Sunhotels & send confirmation + voucher"
                                data-testid={`send-full-confirmation-${booking.booking_id}`}
                              >
                                <Send className="w-3 h-3 mr-1" /> Sunhotels Sync
                              </Button>
                            )}
                            
                            {/* Send Voucher */}
                            {(booking.voucher_url || booking.voucher) && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                className={booking.voucher_sent ? "text-green-600 border-green-200" : ""}
                                onClick={async () => {
                                  try {
                                    await axios.post(`${API}/admin/bookings/${booking.booking_id}/send-voucher`, {}, {
                                      headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
                                    });
                                    safeToast.success('Voucher sent!');
                                    loadData();
                                  } catch (error) {
                                    safeToast.error(getErrorMessage(error, 'Failed'));
                                  }
                                }}
                                title={booking.voucher_sent ? "Resend voucher" : "Send voucher"}
                                data-testid={`send-voucher-${booking.booking_id}`}
                              >
                                <FileText className="w-3 h-3 mr-1" /> {booking.voucher_sent ? 'Resend Voucher' : 'Send Voucher'}
                              </Button>
                            )}
                            
                            {/* Payment Reminder - Only for pending_payment */}
                            {booking.status === 'pending_payment' && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                className="text-amber-600 border-amber-200 hover:bg-amber-50"
                                disabled={sendingPaymentReminder === booking.booking_id}
                                onClick={async () => {
                                  setSendingPaymentReminder(booking.booking_id);
                                  try {
                                    await axios.post(`${API}/admin/bookings/${booking.booking_id}/send-payment-reminder`, {}, {
                                      headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
                                    });
                                    safeToast.success('Payment reminder sent!');
                                  } catch (error) {
                                    safeToast.error(getErrorMessage(error, 'Failed to send reminder'));
                                  } finally {
                                    setSendingPaymentReminder(null);
                                  }
                                }}
                                title="Send payment reminder email"
                                data-testid={`send-payment-reminder-${booking.booking_id}`}
                              >
                                {sendingPaymentReminder === booking.booking_id ? (
                                  <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
                                ) : (
                                  <AlertCircle className="w-3 h-3 mr-1" />
                                )}
                                Payment Reminder
                              </Button>
                            )}
                            
                            {/* Delete Booking */}
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  className="text-red-600 border-red-200 hover:bg-red-50 ml-auto"
                                  data-testid={`delete-booking-btn-${booking.booking_id}`}
                                >
                                  <Trash2 className="w-3 h-3 mr-1" /> Delete
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Booking?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This will permanently delete the booking for <strong>{booking.hotel_name}</strong> 
                                    ({booking.guest_first_name} {booking.guest_last_name}).
                                    The booking will be archived but cannot be recovered easily.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    className="bg-red-600 hover:bg-red-700"
                                    disabled={deletingBooking === booking.booking_id}
                                    onClick={async () => {
                                      setDeletingBooking(booking.booking_id);
                                      try {
                                        await axios.delete(`${API}/admin/bookings/${booking.booking_id}`, {
                                          headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
                                        });
                                        safeToast.success('Booking deleted');
                                        loadData();
                                      } catch (error) {
                                        safeToast.error(getErrorMessage(error, 'Failed to delete'));
                                      } finally {
                                        setDeletingBooking(null);
                                      }
                                    }}
                                    data-testid={`confirm-delete-booking-${booking.booking_id}`}
                                  >
                                    {deletingBooking === booking.booking_id ? 'Deleting...' : 'Delete Booking'}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      </Card>
                    ))}
                    
                    {bookings.filter(b => 
                      (bookingsFilter === 'all' || b.status === bookingsFilter) &&
                      (bookingSearch === '' || 
                        b.hotel_name?.toLowerCase().includes(bookingSearch.toLowerCase()) ||
                        b.guest_email?.toLowerCase().includes(bookingSearch.toLowerCase()) ||
                        b.guest_first_name?.toLowerCase().includes(bookingSearch.toLowerCase()) ||
                        b.guest_last_name?.toLowerCase().includes(bookingSearch.toLowerCase()) ||
                        b.booking_id?.toLowerCase().includes(bookingSearch.toLowerCase())
                      )
                    ).length === 0 && (
                      <div className="text-center py-8 text-muted-foreground">
                        <CalendarIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No bookings found</p>
                        {(bookingsFilter !== 'all' || bookingSearch !== '') && (
                          <Button 
                            variant="link" 
                            onClick={() => { setBookingsFilter('all'); setBookingSearch(''); }}
                          >
                            Clear filters
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          {/* Last Minute Configuration Tab */}
          <TabsContent value="lastminute" className="space-y-6">
            {/* B2C=1 Fetch Section */}
            <Card className="border-2 border-red-200 bg-red-50/30 dark:bg-red-950/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-red-500" />
                  Download B2C=1 Last Minute Offers
                </CardTitle>
                <CardDescription>
                  Download available last minute deals from Sunhotels API (b2c=1) for your selected dates. This is <strong>completely isolated</strong> from normal search (b2c=0).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Destination Selection */}
                <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border space-y-3">
                  <Label className="text-sm font-medium flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Select Destination
                  </Label>
                  
                  {/* Search Input */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type="text"
                      placeholder="Search cities..."
                      value={lastMinuteDestSearch}
                      onChange={(e) => setLastMinuteDestSearch(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                  
                  {/* Destination Selector */}
                  {lastMinuteDestinations ? (
                    <div className="max-h-64 overflow-y-auto border rounded-lg">
                      {/* All Destinations Option */}
                      <div 
                        className={`p-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 border-b flex items-center justify-between ${!lastMinuteSelectedRegion && !lastMinuteSelectedCity ? 'bg-red-50 dark:bg-red-900/20' : ''}`}
                        onClick={() => { setLastMinuteSelectedRegion(''); setLastMinuteSelectedCity(''); }}
                      >
                        <span className="font-medium">🌍 All Destinations</span>
                        <span className="text-sm text-muted-foreground">({lastMinuteDestinations.total_count} cities)</span>
                      </div>
                      
                      {/* Regions */}
                      {Object.entries(lastMinuteDestinations.regions).map(([regionKey, regionData]) => {
                        const regionCities = lastMinuteDestinations.destinations[regionKey] || [];
                        const filteredCities = lastMinuteDestSearch 
                          ? regionCities.filter(c => c.name.toLowerCase().includes(lastMinuteDestSearch.toLowerCase()))
                          : regionCities;
                        
                        // Skip region if search active and no matching cities
                        if (lastMinuteDestSearch && filteredCities.length === 0) return null;
                        
                        const regionIcon = {
                          europe: '🇪🇺',
                          asia: '🌏',
                          americas: '🌎',
                          africa: '🌍',
                          oceania: '🏝️'
                        }[regionKey] || '📍';
                        
                        return (
                          <div key={regionKey}>
                            {/* Region Header */}
                            <div 
                              className={`p-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 bg-gray-50 dark:bg-gray-800 flex items-center justify-between ${lastMinuteSelectedRegion === regionKey && !lastMinuteSelectedCity ? 'bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500' : ''}`}
                              onClick={() => { setLastMinuteSelectedRegion(regionKey); setLastMinuteSelectedCity(''); }}
                            >
                              <span className="font-medium">{regionIcon} {regionData.name}</span>
                              <span className="text-sm text-muted-foreground">({regionData.count} cities)</span>
                            </div>
                            
                            {/* Cities in Region */}
                            {filteredCities.map(city => (
                              <div 
                                key={city.id}
                                className={`p-2 pl-8 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 text-sm flex items-center justify-between ${lastMinuteSelectedCity === city.id ? 'bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500' : ''}`}
                                onClick={() => { setLastMinuteSelectedRegion(regionKey); setLastMinuteSelectedCity(city.id); }}
                              >
                                <span>{city.name}</span>
                                <span className="text-xs text-muted-foreground">ID: {city.id}</span>
                              </div>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-muted-foreground">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2" />
                      Loading destinations...
                    </div>
                  )}
                  
                  {/* Selected Destination Display */}
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium">Selected:</span>
                    {lastMinuteSelectedCity ? (
                      <span className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded">
                        {lastMinuteDestinations?.destinations[lastMinuteSelectedRegion]?.find(c => c.id === lastMinuteSelectedCity)?.name || 'Unknown City'}
                      </span>
                    ) : lastMinuteSelectedRegion ? (
                      <span className="px-2 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded">
                        {lastMinuteDestinations?.regions[lastMinuteSelectedRegion]?.name || lastMinuteSelectedRegion} (all cities)
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded">
                        All 67 Destinations
                      </span>
                    )}
                    {(lastMinuteSelectedCity || lastMinuteSelectedRegion) && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-6 px-2 text-xs"
                        onClick={() => { setLastMinuteSelectedRegion(''); setLastMinuteSelectedCity(''); }}
                      >
                        Clear
                      </Button>
                    )}
                  </div>
                </div>

                {/* Date Selection - REQUIRED before fetch */}
                <div className="flex flex-wrap items-end gap-4 p-4 bg-white dark:bg-gray-800 rounded-lg border">
                  <div className="flex flex-col gap-1">
                    <Label className="text-sm font-medium">Check-in Date *</Label>
                    <Input
                      type="date"
                      value={lastMinuteCheckIn}
                      onChange={(e) => setLastMinuteCheckIn(e.target.value)}
                      className="w-40"
                      min={format(new Date(), 'yyyy-MM-dd')}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <Label className="text-sm font-medium">Check-out Date *</Label>
                    <Input
                      type="date"
                      value={lastMinuteCheckOut}
                      onChange={(e) => setLastMinuteCheckOut(e.target.value)}
                      className="w-40"
                      min={lastMinuteCheckIn || format(new Date(), 'yyyy-MM-dd')}
                    />
                  </div>
                  <Button 
                    onClick={fetchLastMinuteOffers} 
                    disabled={fetchingLastMinute || !lastMinuteCheckIn || !lastMinuteCheckOut} 
                    size="lg" 
                    className="bg-red-600 hover:bg-red-700"
                  >
                    {fetchingLastMinute ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Downloading{lastMinuteSelectedCity ? ' from 1 city' : lastMinuteSelectedRegion ? ` from ${lastMinuteDestinations?.regions[lastMinuteSelectedRegion]?.count || '?'} cities` : ' from 67 destinations'}...
                      </>
                    ) : (
                      <>
                        <Download className="w-5 h-5 mr-2" />
                        Download B2C=1 Offers
                      </>
                    )}
                  </Button>
                </div>
                
                <p className="text-sm text-muted-foreground">
                  {lastMinuteSelectedCity 
                    ? `Fetching from 1 city. Fast download (~2-5 seconds).`
                    : lastMinuteSelectedRegion 
                      ? `Fetching from ${lastMinuteDestinations?.regions[lastMinuteSelectedRegion]?.count || '?'} cities in ${lastMinuteDestinations?.regions[lastMinuteSelectedRegion]?.name || lastMinuteSelectedRegion}.`
                      : `Fetching from all 67 worldwide destinations (Europe, Asia, Americas, Africa, Oceania). This may take 1-2 minutes.`
                  }
                </p>

                {/* Fetched Results - Show after fetch is done */}
                {lastMinuteFetchDone && (
                  <div className="mt-6 space-y-4 border-t pt-4">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                      <h4 className="font-semibold flex items-center gap-2">
                        {lastMinuteFetched.length > 0 ? (
                          <>
                            <CheckCircle className="w-5 h-5 text-green-500" />
                            Found {lastMinuteFetched.length} B2C=1 Offers for {lastMinuteFetchInfo?.check_in} to {lastMinuteFetchInfo?.check_out}
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-5 h-5 text-orange-500" />
                            No B2C=1 Offers Found for {lastMinuteFetchInfo?.check_in} to {lastMinuteFetchInfo?.check_out}
                          </>
                        )}
                      </h4>
                      {lastMinuteFetched.length > 0 && (
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <Label className="text-sm whitespace-nowrap">Filter by City:</Label>
                            <select
                              value={lastMinuteDestination}
                              onChange={(e) => setLastMinuteDestination(e.target.value)}
                              className="h-9 px-3 border rounded-md bg-background text-sm min-w-[180px]"
                            >
                              <option value="">All Cities ({lastMinuteFetched.length})</option>
                              {[...new Set(lastMinuteFetched.map(h => h.city))].filter(Boolean).sort().map(city => (
                                <option key={city} value={city}>{city} ({lastMinuteFetched.filter(h => h.city === city).length})</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* Summary Info */}
                    <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg text-sm">
                      <p>Checked <strong>{lastMinuteFetchInfo?.destinations_checked || 0}</strong> destinations worldwide</p>
                      {lastMinuteFetchInfo?.cities_found && typeof lastMinuteFetchInfo.cities_found === 'object' && !Array.isArray(lastMinuteFetchInfo.cities_found) && Object.keys(lastMinuteFetchInfo.cities_found).length > 0 && (
                        <p className="mt-1">Cities with offers: {Object.keys(lastMinuteFetchInfo.cities_found).join(', ')}</p>
                      )}
                      {lastMinuteFetched.length === 0 && (
                        <p className="mt-2 text-orange-600 dark:text-orange-400">
                          No last minute (b2c=1) availability for these dates. Try different dates or check back later - last minute deals update frequently.
                        </p>
                      )}
                    </div>
                    
                    {/* Hotel Grid */}
                    {lastMinuteFetched.length > 0 && (
                      <>
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 max-h-[400px] overflow-y-auto p-2">
                          {lastMinuteFetched
                            .filter(h => !lastMinuteDestination || h.city === lastMinuteDestination)
                            .map(hotel => (
                            <Card key={hotel.hotel_id} className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
                              <img 
                                src={hotel.image_url || 'https://via.placeholder.com/200x100?text=No+Image'} 
                                alt={hotel.name}
                                className="w-full h-20 object-cover"
                              />
                              <div className="p-2">
                                <p className="font-medium text-xs truncate" title={hotel.name}>{hotel.name}</p>
                                <p className="text-xs text-muted-foreground">{hotel.city}, {hotel.country}</p>
                                <div className="flex justify-between items-center mt-1">
                                  <p className="text-sm font-bold text-green-600">€{hotel.min_price}</p>
                                  {hotel.star_rating && <Badge variant="outline" className="text-xs">{hotel.star_rating}★</Badge>}
                                </div>
                              </div>
                            </Card>
                          ))}
                        </div>
                        
                        {lastMinuteFetched.filter(h => !lastMinuteDestination || h.city === lastMinuteDestination).length === 0 && (
                          <div className="text-center py-8 text-muted-foreground">
                            <p>No offers match the current filter</p>
                          </div>
                        )}
                        
                        <div className="flex gap-3 pt-4 border-t">
                          <Button onClick={saveLastMinuteOffers} disabled={savingLastMinute} className="bg-primary hover:bg-primary/90">
                            {savingLastMinute ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                            Save {lastMinuteDestination ? lastMinuteFetched.filter(h => h.city === lastMinuteDestination).length : lastMinuteFetched.length} Offers to Frontend
                          </Button>
                          <Button variant="outline" onClick={() => { setLastMinuteFetched([]); setLastMinuteFetchDone(false); setLastMinuteFetchInfo(null); }}>
                            Clear Results
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Currently Stored Offers */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Database className="w-5 h-5" />
                      Stored Last Minute Offers (Showing on Frontend)
                    </CardTitle>
                    <CardDescription>These offers are currently displayed in the Last Minute section on the homepage</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={loadStoredLastMinute}>
                      <RefreshCw className="w-4 h-4 mr-1" />
                      Refresh
                    </Button>
                    {lastMinuteStored.length > 0 && (
                      <Button variant="destructive" size="sm" onClick={clearLastMinuteOffers}>
                        <Trash2 className="w-4 h-4 mr-1" />
                        Clear All
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {lastMinuteStored.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No Last Minute offers stored</p>
                    <p className="text-sm mt-1">Download b2c=1 offers above and save them to display on frontend</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {lastMinuteStored.map(offer => (
                      <div key={offer.hotel_id} className={`flex items-center gap-4 p-3 border rounded-lg ${offer.is_active ? 'bg-green-50 dark:bg-green-950/20' : 'bg-gray-100 dark:bg-gray-800 opacity-60'}`}>
                        <img 
                          src={offer.image_url || 'https://via.placeholder.com/80x60'} 
                          alt={offer.name}
                          className="w-20 h-14 object-cover rounded"
                        />
                        <div className="flex-1">
                          <p className="font-medium">{offer.name}</p>
                          <p className="text-sm text-muted-foreground">{offer.city}, {offer.country}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg text-green-600">€{offer.min_price}</p>
                          <Badge variant={offer.is_active ? 'default' : 'secondary'}>
                            {offer.is_active ? 'Active' : 'Hidden'}
                          </Badge>
                        </div>
                        <Button
                          size="sm"
                          variant={offer.is_active ? 'destructive' : 'default'}
                          onClick={() => toggleLastMinuteOffer(offer.hotel_id, !offer.is_active)}
                        >
                          {offer.is_active ? 'Hide' : 'Show'}
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Display Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Display Settings
                </CardTitle>
                <CardDescription>Configure how last minute deals appear on the homepage</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Number of Offers to Show</Label>
                    <Input 
                      type="number"
                      min="1"
                      max="12"
                      value={lastMinuteDisplaySettings.count}
                      onChange={(e) => setLastMinuteDisplaySettings({...lastMinuteDisplaySettings, count: parseInt(e.target.value) || 6})}
                      data-testid="lastminute-count-input"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Maximum 12 offers</p>
                  </div>
                  <div>
                    <Label>Badge Text</Label>
                    <Input 
                      placeholder="Hot Deals"
                      value={lastMinuteDisplaySettings.badge_text}
                      onChange={(e) => setLastMinuteDisplaySettings({...lastMinuteDisplaySettings, badge_text: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <Label>Section Title</Label>
                  <Input 
                    placeholder="Last Minute Offers"
                    value={lastMinuteDisplaySettings.title}
                    onChange={(e) => setLastMinuteDisplaySettings({...lastMinuteDisplaySettings, title: e.target.value})}
                  />
                </div>

                <div>
                  <Label>Section Subtitle</Label>
                  <Input 
                    placeholder="Book now and save up to 30% on selected hotels"
                    value={lastMinuteDisplaySettings.subtitle}
                    onChange={(e) => setLastMinuteDisplaySettings({...lastMinuteDisplaySettings, subtitle: e.target.value})}
                  />
                </div>
                
                <Button 
                  onClick={saveLastMinuteDisplaySettings}
                  disabled={savingLastMinuteSettings}
                  className="w-full"
                >
                  {savingLastMinuteSettings && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Save Display Settings
                </Button>
              </CardContent>
            </Card>

            {/* Info Box */}
            <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-900 dark:text-blue-100">How B2C=1 Works</h4>
                    <ul className="text-sm text-blue-700 dark:text-blue-200 mt-2 space-y-1">
                      <li>• <strong>b2c=1</strong> is Sunhotels' dedicated Last Minute API - completely separate from normal search (b2c=0)</li>
                      <li>• Select check-in and check-out dates, then click "Download B2C=1 Offers"</li>
                      <li>• Fetches from <strong>67 worldwide destinations</strong> (Europe, Asia, Americas, Africa, Oceania)</li>
                      <li>• Filter results by city, then save selected offers to frontend</li>
                      <li>• Stored offers are shown in the "Last Minute" section on the homepage</li>
                      <li>• If no offers are stored, visitors will see a "subscribe to newsletter" message</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Nearby Hotels Tab */}
          <TabsContent value="nearby-hotels" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-primary" />
                  Hotels Nearby Settings
                </CardTitle>
                <CardDescription>
                  Configure the "Hotels nearby" section shown on hotel detail pages below room availability.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Number of Hotels to Show</Label>
                    <Input 
                      type="number"
                      min="1"
                      max="8"
                      value={settings.nearby_hotels_count || 4}
                      onChange={(e) => updateSetting('nearby_hotels_count', parseInt(e.target.value))}
                      data-testid="nearby-hotels-count-input"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Recommended: 4 hotels for optimal layout</p>
                  </div>
                  <div>
                    <Label>Section Title</Label>
                    <Input 
                      placeholder="Hotels nearby:"
                      value={settings.nearby_hotels_title || 'Hotels nearby:'}
                      onChange={(e) => updateSetting('nearby_hotels_title', e.target.value)}
                      data-testid="nearby-hotels-title-input"
                    />
                  </div>
                </div>
                
                <div className="p-4 bg-secondary/30 rounded-lg">
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <Info className="w-4 h-4 text-primary" />
                    How Nearby Hotels Work
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Shows alternative hotels in the same destination when viewing a hotel</li>
                    <li>• Uses the same check-in, check-out, and guest configuration</li>
                    <li>• Helps users discover similar options without leaving the page</li>
                    <li>• Displayed in a 4-column grid layout on desktop</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Destinations Tab */}
          <TabsContent value="destinations" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  {t('admin.popularDestinations', 'Popular Destinations')}
                </CardTitle>
                <CardDescription>
                  {t('admin.destinationsDesc', 'Configure the featured destinations shown on the homepage. Add cities with images and Sunhotels destination IDs.')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Display Count Setting */}
                <div className="flex items-center gap-4 p-4 bg-secondary/30 rounded-lg">
                  <Label className="font-medium">{t('admin.displayCount', 'Number of destinations to display:')}</Label>
                  <Select value={String(destinationsCount)} onValueChange={(v) => setDestinationsCount(parseInt(v))}>
                    <SelectTrigger className="w-24">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[2, 3, 4, 5, 6, 8].map(n => (
                        <SelectItem key={n} value={String(n)}>{n}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Existing Destinations */}
                {loadingDestinations ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">{t('admin.currentDestinations', 'Current Destinations')} ({destinations.length})</h3>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <GripVertical className="w-3 h-3" /> {t('admin.dragToReorder', 'Drag to reorder')}
                      </span>
                    </div>
                    <DndContext 
                      sensors={dndSensors}
                      collisionDetection={closestCenter}
                      onDragEnd={(event) => {
                        const { active, over } = event;
                        if (active.id !== over?.id) {
                          const oldIndex = destinations.findIndex((_, i) => `dest-${i}` === active.id);
                          const newIndex = destinations.findIndex((_, i) => `dest-${i}` === over?.id);
                          setDestinations(arrayMove(destinations, oldIndex, newIndex));
                        }
                      }}
                    >
                      <SortableContext items={destinations.map((_, i) => `dest-${i}`)} strategy={verticalListSortingStrategy}>
                        {destinations.map((dest, index) => (
                          <SortableDestinationItem
                            key={`dest-${index}`}
                            id={`dest-${index}`}
                            dest={dest}
                            index={index}
                            updateDestination={updateDestination}
                            removeDestination={removeDestination}
                            handleDestImageUpload={handleDestImageUpload}
                            uploadingDestImage={uploadingDestImage}
                            t={t}
                          />
                        ))}
                      </SortableContext>
                    </DndContext>
                  </div>
                )}

                {/* Add New Destination */}
                <div className="border-t pt-6">
                  <h3 className="font-semibold mb-4">{t('admin.addNewDestination', 'Add New Destination')}</h3>
                  <div className="grid grid-cols-2 md:grid-cols-6 gap-3 items-end">
                    <div>
                      <Label className="text-xs text-muted-foreground">{t('admin.cityName', 'City Name')}</Label>
                      <Input 
                        value={newDestination.name} 
                        onChange={(e) => setNewDestination({...newDestination, name: e.target.value})}
                        placeholder="e.g. Paris"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">{t('admin.country', 'Country')}</Label>
                      <Input 
                        value={newDestination.country} 
                        onChange={(e) => setNewDestination({...newDestination, country: e.target.value})}
                        placeholder="e.g. France"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">{t('admin.destinationId', 'Destination ID')}</Label>
                      <Input 
                        value={newDestination.destination_id} 
                        onChange={(e) => setNewDestination({...newDestination, destination_id: e.target.value})}
                        placeholder="Sunhotels ID"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">{t('admin.hotelCount', 'Hotel Count')}</Label>
                      <Input 
                        value={newDestination.hotels} 
                        onChange={(e) => setNewDestination({...newDestination, hotels: e.target.value})}
                        placeholder="e.g. 1,500+"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">{t('admin.imageUrl', 'Image URL')}</Label>
                      <div className="flex gap-2">
                        <Input 
                          value={newDestination.image} 
                          onChange={(e) => setNewDestination({...newDestination, image: e.target.value})}
                          placeholder="URL or upload"
                          className="flex-1"
                        />
                        <label className="cursor-pointer">
                          <input 
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            onChange={(e) => handleDestImageUpload(e, null)}
                          />
                          <Button type="button" size="sm" variant="outline" disabled={uploadingDestImage}>
                            {uploadingDestImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                          </Button>
                        </label>
                      </div>
                    </div>
                    <Button onClick={addDestination} className="h-10">
                      <Plus className="w-4 h-4 mr-2" />
                      {t('admin.add', 'Add')}
                    </Button>
                  </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end gap-4 pt-4 border-t">
                  <Button variant="outline" onClick={loadDestinations}>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    {t('common.reload', 'Reload')}
                  </Button>
                  <Button onClick={saveDestinations} disabled={savingDestinations}>
                    {savingDestinations ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                    {t('admin.saveDestinations', 'Save Destinations')}
                  </Button>
                </div>

                {/* Info Box */}
                <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <h4 className="font-medium text-blue-800 dark:text-blue-300 mb-2">{t('admin.howToFindDestId', 'How to find Destination IDs')}</h4>
                  <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1 list-disc pl-4">
                    <li>{t('admin.destIdTip1', 'Search for a city on the search page')}</li>
                    <li>{t('admin.destIdTip2', 'The destination ID appears in the URL after clicking a city suggestion')}</li>
                    <li>{t('admin.destIdTip3', 'Example: /search?destination=Barcelona&destinationId=17429 → ID is 17429')}</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Price Comparison Tab */}
          <TabsContent value="comparison" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  Price Comparison Settings
                </CardTitle>
                <CardDescription>
                  Configure how Freestays prices are compared with other booking platforms. 
                  We show comparison only when Freestays is at least 10% cheaper.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Enable/Disable */}
                <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
                  <div>
                    <Label className="text-base font-semibold">Enable Price Comparison</Label>
                    <p className="text-sm text-muted-foreground">Show price comparison badges on hotel cards</p>
                  </div>
                  <Switch 
                    checked={settings?.price_comparison_enabled ?? true}
                    onCheckedChange={(checked) => updateSetting('price_comparison_enabled', checked)}
                    data-testid="comparison-enabled-switch"
                  />
                </div>

                <Separator />

                {/* OTA Markup Percentage */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <Label>Other Platforms Markup (%)</Label>
                    <div className="flex items-center gap-2 mt-2">
                      <Input 
                        type="number"
                        min="5"
                        max="50"
                        value={settings?.ota_markup_percentage || 20}
                        onChange={(e) => updateSetting('ota_markup_percentage', parseInt(e.target.value))}
                        className="w-24"
                        data-testid="ota-markup-input"
                      />
                      <span className="text-sm text-muted-foreground">%</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      Estimated commission other platforms charge hotels (default: 20%).
                      This is used to calculate comparison prices.
                    </p>
                  </div>
                  
                  <div>
                    <Label>Minimum Savings to Show (%)</Label>
                    <div className="flex items-center gap-2 mt-2">
                      <Input 
                        type="number"
                        min="5"
                        max="30"
                        value={settings?.comparison_min_savings_percent || 10}
                        onChange={(e) => updateSetting('comparison_min_savings_percent', parseInt(e.target.value))}
                        className="w-24"
                        data-testid="min-savings-input"
                      />
                      <span className="text-sm text-muted-foreground">%</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      Only show comparison when we're at least this much cheaper (default: 10%)
                    </p>
                  </div>
                </div>

                <Separator />

                {/* Campaign Email Settings */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Mail className="w-5 h-5 text-blue-600" />
                    <span className="font-semibold text-blue-800">Campaign Email Notifications</span>
                  </div>
                  <p className="text-sm text-blue-700 mb-4">
                    Receive reports about hotels where Freestays offers better prices than competitors.
                  </p>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Email Frequency</Label>
                      <Select 
                        value={settings?.comparison_email_frequency || 'search'}
                        onValueChange={(value) => updateSetting('comparison_email_frequency', value)}
                      >
                        <SelectTrigger data-testid="email-frequency-select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="search">On Every Search</SelectItem>
                          <SelectItem value="daily">Daily Summary</SelectItem>
                          <SelectItem value="weekly">Weekly Summary</SelectItem>
                          <SelectItem value="disabled">Disabled</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Campaign Email Address</Label>
                      <Input 
                        type="email"
                        placeholder="campain@freestays.eu"
                        value={settings?.comparison_email_address || 'campain@freestays.eu'}
                        onChange={(e) => updateSetting('comparison_email_address', e.target.value)}
                        data-testid="campaign-email-input"
                      />
                    </div>
                  </div>
                </div>

                {/* Preview */}
                <div className="bg-secondary/30 rounded-lg p-4">
                  <Label className="text-sm font-semibold mb-3 block">Preview: How it appears on hotel cards</Label>
                  <div className="bg-white rounded-lg p-4 border max-w-md">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className="bg-primary/20 text-primary border-primary/30 text-xs font-semibold">
                        <Check className="w-3 h-3 mr-1" />
                        PRICE CHECK
                      </Badge>
                      <span className="text-xs text-primary font-medium">
                        €47 less than other platforms*
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm text-muted-foreground line-through">€236</span>
                      <span className="text-2xl font-bold text-primary">€189</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">2 nights, 2 guests (total price)</p>
                    <p className="text-[10px] text-muted-foreground mt-3 italic">
                      * Estimated based on typical commission rates charged by other booking platforms
                    </p>
                  </div>
                </div>

                {/* Info Box */}
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-amber-800">
                      <p className="font-semibold mb-1">Why this comparison is fair:</p>
                      <ul className="list-disc list-inside space-y-1 text-amber-700">
                        <li>Other platforms show misleading per-person prices</li>
                        <li>They charge hotels 15-30% commission (forbidden parity since 2024)</li>
                        <li>Freestays shows <strong>total price</strong> for all guests upfront</li>
                        <li>Hotels save commission = we pass savings to you</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Price Comparison History */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <ClipboardCheck className="w-5 h-5 text-primary" />
                      Comparison History
                    </CardTitle>
                    <CardDescription>View and manage stored price comparison searches</CardDescription>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={loadData}
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {priceComparisons.length > 0 ? (
                  <div className="space-y-3">
                    {priceComparisons.map((comp) => (
                      <div 
                        key={comp.comparison_id} 
                        className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg hover:bg-secondary/50 transition-colors"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-1">
                            <span className="font-semibold">{comp.destination}</span>
                            {comp.visitor_email && (
                              <Badge variant="outline" className="text-xs">
                                <Mail className="w-3 h-3 mr-1" />
                                {comp.visitor_email}
                              </Badge>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {comp.check_in} → {comp.check_out} • {comp.guests}
                          </div>
                          <div className="flex items-center gap-4 mt-1 text-xs">
                            <span className="text-muted-foreground">{comp.hotels_count} hotels</span>
                            <span className="text-primary font-medium">{comp.hotels_with_savings} with savings</span>
                            <span className="text-accent font-semibold">€{comp.total_savings?.toFixed(0)} potential savings</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => {
                              setSelectedComparison(comp);
                              setShowComparisonDetail(true);
                            }}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={async () => {
                              try {
                                const response = await axios.get(
                                  `${API}/admin/price-comparisons/${comp.comparison_id}/download`,
                                  { 
                                    headers: { Authorization: `Bearer ${adminToken}` },
                                    responseType: 'blob'
                                  }
                                );
                                const url = window.URL.createObjectURL(new Blob([response.data]));
                                const link = document.createElement('a');
                                link.href = url;
                                link.setAttribute('download', `comparison_${comp.comparison_id}.csv`);
                                document.body.appendChild(link);
                                link.click();
                                link.remove();
                                toast.success('CSV downloaded!');
                              } catch (error) {
                                toast.error('Failed to download CSV');
                              }
                            }}
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>No price comparisons recorded yet</p>
                    <p className="text-sm">Comparisons will appear here when users search with savings</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Follow-up Emails */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Mail className="w-5 h-5 text-primary" />
                      Automatic Follow-up Emails
                    </CardTitle>
                    <CardDescription>Remind visitors who searched but didn't book (sent 24-48h after search)</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={async () => {
                        try {
                          await axios.post(
                            `${API}/admin/follow-up-emails/test`,
                            {},
                            { headers: { Authorization: `Bearer ${adminToken}` } }
                          );
                          toast.success('Test follow-up email sent to campaign email!');
                        } catch (error) {
                          toast.error('Failed to send test email');
                        }
                      }}
                    >
                      <Send className="w-4 h-4 mr-2" />
                      Send Test
                    </Button>
                    <Button 
                      size="sm"
                      disabled={sendingFollowUps || followUpStats.pending_follow_ups === 0}
                      onClick={async () => {
                        setSendingFollowUps(true);
                        try {
                          await axios.post(
                            `${API}/admin/follow-up-emails/trigger`,
                            {},
                            { headers: { Authorization: `Bearer ${adminToken}` } }
                          );
                          toast.success('Follow-up email processing started!');
                          setTimeout(loadData, 3000); // Refresh after 3s
                        } catch (error) {
                          toast.error('Failed to trigger follow-up emails');
                        } finally {
                          setSendingFollowUps(false);
                        }
                      }}
                    >
                      {sendingFollowUps ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                      Send Pending ({followUpStats.pending_follow_ups})
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-secondary/30 rounded-lg">
                    <p className="text-3xl font-bold text-muted-foreground">{followUpStats.total_with_email}</p>
                    <p className="text-xs text-muted-foreground mt-1">Total Email Captures</p>
                  </div>
                  <div className="text-center p-4 bg-amber-100/50 rounded-lg border border-amber-200">
                    <p className="text-3xl font-bold text-amber-600">{followUpStats.pending_follow_ups}</p>
                    <p className="text-xs text-muted-foreground mt-1">Pending Follow-ups</p>
                  </div>
                  <div className="text-center p-4 bg-green-100/50 rounded-lg border border-green-200">
                    <p className="text-3xl font-bold text-green-600">{followUpStats.sent_follow_ups}</p>
                    <p className="text-xs text-muted-foreground mt-1">Follow-ups Sent</p>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-secondary/20 rounded-lg text-sm text-muted-foreground">
                  <p className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span><strong>Automatic:</strong> Follow-up emails are sent automatically at 8 AM and 8 PM UTC</span>
                  </p>
                  <p className="flex items-center gap-2 mt-2">
                    <Info className="w-4 h-4" />
                    <span>Emails are only sent to visitors who captured their email 24-48 hours ago and haven't registered</span>
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Send Marketing Email Dialog */}
            <Dialog open={showComparisonDetail} onOpenChange={setShowComparisonDetail}>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Comparison Details - {selectedComparison?.destination}</DialogTitle>
                  <DialogDescription>
                    {selectedComparison?.check_in} → {selectedComparison?.check_out} • {selectedComparison?.guests}
                  </DialogDescription>
                </DialogHeader>
                
                {selectedComparison && (
                  <div className="space-y-4">
                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-secondary/30 rounded-lg">
                        <p className="text-2xl font-bold">{selectedComparison.hotels_count}</p>
                        <p className="text-xs text-muted-foreground">Hotels Found</p>
                      </div>
                      <div className="text-center p-4 bg-primary/10 rounded-lg">
                        <p className="text-2xl font-bold text-primary">{selectedComparison.hotels_with_savings}</p>
                        <p className="text-xs text-muted-foreground">With Savings</p>
                      </div>
                      <div className="text-center p-4 bg-accent/10 rounded-lg">
                        <p className="text-2xl font-bold text-accent">€{selectedComparison.total_savings?.toFixed(0)}</p>
                        <p className="text-xs text-muted-foreground">Total Savings</p>
                      </div>
                    </div>
                    
                    {/* Hotels List */}
                    {selectedComparison.hotels?.length > 0 && (
                      <div>
                        <h4 className="font-semibold mb-2">Top Hotels with Savings</h4>
                        <div className="space-y-2 max-h-[200px] overflow-y-auto">
                          {selectedComparison.hotels.map((hotel, idx) => (
                            <div key={idx} className="flex items-center justify-between p-2 bg-secondary/20 rounded text-sm">
                              <div>
                                <span className="font-medium">{hotel.name}</span>
                                <span className="text-muted-foreground ml-2">{"★".repeat(hotel.stars || 3)}</span>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="text-primary font-semibold">€{hotel.freestays_price?.toFixed(0)}</span>
                                <span className="text-muted-foreground line-through text-xs">€{hotel.estimated_ota_price?.toFixed(0)}</span>
                                <Badge className="bg-accent/20 text-accent-foreground text-xs">
                                  -{hotel.savings_percent?.toFixed(0)}%
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {/* Send Marketing Email */}
                    <div className="border-t pt-4">
                      <h4 className="font-semibold mb-2 flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        Send Marketing Email
                      </h4>
                      <p className="text-sm text-muted-foreground mb-3">
                        Send this price comparison offer to selected customers
                      </p>
                      <Textarea 
                        placeholder="Enter email addresses (comma separated)"
                        value={marketingEmails}
                        onChange={(e) => setMarketingEmails(e.target.value)}
                        className="mb-3"
                      />
                      <Button 
                        onClick={async () => {
                          if (!marketingEmails.trim()) {
                            toast.error('Please enter at least one email');
                            return;
                          }
                          try {
                            const emails = marketingEmails.split(',').map(e => e.trim()).filter(e => e);
                            await axios.post(
                              `${API}/admin/price-comparisons/send-marketing`,
                              { comparison_id: selectedComparison.comparison_id, recipient_emails: emails },
                              { headers: { Authorization: `Bearer ${adminToken}` } }
                            );
                            toast.success(`Marketing emails queued for ${emails.length} recipients!`);
                            setMarketingEmails('');
                          } catch (error) {
                            toast.error('Failed to send emails');
                          }
                        }}
                        className="w-full"
                      >
                        <Send className="w-4 h-4 mr-2" />
                        Send to {marketingEmails.split(',').filter(e => e.trim()).length || 0} Recipients
                      </Button>
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </TabsContent>

          {/* Pass Codes Tab */}
          <TabsContent value="passcodes" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Generate Codes */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Ticket className="w-5 h-5" />
                    Generate Pass Codes
                  </CardTitle>
                  <CardDescription>Create new one-time, annual, or B2B pass codes</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Pass Type</Label>
                    <Select value={generateType} onValueChange={setGenerateType}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="one_time">One-Time Pass (€35)</SelectItem>
                        <SelectItem value="annual">Annual Pass (€129)</SelectItem>
                        <SelectItem value="b2b">B2B Pass (Custom Price)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {/* B2B specific fields */}
                  {generateType === 'b2b' && (
                    <>
                      <div>
                        <Label>B2B Customer Name *</Label>
                        <Input 
                          type="text"
                          placeholder="Company or customer name"
                          value={b2bCustomerName}
                          onChange={(e) => setB2bCustomerName(e.target.value)}
                        />
                        <p className="text-xs text-muted-foreground mt-1">Name will be stored with the pass codes</p>
                      </div>
                      <div>
                        <Label>Price (€0-129) *</Label>
                        <Input 
                          type="number"
                          min="0"
                          max="129"
                          step="0.01"
                          placeholder="0.00"
                          value={b2bPrice}
                          onChange={(e) => setB2bPrice(parseFloat(e.target.value) || 0)}
                        />
                        <p className="text-xs text-muted-foreground mt-1">Custom price for B2B customers</p>
                      </div>
                    </>
                  )}
                  
                  <div>
                    <Label>Quantity</Label>
                    <Input 
                      type="number"
                      min="1"
                      max="100"
                      value={generateQuantity}
                      onChange={(e) => setGenerateQuantity(parseInt(e.target.value) || 1)}
                    />
                  </div>
                  <div>
                    <Label>Assign to Group</Label>
                    <Select value={generateGroup} onValueChange={setGenerateGroup}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="users">Users (Default)</SelectItem>
                        <SelectItem value="b2b">B2B</SelectItem>
                        <SelectItem value="managers">Managers</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button className="w-full" onClick={generatePassCodes}>
                    <Plus className="w-4 h-4 mr-2" />
                    Generate {generateQuantity} {generateType === 'b2b' ? 'B2B' : ''} Code{generateQuantity > 1 ? 's' : ''}
                  </Button>
                  
                  <Separator className="my-4" />
                  
                  {/* Bulk Generation */}
                  <div className="space-y-3">
                    <Label className="text-sm font-semibold">Bulk Generate</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => {
                          setGenerateType('one_time');
                          setGenerateQuantity(10);
                        }}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        10x One-Time
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => {
                          setGenerateType('annual');
                          setGenerateQuantity(10);
                        }}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        10x Annual
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => {
                          setGenerateType('one_time');
                          setGenerateQuantity(50);
                        }}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        50x One-Time
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => {
                          setGenerateType('annual');
                          setGenerateQuantity(50);
                        }}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        50x Annual
                      </Button>
                    </div>
                  </div>
                  
                  <Separator className="my-4" />
                  
                  {/* Import Codes */}
                  <div className="space-y-3">
                    <Label className="text-sm font-semibold">Import Codes</Label>
                    <p className="text-xs text-muted-foreground">
                      Upload a CSV file with codes. Format: code,type (one_time, annual, or b2b)
                    </p>
                    <div className="flex gap-2">
                      <Input 
                        type="file" 
                        accept=".csv,.txt"
                        className="flex-1"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          
                          const reader = new FileReader();
                          reader.onload = async (event) => {
                            try {
                              const text = event.target?.result;
                              const lines = text.split('\n').filter(line => line.trim());
                              const codes = lines.map(line => {
                                const [code, type] = line.split(',').map(s => s.trim());
                                return { code, pass_type: type || 'one_time' };
                              });
                              
                              const response = await axios.post(`${API}/admin/pass-codes/import`, { codes }, {
                                headers: { Authorization: `Bearer ${adminToken}` }
                              });
                              
                              toast.success(`Imported ${response.data.imported} codes successfully`);
                              loadData();
                            } catch (error) {
                              toast.error(getErrorMessage(error, 'Import failed'));
                            }
                          };
                          reader.readAsText(file);
                          e.target.value = '';
                        }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Example: FS-CUSTOM-12345,one_time
                    </p>
                  </div>
                  
                  <Separator className="my-4" />
                  
                  {/* Export Codes */}
                  <div className="space-y-3">
                    <Label className="text-sm font-semibold">Export Codes</Label>
                    <p className="text-xs text-muted-foreground">
                      Download pass codes as CSV file
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={async () => {
                          try {
                            const response = await axios.get(`${API}/admin/pass-codes/export?status=active`, {
                              headers: { Authorization: `Bearer ${adminToken}` }
                            });
                            const blob = new Blob([response.data.csv], { type: 'text/csv' });
                            const url = window.URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `freestays_active_codes_${new Date().toISOString().split('T')[0]}.csv`;
                            a.click();
                            toast.success(`Exported ${response.data.count} active codes`);
                          } catch (error) {
                            toast.error('Export failed');
                          }
                        }}
                      >
                        <ArrowRight className="w-4 h-4 mr-1 rotate-90" />
                        Active Codes
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={async () => {
                          try {
                            const response = await axios.get(`${API}/admin/pass-codes/export?status=used`, {
                              headers: { Authorization: `Bearer ${adminToken}` }
                            });
                            const blob = new Blob([response.data.csv], { type: 'text/csv' });
                            const url = window.URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `freestays_used_codes_${new Date().toISOString().split('T')[0]}.csv`;
                            a.click();
                            toast.success(`Exported ${response.data.count} used codes`);
                          } catch (error) {
                            toast.error('Export failed');
                          }
                        }}
                      >
                        <ArrowRight className="w-4 h-4 mr-1 rotate-90" />
                        Used Codes
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full col-span-2"
                        onClick={async () => {
                          try {
                            const response = await axios.get(`${API}/admin/pass-codes/export`, {
                              headers: { Authorization: `Bearer ${adminToken}` }
                            });
                            const blob = new Blob([response.data.csv], { type: 'text/csv' });
                            const url = window.URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `freestays_all_codes_${new Date().toISOString().split('T')[0]}.csv`;
                            a.click();
                            toast.success(`Exported ${response.data.count} codes`);
                          } catch (error) {
                            toast.error('Export failed');
                          }
                        }}
                      >
                        <ArrowRight className="w-4 h-4 mr-1 rotate-90" />
                        Export All Codes
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Validate Code */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    Validate Pass Code
                  </CardTitle>
                  <CardDescription>Check if a pass code is valid</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Enter Code</Label>
                    <div className="flex gap-2">
                      <Input 
                        placeholder="FS-XXXXX-XXXXX"
                        value={validateCode}
                        onChange={(e) => setValidateCode(e.target.value.toUpperCase())}
                      />
                      <Button onClick={validatePassCode}>Validate</Button>
                    </div>
                  </div>
                  {validationResult && (
                    <div className={`p-4 rounded-lg ${validationResult.valid ? 'bg-primary/10 border-primary/30' : 'bg-red-50 border-red-200'} border`}>
                      <div className="flex items-center gap-2 mb-2">
                        {validationResult.valid ? (
                          <CheckCircle className="w-5 h-5 text-primary" />
                        ) : (
                          <X className="w-5 h-5 text-red-600" />
                        )}
                        <span className={`font-semibold ${validationResult.valid ? 'text-primary' : 'text-red-700'}`}>
                          {validationResult.valid ? 'Valid Code' : 'Invalid Code'}
                        </span>
                      </div>
                      {validationResult.valid ? (
                        <div className="text-sm text-primary space-y-1">
                          <p>Type: {validationResult.pass_type?.replace('_', ' ').toUpperCase()}</p>
                          <p>Price: €{validationResult.price}</p>
                        </div>
                      ) : (
                        <p className="text-sm text-red-700">{validationResult.message}</p>
                      )}
                    </div>
                  )}

                  {/* Stats */}
                  <Separator />
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      <p className="text-2xl font-bold text-primary">{passCodeStats.active}</p>
                      <p className="text-sm text-primary">Active Codes</p>
                    </div>
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <p className="text-2xl font-bold text-blue-600">{passCodeStats.used}</p>
                      <p className="text-sm text-blue-700 dark:text-blue-400">Used Codes</p>
                    </div>
                  </div>
                  
                  {/* Sales Statistics */}
                  {passCodeStats.purchased && (
                    <>
                      <Separator />
                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-4">
                        <h4 className="font-semibold text-green-800 dark:text-green-300 mb-3 flex items-center gap-2">
                          <DollarSign className="w-4 h-4" />
                          Pass Sales
                        </h4>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <p className="text-green-600 dark:text-green-400">One-Time Passes</p>
                            <p className="font-bold text-lg">{passCodeStats.purchased.one_time || 0}</p>
                          </div>
                          <div>
                            <p className="text-green-600 dark:text-green-400">Annual Passes</p>
                            <p className="font-bold text-lg">{passCodeStats.purchased.annual || 0}</p>
                          </div>
                        </div>
                        <Separator className="my-3" />
                        <div className="text-center">
                          <p className="text-green-600 dark:text-green-400">Total Revenue</p>
                          <p className="font-bold text-2xl text-green-700 dark:text-green-300">€{(passCodeStats.purchased.revenue || 0).toFixed(2)}</p>
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* All Codes List */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>All Pass Codes</CardTitle>
                    <CardDescription>{passCodes.length} total codes</CardDescription>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Filter by Pass Type */}
                    <Select value={filterPassType} onValueChange={setFilterPassType}>
                      <SelectTrigger className="w-[130px]">
                        <SelectValue placeholder="All Types" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="one_time">One-Time</SelectItem>
                        <SelectItem value="annual">Annual</SelectItem>
                        <SelectItem value="b2b">B2B</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    {/* Filter by Group */}
                    <Select value={filterGroup} onValueChange={setFilterGroup}>
                      <SelectTrigger className="w-[120px]">
                        <SelectValue placeholder="All Groups" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Groups</SelectItem>
                        <SelectItem value="users">Users</SelectItem>
                        <SelectItem value="b2b">B2B</SelectItem>
                        <SelectItem value="managers">Managers</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    {/* Filter by Expiration */}
                    <Select value={filterExpired} onValueChange={setFilterExpired}>
                      <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="All Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="expiring_soon">Expiring Soon</SelectItem>
                        <SelectItem value="expired">Expired</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Search code, email, name..."
                        value={passCodeSearch}
                        onChange={(e) => setPassCodeSearch(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && searchPassCodes(passCodeSearch)}
                        className="pl-9 w-[200px]"
                      />
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => searchPassCodes(passCodeSearch)}
                    >
                      Search
                    </Button>
                    {(passCodeSearch || filterPassType !== 'all' || filterGroup !== 'all' || filterExpired !== 'all') && (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => {
                          setPassCodeSearch('');
                          setFilterPassType('all');
                          setFilterGroup('all');
                          setFilterExpired('all');
                        }}
                      >
                        Clear All
                      </Button>
                    )}
                    {passCodes.length > 0 && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          // Generate CSV from current filtered results
                          const headers = ['Code', 'Type', 'Status', 'Group', 'Source', 'User Name', 'Email', 'Created/Purchased', 'Expires', 'Price'];
                          const csvRows = [headers.join(',')];
                          
                          passCodes.forEach(code => {
                            const row = [
                              code.code,
                              code.pass_type === 'annual' ? 'Annual' : code.pass_type === 'b2b' ? 'B2B' : 'One-Time',
                              code.status,
                              code.group || 'users',
                              code.source === 'purchase' ? 'Purchased' : 'Admin Generated',
                              code.user_name || '-',
                              code.purchased_by || code.used_by || '-',
                              code.created_at ? new Date(code.created_at).toLocaleDateString() : '-',
                              code.expires_at ? new Date(code.expires_at).toLocaleDateString() : '-',
                              code.price || (code.pass_type === 'annual' ? '129' : '35')
                            ];
                            csvRows.push(row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(','));
                          });
                          
                          const csvContent = csvRows.join('\n');
                          const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                          const url = URL.createObjectURL(blob);
                          const link = document.createElement('a');
                          link.setAttribute('href', url);
                          link.setAttribute('download', `pass_codes_${passCodeSearch ? 'filtered_' + passCodeSearch : 'all'}_${new Date().toISOString().split('T')[0]}.csv`);
                          document.body.appendChild(link);
                          link.click();
                          document.body.removeChild(link);
                          URL.revokeObjectURL(url);
                          toast.success(`Exported ${passCodes.length} pass codes to CSV`);
                        }}
                      >
                        <Download className="w-4 h-4 mr-1" />
                        Export {passCodeSearch ? 'Filtered' : 'All'} ({passCodes.length})
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px]">
                  <div className="space-y-2">
                    {passCodes.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <Ticket className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>{passCodeSearch ? 'No matching pass codes found' : 'No pass codes generated yet'}</p>
                      </div>
                    ) : (
                      passCodes.map((code, idx) => (
                        <div key={idx} className="p-4 bg-secondary/30 rounded-lg border">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <code className="font-mono text-sm font-bold bg-card px-3 py-1.5 rounded border">{code.code}</code>
                              <Badge variant={code.pass_type === 'annual' ? 'default' : 'secondary'}>
                                {code.pass_type === 'annual' ? 'Annual €129' : 'One-Time €35'}
                              </Badge>
                              <Badge variant={code.status === 'active' ? 'outline' : 'destructive'}>
                                {code.status}
                              </Badge>
                              {code.source === 'purchase' && (
                                <Badge className="bg-primary hover:bg-primary/90">
                                  <DollarSign className="w-3 h-3 mr-1" />
                                  SOLD
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {code.status === 'active' && !code.source && (
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => deletePassCode(code.code)}
                                >
                                  <Trash2 className="w-4 h-4 text-red-500" />
                                </Button>
                              )}
                            </div>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4 text-muted-foreground" />
                              <div>
                                <p className="text-muted-foreground text-xs">User</p>
                                <p className="font-medium">{code.user_name || code.purchased_by || code.used_by || '-'}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Mail className="w-4 h-4 text-muted-foreground" />
                              <div>
                                <p className="text-muted-foreground text-xs">Email</p>
                                <p className="font-medium truncate max-w-[150px]" title={code.purchased_by || code.used_by || '-'}>
                                  {code.purchased_by || code.used_by || '-'}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <CalendarIcon className="w-4 h-4 text-muted-foreground" />
                              <div>
                                <p className="text-muted-foreground text-xs">{code.source === 'purchase' ? 'Purchased' : 'Created'}</p>
                                <p className="font-medium">
                                  {code.created_at ? new Date(code.created_at).toLocaleDateString() : '-'}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4 text-muted-foreground" />
                              <div>
                                <p className="text-muted-foreground text-xs">Expires</p>
                                <p className="font-medium">
                                  {code.expires_at 
                                    ? new Date(code.expires_at).toLocaleDateString() 
                                    : (code.pass_type === 'one_time' ? 'Single use' : '-')}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Newsletter Tab */}
          <TabsContent value="newsletter">
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Mail className="w-5 h-5 text-primary" />
                    <span className="text-2xl font-bold">{newsletterSubscribers.length}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Newsletter Subscribers</p>
                </Card>
                <Card className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <User className="w-5 h-5 text-accent" />
                    <span className="text-2xl font-bold">{subscribedUsers.length}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">User Subscribers</p>
                </Card>
                <Card className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Send className="w-5 h-5 text-green-500" />
                    <span className="text-2xl font-bold">{newsletterLogs.length}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Campaigns Sent</p>
                </Card>
                <Card className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <CheckCircle className="w-5 h-5 text-blue-500" />
                    <span className="text-2xl font-bold">
                      {newsletterLogs.reduce((sum, log) => sum + (log.sent_count || 0), 0)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">Total Emails Sent</p>
                </Card>
              </div>

              {/* Compose Newsletter */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Edit className="w-5 h-5" />
                    Compose Newsletter
                  </CardTitle>
                  <CardDescription>Create and send newsletters to your subscribers</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Subject</Label>
                    <Input
                      value={newsletterSubject}
                      onChange={(e) => setNewsletterSubject(e.target.value)}
                      placeholder="Newsletter subject line..."
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Content</Label>
                    <Textarea
                      value={newsletterContent}
                      onChange={(e) => setNewsletterContent(e.target.value)}
                      placeholder="Write your newsletter content here... HTML is supported."
                      className="min-h-[200px]"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Newsletter Image (optional)</Label>
                    <div className="flex items-center gap-4">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={handleNewsletterImageUpload}
                        disabled={uploadingNewsletterImage}
                      />
                      {uploadingNewsletterImage && <Loader2 className="w-5 h-5 animate-spin" />}
                    </div>
                    {newsletterImageUrl && (
                      <div className="mt-2">
                        <img src={newsletterImageUrl} alt="Newsletter" className="max-w-xs rounded-lg" />
                        <Button variant="ghost" size="sm" onClick={() => setNewsletterImageUrl('')} className="mt-1">
                          <X className="w-4 h-4 mr-1" /> Remove
                        </Button>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="includeLastMinute"
                      checked={includeLastMinute}
                      onChange={(e) => setIncludeLastMinute(e.target.checked)}
                      className="rounded"
                    />
                    <Label htmlFor="includeLastMinute">Include Last Minute deals in newsletter</Label>
                  </div>
                  
                  <div className="flex gap-3 pt-4">
                    <Button 
                      variant="outline" 
                      onClick={sendTestNewsletter}
                      disabled={sendingNewsletter || !newsletterSubject || !newsletterContent}
                    >
                      {sendingNewsletter ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                      Send Test to info@freestays.eu
                    </Button>
                    <Button 
                      onClick={sendNewsletter}
                      disabled={sendingNewsletter || !newsletterSubject || !newsletterContent}
                      className="bg-primary hover:bg-primary/90"
                    >
                      {sendingNewsletter ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                      Send to All Subscribers
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Subscribers List */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Newsletter Subscribers</CardTitle>
                      <CardDescription>Manage your newsletter mailing list</CardDescription>
                    </div>
                    <Button variant="outline" size="sm" onClick={loadNewsletterData} disabled={loadingNewsletter}>
                      {loadingNewsletter ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-2">
                      {newsletterSubscribers.length === 0 && subscribedUsers.length === 0 ? (
                        <p className="text-center text-muted-foreground py-8">No subscribers yet</p>
                      ) : (
                        <>
                          {newsletterSubscribers.map((sub, idx) => (
                            <div key={idx} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                              <div>
                                <p className="font-medium">{sub.email}</p>
                                <p className="text-xs text-muted-foreground">
                                  Subscribed: {sub.subscribed_at ? format(new Date(sub.subscribed_at), 'MMM d, yyyy') : 'N/A'}
                                </p>
                              </div>
                              <Badge variant={sub.is_active ? 'default' : 'secondary'}>
                                {sub.is_active ? 'Active' : 'Inactive'}
                              </Badge>
                            </div>
                          ))}
                          {subscribedUsers.map((user, idx) => (
                            <div key={`user-${idx}`} className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                              <div>
                                <p className="font-medium">{user.email}</p>
                                <p className="text-xs text-muted-foreground">
                                  {user.first_name} {user.last_name} (Registered User)
                                </p>
                              </div>
                              <Badge className="bg-blue-100 text-blue-700">User</Badge>
                            </div>
                          ))}
                        </>
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              {/* User Newsletter Management */}
              <Card>
                <CardHeader>
                  <CardTitle>User Newsletter Subscriptions</CardTitle>
                  <CardDescription>Toggle newsletter subscription for registered users</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-2">
                      {users?.filter(u => u.email).map(user => (
                        <div key={user.user_id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">{user.email}</p>
                            <p className="text-xs text-muted-foreground">
                              {user.first_name} {user.last_name}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge variant={user.newsletter_subscribed ? 'default' : 'outline'}>
                              {user.newsletter_subscribed ? 'Subscribed' : 'Not Subscribed'}
                            </Badge>
                            <Button
                              size="sm"
                              variant={user.newsletter_subscribed ? 'destructive' : 'default'}
                              onClick={() => toggleUserNewsletterSubscription(user.user_id, !user.newsletter_subscribed)}
                            >
                              {user.newsletter_subscribed ? 'Unsubscribe' : 'Subscribe'}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              {/* Newsletter History */}
              <Card>
                <CardHeader>
                  <CardTitle>Send History</CardTitle>
                  <CardDescription>Recent newsletter campaigns</CardDescription>
                </CardHeader>
                <CardContent>
                  {newsletterLogs.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No newsletters sent yet</p>
                  ) : (
                    <div className="space-y-3">
                      {newsletterLogs.map((log, idx) => (
                        <div key={idx} className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg">
                          <div>
                            <p className="font-medium">{log.subject}</p>
                            <p className="text-sm text-muted-foreground">
                              {log.sent_at ? format(new Date(log.sent_at), 'MMM d, yyyy HH:mm') : 'N/A'}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm">
                              <span className="text-green-600 font-medium">{log.sent_count}</span> delivered
                            </p>
                            {log.failed_count > 0 && (
                              <p className="text-xs text-red-500">{log.failed_count} failed</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Contact Page Settings Tab */}
          <TabsContent value="contact">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="w-5 h-5" />
                  Contact Page Settings
                </CardTitle>
                <CardDescription>Manage the content displayed on the "Get in Touch" page</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Page Header */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Page Header
                  </h3>
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <Label htmlFor="contact_page_title">Page Title</Label>
                      <Input
                        id="contact_page_title"
                        value={contactSettings.contact_page_title || ''}
                        onChange={(e) => setContactSettings({...contactSettings, contact_page_title: e.target.value})}
                        placeholder="Get in Touch"
                      />
                    </div>
                    <div>
                      <Label htmlFor="contact_page_subtitle">Page Subtitle</Label>
                      <Textarea
                        id="contact_page_subtitle"
                        value={contactSettings.contact_page_subtitle || ''}
                        onChange={(e) => setContactSettings({...contactSettings, contact_page_subtitle: e.target.value})}
                        placeholder="Have questions? We're here to help..."
                        rows={2}
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Contact Information */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Contact Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="contact_email">Email Address</Label>
                      <Input
                        id="contact_email"
                        type="email"
                        value={contactSettings.contact_email || ''}
                        onChange={(e) => setContactSettings({...contactSettings, contact_email: e.target.value})}
                        placeholder="hello@freestays.eu"
                      />
                    </div>
                    <div>
                      <Label htmlFor="contact_email_note">Email Note</Label>
                      <Input
                        id="contact_email_note"
                        value={contactSettings.contact_email_note || ''}
                        onChange={(e) => setContactSettings({...contactSettings, contact_email_note: e.target.value})}
                        placeholder="We respond within 24 hours"
                      />
                    </div>
                    <div>
                      <Label htmlFor="contact_phone">Phone Number</Label>
                      <Input
                        id="contact_phone"
                        value={contactSettings.contact_phone || ''}
                        onChange={(e) => setContactSettings({...contactSettings, contact_phone: e.target.value})}
                        placeholder="+31 (0) 123 456 789"
                      />
                    </div>
                    <div>
                      <Label htmlFor="contact_phone_hours">Phone Hours</Label>
                      <Input
                        id="contact_phone_hours"
                        value={contactSettings.contact_phone_hours || ''}
                        onChange={(e) => setContactSettings({...contactSettings, contact_phone_hours: e.target.value})}
                        placeholder="Mon-Fri, 9:00 - 17:00 CET"
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Company Details */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    <Building2 className="w-4 h-4" />
                    Company Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="contact_company_name">Company Name</Label>
                      <Input
                        id="contact_company_name"
                        value={contactSettings.contact_company_name || ''}
                        onChange={(e) => setContactSettings({...contactSettings, contact_company_name: e.target.value})}
                        placeholder="Euro Hotel Cards GmbH"
                      />
                    </div>
                    <div>
                      <Label htmlFor="contact_address">Address</Label>
                      <Input
                        id="contact_address"
                        value={contactSettings.contact_address || ''}
                        onChange={(e) => setContactSettings({...contactSettings, contact_address: e.target.value})}
                        placeholder="Barneveld, Netherlands"
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Support Section */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    Support Text
                  </h3>
                  <div>
                    <Label htmlFor="contact_support_text">24/7 Support Text</Label>
                    <Textarea
                      id="contact_support_text"
                      value={contactSettings.contact_support_text || ''}
                      onChange={(e) => setContactSettings({...contactSettings, contact_support_text: e.target.value})}
                      placeholder="Our booking support team is available around the clock..."
                      rows={2}
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <Button 
                    onClick={async () => {
                      try {
                        await axios.put(`${API}/admin/settings`, contactSettings, {
                          headers: { Authorization: `Bearer ${adminToken}` }
                        });
                        toast.success('Contact page settings saved!');
                      } catch (error) {
                        toast.error('Failed to save settings');
                      }
                    }}
                    className="w-full md:w-auto"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Save Contact Settings
                  </Button>
                </div>

                {/* Preview */}
                <div className="mt-6 p-6 bg-secondary/30 rounded-xl">
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    Preview
                  </h3>
                  <div className="bg-card rounded-xl p-6 border">
                    <h4 className="font-serif text-2xl font-bold mb-2">{contactSettings.contact_page_title || 'Get in Touch'}</h4>
                    <p className="text-muted-foreground mb-4">{contactSettings.contact_page_subtitle || 'Have questions?...'}</p>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Email</p>
                        <p className="font-medium">{contactSettings.contact_email || 'hello@freestays.eu'}</p>
                        <p className="text-xs text-muted-foreground">{contactSettings.contact_email_note}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Phone</p>
                        <p className="font-medium">{contactSettings.contact_phone || '+31...'}</p>
                        <p className="text-xs text-muted-foreground">{contactSettings.contact_phone_hours}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>All Users</CardTitle>
                  <CardDescription>{users.length} registered users</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  {/* Export Users Dropdown */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" data-testid="export-users-btn">
                        <Download className="w-4 h-4 mr-2" />
                        Export
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={async () => {
                          try {
                            const response = await axios.get(`${API}/admin/users/export?format=json`, {
                              headers: { Authorization: `Bearer ${adminToken}` }
                            });
                            const dataStr = JSON.stringify(response.data, null, 2);
                            const dataBlob = new Blob([dataStr], { type: 'application/json' });
                            const url = URL.createObjectURL(dataBlob);
                            const link = document.createElement('a');
                            link.href = url;
                            link.download = `freestays_users_export_${format(new Date(), 'yyyy-MM-dd')}.json`;
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                            URL.revokeObjectURL(url);
                            toast.success(`Exported ${response.data.total_users} users as JSON`);
                          } catch (error) {
                            toast.error('Failed to export users');
                          }
                        }}
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        Export as JSON
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={async () => {
                          try {
                            const response = await axios.get(`${API}/admin/users/export?format=csv`, {
                              headers: { Authorization: `Bearer ${adminToken}` },
                              responseType: 'blob'
                            });
                            const url = URL.createObjectURL(response.data);
                            const link = document.createElement('a');
                            link.href = url;
                            link.download = `freestays_users_export_${format(new Date(), 'yyyy-MM-dd')}.csv`;
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                            URL.revokeObjectURL(url);
                            toast.success('Exported users as CSV');
                          } catch (error) {
                            toast.error('Failed to export users as CSV');
                          }
                        }}
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        Export as CSV
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  
                  {/* Import Users Dialog */}
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" data-testid="import-users-btn">
                        <Upload className="w-4 h-4 mr-2" />
                        Import
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-lg">
                      <DialogHeader>
                        <DialogTitle>Import Users</DialogTitle>
                        <DialogDescription>
                          Import users from JSON or CSV file. Existing users (by email) will be skipped.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                          {/* JSON Import */}
                          <div className="border-2 border-dashed rounded-lg p-4 text-center hover:border-primary/50 transition-colors">
                            <input
                              type="file"
                              accept=".json"
                              id="import-users-json"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                
                                try {
                                  const text = await file.text();
                                  const data = JSON.parse(text);
                                  const usersToImport = data.users || data;
                                  
                                  if (!Array.isArray(usersToImport)) {
                                    toast.error('Invalid file format. Expected an array of users or a file with "users" array.');
                                    return;
                                  }
                                  
                                  const response = await axios.post(`${API}/admin/users/import`, 
                                    { users: usersToImport },
                                    { headers: { Authorization: `Bearer ${adminToken}` }}
                                  );
                                  
                                  if (response.data.success) {
                                    // Show results dialog if users were imported
                                    if (response.data.imported_users?.length > 0) {
                                      setImportResults(response.data);
                                      setImportResultsOpen(true);
                                    } else {
                                      toast.info(`No new users imported. ${response.data.skipped_count} existing users skipped.`);
                                    }
                                    loadData();
                                  }
                                  
                                  if (response.data.errors?.length > 0) {
                                    toast.error(`${response.data.errors.length} users failed to import`);
                                  }
                                } catch (error) {
                                  if (error instanceof SyntaxError) {
                                    toast.error('Invalid JSON file');
                                  } else {
                                    toast.error(error.response?.data?.detail || 'Failed to import users');
                                  }
                                }
                                
                                e.target.value = '';
                              }}
                            />
                            <label htmlFor="import-users-json" className="cursor-pointer block">
                              <FileText className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                              <p className="text-sm font-medium">JSON File</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                Click to select
                              </p>
                            </label>
                          </div>
                          
                          {/* CSV Import */}
                          <div className="border-2 border-dashed rounded-lg p-4 text-center hover:border-primary/50 transition-colors">
                            <input
                              type="file"
                              accept=".csv"
                              id="import-users-csv"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                
                                try {
                                  const csvContent = await file.text();
                                  
                                  const response = await axios.post(`${API}/admin/users/import-csv`, 
                                    { csv_content: csvContent },
                                    { headers: { Authorization: `Bearer ${adminToken}` }}
                                  );
                                  
                                  if (response.data.success) {
                                    // Show results dialog if users were imported
                                    if (response.data.imported_users?.length > 0) {
                                      setImportResults(response.data);
                                      setImportResultsOpen(true);
                                    } else {
                                      toast.info(`No new users imported. ${response.data.skipped_count} existing users skipped.`);
                                    }
                                    loadData();
                                  }
                                  
                                  if (response.data.errors?.length > 0) {
                                    toast.error(`${response.data.errors.length} users failed to import`);
                                  }
                                } catch (error) {
                                  toast.error(error.response?.data?.detail || 'Failed to import CSV');
                                }
                                
                                e.target.value = '';
                              }}
                            />
                            <label htmlFor="import-users-csv" className="cursor-pointer block">
                              <FileText className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                              <p className="text-sm font-medium">CSV File</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                Click to select
                              </p>
                            </label>
                          </div>
                        </div>
                        
                        <Separator />
                        
                        <div className="bg-secondary/50 rounded-lg p-4">
                          <p className="text-sm font-medium mb-2">CSV Columns:</p>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            email, name, phone, address, city, country, postal_code, pass_type, email_verified, newsletter_subscribed
                          </p>
                          <p className="text-xs text-muted-foreground mt-2 italic">
                            Tip: Export existing users first to get the correct format
                          </p>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                  
                  {/* Import Results Dialog */}
                  <Dialog open={importResultsOpen} onOpenChange={setImportResultsOpen}>
                    <DialogContent className="sm:max-w-lg">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          <Check className="w-5 h-5 text-green-500" />
                          Import Successful
                        </DialogTitle>
                        <DialogDescription>
                          {importResults?.imported_count} users imported, {importResults?.skipped_count} existing users skipped.
                        </DialogDescription>
                      </DialogHeader>
                      
                      <div className="space-y-4 py-4">
                        {/* Imported Users List */}
                        <div className="max-h-40 overflow-y-auto border rounded-lg">
                          <table className="w-full text-sm">
                            <thead className="bg-secondary sticky top-0">
                              <tr>
                                <th className="text-left p-2">Email</th>
                                <th className="text-left p-2">Name</th>
                              </tr>
                            </thead>
                            <tbody>
                              {importResults?.imported_users?.map((user, idx) => (
                                <tr key={idx} className="border-t">
                                  <td className="p-2 font-mono text-xs">{user.email}</td>
                                  <td className="p-2">{user.name}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        
                        {/* Actions */}
                        <div className="space-y-3">
                          <p className="text-sm font-medium">What would you like to do?</p>
                          
                          {/* Download Passwords */}
                          <Button
                            variant="outline"
                            className="w-full justify-start"
                            onClick={() => {
                              if (importResults?.imported_users?.length > 0) {
                                const passwords = importResults.imported_users
                                  .map(u => `${u.email}: ${u.temp_password}`)
                                  .join('\n');
                                
                                const pwBlob = new Blob([`Temporary Passwords for Imported Users\n${'='.repeat(50)}\n\n${passwords}\n\nNote: Users should change their password after first login.`], { type: 'text/plain' });
                                const pwUrl = URL.createObjectURL(pwBlob);
                                const pwLink = document.createElement('a');
                                pwLink.href = pwUrl;
                                pwLink.download = `imported_users_passwords_${format(new Date(), 'yyyy-MM-dd')}.txt`;
                                document.body.appendChild(pwLink);
                                pwLink.click();
                                document.body.removeChild(pwLink);
                                URL.revokeObjectURL(pwUrl);
                                toast.success('Passwords file downloaded');
                              }
                            }}
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Download Passwords File
                          </Button>
                          
                          {/* Send Preview Email */}
                          <Button
                            variant="outline"
                            className="w-full justify-start"
                            disabled={sendingWelcomeEmails}
                            onClick={async () => {
                              try {
                                setSendingWelcomeEmails(true);
                                const response = await axios.post(`${API}/admin/users/send-welcome-emails`, 
                                  { 
                                    users: importResults?.imported_users || [],
                                    preview_only: true,
                                    preview_email: 'info@freestays.eu'
                                  },
                                  { headers: { Authorization: `Bearer ${adminToken}` }}
                                );
                                
                                if (response.data.success) {
                                  toast.success('Preview email sent to info@freestays.eu');
                                }
                              } catch (error) {
                                toast.error(error.response?.data?.detail || 'Failed to send preview email');
                              } finally {
                                setSendingWelcomeEmails(false);
                              }
                            }}
                          >
                            {sendingWelcomeEmails ? (
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                              <Mail className="w-4 h-4 mr-2" />
                            )}
                            Send Preview Email to info@freestays.eu
                          </Button>
                          
                          {/* Send Emails to All */}
                          <Button
                            className="w-full justify-start"
                            disabled={sendingWelcomeEmails}
                            onClick={async () => {
                              if (!confirm(`Are you sure you want to send welcome emails to ${importResults?.imported_users?.length} users?`)) {
                                return;
                              }
                              
                              try {
                                setSendingWelcomeEmails(true);
                                const response = await axios.post(`${API}/admin/users/send-welcome-emails`, 
                                  { 
                                    users: importResults?.imported_users || [],
                                    preview_only: false
                                  },
                                  { headers: { Authorization: `Bearer ${adminToken}` }}
                                );
                                
                                if (response.data.success) {
                                  toast.success(`Sent ${response.data.sent_count} welcome emails`);
                                  if (response.data.failed_count > 0) {
                                    toast.error(`${response.data.failed_count} emails failed to send`);
                                  }
                                  setImportResultsOpen(false);
                                }
                              } catch (error) {
                                toast.error(error.response?.data?.detail || 'Failed to send welcome emails');
                              } finally {
                                setSendingWelcomeEmails(false);
                              }
                            }}
                          >
                            {sendingWelcomeEmails ? (
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                              <Send className="w-4 h-4 mr-2" />
                            )}
                            Send Welcome Emails to All ({importResults?.imported_users?.length} users)
                          </Button>
                        </div>
                      </div>
                      
                      <DialogFooter>
                        <Button variant="ghost" onClick={() => setImportResultsOpen(false)}>
                          Close
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  
                  {/* Advanced Import Dialog */}
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="bg-purple-50 border-purple-200 hover:bg-purple-100" data-testid="advanced-import-btn">
                        <Upload className="w-4 h-4 mr-2 text-purple-600" />
                        <span className="text-purple-700">Advanced Import</span>
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-xl">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          <Upload className="w-5 h-5 text-purple-600" />
                          Advanced User Import
                        </DialogTitle>
                        <DialogDescription>
                          Import users with different options: regular accounts, accounts with existing pass codes, or newsletter subscribers with auto-generated Annual Passes.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        {/* Import Type Selection */}
                        <div className="space-y-3">
                          <Label className="text-sm font-medium">Import Type</Label>
                          <div className="grid gap-3">
                            <label className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-all ${advancedImportType === 'regular' ? 'border-blue-500 bg-blue-50' : 'hover:border-gray-400'}`}>
                              <input
                                type="radio"
                                name="importType"
                                value="regular"
                                checked={advancedImportType === 'regular'}
                                onChange={(e) => setAdvancedImportType(e.target.value)}
                                className="mt-1"
                              />
                              <div>
                                <p className="font-medium text-sm">Regular Users</p>
                                <p className="text-xs text-muted-foreground">Standard welcome email with login credentials</p>
                              </div>
                            </label>
                            
                            <label className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-all ${advancedImportType === 'with_passcode' ? 'border-purple-500 bg-purple-50' : 'hover:border-gray-400'}`}>
                              <input
                                type="radio"
                                name="importType"
                                value="with_passcode"
                                checked={advancedImportType === 'with_passcode'}
                                onChange={(e) => setAdvancedImportType(e.target.value)}
                                className="mt-1"
                              />
                              <div>
                                <p className="font-medium text-sm">Users with Pass Codes</p>
                                <p className="text-xs text-muted-foreground">Welcome email including their existing pass code from CSV</p>
                                <p className="text-xs text-orange-600 mt-1">Requires 'pass_code' column in CSV</p>
                              </div>
                            </label>
                            
                            <label className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-all ${advancedImportType === 'newsletter' ? 'border-green-500 bg-green-50' : 'hover:border-gray-400'}`}>
                              <input
                                type="radio"
                                name="importType"
                                value="newsletter"
                                checked={advancedImportType === 'newsletter'}
                                onChange={(e) => setAdvancedImportType(e.target.value)}
                                className="mt-1"
                              />
                              <div>
                                <p className="font-medium text-sm">Newsletter Subscribers</p>
                                <p className="text-xs text-muted-foreground">Auto-generates free Annual Pass for each subscriber</p>
                                <p className="text-xs text-green-600 mt-1">Only requires 'email' and optional 'name' columns</p>
                              </div>
                            </label>
                            
                            <label className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-all ${advancedImportType === 'stripe' ? 'border-indigo-500 bg-indigo-50' : 'hover:border-gray-400'}`}>
                              <input
                                type="radio"
                                name="importType"
                                value="stripe"
                                checked={advancedImportType === 'stripe'}
                                onChange={(e) => setAdvancedImportType(e.target.value)}
                                className="mt-1"
                              />
                              <div>
                                <p className="font-medium text-sm">Stripe Customers</p>
                                <p className="text-xs text-muted-foreground">Import from Stripe CSV export with payment data</p>
                                <p className="text-xs text-indigo-600 mt-1">Uses 'Customer Email', 'Customer Name', address fields</p>
                              </div>
                            </label>
                          </div>
                        </div>
                        
                        <Separator />
                        
                        {/* CSV Upload */}
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">Upload CSV File</Label>
                          <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
                            <input
                              type="file"
                              accept=".csv"
                              id="advanced-import-csv"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  setAdvancedImportFile(file);
                                }
                              }}
                            />
                            <label htmlFor="advanced-import-csv" className="cursor-pointer block">
                              {advancedImportFile ? (
                                <>
                                  <FileText className="w-8 h-8 mx-auto text-green-500 mb-2" />
                                  <p className="text-sm font-medium text-green-700">{advancedImportFile.name}</p>
                                  <p className="text-xs text-muted-foreground mt-1">Click to change file</p>
                                </>
                              ) : (
                                <>
                                  <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                                  <p className="text-sm font-medium">Click to select CSV file</p>
                                  <p className="text-xs text-muted-foreground mt-1">or drag and drop</p>
                                </>
                              )}
                            </label>
                          </div>
                        </div>
                        
                        {/* Send Emails Toggle */}
                        <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                          <div>
                            <p className="text-sm font-medium">Send Welcome Emails</p>
                            <p className="text-xs text-muted-foreground">Automatically send emails after import</p>
                          </div>
                          <Checkbox
                            checked={advancedImportSendEmails}
                            onCheckedChange={setAdvancedImportSendEmails}
                          />
                        </div>
                      </div>
                      
                      <DialogFooter className="gap-2">
                        <DialogClose asChild>
                          <Button variant="ghost">Cancel</Button>
                        </DialogClose>
                        <Button
                          disabled={!advancedImportFile || advancedImportLoading}
                          onClick={async () => {
                            if (!advancedImportFile) return;
                            
                            try {
                              setAdvancedImportLoading(true);
                              const csvContent = await advancedImportFile.text();
                              
                              const response = await axios.post(`${API}/admin/users/import-advanced`, {
                                csv_content: csvContent,
                                import_type: advancedImportType,
                                send_emails: advancedImportSendEmails
                              }, {
                                headers: { Authorization: `Bearer ${adminToken}` }
                              });
                              
                              if (response.data.success) {
                                toast.success(`Imported ${response.data.imported_count} users (${response.data.import_type})`);
                                if (response.data.skipped_count > 0) {
                                  toast.info(`${response.data.skipped_count} existing users skipped`);
                                }
                                if (response.data.imported_users?.length > 0) {
                                  setImportResults(response.data);
                                  setImportResultsOpen(true);
                                }
                                loadData();
                                setAdvancedImportFile(null);
                              }
                              
                              if (response.data.errors?.length > 0) {
                                toast.error(`${response.data.errors.length} users failed to import`);
                              }
                            } catch (error) {
                              toast.error(error.response?.data?.detail || 'Failed to import users');
                            } finally {
                              setAdvancedImportLoading(false);
                            }
                          }}
                          className="bg-purple-600 hover:bg-purple-700"
                        >
                          {advancedImportLoading ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <Upload className="w-4 h-4 mr-2" />
                          )}
                          Import Users
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  
                  {/* Create User Dialog */}
                  <Dialog open={showCreateUserDialog} onOpenChange={setShowCreateUserDialog}>
                    <DialogTrigger asChild>
                      <Button data-testid="create-user-btn">
                        <Plus className="w-4 h-4 mr-2" />
                        Create User
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Create New User</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        const response = await axios.post(`${API}/admin/users`, createUserForm, {
                          headers: { Authorization: `Bearer ${adminToken}` }
                        });
                        if (response.data.success) {
                          toast.success(`User created successfully${response.data.generated_password ? `. Password: ${response.data.generated_password}` : ''}`);
                          setShowCreateUserDialog(false);
                          setCreateUserForm({ name: '', email: '', password: '', pass_type: 'free', email_verified: false, newsletter_subscribed: false });
                          loadData();
                        }
                      } catch (error) {
                        toast.error(error.response?.data?.detail || 'Failed to create user');
                      }
                    }} className="space-y-4">
                      <div className="space-y-2">
                        <Label>Name *</Label>
                        <Input
                          value={createUserForm.name}
                          onChange={(e) => setCreateUserForm({...createUserForm, name: e.target.value})}
                          placeholder="Full name"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Email *</Label>
                        <Input
                          type="email"
                          value={createUserForm.email}
                          onChange={(e) => setCreateUserForm({...createUserForm, email: e.target.value})}
                          placeholder="user@example.com"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Password (leave blank to auto-generate)</Label>
                        <Input
                          type="password"
                          value={createUserForm.password}
                          onChange={(e) => setCreateUserForm({...createUserForm, password: e.target.value})}
                          placeholder="Optional"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Pass Type</Label>
                        <Select value={createUserForm.pass_type} onValueChange={(v) => setCreateUserForm({...createUserForm, pass_type: v})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="free">Free (No Pass)</SelectItem>
                            <SelectItem value="one_time">One-Time Pass</SelectItem>
                            <SelectItem value="annual">Annual Pass</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="email_verified_create"
                            checked={createUserForm.email_verified}
                            onChange={(e) => setCreateUserForm({...createUserForm, email_verified: e.target.checked})}
                          />
                          <Label htmlFor="email_verified_create" className="text-sm">Email Verified</Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="newsletter_create"
                            checked={createUserForm.newsletter_subscribed}
                            onChange={(e) => setCreateUserForm({...createUserForm, newsletter_subscribed: e.target.checked})}
                          />
                          <Label htmlFor="newsletter_create" className="text-sm">Newsletter</Label>
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 pt-4">
                        <Button type="button" variant="outline" onClick={() => setShowCreateUserDialog(false)}>Cancel</Button>
                        <Button type="submit">Create User</Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px]">
                  <div className="space-y-3">
                    {users.map(user => (
                      <Card key={user.user_id} className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 flex-1">
                            <Avatar>
                              <AvatarImage src={user.picture} />
                              <AvatarFallback>{user.name?.[0]?.toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold truncate">{user.name}</p>
                              <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                              <div className="flex items-center gap-2 mt-1">
                                {user.email_verified ? (
                                  <Badge variant="outline" className="text-green-600 border-green-300 text-xs">
                                    <CheckCircle className="w-3 h-3 mr-1" />
                                    Email Verified
                                  </Badge>
                                ) : (
                                  <Badge variant="outline" className="text-orange-600 border-orange-300 text-xs">
                                    <AlertCircle className="w-3 h-3 mr-1" />
                                    Unverified
                                  </Badge>
                                )}
                                {user.referral_discount > 0 && (
                                  <Badge variant="outline" className="text-blue-600 border-blue-300 text-xs">
                                    <Gift className="w-3 h-3 mr-1" />
                                    €{user.referral_discount} Credit
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <Badge variant={user.pass_type === 'annual' ? 'default' : user.pass_type === 'one_time' ? 'secondary' : 'outline'}>
                                {user.pass_type === 'annual' ? 'Annual' : user.pass_type === 'one_time' ? 'One-Time' : 'Free'}
                              </Badge>
                              {user.pass_code && (
                                <p className="text-xs text-muted-foreground mt-1">{user.pass_code}</p>
                              )}
                              {user.referral_code && (
                                <p className="text-xs text-primary mt-1">Ref: {user.referral_code}</p>
                              )}
                              {user.referral_count > 0 && (
                                <div className="flex items-center gap-1 mt-1">
                                  <Badge variant="outline" className={`text-xs ${user.referral_count >= 10 ? 'text-amber-600 border-amber-400 bg-amber-50' : 'text-purple-600 border-purple-300'}`}>
                                    <Users className="w-3 h-3 mr-1" />
                                    {user.referral_count} referral{user.referral_count !== 1 ? 's' : ''}
                                    {user.referral_count >= 10 && ' 🏆'}
                                  </Badge>
                                </div>
                              )}
                            </div>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => {
                                  setEditingUser(user);
                                  setEditUserForm({
                                    name: user.name,
                                    email: user.email,
                                    pass_type: user.pass_type || 'free',
                                    referral_discount: user.referral_discount || 0,
                                    travel_credits: user.travel_credits || 0,
                                    group: user.group || 'users'
                                  });
                                  setShowEditUserDialog(true);
                                }}>
                                  <Edit className="w-4 h-4 mr-2" />
                                  Edit User
                                </DropdownMenuItem>
                                {!user.email_verified && (
                                  <DropdownMenuItem onClick={async () => {
                                    try {
                                      await axios.post(`${API}/admin/users/${user.user_id}/verify-email`, {}, {
                                        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
                                      });
                                      toast.success('Email verified successfully');
                                      loadData();
                                    } catch (error) {
                                      toast.error('Failed to verify email');
                                    }
                                  }}>
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Verify Email
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem onClick={() => {
                                  setUserToResetPassword(user);
                                  setNewPassword('');
                                  setShowResetPasswordDialog(true);
                                }}>
                                  <KeyRound className="w-4 h-4 mr-2" />
                                  Reset Password
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  className="text-red-600"
                                  onClick={() => {
                                    setUserToDelete(user);
                                    setShowDeleteUserDialog(true);
                                  }}
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Delete User
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
            
            {/* Edit User Dialog */}
            <Dialog open={showEditUserDialog} onOpenChange={setShowEditUserDialog}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit User</DialogTitle>
                  <DialogDescription>Update user details</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Name</Label>
                    <Input 
                      value={editUserForm.name}
                      onChange={(e) => setEditUserForm({...editUserForm, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label>Email</Label>
                    <Input 
                      type="email"
                      value={editUserForm.email}
                      onChange={(e) => setEditUserForm({...editUserForm, email: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label>Pass Type</Label>
                    <Select value={editUserForm.pass_type} onValueChange={(v) => setEditUserForm({...editUserForm, pass_type: v})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="free">Free</SelectItem>
                        <SelectItem value="one_time">One-Time Pass</SelectItem>
                        <SelectItem value="annual">Annual Pass</SelectItem>
                        <SelectItem value="b2b">B2B Pass</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Referral Discount (€)</Label>
                    <Input 
                      type="number"
                      value={editUserForm.referral_discount}
                      onChange={(e) => setEditUserForm({...editUserForm, referral_discount: parseFloat(e.target.value) || 0})}
                    />
                    <p className="text-xs text-muted-foreground mt-1">One-time booking fee waiver</p>
                  </div>
                  <div>
                    <Label>Travel Credits (€)</Label>
                    <Input 
                      type="number"
                      step="0.01"
                      value={editUserForm.travel_credits}
                      onChange={(e) => setEditUserForm({...editUserForm, travel_credits: parseFloat(e.target.value) || 0})}
                    />
                    <p className="text-xs text-muted-foreground mt-1">Credits earned from referrals (max €64.50)</p>
                  </div>
                  <div>
                    <Label>Assign to Group</Label>
                    <Select value={editUserForm.group} onValueChange={(v) => setEditUserForm({...editUserForm, group: v})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="users">Users</SelectItem>
                        <SelectItem value="b2b">B2B</SelectItem>
                        <SelectItem value="managers">Managers</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowEditUserDialog(false)}>Cancel</Button>
                  <Button onClick={async () => {
                    try {
                      await axios.put(`${API}/admin/users/${editingUser.user_id}`, editUserForm, {
                        headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
                      });
                      toast.success('User updated successfully');
                      setShowEditUserDialog(false);
                      loadData();
                    } catch (error) {
                      toast.error(getErrorMessage(error, 'Failed to update user'));
                    }
                  }}>Save Changes</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            
            {/* Delete User Confirmation Dialog */}
            <AlertDialog open={showDeleteUserDialog} onOpenChange={setShowDeleteUserDialog}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete User</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete {userToDelete?.name} ({userToDelete?.email})? 
                    This action cannot be undone and will remove all their data including bookings.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction 
                    className="bg-red-600 hover:bg-red-700"
                    onClick={async () => {
                      try {
                        await axios.delete(`${API}/admin/users/${userToDelete.user_id}`, {
                          headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` }
                        });
                        toast.success('User deleted successfully');
                        setShowDeleteUserDialog(false);
                        loadData();
                      } catch (error) {
                        toast.error(getErrorMessage(error, 'Failed to delete user'));
                      }
                    }}
                  >
                    Delete User
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            {/* Reset Password Dialog */}
            <Dialog open={showResetPasswordDialog} onOpenChange={setShowResetPasswordDialog}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <KeyRound className="w-5 h-5" />
                    Reset Password
                  </DialogTitle>
                  <DialogDescription>
                    Set a new password for {userToResetPassword?.name || userToResetPassword?.email}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div>
                    <Label>New Password</Label>
                    <Input
                      type="password"
                      placeholder="Enter new password (min. 6 characters)"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="mt-1.5"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Password must be at least 6 characters long
                    </p>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowResetPasswordDialog(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={async () => {
                      if (newPassword.length < 6) {
                        toast.error('Password must be at least 6 characters');
                        return;
                      }
                      setResettingPassword(true);
                      try {
                        await axios.post(`${API}/admin/users/${userToResetPassword.user_id}/reset-password`, 
                          { new_password: newPassword },
                          { headers: { Authorization: `Bearer ${localStorage.getItem('admin_token')}` } }
                        );
                        toast.success(`Password reset successfully for ${userToResetPassword.email}`);
                        setShowResetPasswordDialog(false);
                        setNewPassword('');
                      } catch (error) {
                        toast.error(getErrorMessage(error, 'Failed to reset password'));
                      } finally {
                        setResettingPassword(false);
                      }
                    }}
                    disabled={resettingPassword || newPassword.length < 6}
                  >
                    {resettingPassword ? (
                      <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Resetting...</>
                    ) : (
                      <><KeyRound className="w-4 h-4 mr-2" /> Reset Password</>
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </TabsContent>

          {/* Testimonials Tab */}
          <TabsContent value="testimonials">
            <Card>
              <CardHeader>
                <CardTitle>Testimonial Management</CardTitle>
                <CardDescription>Approve or reject user testimonials to display on the homepage</CardDescription>
              </CardHeader>
              <CardContent>
                {testimonials.length === 0 ? (
                  <div className="text-center py-12">
                    <Star className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No testimonials submitted yet</p>
                    <p className="text-sm text-muted-foreground mt-2">Sample testimonials will be shown on the homepage until real ones are approved</p>
                  </div>
                ) : (
                  <ScrollArea className="h-[500px]">
                    <div className="space-y-4">
                      {testimonials.map(testimonial => (
                        <Card key={testimonial.testimonial_id} className={`p-4 ${testimonial.status === 'approved' ? 'border-green-200 bg-green-50/50' : testimonial.status === 'rejected' ? 'border-red-200 bg-red-50/50' : 'border-yellow-200 bg-yellow-50/50'}`}>
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <div className="flex gap-0.5">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <Star key={i} className={`w-4 h-4 ${i < testimonial.rating ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-200 text-gray-200'}`} />
                                  ))}
                                </div>
                                <Badge className={testimonial.status === 'approved' ? 'bg-green-100 text-green-700' : testimonial.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}>
                                  {testimonial.status}
                                </Badge>
                              </div>
                              <h4 className="font-semibold">{testimonial.title}</h4>
                              <p className="text-sm text-muted-foreground mt-1">"{testimonial.content}"</p>
                              <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                                <span>By: {testimonial.user_name}</span>
                                {testimonial.hotel_name && <span>Hotel: {testimonial.hotel_name}</span>}
                                <span>{format(new Date(testimonial.created_at), 'MMM d, yyyy')}</span>
                              </div>
                            </div>
                            <div className="flex flex-col gap-2">
                              {testimonial.status !== 'approved' && (
                                <Button size="sm" className="bg-primary hover:bg-primary/90" onClick={() => updateTestimonialStatus(testimonial.testimonial_id, 'approved')}>
                                  <Check className="w-4 h-4 mr-1" />
                                  Approve
                                </Button>
                              )}
                              {testimonial.status !== 'rejected' && (
                                <Button size="sm" variant="destructive" onClick={() => updateTestimonialStatus(testimonial.testimonial_id, 'rejected')}>
                                  <X className="w-4 h-4 mr-1" />
                                  Reject
                                </Button>
                              )}
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Surveys & Feedback Tab */}
          <TabsContent value="feedback">
            <div className="space-y-6">
              {/* Feedback Stats Overview */}
              {feedbackStats && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <Card className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <MessageSquare className="w-5 h-5 text-primary" />
                      <span className="text-2xl font-bold">{feedbackStats.counts?.total || 0}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Total Feedback</p>
                  </Card>
                  <Card className="p-4 border-yellow-200 bg-yellow-50/50 dark:bg-yellow-950/20">
                    <div className="flex items-center justify-between mb-2">
                      <Clock className="w-5 h-5 text-yellow-500" />
                      <span className="text-2xl font-bold">{feedbackStats.counts?.pending || 0}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Pending Review</p>
                  </Card>
                  <Card className="p-4 border-green-200 bg-green-50/50 dark:bg-green-950/20">
                    <div className="flex items-center justify-between mb-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-2xl font-bold">{feedbackStats.counts?.approved || 0}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Approved</p>
                  </Card>
                  <Card className="p-4 border-blue-200 bg-blue-50/50 dark:bg-blue-950/20">
                    <div className="flex items-center justify-between mb-2">
                      <Globe className="w-5 h-5 text-blue-500" />
                      <span className="text-2xl font-bold">{feedbackStats.counts?.public_reviews || 0}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Published</p>
                  </Card>
                  <Card className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                      <span className="text-2xl font-bold">{feedbackStats.average_ratings?.overall || '-'}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Avg Rating</p>
                  </Card>
                </div>
              )}

              {/* Analytics Charts */}
              {feedbackStats && (
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Rating Distribution */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <BarChart3 className="w-5 h-5" />
                        Rating Distribution
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {[5, 4, 3, 2, 1].map(rating => {
                          const count = feedbackStats.rating_distribution?.[rating] || 0;
                          const total = Object.values(feedbackStats.rating_distribution || {}).reduce((a, b) => a + b, 0);
                          const percent = total > 0 ? (count / total * 100) : 0;
                          return (
                            <div key={rating} className="flex items-center gap-3">
                              <div className="flex items-center gap-1 w-12">
                                <span className="font-medium">{rating}</span>
                                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                              </div>
                              <div className="flex-1 h-6 bg-secondary rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-yellow-400 transition-all"
                                  style={{ width: `${percent}%` }}
                                />
                              </div>
                              <span className="text-sm text-muted-foreground w-12">{count}</span>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Response Stats */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <TrendingUp className="w-5 h-5" />
                        Response Metrics
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex justify-between items-center p-3 bg-secondary/50 rounded-lg">
                        <span>Feedback Requests Sent</span>
                        <span className="font-bold">{feedbackStats.response_stats?.requests_sent || 0}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-secondary/50 rounded-lg">
                        <span>Responses Received</span>
                        <span className="font-bold">{feedbackStats.response_stats?.responses_received || 0}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-green-100 dark:bg-green-950/30 rounded-lg">
                        <span className="font-medium">Response Rate</span>
                        <span className="font-bold text-green-600">{feedbackStats.response_stats?.response_rate || 0}%</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-blue-100 dark:bg-blue-950/30 rounded-lg">
                        <span className="font-medium">Would Recommend</span>
                        <span className="font-bold text-blue-600">{feedbackStats.recommend_rate || 0}%</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-secondary/50 rounded-lg">
                        <span>Reviews (Last 30 Days)</span>
                        <span className="font-bold">{feedbackStats.recent_30_days || 0}</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Detailed Ratings Breakdown */}
              {feedbackStats?.average_ratings && Object.keys(feedbackStats.average_ratings).length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Category Ratings</CardTitle>
                    <CardDescription>Average scores by category</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                      {Object.entries(feedbackStats.average_ratings).map(([key, value]) => (
                        <div key={key} className="text-center p-4 bg-secondary/30 rounded-xl">
                          <div className="flex items-center justify-center gap-1 mb-2">
                            <span className="text-2xl font-bold">{value}</span>
                            <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                          </div>
                          <p className="text-sm text-muted-foreground capitalize">{key}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Travel Type Breakdown */}
              {feedbackStats?.travel_breakdown?.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Traveler Types</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-3">
                      {feedbackStats.travel_breakdown.map(item => (
                        <Badge key={item.type} variant="secondary" className="px-4 py-2 text-sm">
                          <span className="capitalize">{item.type}</span>
                          <span className="ml-2 text-muted-foreground">({item.count})</span>
                          <span className="ml-2 flex items-center">
                            {item.avg_rating} <Star className="w-3 h-3 ml-0.5 fill-yellow-400 text-yellow-400" />
                          </span>
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Feedback List */}
              <Card>
                <CardHeader>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <CardTitle>Guest Feedback</CardTitle>
                      <CardDescription>Review and manage guest submissions</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={feedbackFilter}
                        onChange={(e) => {
                          setFeedbackFilter(e.target.value);
                          setTimeout(() => loadFeedbackData(), 100);
                        }}
                        className="h-9 px-3 border rounded-md bg-background"
                      >
                        <option value="all">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                      </select>
                      <Button variant="outline" size="sm" onClick={loadFeedbackData} disabled={loadingFeedback}>
                        {loadingFeedback ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                      </Button>
                      <Button variant="outline" size="sm" onClick={triggerFeedbackRequests}>
                        <Mail className="w-4 h-4 mr-1" />
                        Send Requests
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {feedbackList.length === 0 ? (
                    <div className="text-center py-12">
                      <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No feedback submissions yet</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        Feedback requests are sent automatically 3 days after checkout
                      </p>
                    </div>
                  ) : (
                    <ScrollArea className="h-[500px]">
                      <div className="space-y-4">
                        {feedbackList.map(feedback => (
                          <Card key={feedback.feedback_id} className={`p-4 ${
                            feedback.status === 'approved' ? 'border-green-200 bg-green-50/50 dark:bg-green-950/20' : 
                            feedback.status === 'rejected' ? 'border-red-200 bg-red-50/50 dark:bg-red-950/20' : 
                            'border-yellow-200 bg-yellow-50/50 dark:bg-yellow-950/20'
                          }`}>
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                {/* Header with rating and status */}
                                <div className="flex items-center gap-3 mb-2">
                                  <div className="flex gap-0.5">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                      <Star key={i} className={`w-4 h-4 ${i < feedback.overall_rating ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-200 text-gray-200'}`} />
                                    ))}
                                  </div>
                                  <Badge className={
                                    feedback.status === 'approved' ? 'bg-green-100 text-green-700' : 
                                    feedback.status === 'rejected' ? 'bg-red-100 text-red-700' : 
                                    'bg-yellow-100 text-yellow-700'
                                  }>
                                    {feedback.status}
                                  </Badge>
                                  {feedback.is_public && (
                                    <Badge className="bg-blue-100 text-blue-700">
                                      <Globe className="w-3 h-3 mr-1" />
                                      Published
                                    </Badge>
                                  )}
                                  {feedback.would_recommend && (
                                    <Badge variant="outline" className="text-green-600">
                                      <ThumbsUp className="w-3 h-3 mr-1" />
                                      Recommends
                                    </Badge>
                                  )}
                                </div>
                                
                                {/* Title and content */}
                                <h4 className="font-semibold">{feedback.title}</h4>
                                <p className="text-sm text-muted-foreground mt-1">"{feedback.review_text}"</p>
                                
                                {/* Category ratings */}
                                <div className="flex flex-wrap gap-2 mt-3">
                                  {feedback.cleanliness_rating && (
                                    <span className="text-xs bg-secondary px-2 py-1 rounded">
                                      Cleanliness: {feedback.cleanliness_rating}/5
                                    </span>
                                  )}
                                  {feedback.service_rating && (
                                    <span className="text-xs bg-secondary px-2 py-1 rounded">
                                      Service: {feedback.service_rating}/5
                                    </span>
                                  )}
                                  {feedback.value_rating && (
                                    <span className="text-xs bg-secondary px-2 py-1 rounded">
                                      Value: {feedback.value_rating}/5
                                    </span>
                                  )}
                                </div>
                                
                                {/* Meta info */}
                                <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                                  <span>Hotel: {feedback.hotel_name || 'N/A'}</span>
                                  {feedback.travel_type && (
                                    <span className="capitalize">Type: {feedback.travel_type}</span>
                                  )}
                                  <span>{feedback.submitted_at ? format(new Date(feedback.submitted_at), 'MMM d, yyyy HH:mm') : ''}</span>
                                </div>
                              </div>
                              
                              {/* Actions */}
                              <div className="flex flex-col gap-2">
                                {feedback.status !== 'approved' && (
                                  <>
                                    <Button 
                                      size="sm" 
                                      className="bg-primary hover:bg-primary/90" 
                                      onClick={() => updateFeedbackStatus(feedback.feedback_id, 'approved', false)}
                                      disabled={updatingFeedbackStatus === feedback.feedback_id}
                                    >
                                      {updatingFeedbackStatus === feedback.feedback_id ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                      ) : (
                                        <>
                                          <Check className="w-4 h-4 mr-1" />
                                          Approve
                                        </>
                                      )}
                                    </Button>
                                    <Button 
                                      size="sm" 
                                      className="bg-blue-600 hover:bg-blue-700" 
                                      onClick={() => updateFeedbackStatus(feedback.feedback_id, 'approved', true)}
                                      disabled={updatingFeedbackStatus === feedback.feedback_id}
                                    >
                                      <Globe className="w-4 h-4 mr-1" />
                                      Publish
                                    </Button>
                                  </>
                                )}
                                {feedback.status === 'approved' && !feedback.is_public && (
                                  <Button 
                                    size="sm" 
                                    className="bg-blue-600 hover:bg-blue-700" 
                                    onClick={() => updateFeedbackStatus(feedback.feedback_id, 'approved', true)}
                                    disabled={updatingFeedbackStatus === feedback.feedback_id}
                                  >
                                    <Globe className="w-4 h-4 mr-1" />
                                    Publish
                                  </Button>
                                )}
                                {feedback.status !== 'rejected' && (
                                  <Button 
                                    size="sm" 
                                    variant="destructive" 
                                    onClick={() => updateFeedbackStatus(feedback.feedback_id, 'rejected', false)}
                                    disabled={updatingFeedbackStatus === feedback.feedback_id}
                                  >
                                    <X className="w-4 h-4 mr-1" />
                                    Reject
                                  </Button>
                                )}
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </ScrollArea>
                  )}
                </CardContent>
              </Card>

              {/* Info Card */}
              <Card className="bg-blue-50/50 dark:bg-blue-950/20 border-blue-200">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-blue-900 dark:text-blue-100">How Feedback Works</h4>
                      <ul className="text-sm text-blue-700 dark:text-blue-200 mt-2 space-y-1">
                        <li>• Feedback requests are sent automatically 3 days after checkout (10 AM UTC)</li>
                        <li>• Guests can rate cleanliness, service, value, location, and amenities</li>
                        <li>• Approved feedback can be published as public reviews on hotel pages</li>
                        <li>• Click "Send Requests" to manually trigger the feedback email job</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Referrals Tab */}
          <TabsContent value="referrals">
            <div className="space-y-6">
              {/* Referral Stats */}
              {referralStats && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <Gift className="w-5 h-5 text-primary" />
                      <span className="text-2xl font-bold">{referralStats.total_referrals || 0}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Total Referrals</p>
                  </Card>
                  <Card className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <Clock className="w-5 h-5 text-yellow-500" />
                      <span className="text-2xl font-bold">{referralStats.pending_referrals || 0}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Pending</p>
                  </Card>
                  <Card className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="text-2xl font-bold">{referralStats.used_referrals || 0}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Used</p>
                  </Card>
                  <Card className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <Euro className="w-5 h-5 text-primary" />
                      <span className="text-2xl font-bold">€{referralStats.total_discount_given?.toFixed(0) || 0}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Discounts Given</p>
                  </Card>
                </div>
              )}

              {/* Referral Settings */}
              <Card>
                <CardHeader>
                  <CardTitle>Referral Program Settings</CardTitle>
                  <CardDescription>Configure referral discount amount and rules</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Referral Discount Amount (€)</Label>
                      <Input
                        type="number"
                        value={settings?.referral_discount_amount || 15}
                        onChange={(e) => setSettings({...settings, referral_discount_amount: parseFloat(e.target.value)})}
                        step="0.01"
                      />
                      <p className="text-xs text-muted-foreground">Amount new users receive when using a referral code</p>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
                      <div>
                        <p className="font-semibold">Referral Program</p>
                        <p className="text-sm text-muted-foreground">Enable/disable referral system</p>
                      </div>
                      <Button
                        variant={settings?.referral_enabled !== false ? 'default' : 'outline'}
                        onClick={async () => {
                          try {
                            await axios.put(`${API}/admin/settings`, { referral_enabled: !settings?.referral_enabled }, {
                              headers: { Authorization: `Bearer ${adminToken}` }
                            });
                            setSettings({...settings, referral_enabled: !settings?.referral_enabled});
                            toast.success(`Referral program ${!settings?.referral_enabled ? 'enabled' : 'disabled'}`);
                          } catch (error) {
                            toast.error('Failed to update setting');
                          }
                        }}
                      >
                        {settings?.referral_enabled !== false ? 'Enabled' : 'Disabled'}
                      </Button>
                    </div>
                  </div>
                  <Button
                    onClick={async () => {
                      try {
                        await axios.put(`${API}/admin/settings`, { referral_discount_amount: settings?.referral_discount_amount }, {
                          headers: { Authorization: `Bearer ${adminToken}` }
                        });
                        toast.success('Referral discount updated');
                      } catch (error) {
                        toast.error('Failed to update setting');
                      }
                    }}
                  >
                    Save Referral Settings
                  </Button>
                </CardContent>
              </Card>

              {/* Top Referrers */}
              {referralStats?.top_referrers?.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Top Referrers</CardTitle>
                    <CardDescription>Users with the most referrals</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {referralStats.top_referrers.map((referrer, idx) => (
                        <div key={referrer.email} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${idx === 0 ? 'bg-yellow-100 text-yellow-700' : idx === 1 ? 'bg-gray-100 text-gray-700' : idx === 2 ? 'bg-amber-100 text-amber-700' : 'bg-secondary text-muted-foreground'}`}>
                              {idx + 1}
                            </div>
                            <div>
                              <p className="font-semibold">{referrer.name}</p>
                              <p className="text-xs text-muted-foreground">{referrer.email}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-primary">{referrer.referral_count}</p>
                            <p className="text-xs text-muted-foreground">referrals</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Recent Referrals */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Referrals</CardTitle>
                  <CardDescription>{referrals.length} total referrals</CardDescription>
                </CardHeader>
                <CardContent>
                  {referrals.length === 0 ? (
                    <div className="text-center py-12">
                      <Gift className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No referrals yet</p>
                    </div>
                  ) : (
                    <ScrollArea className="h-[400px]">
                      <div className="space-y-3">
                        {referrals.map(referral => (
                          <Card key={`${referral.referrer_id}-${referral.referee_id}`} className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 text-sm">
                                  <span className="font-semibold">{referral.referrer_name}</span>
                                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                                  <span className="font-semibold">{referral.referee_name}</span>
                                </div>
                                <p className="text-xs text-muted-foreground">{referral.referrer_email} → {referral.referee_email}</p>
                              </div>
                              <div className="text-right">
                                <Badge className={referral.status === 'used' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}>
                                  {referral.status}
                                </Badge>
                                <p className="text-xs text-muted-foreground mt-1">€{referral.discount_amount}</p>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </ScrollArea>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Email Forwarding Tab */}
          <TabsContent value="email-forwarding">
            <div className="space-y-6">
              {/* Status Card */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Mail className="w-5 h-5" />
                        Sunhotels Email Forwarding
                      </CardTitle>
                      <CardDescription>Automatically forward voucher emails with Freestays branding</CardDescription>
                    </div>
                    <Button 
                      onClick={triggerEmailForwarding}
                      disabled={triggeringForwarding}
                      className="rounded-full"
                    >
                      {triggeringForwarding ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Checking...</>
                      ) : (
                        <><RefreshCw className="w-4 h-4 mr-2" /> Check Now</>
                      )}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {loadingEmailForwarding ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                  ) : emailForwardingStatus ? (
                    <div className="space-y-6">
                      {/* Status Overview */}
                      <div className="grid md:grid-cols-4 gap-4">
                        <div className="bg-secondary/30 rounded-xl p-4 text-center">
                          <div className={`w-12 h-12 mx-auto mb-2 rounded-full flex items-center justify-center ${emailForwardingStatus.configured ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                            {emailForwardingStatus.configured ? <CheckCircle className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
                          </div>
                          <p className="font-semibold">{emailForwardingStatus.configured ? 'Configured' : 'Not Configured'}</p>
                          <p className="text-xs text-muted-foreground">IMAP Status</p>
                        </div>
                        <div className="bg-secondary/30 rounded-xl p-4 text-center">
                          <p className="text-3xl font-bold text-primary">{emailForwardingStatus.total_forwarded || 0}</p>
                          <p className="text-sm text-muted-foreground">Total Forwarded</p>
                        </div>
                        <div className="bg-secondary/30 rounded-xl p-4 text-center">
                          <p className="text-3xl font-bold text-green-600">{emailForwardingStatus.forwarded_today || 0}</p>
                          <p className="text-sm text-muted-foreground">Forwarded Today</p>
                        </div>
                        <div className="bg-secondary/30 rounded-xl p-4 text-center">
                          <div className={`w-12 h-12 mx-auto mb-2 rounded-full flex items-center justify-center ${emailForwardingStatus.scheduler_running ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
                            {emailForwardingStatus.scheduler_running ? <Activity className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
                          </div>
                          <p className="font-semibold">{emailForwardingStatus.scheduler_running ? 'Running' : 'Stopped'}</p>
                          <p className="text-xs text-muted-foreground">{emailForwardingStatus.next_check}</p>
                        </div>
                      </div>
                      
                      {/* Configuration Details */}
                      <div className="bg-muted/30 rounded-xl p-4">
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <Settings className="w-4 h-4" /> Configuration
                        </h4>
                        <div className="grid md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">IMAP Server:</span>
                            <span className="ml-2 font-mono">{emailForwardingStatus.imap_server || 'Not set'}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Email:</span>
                            <span className="ml-2 font-mono">{emailForwardingStatus.imap_email || 'Not set'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">Click "Check Now" to load status</p>
                  )}
                </CardContent>
              </Card>
              
              {/* Forwarded Vouchers History */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Recent Forwarded Vouchers
                  </CardTitle>
                  <CardDescription>History of voucher emails forwarded to customers</CardDescription>
                </CardHeader>
                <CardContent>
                  {forwardedVouchers.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Mail className="w-12 h-12 mx-auto mb-3 opacity-30" />
                      <p>No forwarded vouchers yet</p>
                      <p className="text-sm">Vouchers will appear here when emails are forwarded</p>
                    </div>
                  ) : (
                    <ScrollArea className="h-[400px]">
                      <div className="space-y-3">
                        {forwardedVouchers.map((voucher, index) => (
                          <Card key={index} className="p-4 hover:shadow-md transition-all">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <Badge variant="outline" className="text-primary border-primary">
                                    {voucher.sunhotels_ref}
                                  </Badge>
                                  <span className="text-sm text-muted-foreground">
                                    {new Date(voucher.forwarded_at).toLocaleString()}
                                  </span>
                                </div>
                                <p className="font-medium">{voucher.voucher_info?.hotel_name || 'Hotel'}</p>
                                <p className="text-sm text-muted-foreground">
                                  {voucher.voucher_info?.client_name} • {voucher.voucher_info?.check_in} to {voucher.voucher_info?.check_out}
                                </p>
                              </div>
                              <div className="flex gap-2">
                                {voucher.voucher_info?.voucher_link && (
                                  <Button variant="outline" size="sm" asChild>
                                    <a href={voucher.voucher_info.voucher_link} target="_blank" rel="noopener noreferrer">
                                      <ExternalLink className="w-4 h-4" />
                                    </a>
                                  </Button>
                                )}
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </ScrollArea>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Referral Tiers Management Tab */}
          <TabsContent value="referral-tiers">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Trophy className="w-5 h-5 text-yellow-500" />
                        Travel Credit Tiers
                      </CardTitle>
                      <CardDescription>Configure the referral program tiers and their travel credit percentages</CardDescription>
                    </div>
                    <Button 
                      onClick={saveReferralTiers}
                      disabled={savingTiers}
                      className="rounded-full"
                    >
                      {savingTiers ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
                      ) : (
                        <><Save className="w-4 h-4 mr-2" /> Save Changes</>
                      )}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* Tier Cards */}
                    <div className="grid md:grid-cols-5 gap-4">
                      {referralTiers.map((tier, index) => {
                        const tierColors = [
                          { bg: 'bg-slate-100 dark:bg-slate-800', border: 'border-slate-300', text: 'text-slate-600' },
                          { bg: 'bg-amber-50 dark:bg-amber-900/30', border: 'border-amber-400', text: 'text-amber-600' },
                          { bg: 'bg-gray-100 dark:bg-gray-800', border: 'border-gray-400', text: 'text-gray-600' },
                          { bg: 'bg-yellow-50 dark:bg-yellow-900/30', border: 'border-yellow-400', text: 'text-yellow-600' },
                          { bg: 'bg-cyan-50 dark:bg-cyan-900/30', border: 'border-cyan-400', text: 'text-cyan-600' }
                        ];
                        const color = tierColors[index] || tierColors[0];
                        
                        return (
                          <Card key={tier.name} className={`p-4 ${color.bg} border-2 ${color.border}`}>
                            <div className="text-center mb-4">
                              <span className="text-3xl">{tier.emoji || '⭐'}</span>
                              <h3 className="font-bold text-lg mt-2">{tier.name}</h3>
                              <p className={`text-sm font-medium ${color.text}`}>{tier.reward || `${tier.feedbackPercent}% Credit`}</p>
                            </div>
                            
                            <div className="space-y-3">
                              <div>
                                <Label className="text-xs text-muted-foreground">Min Referrals</Label>
                                <Input 
                                  type="number"
                                  value={tier.min}
                                  onChange={(e) => updateReferralTier(index, 'min', e.target.value)}
                                  className="h-9 text-center"
                                  min={0}
                                />
                              </div>
                              <div>
                                <Label className="text-xs text-muted-foreground">Max Referrals</Label>
                                <Input 
                                  type="number"
                                  value={tier.max}
                                  onChange={(e) => updateReferralTier(index, 'max', e.target.value)}
                                  className="h-9 text-center"
                                  min={tier.min}
                                />
                              </div>
                              <div>
                                <Label className="text-xs text-muted-foreground">Credit % (feedback)</Label>
                                <div className="relative">
                                  <Input 
                                    type="number"
                                    value={tier.feedbackPercent}
                                    onChange={(e) => updateReferralTier(index, 'feedbackPercent', e.target.value)}
                                    className="h-9 text-center pr-8"
                                    min={0}
                                    max={100}
                                  />
                                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">%</span>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <Label className="text-xs text-muted-foreground">Annual €</Label>
                                  <Input 
                                    type="number"
                                    step="0.01"
                                    value={tier.annualCredit}
                                    onChange={(e) => updateReferralTier(index, 'annualCredit', e.target.value)}
                                    className="h-8 text-center text-xs"
                                    min={0}
                                  />
                                </div>
                                <div>
                                  <Label className="text-xs text-muted-foreground">One-Time €</Label>
                                  <Input 
                                    type="number"
                                    step="0.01"
                                    value={tier.oneTimeCredit}
                                    onChange={(e) => updateReferralTier(index, 'oneTimeCredit', e.target.value)}
                                    className="h-8 text-center text-xs"
                                    min={0}
                                  />
                                </div>
                              </div>
                            </div>
                            
                            {tier.perks && tier.perks.length > 0 && (
                              <div className="mt-3 pt-3 border-t border-dashed">
                                <p className="text-xs text-muted-foreground mb-1">Perks:</p>
                                <div className="flex flex-wrap gap-1">
                                  {tier.perks.map((perk, i) => (
                                    <Badge key={i} variant="outline" className="text-xs">
                                      {perk.replace(/([A-Z])/g, ' $1').trim()}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </Card>
                        );
                      })}
                    </div>
                    
                    {/* Info Box */}
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
                      <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2 flex items-center gap-2">
                        <Info className="w-4 h-4" /> How Travel Credit Tiers Work
                      </h4>
                      <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                        <li>• Users earn <strong>Travel Credits</strong> when their referrals purchase passes</li>
                        <li>• Credit % is based on pass price: Annual (€129) or One-Time (€35)</li>
                        <li>• Credits accumulate up to <strong>50% max cap</strong> (€64.50)</li>
                        <li>• Credits can be redeemed on booking costs</li>
                        <li>• Only users with <strong>Annual Pass</strong> can earn travel credits</li>
                      </ul>
                    </div>
                    
                    {/* Preview Section */}
                    <Card className="p-4 bg-gradient-to-r from-primary/5 to-accent/5">
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <Eye className="w-4 h-4" /> Tier Preview (as shown to users)
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {referralTiers.map((tier, index) => (
                          <Badge 
                            key={tier.name} 
                            variant={index === 0 ? "outline" : "default"}
                            className={index === 3 ? "bg-yellow-500" : index === 4 ? "bg-gradient-to-r from-cyan-500 to-blue-500" : ""}
                          >
                            {tier.emoji} {tier.name}: {tier.min}-{tier.max === 999 ? '∞' : tier.max} refs → {tier.feedbackPercent}%
                          </Badge>
                        ))}
                      </div>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Check-in Reminders Tab */}
          <TabsContent value="checkin-reminders">
            <div className="space-y-6">
              {/* Status Card */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Bell className="w-5 h-5 text-green-500" />
                        Check-in Reminder Emails
                      </CardTitle>
                      <CardDescription>Automatic reminder emails sent 3 days before check-in</CardDescription>
                    </div>
                    <Button 
                      onClick={triggerCheckinReminders}
                      disabled={triggeringReminders}
                      className="rounded-full"
                    >
                      {triggeringReminders ? (
                        <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Checking...</>
                      ) : (
                        <><Send className="w-4 h-4 mr-2" /> Send Now</>
                      )}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {loadingCheckinReminders ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                  ) : checkinReminderStatus ? (
                    <div className="grid md:grid-cols-4 gap-4">
                      <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 text-center">
                        <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-green-100 dark:bg-green-800 flex items-center justify-center">
                          <Mail className="w-6 h-6 text-green-600 dark:text-green-400" />
                        </div>
                        <p className="text-2xl font-bold text-green-600 dark:text-green-400">{checkinReminderStatus.total_sent || 0}</p>
                        <p className="text-sm text-muted-foreground">Total Sent</p>
                      </div>
                      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 text-center">
                        <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-blue-100 dark:bg-blue-800 flex items-center justify-center">
                          <CalendarIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{checkinReminderStatus.sent_today || 0}</p>
                        <p className="text-sm text-muted-foreground">Sent Today</p>
                      </div>
                      <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 text-center">
                        <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-amber-100 dark:bg-amber-800 flex items-center justify-center">
                          <Clock className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                        </div>
                        <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{checkinReminderStatus.pending_3days || 0}</p>
                        <p className="text-sm text-muted-foreground">Pending (3 days)</p>
                      </div>
                      <div className="bg-secondary/50 rounded-xl p-4 text-center">
                        <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-muted flex items-center justify-center">
                          <Activity className="w-6 h-6 text-muted-foreground" />
                        </div>
                        <p className="text-sm font-semibold">{checkinReminderStatus.next_check}</p>
                        <p className="text-xs text-muted-foreground">Next Check</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">Click tab to load status</p>
                  )}
                  
                  {checkinReminderStatus?.last_reminder && (
                    <div className="mt-4 p-4 bg-muted/30 rounded-xl">
                      <h4 className="font-semibold text-sm mb-2">Last Reminder Sent</h4>
                      <div className="flex items-center justify-between text-sm">
                        <div>
                          <span className="text-muted-foreground">To:</span> {checkinReminderStatus.last_reminder.guest_email}
                          <span className="text-muted-foreground ml-4">Hotel:</span> {checkinReminderStatus.last_reminder.hotel_name}
                        </div>
                        <span className="text-muted-foreground">
                          {new Date(checkinReminderStatus.last_reminder.checkin_reminder_sent_at).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
              
              {/* Upcoming Check-ins */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarIcon className="w-5 h-5" />
                    Upcoming Check-ins (Next 7 Days)
                  </CardTitle>
                  <CardDescription>Guests arriving soon - reminders will be sent 3 days before</CardDescription>
                </CardHeader>
                <CardContent>
                  {upcomingCheckins.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <CalendarIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
                      <p>No upcoming check-ins in the next 7 days</p>
                    </div>
                  ) : (
                    <ScrollArea className="h-[400px]">
                      <div className="space-y-3">
                        {upcomingCheckins.map((booking, index) => {
                          const checkInDate = new Date(booking.check_in);
                          const today = new Date();
                          const daysUntil = Math.ceil((checkInDate - today) / (1000 * 60 * 60 * 24));
                          
                          return (
                            <Card key={index} className={`p-4 ${daysUntil <= 3 ? 'border-amber-300 dark:border-amber-700 bg-amber-50/50 dark:bg-amber-900/10' : ''}`}>
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <Badge variant={daysUntil <= 3 ? "default" : "outline"} className={daysUntil <= 3 ? "bg-amber-500" : ""}>
                                      {daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : `In ${daysUntil} days`}
                                    </Badge>
                                    {booking.checkin_reminder_sent && (
                                      <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">
                                        <CheckCircle className="w-3 h-3 mr-1" /> Reminder Sent
                                      </Badge>
                                    )}
                                  </div>
                                  <p className="font-semibold">{booking.guest_first_name} {booking.guest_last_name}</p>
                                  <p className="text-sm text-muted-foreground">{booking.hotel_name}</p>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    {booking.check_in} → {booking.check_out} • {booking.guest_email}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="text-lg font-bold text-primary">{new Date(booking.check_in).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                                </div>
                              </div>
                            </Card>
                          );
                        })}
                      </div>
                    </ScrollArea>
                  )}
                </CardContent>
              </Card>
              
              {/* Info Box */}
              <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">How Check-in Reminders Work</h4>
                      <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                        <li>• Reminders are sent automatically at <strong>9:00 AM UTC</strong> daily</li>
                        <li>• Guests receive an email <strong>3 days before</strong> their check-in date</li>
                        <li>• Email includes booking details, voucher link, and a pre-trip checklist</li>
                        <li>• Each booking only receives <strong>one reminder</strong> (tracked in database)</li>
                        <li>• Click "Send Now" to manually check and send pending reminders</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* PWA Analytics Tab */}
          <TabsContent value="pwa">
            <div className="space-y-6">
              {/* PWA Stats Overview */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Download className="w-5 h-5 text-primary" />
                    <span className="text-2xl font-bold">{pwaAnalytics?.total_installs || 0}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Total Installs</p>
                </Card>
                <Card className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <User className="w-5 h-5 text-green-500" />
                    <span className="text-2xl font-bold">{pwaAnalytics?.registered_users || 0}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Registered Users</p>
                </Card>
                <Card className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Users className="w-5 h-5 text-orange-500" />
                    <span className="text-2xl font-bold">{pwaAnalytics?.anonymous_users || 0}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Anonymous Users</p>
                </Card>
                <Card className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Activity className="w-5 h-5 text-blue-500" />
                    <span className="text-2xl font-bold">{pwaAnalytics?.active_last_7_days || 0}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Active (7 days)</p>
                </Card>
              </div>

              {/* Push Update Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="w-5 h-5" />
                    Push Update to All Devices
                  </CardTitle>
                  <CardDescription>
                    Send update notification to all users who have installed the app. This will prompt them to refresh.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Update Message</Label>
                    <Textarea 
                      value={updateMessage}
                      onChange={(e) => setUpdateMessage(e.target.value)}
                      placeholder="Enter the update message to send to users..."
                      className="mt-2"
                      rows={3}
                    />
                  </div>
                  <div className="flex items-center gap-4">
                    <Button 
                      onClick={pushUpdateToAll}
                      disabled={pushingUpdate || !pwaAnalytics?.total_installs}
                      className="bg-primary"
                    >
                      {pushingUpdate ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 mr-2" />
                          Push Update to {pwaAnalytics?.total_installs || 0} Devices
                        </>
                      )}
                    </Button>
                    <Button variant="outline" onClick={loadPwaAnalytics} disabled={loadingPwaAnalytics}>
                      {loadingPwaAnalytics ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                      <span className="ml-2">Refresh Data</span>
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Note: Push updates use Service Worker cache invalidation. Users will see a refresh prompt on their next visit.
                  </p>
                </CardContent>
              </Card>

              {/* Platform & Browser Breakdown */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Platform Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {pwaAnalytics?.platforms && Object.keys(pwaAnalytics.platforms).length > 0 ? (
                      <div className="space-y-3">
                        {Object.entries(pwaAnalytics.platforms).map(([platform, count]) => (
                          <div key={platform} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Smartphone className="w-4 h-4 text-muted-foreground" />
                              <span className="capitalize">{platform}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{count}</span>
                              <span className="text-xs text-muted-foreground">
                                ({pwaAnalytics.total_installs ? Math.round(count / pwaAnalytics.total_installs * 100) : 0}%)
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center text-muted-foreground py-4">No data available</p>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Browser Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {pwaAnalytics?.browsers && Object.keys(pwaAnalytics.browsers).length > 0 ? (
                      <div className="space-y-3">
                        {Object.entries(pwaAnalytics.browsers).map(([browser, count]) => (
                          <div key={browser} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Globe className="w-4 h-4 text-muted-foreground" />
                              <span className="capitalize">{browser}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{count}</span>
                              <span className="text-xs text-muted-foreground">
                                ({pwaAnalytics.total_installs ? Math.round(count / pwaAnalytics.total_installs * 100) : 0}%)
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center text-muted-foreground py-4">No data available</p>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Recent Installs */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <History className="w-5 h-5" />
                    Recent Installs
                  </CardTitle>
                  <CardDescription>
                    Last 10 app installations
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {pwaAnalytics?.recent_installs?.length > 0 ? (
                    <ScrollArea className="h-[300px]">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>User</TableHead>
                            <TableHead>Platform</TableHead>
                            <TableHead>Browser</TableHead>
                            <TableHead>Installed</TableHead>
                            <TableHead>Last Active</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {pwaAnalytics.recent_installs.map((install) => (
                            <TableRow key={install.install_id}>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  {install.is_registered_user ? (
                                    <Badge className="bg-green-100 text-green-700">Registered</Badge>
                                  ) : (
                                    <Badge variant="outline">Anonymous</Badge>
                                  )}
                                  {install.user_email && (
                                    <span className="text-xs text-muted-foreground">{install.user_email}</span>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell>
                                <span className="capitalize">{install.platform || 'Unknown'}</span>
                              </TableCell>
                              <TableCell>
                                <span className="capitalize">{install.browser || 'Unknown'}</span>
                              </TableCell>
                              <TableCell>
                                {install.installed_at ? format(new Date(install.installed_at), 'MMM d, HH:mm') : '-'}
                              </TableCell>
                              <TableCell>
                                {install.last_active ? format(new Date(install.last_active), 'MMM d, HH:mm') : '-'}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </ScrollArea>
                  ) : (
                    <div className="text-center py-12">
                      <Smartphone className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No app installs yet</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        When users install the Freestays app, they will appear here
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Update History */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <RefreshCw className="w-5 h-5" />
                    Update Push History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {pwaUpdates?.length > 0 ? (
                    <ScrollArea className="h-[200px]">
                      <div className="space-y-3">
                        {pwaUpdates.map((update) => (
                          <div key={update.update_id} className="p-3 border rounded-lg">
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-medium">{update.title || 'Update Notification'}</p>
                                <p className="text-sm text-muted-foreground">{update.message}</p>
                              </div>
                              <Badge variant="outline">{update.target_installs} devices</Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-2">
                              {update.created_at ? format(new Date(update.created_at), 'MMM d, yyyy HH:mm') : '-'}
                            </p>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">No updates pushed yet</p>
                  )}
                </CardContent>
              </Card>

              {/* Additional Stats */}
              <div className="grid md:grid-cols-3 gap-4">
                <Card className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Activity className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{pwaAnalytics?.active_last_30_days || 0}</p>
                      <p className="text-sm text-muted-foreground">Active (30 days)</p>
                    </div>
                  </div>
                </Card>
                <Card className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <Bell className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{pwaAnalytics?.push_enabled || 0}</p>
                      <p className="text-sm text-muted-foreground">Push Enabled</p>
                    </div>
                  </div>
                </Card>
                <Card className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <TrendingUp className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">
                        {pwaAnalytics?.total_installs && pwaAnalytics?.active_last_7_days 
                          ? Math.round(pwaAnalytics.active_last_7_days / pwaAnalytics.total_installs * 100)
                          : 0}%
                      </p>
                      <p className="text-sm text-muted-foreground">Retention Rate</p>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Transfers Tab */}
          <TabsContent value="transfers">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Car className="w-5 h-5" />
                    Transfer Settings
                  </CardTitle>
                  <CardDescription>
                    Configure airport transfer options and pricing markup for hotel bookings.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {loadingTransferSettings ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin" />
                    </div>
                  ) : (
                    <>
                      {/* Enable/Disable Toggle */}
                      <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
                        <div>
                          <Label className="text-base font-medium">Enable Transfers</Label>
                          <p className="text-sm text-muted-foreground">
                            Allow customers to book airport transfers with their hotel reservations
                          </p>
                        </div>
                        <Switch
                          checked={transferSettings.enabled}
                          onCheckedChange={(checked) => setTransferSettings({...transferSettings, enabled: checked})}
                        />
                      </div>
                      
                      {/* Markup Percentage */}
                      <div className="space-y-2">
                        <Label>Markup Percentage</Label>
                        <div className="flex items-center gap-4">
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            step="0.5"
                            value={transferSettings.markup_percentage}
                            onChange={(e) => setTransferSettings({...transferSettings, markup_percentage: parseFloat(e.target.value) || 0})}
                            className="w-32"
                          />
                          <span className="text-muted-foreground">%</span>
                          <p className="text-sm text-muted-foreground flex-1">
                            Applied to Sunhotels transfer prices before displaying to customers
                          </p>
                        </div>
                      </div>
                      
                      {/* Display Options */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                          <div>
                            <Label>Show on Hotel Page</Label>
                            <p className="text-sm text-muted-foreground">
                              Display transfer options on hotel detail pages
                            </p>
                          </div>
                          <Switch
                            checked={transferSettings.show_on_hotel_page}
                            onCheckedChange={(checked) => setTransferSettings({...transferSettings, show_on_hotel_page: checked})}
                          />
                        </div>
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                          <div>
                            <Label>Show in Checkout</Label>
                            <p className="text-sm text-muted-foreground">
                              Offer transfer options during booking checkout
                            </p>
                          </div>
                          <Switch
                            checked={transferSettings.show_in_checkout}
                            onCheckedChange={(checked) => setTransferSettings({...transferSettings, show_in_checkout: checked})}
                          />
                        </div>
                      </div>
                      
                      <Button 
                        onClick={saveTransferSettings}
                        disabled={savingTransferSettings}
                      >
                        {savingTransferSettings && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Save Settings
                      </Button>
                    </>
                  )}
                </CardContent>
              </Card>
              
              {/* Transfer Bookings */}
              <Card>
                <CardHeader>
                  <CardTitle>Transfer Bookings</CardTitle>
                  <CardDescription>
                    Recent transfer bookings linked to hotel reservations
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {transferBookings.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Booking ID</TableHead>
                          <TableHead>Guest</TableHead>
                          <TableHead>Pickup → Dropoff</TableHead>
                          <TableHead>Date/Time</TableHead>
                          <TableHead>Price</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {transferBookings.map((booking) => (
                          <TableRow key={booking.transfer_booking_id}>
                            <TableCell className="font-mono text-xs">
                              {booking.transfer_booking_id || booking.hotel_booking_id}
                            </TableCell>
                            <TableCell>
                              <div>
                                <p className="font-medium">{booking.guest_name}</p>
                                <p className="text-xs text-muted-foreground">{booking.guest_email}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <p className="text-sm">{booking.pickup_location}</p>
                              <p className="text-xs text-muted-foreground">→ {booking.dropoff_location}</p>
                            </TableCell>
                            <TableCell>
                              <p>{booking.arrival_date}</p>
                              <p className="text-xs text-muted-foreground">{booking.arrival_time}</p>
                              {booking.flight_number && (
                                <Badge variant="outline" className="text-xs mt-1">
                                  {booking.flight_number}
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell>€{booking.price?.toFixed(2)}</TableCell>
                            <TableCell>
                              <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                                {booking.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Car className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>No transfer bookings yet</p>
                      <p className="text-sm">Transfer bookings will appear here when customers book transfers</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Partner Affiliates Tab */}
          <TabsContent value="partners">
            <div className="space-y-6">
              {/* Section Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Gift className="w-5 h-5" />
                    Partner Affiliates
                  </CardTitle>
                  <CardDescription>
                    Configure affiliate partner integrations (Tours, Car Rental, Flights)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {loadingPartnerSettings ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin" />
                    </div>
                  ) : (
                    <>
                      {/* Enable Section */}
                      <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
                        <div>
                          <Label className="text-base font-medium">Enable Partners Section</Label>
                          <p className="text-sm text-muted-foreground">Show partner cards on homepage</p>
                        </div>
                        <Switch
                          checked={partnerSettings.section_enabled}
                          onCheckedChange={(v) => setPartnerSettings({...partnerSettings, section_enabled: v})}
                        />
                      </div>

                      <div className="grid gap-4">
                        <div>
                          <Label>Section Title</Label>
                          <Input 
                            placeholder="Explore More Travel Experiences"
                            value={partnerSettings.section_title}
                            onChange={(e) => setPartnerSettings({...partnerSettings, section_title: e.target.value})}
                          />
                        </div>
                        <div>
                          <Label>Section Subtitle</Label>
                          <Input 
                            placeholder="Complete your perfect vacation with our trusted partners"
                            value={partnerSettings.section_subtitle}
                            onChange={(e) => setPartnerSettings({...partnerSettings, section_subtitle: e.target.value})}
                          />
                        </div>
                      </div>

                      <Separator />

                      {/* Viator Settings */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">🎭</div>
                            <div>
                              <h4 className="font-medium">Viator - Tours & Activities</h4>
                              <p className="text-xs text-muted-foreground">viator.com widget</p>
                            </div>
                          </div>
                          <Switch
                            checked={partnerSettings.viator_enabled}
                            onCheckedChange={(v) => setPartnerSettings({...partnerSettings, viator_enabled: v})}
                          />
                        </div>
                        {partnerSettings.viator_enabled && (
                          <div className="grid md:grid-cols-2 gap-4 pl-10">
                            <div>
                              <Label>Partner ID</Label>
                              <Input 
                                placeholder="U00202819"
                                value={partnerSettings.viator_partner_id}
                                onChange={(e) => setPartnerSettings({...partnerSettings, viator_partner_id: e.target.value})}
                              />
                            </div>
                            <div>
                              <Label>Widget Ref</Label>
                              <Input 
                                placeholder="W-xxxxx-xxxx-xxxx"
                                value={partnerSettings.viator_widget_ref}
                                onChange={(e) => setPartnerSettings({...partnerSettings, viator_widget_ref: e.target.value})}
                              />
                            </div>
                            <div>
                              <Label>Page Title</Label>
                              <Input 
                                placeholder="Tours & Activities"
                                value={partnerSettings.viator_page_title}
                                onChange={(e) => setPartnerSettings({...partnerSettings, viator_page_title: e.target.value})}
                              />
                            </div>
                            <div>
                              <Label>Page Subtitle</Label>
                              <Input 
                                placeholder="Discover unforgettable experiences..."
                                value={partnerSettings.viator_page_subtitle}
                                onChange={(e) => setPartnerSettings({...partnerSettings, viator_page_subtitle: e.target.value})}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      <Separator />

                      {/* DiscoverCars Settings */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">🚗</div>
                            <div>
                              <h4 className="font-medium">DiscoverCars - Car Rental</h4>
                              <p className="text-xs text-muted-foreground">discovercars.com widget</p>
                            </div>
                          </div>
                          <Switch
                            checked={partnerSettings.discovercars_enabled}
                            onCheckedChange={(v) => setPartnerSettings({...partnerSettings, discovercars_enabled: v})}
                          />
                        </div>
                        {partnerSettings.discovercars_enabled && (
                          <div className="grid md:grid-cols-2 gap-4 pl-10">
                            <div>
                              <Label>Affiliate Code</Label>
                              <Input 
                                placeholder="a_aid"
                                value={partnerSettings.discovercars_aff_code}
                                onChange={(e) => setPartnerSettings({...partnerSettings, discovercars_aff_code: e.target.value})}
                              />
                            </div>
                            <div>
                              <Label>UTM Source</Label>
                              <Input 
                                placeholder="Travelar"
                                value={partnerSettings.discovercars_utm_source}
                                onChange={(e) => setPartnerSettings({...partnerSettings, discovercars_utm_source: e.target.value})}
                              />
                            </div>
                            <div>
                              <Label>Page Title</Label>
                              <Input 
                                placeholder="Rent a Car"
                                value={partnerSettings.discovercars_page_title}
                                onChange={(e) => setPartnerSettings({...partnerSettings, discovercars_page_title: e.target.value})}
                              />
                            </div>
                            <div>
                              <Label>Page Subtitle</Label>
                              <Input 
                                placeholder="Explore freely with convenient..."
                                value={partnerSettings.discovercars_page_subtitle}
                                onChange={(e) => setPartnerSettings({...partnerSettings, discovercars_page_subtitle: e.target.value})}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      <Separator />

                      {/* Kiwi Settings */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">✈️</div>
                            <div>
                              <h4 className="font-medium">Kiwi.com - Flights</h4>
                              <p className="text-xs text-muted-foreground">kiwi.com widget</p>
                            </div>
                          </div>
                          <Switch
                            checked={partnerSettings.kiwi_enabled}
                            onCheckedChange={(v) => setPartnerSettings({...partnerSettings, kiwi_enabled: v})}
                          />
                        </div>
                        {partnerSettings.kiwi_enabled && (
                          <div className="grid md:grid-cols-2 gap-4 pl-10">
                            <div>
                              <Label>Affiliate ID</Label>
                              <Input 
                                placeholder="your_affiliate_id"
                                value={partnerSettings.kiwi_affilid}
                                onChange={(e) => setPartnerSettings({...partnerSettings, kiwi_affilid: e.target.value})}
                              />
                            </div>
                            <div>
                              <Label>Currency</Label>
                              <Input 
                                placeholder="EUR"
                                value={partnerSettings.kiwi_currency}
                                onChange={(e) => setPartnerSettings({...partnerSettings, kiwi_currency: e.target.value})}
                              />
                            </div>
                            <div>
                              <Label>Default From</Label>
                              <Input 
                                placeholder="amsterdam_nl"
                                value={partnerSettings.kiwi_default_from}
                                onChange={(e) => setPartnerSettings({...partnerSettings, kiwi_default_from: e.target.value})}
                              />
                            </div>
                            <div>
                              <Label>Default To</Label>
                              <Input 
                                placeholder="london_gb"
                                value={partnerSettings.kiwi_default_to}
                                onChange={(e) => setPartnerSettings({...partnerSettings, kiwi_default_to: e.target.value})}
                              />
                            </div>
                            <div>
                              <Label>Page Title</Label>
                              <Input 
                                placeholder="Book a Flight"
                                value={partnerSettings.kiwi_page_title}
                                onChange={(e) => setPartnerSettings({...partnerSettings, kiwi_page_title: e.target.value})}
                              />
                            </div>
                            <div>
                              <Label>Page Subtitle</Label>
                              <Input 
                                placeholder="Find the best flight deals..."
                                value={partnerSettings.kiwi_page_subtitle}
                                onChange={(e) => setPartnerSettings({...partnerSettings, kiwi_page_subtitle: e.target.value})}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      <Separator />

                      <Button 
                        onClick={savePartnerSettings}
                        disabled={savingPartnerSettings}
                        className="w-full"
                      >
                        {savingPartnerSettings && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Save Partner Settings
                      </Button>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Partner Pages Tab (Sovendus) */}
          <TabsContent value="partner-pages">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Partner Landing Pages
                  </CardTitle>
                  <CardDescription>
                    Manage landing pages for partner offers (Sovendus). Each page can have different content per language.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Create New Page Section */}
                  <div className="p-4 border rounded-lg bg-muted/30">
                    <h4 className="font-medium mb-3">Create New Partner Page</h4>
                    <div className="flex flex-wrap gap-3">
                      <Input
                        placeholder="Page ID (e.g., annual-pass)"
                        value={newPartnerPageId}
                        onChange={(e) => setNewPartnerPageId(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                        className="w-48"
                        data-testid="new-partner-page-id"
                      />
                      <Input
                        placeholder="Page Name (e.g., Annual Pass Offer)"
                        value={newPartnerPageName}
                        onChange={(e) => setNewPartnerPageName(e.target.value)}
                        className="w-64"
                        data-testid="new-partner-page-name"
                      />
                      <Button 
                        onClick={createPartnerPage}
                        disabled={creatingPartnerPage || !newPartnerPageId || !newPartnerPageName}
                        data-testid="create-partner-page-btn"
                      >
                        {creatingPartnerPage ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                        Create Page
                      </Button>
                    </div>
                  </div>

                  {/* Pages List */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left: Page List */}
                    <div className="space-y-3">
                      <h4 className="font-medium text-sm text-muted-foreground">Your Pages ({partnerPages.length})</h4>
                      {loadingPartnerPages ? (
                        <div className="flex items-center justify-center py-8">
                          <Loader2 className="w-6 h-6 animate-spin" />
                        </div>
                      ) : partnerPages.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                          <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                          <p>No partner pages yet</p>
                          <p className="text-xs">Create your first page above</p>
                        </div>
                      ) : (
                        partnerPages.map(page => (
                          <div
                            key={page.page_id}
                            className={`p-3 border rounded-lg cursor-pointer transition-all ${
                              selectedPartnerPage?.page_id === page.page_id 
                                ? 'border-primary bg-primary/5' 
                                : 'hover:border-primary/50'
                            }`}
                            onClick={() => selectPartnerPage(page)}
                            data-testid={`partner-page-${page.page_id}`}
                          >
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-medium">{page.name}</p>
                                <p className="text-xs text-muted-foreground font-mono">/{page.page_id}</p>
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {Object.entries(page.languages || {}).map(([lang, data]) => (
                                    data.enabled && (
                                      <Badge key={lang} variant="outline" className="text-xs">
                                        {lang.toUpperCase()}
                                      </Badge>
                                    )
                                  ))}
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                onClick={(e) => { e.stopPropagation(); deletePartnerPage(page.page_id); }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Right: Page Editor */}
                    <div className="lg:col-span-2">
                      {selectedPartnerPage ? (
                        <Card>
                          <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-lg">{selectedPartnerPage.name}</CardTitle>
                              <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-foreground">Language:</span>
                                <Select value={selectedPartnerLang} onValueChange={selectPartnerLang}>
                                  <SelectTrigger className="w-32" data-testid="partner-lang-select">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {['en', 'nl', 'de', 'fr', 'es', 'tr', 'it', 'pl', 'no', 'sv', 'da'].map(lang => (
                                      <SelectItem key={lang} value={lang}>
                                        {lang.toUpperCase()} {selectedPartnerPage.languages?.[lang]?.enabled ? '✓' : ''}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            {/* Enable/Disable Toggle */}
                            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                              <div>
                                <Label className="font-medium">Enable {selectedPartnerLang.toUpperCase()}</Label>
                                <p className="text-xs text-muted-foreground">Show this page for {selectedPartnerLang.toUpperCase()} visitors</p>
                              </div>
                              <Switch
                                checked={partnerPageForm.enabled}
                                onCheckedChange={(checked) => setPartnerPageForm(prev => ({ ...prev, enabled: checked }))}
                                data-testid="partner-page-enabled-toggle"
                              />
                            </div>
                            
                            {/* Visibility Settings (only shown for EN or first edit) */}
                            {selectedPartnerLang === 'en' && (
                              <div className="p-4 border rounded-lg bg-blue-50/50 dark:bg-blue-900/10 space-y-4">
                                <h4 className="font-medium flex items-center gap-2">
                                  <Eye className="w-4 h-4" />
                                  Menu Visibility
                                </h4>
                                <div className="grid grid-cols-2 gap-4">
                                  <div className="space-y-2">
                                    <Label>Show in Menu</Label>
                                    <Select
                                      value={selectedPartnerPage?.show_in_menu ? 'yes' : 'no'}
                                      onValueChange={async (val) => {
                                        try {
                                          const headers = { Authorization: `Bearer ${adminToken}` };
                                          await axios.put(`${API}/admin/partner-pages/${selectedPartnerPage.page_id}`, {
                                            show_in_menu: val === 'yes'
                                          }, { headers });
                                          setSelectedPartnerPage(prev => ({ ...prev, show_in_menu: val === 'yes' }));
                                          toast.success('Visibility updated');
                                        } catch (err) {
                                          toast.error('Failed to update');
                                        }
                                      }}
                                    >
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="no">No - Hidden</SelectItem>
                                        <SelectItem value="yes">Yes - Visible</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div className="space-y-2">
                                    <Label>Location</Label>
                                    <Select
                                      value={selectedPartnerPage?.menu_location || 'none'}
                                      onValueChange={async (val) => {
                                        try {
                                          const headers = { Authorization: `Bearer ${adminToken}` };
                                          await axios.put(`${API}/admin/partner-pages/${selectedPartnerPage.page_id}`, {
                                            menu_location: val
                                          }, { headers });
                                          setSelectedPartnerPage(prev => ({ ...prev, menu_location: val }));
                                          toast.success('Location updated');
                                        } catch (err) {
                                          toast.error('Failed to update');
                                        }
                                      }}
                                    >
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="none">Not displayed</SelectItem>
                                        <SelectItem value="header">Header Menu</SelectItem>
                                        <SelectItem value="footer">Footer Links</SelectItem>
                                        <SelectItem value="user_dashboard">User Dashboard</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Banner Image Upload */}
                            <div className="space-y-2">
                              <Label>Banner Image</Label>
                              <div className="flex items-start gap-4">
                                {partnerPageForm.banner_image ? (
                                  <div className="relative">
                                    <img 
                                      src={partnerPageForm.banner_image} 
                                      alt="Banner" 
                                      className="w-48 h-32 object-cover rounded-lg border"
                                    />
                                    <Button
                                      variant="destructive"
                                      size="sm"
                                      className="absolute -top-2 -right-2 w-6 h-6 p-0 rounded-full"
                                      onClick={() => setPartnerPageForm(prev => ({ ...prev, banner_image: '' }))}
                                    >
                                      <X className="w-3 h-3" />
                                    </Button>
                                  </div>
                                ) : (
                                  <div className="w-48 h-32 border-2 border-dashed rounded-lg flex items-center justify-center text-muted-foreground">
                                    <div className="text-center">
                                      <ImageIcon className="w-8 h-8 mx-auto mb-1 opacity-50" />
                                      <p className="text-xs">No image</p>
                                    </div>
                                  </div>
                                )}
                                <div className="flex-1">
                                  <Input
                                    type="file"
                                    accept="image/*"
                                    onChange={handlePartnerImageUpload}
                                    className="mb-2"
                                    data-testid="partner-image-upload"
                                  />
                                  <p className="text-xs text-muted-foreground">
                                    Upload JPG/PNG image (max 5MB). Recommended size: 1200x600px
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Title */}
                            <div className="space-y-2">
                              <Label>Title</Label>
                              <Input
                                value={partnerPageForm.title}
                                onChange={(e) => setPartnerPageForm(prev => ({ ...prev, title: e.target.value }))}
                                placeholder="Annual Freestays Pass"
                                data-testid="partner-page-title"
                              />
                            </div>

                            {/* Description (HTML) */}
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <Label>Description (HTML allowed)</Label>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={insertImageToDescription}
                                  className="text-xs"
                                >
                                  <ImageIcon className="w-3 h-3 mr-1" />
                                  Insert Image
                                </Button>
                              </div>
                              <Textarea
                                value={partnerPageForm.description}
                                onChange={(e) => setPartnerPageForm(prev => ({ ...prev, description: e.target.value }))}
                                placeholder="<p>Get unlimited access to our platform...</p><ul><li>Benefit 1</li><li>Benefit 2</li></ul>"
                                className="min-h-[150px] font-mono text-sm"
                                data-testid="partner-page-description"
                              />
                              <p className="text-xs text-muted-foreground">
                                Use HTML tags for formatting: &lt;p&gt;, &lt;ul&gt;, &lt;li&gt;, &lt;strong&gt;, &lt;br&gt;, etc.
                              </p>
                            </div>

                            {/* Pricing */}
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label>Sale Price</Label>
                                <Input
                                  value={partnerPageForm.price}
                                  onChange={(e) => setPartnerPageForm(prev => ({ ...prev, price: e.target.value }))}
                                  placeholder="€29.99"
                                  data-testid="partner-page-price"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Original Price (strikethrough)</Label>
                                <Input
                                  value={partnerPageForm.original_price}
                                  onChange={(e) => setPartnerPageForm(prev => ({ ...prev, original_price: e.target.value }))}
                                  placeholder="€49.99"
                                  data-testid="partner-page-original-price"
                                />
                              </div>
                            </div>

                            {/* Stripe Link */}
                            <div className="space-y-2">
                              <Label>Stripe Payment Link</Label>
                              <Input
                                value={partnerPageForm.stripe_link}
                                onChange={(e) => setPartnerPageForm(prev => ({ ...prev, stripe_link: e.target.value }))}
                                placeholder="https://buy.stripe.com/..."
                                data-testid="partner-page-stripe-link"
                              />
                              <p className="text-xs text-muted-foreground">
                                Paste the Stripe payment link for this offer
                              </p>
                            </div>

                            {/* CTA Text */}
                            <div className="space-y-2">
                              <Label>Button Text (CTA)</Label>
                              <Input
                                value={partnerPageForm.cta_text}
                                onChange={(e) => setPartnerPageForm(prev => ({ ...prev, cta_text: e.target.value }))}
                                placeholder="Get Your Pass Now"
                                data-testid="partner-page-cta"
                              />
                            </div>

                            {/* Preview URL */}
                            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                              <p className="text-sm font-medium text-blue-700 dark:text-blue-300">Preview URL:</p>
                              <code className="text-xs text-blue-600 dark:text-blue-400">
                                /offers/{selectedPartnerPage.page_id}/{selectedPartnerLang}
                              </code>
                            </div>

                            {/* Save Button */}
                            <div className="flex justify-end gap-3 pt-4 border-t">
                              <Button
                                onClick={savePartnerPageLanguage}
                                disabled={savingPartnerPage}
                                className="bg-green-600 hover:bg-green-700"
                                data-testid="save-partner-page-btn"
                              >
                                {savingPartnerPage ? (
                                  <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Saving...
                                  </>
                                ) : (
                                  <>
                                    <Save className="w-4 h-4 mr-2" />
                                    Save {selectedPartnerLang.toUpperCase()} Content
                                  </>
                                )}
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ) : (
                        <div className="h-full flex items-center justify-center text-center py-12 border rounded-lg bg-muted/10">
                          <div>
                            <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
                            <p className="text-muted-foreground">Select a page to edit</p>
                            <p className="text-xs text-muted-foreground mt-1">Or create a new one above</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Media Library Tab */}
          <TabsContent value="media-library">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ImageIcon className="w-5 h-5" />
                    Media Library
                  </CardTitle>
                  <CardDescription>
                    Upload and manage images for partner pages. Organize images in folders.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Create Folder & Upload Section */}
                  <div className="flex flex-wrap gap-4 p-4 bg-muted/30 rounded-lg">
                    <div className="flex gap-2">
                      <Input
                        placeholder="New folder name..."
                        value={newFolderName}
                        onChange={(e) => setNewFolderName(e.target.value)}
                        className="w-48"
                      />
                      <Button 
                        onClick={createMediaFolder}
                        disabled={creatingFolder || !newFolderName.trim()}
                      >
                        {creatingFolder ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4 mr-1" />}
                        Create Folder
                      </Button>
                    </div>
                    <div className="flex gap-2">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={uploadMediaImage}
                        disabled={uploadingMedia}
                        className="w-64"
                      />
                      {uploadingMedia && <Loader2 className="w-5 h-5 animate-spin" />}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Folders Sidebar */}
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm text-muted-foreground">Folders</h4>
                      <div
                        className={`p-3 rounded-lg border cursor-pointer transition-all ${
                          selectedMediaFolder === '' ? 'border-primary bg-primary/5' : 'hover:border-primary/50'
                        }`}
                        onClick={() => loadMediaImages('')}
                      >
                        <div className="flex items-center gap-2">
                          <Home className="w-4 h-4" />
                          <span>Root</span>
                        </div>
                      </div>
                      {mediaFolders.map(folder => (
                        <div
                          key={folder.name}
                          className={`p-3 rounded-lg border cursor-pointer transition-all ${
                            selectedMediaFolder === folder.name ? 'border-primary bg-primary/5' : 'hover:border-primary/50'
                          }`}
                          onClick={() => loadMediaImages(folder.name)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4" />
                              <span>{folder.name}</span>
                              <Badge variant="secondary" className="text-xs">{folder.image_count}</Badge>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-500 hover:text-red-700 h-6 w-6 p-0"
                              onClick={(e) => { e.stopPropagation(); deleteMediaFolder(folder.name); }}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Images Grid */}
                    <div className="lg:col-span-3">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-medium">
                          Images in: {selectedMediaFolder || 'Root'} ({mediaImages.length})
                        </h4>
                        <Button variant="outline" size="sm" onClick={() => loadMediaImages(selectedMediaFolder)}>
                          <RefreshCw className="w-4 h-4 mr-1" />
                          Refresh
                        </Button>
                      </div>
                      
                      {loadingMedia ? (
                        <div className="flex items-center justify-center py-12">
                          <Loader2 className="w-8 h-8 animate-spin" />
                        </div>
                      ) : mediaImages.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground border rounded-lg">
                          <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-30" />
                          <p>No images in this folder</p>
                          <p className="text-sm">Upload images using the form above</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                          {mediaImages.map(image => (
                            <div key={image.name} className="group relative border rounded-lg overflow-hidden">
                              <img
                                src={image.path}
                                alt={image.name}
                                className="w-full h-32 object-cover"
                              />
                              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => {
                                    navigator.clipboard.writeText(image.path);
                                    toast.success('Path copied!');
                                  }}
                                >
                                  <Copy className="w-3 h-3 mr-1" />
                                  Copy Path
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => deleteMediaImage(image.name)}
                                >
                                  <Trash2 className="w-3 h-3 mr-1" />
                                  Delete
                                </Button>
                              </div>
                              <div className="p-2 bg-muted/50">
                                <p className="text-xs truncate font-medium">{image.name}</p>
                                <p className="text-xs text-muted-foreground">{image.size}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Image Picker Modal */}
          {showImagePicker && (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
              <Card className="w-full max-w-4xl max-h-[80vh] overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Select Image</CardTitle>
                  <Button variant="ghost" size="sm" onClick={() => setShowImagePicker(false)}>
                    <X className="w-4 h-4" />
                  </Button>
                </CardHeader>
                <CardContent className="overflow-y-auto max-h-[60vh]">
                  <div className="flex gap-4 mb-4 flex-wrap">
                    <Button
                      variant={selectedMediaFolder === '' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => loadMediaImages('')}
                    >
                      Root
                    </Button>
                    {mediaFolders.map(folder => (
                      <Button
                        key={folder.name}
                        variant={selectedMediaFolder === folder.name ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => loadMediaImages(folder.name)}
                      >
                        {folder.name} ({folder.image_count})
                      </Button>
                    ))}
                  </div>
                  
                  {mediaImages.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>No images in this folder</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                      {mediaImages.map(image => (
                        <div
                          key={image.name}
                          className="cursor-pointer border rounded-lg overflow-hidden hover:ring-2 hover:ring-primary transition-all"
                          onClick={() => selectImageFromPicker(image.path)}
                        >
                          <img
                            src={image.path}
                            alt={image.name}
                            className="w-full h-24 object-cover"
                          />
                          <p className="text-xs p-1 truncate">{image.name}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* News Management Tab */}
          <TabsContent value="news">
            <NewsManagement 
              token={adminToken} 
              onMediaSelect={(callback) => {
                setMediaPickerCallback(() => callback);
                setShowMediaPicker(true);
              }}
            />
          </TabsContent>

          {/* AI Blog Tab */}
          <TabsContent value="ai-blog">
            <AIBlogManagement 
              token={adminToken} 
              onMediaSelect={(callback) => {
                setMediaPickerCallback(() => callback);
                setShowMediaPicker(true);
              }}
            />
          </TabsContent>

          {/* Page Banners Tab */}
          <TabsContent value="page-banners">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ImageIcon className="w-5 h-5" />
                    Page Banners
                  </CardTitle>
                  <CardDescription>
                    Configure blue banners for different pages. Set height, add images, and edit text for all languages.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Existing Banners */}
                  <div className="space-y-4">
                    <h3 className="font-semibold">Configured Banners</h3>
                    {pageBanners.length === 0 ? (
                      <p className="text-muted-foreground text-sm">No banners configured yet.</p>
                    ) : (
                      <div className="grid gap-4">
                        {pageBanners.map((banner) => (
                          <Card key={banner.page} className="p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-medium capitalize">{banner.page.replace(/-/g, ' ')}</h4>
                                <p className="text-sm text-muted-foreground">
                                  Height: {banner.height}px | {banner.enabled ? 'Enabled' : 'Disabled'}
                                </p>
                              </div>
                              <div className="flex gap-2">
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => {
                                    setSelectedBanner(banner);
                                    setBannerForm(banner);
                                  }}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button 
                                  variant="destructive" 
                                  size="sm"
                                  onClick={() => deletePageBanner(banner.page)}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>

                  <Separator />

                  {/* Banner Editor */}
                  <div className="space-y-4">
                    <h3 className="font-semibold">{selectedBanner ? 'Edit Banner' : 'Add New Banner'}</h3>
                    
                    {/* Page Selection */}
                    <div className="space-y-2">
                      <Label>Select Page</Label>
                      <Select 
                        value={bannerForm.page} 
                        onValueChange={(value) => setBannerForm(prev => ({ ...prev, page: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a page..." />
                        </SelectTrigger>
                        <SelectContent>
                          {availablePages.map((page) => (
                            <SelectItem key={page.value} value={page.value}>
                              {page.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Enable/Disable */}
                    <div className="flex items-center gap-2">
                      <Switch 
                        checked={bannerForm.enabled}
                        onCheckedChange={(checked) => setBannerForm(prev => ({ ...prev, enabled: checked }))}
                      />
                      <Label>Banner Enabled</Label>
                    </div>

                    {/* Height */}
                    <div className="space-y-2">
                      <Label>Banner Height: {bannerForm.height}px</Label>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[bannerForm.height || 120]}
                          onValueChange={(values) => setBannerForm(prev => ({ ...prev, height: values[0] }))}
                          min={60}
                          max={300}
                          step={10}
                          className="flex-1"
                        />
                        <Input 
                          type="number"
                          value={bannerForm.height || 120}
                          onChange={(e) => setBannerForm(prev => ({ ...prev, height: parseInt(e.target.value) || 120 }))}
                          className="w-20"
                        />
                      </div>
                    </div>

                    {/* Gradient Opacity */}
                    <div className="space-y-2">
                      <Label>Gradient Overlay Opacity: {bannerForm.gradient_opacity || 85}%</Label>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[bannerForm.gradient_opacity || 85]}
                          onValueChange={(values) => setBannerForm(prev => ({ ...prev, gradient_opacity: values[0] }))}
                          min={0}
                          max={100}
                          step={5}
                          className="flex-1"
                        />
                        <Input 
                          type="number"
                          value={bannerForm.gradient_opacity || 85}
                          onChange={(e) => setBannerForm(prev => ({ ...prev, gradient_opacity: parseInt(e.target.value) || 85 }))}
                          className="w-20"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">0% = fully transparent, 100% = solid blue</p>
                    </div>

                    {/* Image Upload */}
                    <div className="space-y-2">
                      <Label>Banner Image (optional)</Label>
                      <div className="flex gap-2">
                        <Input 
                          value={bannerForm.image_url}
                          onChange={(e) => setBannerForm(prev => ({ ...prev, image_url: e.target.value }))}
                          placeholder="Image URL or upload..."
                        />
                        <Button 
                          variant="outline"
                          onClick={() => {
                            loadMediaLibrary();
                            setAfterSaleMediaTarget('banner_image');
                            setShowAfterSaleMediaPicker(true);
                          }}
                        >
                          <ImageIcon className="w-4 h-4 mr-2" />
                          Browse
                        </Button>
                      </div>
                      {bannerForm.image_url && (
                        <img src={bannerForm.image_url} alt="Banner preview" className="h-20 object-cover rounded" />
                      )}
                    </div>

                    {/* Translations */}
                    <div className="space-y-4">
                      <Label>Banner Text (per language)</Label>
                      <div className="grid gap-4">
                        {['en', 'nl', 'de', 'fr', 'es', 'it', 'pl', 'sv', 'da', 'no', 'tr'].map((lang) => (
                          <Card key={lang} className="p-4">
                            <div className="flex items-center gap-2 mb-3">
                              <Badge variant="outline">
                                {lang === 'en' ? '🇬🇧' : lang === 'nl' ? '🇳🇱' : lang === 'de' ? '🇩🇪' : lang === 'fr' ? '🇫🇷' : lang === 'es' ? '🇪🇸' : lang === 'it' ? '🇮🇹' : lang === 'pl' ? '🇵🇱' : lang === 'sv' ? '🇸🇪' : lang === 'da' ? '🇩🇰' : lang === 'no' ? '🇳🇴' : '🇹🇷'} {lang.toUpperCase()}
                              </Badge>
                              <span className="text-sm text-muted-foreground">
                                {lang === 'en' ? 'English' : lang === 'nl' ? 'Dutch' : lang === 'de' ? 'German' : lang === 'fr' ? 'French' : lang === 'es' ? 'Spanish' : lang === 'it' ? 'Italian' : lang === 'pl' ? 'Polish' : lang === 'sv' ? 'Swedish' : lang === 'da' ? 'Danish' : lang === 'no' ? 'Norwegian' : 'Turkish'}
                              </span>
                            </div>
                            <div className="space-y-2">
                              <Input 
                                placeholder="Title"
                                value={bannerForm.translations?.[lang]?.title || ''}
                                onChange={(e) => setBannerForm(prev => ({
                                  ...prev,
                                  translations: {
                                    ...prev.translations,
                                    [lang]: { ...prev.translations?.[lang], title: e.target.value }
                                  }
                                }))}
                              />
                              <Input 
                                placeholder="Subtitle"
                                value={bannerForm.translations?.[lang]?.subtitle || ''}
                                onChange={(e) => setBannerForm(prev => ({
                                  ...prev,
                                  translations: {
                                    ...prev.translations,
                                    [lang]: { ...prev.translations?.[lang], subtitle: e.target.value }
                                  }
                                }))}
                              />
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>

                    {/* Preview */}
                    <div className="space-y-2">
                      <Label>Preview</Label>
                      <div 
                        className="text-white rounded-lg flex items-center justify-center relative overflow-hidden"
                        style={{ 
                          height: `${bannerForm.height || 120}px`,
                        }}
                      >
                        {/* Background Image */}
                        {bannerForm.image_url && (
                          <div 
                            className="absolute inset-0"
                            style={{
                              backgroundImage: `url(${bannerForm.image_url})`,
                              backgroundSize: '100% 100%',
                              backgroundPosition: 'center',
                              backgroundRepeat: 'no-repeat'
                            }}
                          />
                        )}
                        {/* Gradient Overlay */}
                        <div 
                          className="absolute inset-0 bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600"
                          style={{ 
                            opacity: (bannerForm.gradient_opacity || 85) / 100
                          }}
                        />
                        {/* Content */}
                        <div className="text-center relative z-10">
                          <h3 className="font-bold text-lg">{bannerForm.translations?.en?.title || 'Title'}</h3>
                          <p className="text-sm opacity-90">{bannerForm.translations?.en?.subtitle || 'Subtitle'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Save Button */}
                    <div className="flex gap-2">
                      <Button onClick={savePageBanner} disabled={savingBanner}>
                        {savingBanner ? 'Saving...' : selectedBanner ? 'Update Banner' : 'Add Banner'}
                      </Button>
                      {selectedBanner && (
                        <Button 
                          variant="outline"
                          onClick={() => {
                            setSelectedBanner(null);
                            setBannerForm({
                              page: '',
                              enabled: true,
                              height: 120,
                              image_url: '',
                              gradient_opacity: 85,
                              translations: {
                                en: { title: '', subtitle: '' },
                                nl: { title: '', subtitle: '' },
                                de: { title: '', subtitle: '' },
                                fr: { title: '', subtitle: '' },
                                es: { title: '', subtitle: '' },
                                it: { title: '', subtitle: '' }
                              }
                            });
                          }}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Translations Tab */}
          <TabsContent value="translations">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Languages className="w-5 h-5" />
                    Translation Manager
                  </CardTitle>
                  <CardDescription>
                    Manage translations for all 11 supported languages. Edit translations inline and use auto-translate for missing keys.
                  </CardDescription>
                  <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg text-sm">
                    <strong className="text-blue-700 dark:text-blue-400">💡 Tip:</strong>
                    <span className="text-blue-600 dark:text-blue-300"> Na het opslaan van vertalingen, klik op <strong>"Apply to Live Site"</strong> om de wijzigingen direct zichtbaar te maken op de live website.</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Language Selector and Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="md:col-span-1">
                      <Label>Select Language</Label>
                      <Select 
                        value={selectedTranslationLang} 
                        onValueChange={async (val) => {
                          setSelectedTranslationLang(val);
                          setLoadingTranslations(true);
                          await loadLanguageTranslations(val);
                          setLoadingTranslations(false);
                        }}
                      >
                        <SelectTrigger data-testid="translation-lang-select">
                          <SelectValue placeholder="Select language" />
                        </SelectTrigger>
                        <SelectContent>
                          {translationsLanguages.map(lang => (
                            <SelectItem key={lang.code} value={lang.code}>
                              {lang.name} ({lang.completion}% complete)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="md:col-span-3 grid grid-cols-3 gap-4">
                      {translationsLanguages.find(l => l.code === selectedTranslationLang) && (
                        <>
                          <div className="p-4 bg-primary/10 rounded-lg text-center">
                            <p className="text-2xl font-bold text-primary">
                              {translationsLanguages.find(l => l.code === selectedTranslationLang)?.total_keys || 0}
                            </p>
                            <p className="text-sm text-muted-foreground">Total Keys</p>
                          </div>
                          <div className="p-4 bg-green-100 dark:bg-green-900/30 rounded-lg text-center">
                            <p className="text-2xl font-bold text-green-600">
                              {(translationsLanguages.find(l => l.code === selectedTranslationLang)?.total_keys || 0) - 
                               (translationsLanguages.find(l => l.code === selectedTranslationLang)?.missing_keys || 0)}
                            </p>
                            <p className="text-sm text-muted-foreground">Translated</p>
                          </div>
                          <div className="p-4 bg-amber-100 dark:bg-amber-900/30 rounded-lg text-center">
                            <p className="text-2xl font-bold text-amber-600">
                              {Object.keys(missingTranslations).length}
                            </p>
                            <p className="text-sm text-muted-foreground">Missing</p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <Separator />

                  {/* Search and Filter */}
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1">
                      <Input
                        placeholder="Search by key or value..."
                        value={translationSearch}
                        onChange={(e) => setTranslationSearch(e.target.value)}
                        className="w-full"
                        data-testid="translation-search"
                      />
                    </div>
                    <Select value={translationFilter} onValueChange={setTranslationFilter}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Keys</SelectItem>
                        <SelectItem value="missing">Missing Only</SelectItem>
                        <SelectItem value="translated">Translated Only</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button 
                      variant="outline"
                      onClick={() => loadTranslations()}
                      disabled={loadingTranslations}
                    >
                      <RefreshCw className={`w-4 h-4 mr-2 ${loadingTranslations ? 'animate-spin' : ''}`} />
                      Refresh
                    </Button>
                  </div>

                  {/* Auto-Translate Button */}
                  {Object.keys(missingTranslations).length > 0 && (
                    <div className="flex items-center justify-between p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-300 dark:border-amber-700 rounded-lg">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-amber-600" />
                        <span className="font-medium text-amber-700 dark:text-amber-300">
                          {Object.keys(missingTranslations).length} missing translations found
                        </span>
                      </div>
                      <Button 
                        onClick={() => autoTranslateKeys()}
                        disabled={autoTranslating}
                        className="bg-amber-600 hover:bg-amber-700"
                        data-testid="auto-translate-btn"
                      >
                        {autoTranslating ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Translating...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 mr-2" />
                            Auto-Translate Missing ({Math.min(Object.keys(missingTranslations).length, 20)})
                          </>
                        )}
                      </Button>
                    </div>
                  )}

                  {/* Translations List */}
                  {loadingTranslations ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                  ) : (
                    <div className="border rounded-lg overflow-hidden">
                      <ScrollArea className="h-[500px]">
                        <div className="divide-y">
                          {(() => {
                            // Combine translations and missing keys
                            const allKeys = new Set([
                              ...Object.keys(translations),
                              ...Object.keys(missingTranslations)
                            ]);
                            
                            return Array.from(allKeys)
                              .filter((key) => {
                                const value = translations[key] || '';
                                // Search filter
                                if (translationSearch) {
                                  const search = translationSearch.toLowerCase();
                                  if (!key.toLowerCase().includes(search) && !String(value).toLowerCase().includes(search)) {
                                    return false;
                                  }
                                }
                                // Status filter
                                if (translationFilter === 'missing') {
                                  return key in missingTranslations;
                                }
                                if (translationFilter === 'translated') {
                                  return !(key in missingTranslations);
                                }
                                return true;
                              })
                              .sort((a, b) => {
                                // Show missing first
                                const aIsMissing = a in missingTranslations;
                                const bIsMissing = b in missingTranslations;
                                if (aIsMissing && !bIsMissing) return -1;
                                if (!aIsMissing && bIsMissing) return 1;
                                return a.localeCompare(b);
                              })
                              .slice(0, 100) // Limit to 100 for performance
                              .map((key) => {
                                const value = translations[key] || '';
                                const isMissing = key in missingTranslations;
                                const isChanged = originalTranslations[key] !== translations[key];
                                return (
                                  <div 
                                    key={key} 
                                    className={`p-4 hover:bg-muted/50 ${isMissing ? 'bg-amber-50 dark:bg-amber-900/10' : ''} ${isChanged ? 'bg-blue-50 dark:bg-blue-900/10' : ''}`}
                                  >
                                    <div className="flex items-start gap-4">
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-2">
                                          <code className="text-xs bg-muted px-2 py-1 rounded font-mono truncate max-w-[300px]">
                                            {key}
                                          </code>
                                          {isMissing && (
                                            <Badge className="bg-amber-500 text-white text-xs">Missing</Badge>
                                          )}
                                          {isChanged && (
                                            <Badge className="bg-blue-500 text-white text-xs">Modified</Badge>
                                          )}
                                        </div>
                                        {isMissing && (
                                          <p className="text-xs text-muted-foreground mb-2">
                                            EN: {missingTranslations[key]}
                                          </p>
                                        )}
                                        <Textarea
                                          value={value}
                                          onChange={(e) => updateTranslation(key, e.target.value)}
                                          className="min-h-[60px] text-sm"
                                          placeholder={isMissing ? missingTranslations[key] : 'Enter translation...'}
                                          data-testid={`translation-input-${key}`}
                                        />
                                      </div>
                                      {isMissing && (
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          onClick={() => autoTranslateKeys([key])}
                                          disabled={autoTranslating}
                                          className="mt-6"
                                        >
                                          <Sparkles className="w-4 h-4" />
                                        </Button>
                                      )}
                                    </div>
                                  </div>
                                );
                              });
                          })()}
                        </div>
                      </ScrollArea>
                    </div>
                  )}

                  {/* Save/Reset Buttons - Always show save button */}
                  <div className="flex items-center justify-between p-4 bg-muted/30 border rounded-lg">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      {translationsChanged ? (
                        <>
                          <AlertCircle className="w-5 h-5 text-blue-500" />
                          <span className="font-medium text-blue-600">You have unsaved changes</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-5 h-5 text-green-500" />
                          <span>All changes saved</span>
                        </>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline"
                        onClick={resetTranslations}
                        disabled={savingTranslations || !translationsChanged}
                        data-testid="reset-translations-btn"
                      >
                        <RotateCcw className="w-4 h-4 mr-2" />
                        Reset
                      </Button>
                      <Button 
                        onClick={saveTranslations}
                        disabled={savingTranslations || !translationsChanged}
                        className={translationsChanged ? "bg-blue-600 hover:bg-blue-700" : ""}
                        data-testid="save-translations-btn"
                      >
                        {savingTranslations ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <Save className="w-4 h-4 mr-2" />
                            Save Translations
                          </>
                        )}
                      </Button>
                      <Button 
                        onClick={reloadFrontendForTranslations}
                        disabled={reloadingFrontend}
                        variant="outline"
                        className="text-green-600 border-green-300 hover:bg-green-50"
                        data-testid="apply-translations-btn"
                        title="Apply saved translations to the live website"
                      >
                        {reloadingFrontend ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Applying...
                          </>
                        ) : (
                          <>
                            <RefreshCw className="w-4 h-4 mr-2" />
                            Apply to Live Site
                          </>
                        )}
                      </Button>
                      <Button 
                        onClick={seedDefaultSettings}
                        disabled={seedingDefaults}
                        variant="outline"
                        className="text-orange-600 border-orange-300 hover:bg-orange-50"
                        data-testid="seed-defaults-btn"
                        title="Restore default email templates after deployment"
                      >
                        {seedingDefaults ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Restoring...
                          </>
                        ) : (
                          <>
                            <Database className="w-4 h-4 mr-2" />
                            Restore Email Templates
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Languages Overview Card */}
              <Card>
                <CardHeader>
                  <CardTitle>All Languages Overview</CardTitle>
                  <CardDescription>Completion status for each language</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {translationsLanguages.map(lang => (
                      <div 
                        key={lang.code}
                        className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                          selectedTranslationLang === lang.code ? 'border-primary bg-primary/5' : 'border-border'
                        }`}
                        onClick={async () => {
                          setSelectedTranslationLang(lang.code);
                          setLoadingTranslations(true);
                          await loadLanguageTranslations(lang.code);
                          setLoadingTranslations(false);
                        }}
                      >
                        <div className="text-center">
                          <p className="font-semibold">{lang.name}</p>
                          <p className="text-xs text-muted-foreground uppercase mb-2">{lang.code}</p>
                          <div className="w-full bg-muted rounded-full h-2 mb-2">
                            <div 
                              className={`h-2 rounded-full ${
                                lang.completion === 100 ? 'bg-green-500' : 
                                lang.completion > 80 ? 'bg-blue-500' : 
                                lang.completion > 50 ? 'bg-amber-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${lang.completion}%` }}
                            />
                          </div>
                          <p className="text-sm font-medium">{lang.completion}%</p>
                          {lang.missing_keys > 0 && (
                            <p className="text-xs text-amber-600">{lang.missing_keys} missing</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          {/* Email Templates Tab */}
          <TabsContent value="templates">
            <Card>
              <CardHeader>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Mail className="w-5 h-5" />
                      Email Templates
                    </CardTitle>
                    <CardDescription>
                      Edit all email templates with HTML support. Add links, images, and use placeholders.
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Language:</span>
                    <Select value={emailTemplatesLang} onValueChange={setEmailTemplatesLang}>
                      <SelectTrigger className="w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {['en', 'nl', 'de', 'fr', 'es', 'tr', 'it', 'pl', 'no', 'sv', 'da'].map(lang => (
                          <SelectItem key={lang} value={lang}>{lang.toUpperCase()}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Placeholder Reference */}
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-2 flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    Available Placeholders
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {[
                      '{guest_name}', '{hotel_name}', '{check_in}', '{check_out}', 
                      '{booking_id}', '{total_price}', '{room_type}', '{voucher_url}',
                      '{support_email}', '{website_url}'
                    ].map(placeholder => (
                      <Badge 
                        key={placeholder} 
                        variant="secondary" 
                        className="cursor-pointer hover:bg-blue-100 font-mono text-xs"
                        onClick={() => {
                          navigator.clipboard.writeText(placeholder);
                          toast.success(`Copied: ${placeholder}`);
                        }}
                      >
                        {placeholder}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">Click to copy placeholder</p>
                </div>

                {/* After Sale Templates */}
                <div className="space-y-4">
                  <h4 className="font-medium flex items-center gap-2 border-b pb-2">
                    <AlertCircle className="w-4 h-4 text-amber-500" />
                    After-Sale Email Templates (Failed Payments)
                  </h4>
                  
                  {[
                    { key: 'no_payment', label: 'No Payment Received', icon: '💳' },
                    { key: 'stop_payment', label: 'Payment Stopped/Failed', icon: '🛑' },
                    { key: 'not_interested', label: 'Follow-up / Not Interested', icon: '📧' },
                    { key: 'new_offers', label: 'New Offers / Re-engagement', icon: '🎁' }
                  ].map(template => (
                    <div key={template.key} className="space-y-2 p-4 border rounded-lg">
                      <div className="flex items-center justify-between">
                        <Label className="flex items-center gap-2">
                          <span>{template.icon}</span>
                          {template.label}
                        </Label>
                        <div className="flex gap-1">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setLinkDialogTarget(template.key);
                              setShowLinkDialog(true);
                              setLinkUrl('');
                              setLinkText('');
                            }}
                          >
                            <ExternalLink className="w-3 h-3 mr-1" />
                            Add Link
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              openImagePicker((imagePath) => {
                                const imgTag = `<img src="${imagePath}" alt="" style="max-width:100%;margin:10px 0;" />`;
                                setAfterSaleTemplates(prev => ({
                                  ...prev,
                                  [template.key]: (prev[template.key] || '') + '\n' + imgTag
                                }));
                                toast.success('Image added to template');
                              });
                            }}
                          >
                            <ImageIcon className="w-3 h-3 mr-1" />
                            Add Media
                          </Button>
                        </div>
                      </div>
                      <Textarea
                        value={afterSaleTemplates[template.key] || ''}
                        onChange={(e) => setAfterSaleTemplates(prev => ({ ...prev, [template.key]: e.target.value }))}
                        placeholder={`HTML content for ${template.label} email...\n\nExample:\n<p>Dear {guest_name},</p>\n<p>👉 <a href="https://...">Complete your booking</a></p>`}
                        className="min-h-[150px] font-mono text-sm"
                      />
                    </div>
                  ))}
                  
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={afterSaleTemplates.auto_send}
                        onCheckedChange={(checked) => setAfterSaleTemplates(prev => ({ ...prev, auto_send: checked }))}
                      />
                      <Label>Auto-send after-sale emails</Label>
                    </div>
                    <Button
                      onClick={async () => {
                        setSavingAfterSaleTemplates(true);
                        try {
                          await axios.put(`${API}/admin/aftersale/templates`, afterSaleTemplates, {
                            headers: { Authorization: `Bearer ${adminToken}` }
                          });
                          toast.success('Templates saved!');
                        } catch (error) {
                          toast.error('Failed to save templates');
                        } finally {
                          setSavingAfterSaleTemplates(false);
                        }
                      }}
                      disabled={savingAfterSaleTemplates}
                    >
                      {savingAfterSaleTemplates ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                      Save Templates
                    </Button>
                  </div>
                </div>
                
                {/* Welcome Email Template */}
                <div className="space-y-4 pt-6 border-t">
                  <h4 className="font-medium flex items-center gap-2 border-b pb-2">
                    <UserPlus className="w-4 h-4 text-green-500" />
                    Welcome Email Template (New User Import)
                  </h4>
                  
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <h5 className="font-medium text-green-700 dark:text-green-300 mb-2 flex items-center gap-2">
                      <Info className="w-4 h-4" />
                      Available Placeholders for Welcome Email
                    </h5>
                    <div className="flex flex-wrap gap-2">
                      {[
                        '{user_name}', '{user_email}', '{temp_password}', 
                        '{login_url}', '{site_url}', '{support_email}'
                      ].map(placeholder => (
                        <Badge 
                          key={placeholder} 
                          variant="secondary" 
                          className="cursor-pointer hover:bg-green-100 font-mono text-xs"
                          onClick={() => {
                            navigator.clipboard.writeText(placeholder);
                            toast.success(`Copied: ${placeholder}`);
                          }}
                        >
                          {placeholder}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">Click to copy placeholder</p>
                  </div>
                  
                  <div className="space-y-4 p-4 border rounded-lg">
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2">
                        📧 Email Subject
                      </Label>
                      <Input
                        value={welcomeEmailTemplate.subject || ''}
                        onChange={(e) => setWelcomeEmailTemplate(prev => ({ ...prev, subject: e.target.value }))}
                        placeholder="Welcome to Freestays - Your Account is Ready"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="flex items-center gap-2">
                          📝 Email Body (HTML)
                        </Label>
                        <div className="flex gap-1">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setLinkDialogTarget('welcome_body');
                              setShowLinkDialog(true);
                              setLinkUrl('');
                              setLinkText('');
                            }}
                          >
                            <ExternalLink className="w-3 h-3 mr-1" />
                            Add Link
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              openImagePicker((imagePath) => {
                                const imgTag = `<img src="${imagePath}" alt="" style="max-width:100%;margin:10px 0;" />`;
                                setWelcomeEmailTemplate(prev => ({
                                  ...prev,
                                  body: (prev.body || '') + '\n' + imgTag
                                }));
                                toast.success('Image added to template');
                              });
                            }}
                          >
                            <ImageIcon className="w-3 h-3 mr-1" />
                            Add Media
                          </Button>
                        </div>
                      </div>
                      <Textarea
                        value={welcomeEmailTemplate.body || ''}
                        onChange={(e) => setWelcomeEmailTemplate(prev => ({ ...prev, body: e.target.value }))}
                        placeholder={`HTML content for welcome email...

Example:
<p>Hi {user_name},</p>
<p>Your Freestays account has been created!</p>
<p><strong>Email:</strong> {user_email}</p>
<p><strong>Temporary Password:</strong> {temp_password}</p>
<p>⚠️ Please change your password after your first login.</p>
<p>👉 <a href="{login_url}">Login to Freestays</a></p>`}
                        className="min-h-[200px] font-mono text-sm"
                      />
                    </div>
                    
                    <div className="flex items-center justify-between pt-4 border-t">
                      <Button
                        variant="outline"
                        onClick={async () => {
                          try {
                            const response = await axios.post(`${API}/admin/users/send-welcome-emails`, 
                              { 
                                users: [{name: 'Test User', email: 'test@example.com', temp_password: 'TestPass123'}],
                                preview_only: true,
                                preview_email: 'info@freestays.eu'
                              },
                              { headers: { Authorization: `Bearer ${adminToken}` }}
                            );
                            if (response.data.success) {
                              toast.success('Preview email sent to info@freestays.eu');
                            }
                          } catch (error) {
                            toast.error('Failed to send preview');
                          }
                        }}
                      >
                        <Mail className="w-4 h-4 mr-2" />
                        Send Test to info@freestays.eu
                      </Button>
                      
                      <Button
                        onClick={async () => {
                          setSavingWelcomeTemplate(true);
                          try {
                            await axios.put(`${API}/admin/email-templates/welcome?lang=${emailTemplatesLang}`, welcomeEmailTemplate, {
                              headers: { Authorization: `Bearer ${adminToken}` }
                            });
                            toast.success('Welcome email template saved!');
                          } catch (error) {
                            toast.error('Failed to save template');
                          } finally {
                            setSavingWelcomeTemplate(false);
                          }
                        }}
                        disabled={savingWelcomeTemplate}
                      >
                        {savingWelcomeTemplate ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                        Save Welcome Template
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Add Link Dialog */}
          {showLinkDialog && (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
              <Card className="w-full max-w-md">
                <CardHeader>
                  <CardTitle>Add Link</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Link Text (what users will see)</Label>
                    <Input
                      value={linkText}
                      onChange={(e) => setLinkText(e.target.value)}
                      placeholder="e.g., Complete your booking"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>URL</Label>
                    <Input
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowLinkDialog(false)}>Cancel</Button>
                    <Button
                      onClick={() => {
                        if (linkText && linkUrl && linkDialogTarget) {
                          const linkHtml = `<a href="${linkUrl}" style="color:#0066cc;text-decoration:underline;">${linkText}</a>`;
                          if (linkDialogTarget === 'welcome_body') {
                            setWelcomeEmailTemplate(prev => ({
                              ...prev,
                              body: (prev.body || '') + '\n👉 ' + linkHtml
                            }));
                          } else {
                            setAfterSaleTemplates(prev => ({
                              ...prev,
                              [linkDialogTarget]: (prev[linkDialogTarget] || '') + '\n👉 ' + linkHtml
                            }));
                          }
                          toast.success('Link added!');
                          setShowLinkDialog(false);
                        } else {
                          toast.error('Please fill in both fields');
                        }
                      }}
                    >
                      Insert Link
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          
          {/* Warmup Popup Tab */}
          <TabsContent value="popup">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gift className="w-5 h-5" />
                  Warmup Popup Settings
                </CardTitle>
                <CardDescription>
                  Configure the welcome popup shown to visitors on first visit. This popup pre-caches hotel searches for faster results.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <CMSPopupSettings apiUrl={BACKEND_URL} adminToken={adminToken} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        
        {/* Global Media Picker Dialog - accessible from any tab */}
        <Dialog open={showAfterSaleMediaPicker} onOpenChange={setShowAfterSaleMediaPicker}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Select Image from Media Library</DialogTitle>
              <DialogDescription>Choose an image to use</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {/* Folder Selection */}
              <div className="flex gap-2 flex-wrap">
                <Button 
                  variant={selectedMediaFolder === '' ? 'default' : 'outline'} 
                  size="sm"
                  onClick={() => { setSelectedMediaFolder(''); loadMediaImages(''); }}
                >
                  Root
                </Button>
                {mediaFolders.map(folder => (
                  <Button 
                    key={folder.name}
                    variant={selectedMediaFolder === folder.name ? 'default' : 'outline'} 
                    size="sm"
                    onClick={() => { setSelectedMediaFolder(folder.name); loadMediaImages(folder.name); }}
                  >
                    {folder.name} ({folder.image_count})
                  </Button>
                ))}
              </div>
              
              {/* Image Grid */}
              <div className="grid grid-cols-4 gap-4">
                {mediaImages.map(image => (
                  <div 
                    key={image.name}
                    className="border rounded-lg p-2 cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors"
                    onClick={() => {
                      if (afterSaleMediaTarget) {
                        const imageUrl = `${BACKEND_URL}${image.path}`;
                        
                        // Handle banner image - set URL to bannerForm
                        if (afterSaleMediaTarget === 'banner_image') {
                          setBannerForm(prev => ({ ...prev, image_url: imageUrl }));
                          setShowAfterSaleMediaPicker(false);
                          setAfterSaleMediaTarget(null);
                          toast.success('Banner image selected');
                          return;
                        }
                        
                        // For email templates, insert HTML
                        const imgHtml = `<img src="${imageUrl}" alt="" style="max-width:100%;margin:10px 0;" />`;
                        setAfterSaleTemplates(prev => ({
                          ...prev,
                          [afterSaleMediaTarget]: (prev[afterSaleMediaTarget] || '') + imgHtml
                        }));
                        setShowAfterSaleMediaPicker(false);
                        setAfterSaleMediaTarget(null);
                        toast.success('Image added');
                      }
                    }}
                  >
                    <img 
                      src={`${BACKEND_URL}${image.path}`}
                      alt={image.name}
                      className="w-full h-24 object-cover rounded"
                    />
                    <p className="text-xs mt-1 truncate">{image.name}</p>
                  </div>
                ))}
                {mediaImages.length === 0 && (
                  <p className="col-span-4 text-center text-muted-foreground py-8">No images in this folder. Upload images in Media Library first.</p>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
        
        {/* Generic Media Picker Dialog (for News, etc.) */}
        <Dialog open={showMediaPicker} onOpenChange={setShowMediaPicker}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Select Image from Media Library</DialogTitle>
              <DialogDescription>Choose an image for your content</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {/* Folder Selection */}
              <div className="flex gap-2 flex-wrap">
                <Button 
                  variant={selectedMediaFolder === '' ? 'default' : 'outline'} 
                  size="sm"
                  onClick={() => { setSelectedMediaFolder(''); loadMediaImages(''); }}
                >
                  Root
                </Button>
                {mediaFolders.map(folder => (
                  <Button 
                    key={folder.name}
                    variant={selectedMediaFolder === folder.name ? 'default' : 'outline'} 
                    size="sm"
                    onClick={() => { setSelectedMediaFolder(folder.name); loadMediaImages(folder.name); }}
                  >
                    {folder.name} ({folder.image_count})
                  </Button>
                ))}
              </div>
              
              {/* Image Grid */}
              <div className="grid grid-cols-4 gap-4 max-h-96 overflow-y-auto">
                {mediaImages.map(image => (
                  <div 
                    key={image.name}
                    className="border rounded-lg p-2 cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors"
                    onClick={() => {
                      const imageUrl = `${BACKEND_URL}${image.path}`;
                      if (mediaPickerCallback) {
                        mediaPickerCallback(imageUrl);
                      }
                      setShowMediaPicker(false);
                      setMediaPickerCallback(null);
                      toast.success('Image selected');
                    }}
                  >
                    <img 
                      src={`${BACKEND_URL}${image.path}`}
                      alt={image.name}
                      className="w-full h-24 object-cover rounded"
                    />
                    <p className="text-xs mt-1 truncate">{image.name}</p>
                  </div>
                ))}
                {mediaImages.length === 0 && (
                  <p className="col-span-4 text-center text-muted-foreground py-8">
                    No images in this folder. Upload images in Media Library first.
                  </p>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
        
        </div>
      </main>
    </div>
  );
};

export default AdminDashboardPage;
