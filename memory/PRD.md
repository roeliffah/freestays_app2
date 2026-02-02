# FreeStays - Hotel Booking Platform PRD

## Original Problem Statement
Build a commission-free hotel booking platform that integrates with Sunhotels API for hotel searches and bookings. The app should provide hotel search with proper destination IDs, pricing calculations with markup and discounts, and a full booking flow.

## Brand Identity
- **Concept**: Revolutionary commission-free hotel booking platform
- **Positioning**: "This Is Not A Deal. This Is A New Way Of Traveling."
- **Target Audience**: Fast online bookers, conscious travelers, young explorers, experienced bon vivants
- **Color Theme**: Primary Blue (#2563eb), White accents, Gradient backgrounds
- **Button Style**: Rounded-full (pill shape), Blue primary, White outline secondary

## Architecture
- **Frontend**: React + Tailwind CSS + Shadcn/UI + i18next (multi-language)
- **Backend**: FastAPI (Python)
- **Database**: MongoDB (for user data, settings, bookings, favorites, testimonials, referrals)
- **External APIs**: Sunhotels XML API v15, Stripe (payments), SMTP (emails)

## Key Features

### Implemented ✅

1. **UI/UX Overhaul - FreeStays Blue Theme** ✅ NEW (Jan 2026)
   - Consistent blue theme across all pages
   - Homepage block reordering:
     - Block 2: Last Minute (moved up)
     - Block 3: FreeStays Concept - HIDDEN (on About page)
     - Block 4: Complete Your Trip - HIDDEN
     - Block 7: Limited Time Pass - Clean design (no blue banner)
     - Block 8: Write Review (moved up)
     - Block 9: Testimonials (moved down)
     - Block 9+10: Hotel Brands + Manifesto combined
   - New Manifesto Banner with inspirational messaging
   - Valentine Banner on Last Minute page
   - Compact Search Bar on all pages except homepage
   - Scroll-to-top on route change
   - New components:
     - `/app/frontend/src/components/CompactSearchBar.jsx`
     - `/app/frontend/src/components/ManifestoBanner.jsx`
     - `/app/frontend/src/components/ValentineBanner.jsx`
   - Blue theme utility classes in App.css

2. **Multi-Language Support** ✅ COMPLETE (Jan 2026)
   - 11 languages: English, Dutch, German, French, Spanish, Turkish, Italian, Polish, Norwegian, Swedish, Danish
   - Language selector in header (flag + code dropdown)
   - Mobile language selector in hamburger menu (2-column grid)
   - Auto-detects browser language preference
   - Saves language preference to localStorage
   - **ALL pages fully translated:**
     - Header & Navigation
     - Hero Section & Search Card
     - Footer
     - Testimonials Section
     - Search Results (filters, sort, no results)
     - Hotel Detail (amenities, rooms, booking sidebar)
     - Booking Page (guest details, price summary)
     - User Dashboard (tabs, welcome, stats)
     - Last Minute Deals page
     - About / How It Works page
   - Admin panel remains in English

2. **Background Price Drop Scheduler** ✅ COMPLETE (Jan 2026)
   - APScheduler integrated with FastAPI
   - Daily price check at 6 AM UTC
   - Checks all favorited hotels for price drops
   - Configurable minimum drop percentage in admin
   - Sends email notifications for price drops

3. **Page Content Reference Files** ✅ NEW (Jan 2026)
   - Created `/app/frontend/src/pages/` with content reference files
   - README.md with page line number guide
   - HomePage.content.js, Footer.content.js, Header.content.js, Testimonials.content.js
   - Easy content editing without breaking code structure

4. **"How It Works" 4-Tab Section & Page** ✅ NEW (Jan 2026)
   - Redesigned "How It Works" section with 4-tab interactive layout
   - Tabs: Discover, Activate Pass, Save Big, Book & Enjoy
   - Each tab has detailed content explaining the FreeStays concept
   - 3 Comparison Cards: Other Platforms vs FreeStays vs Your Savings
   - Section visible on homepage
   - Dedicated `/how-it-works` page with same tabbed content
   - New `HowItWorksPage.jsx` component in `/app/frontend/src/pages/`
   - Breadcrumbs navigation on dedicated page
   - CTA section with "Search Hotels" and "Get Started Free" buttons
   - Translations added to all 11 language files (da, de, en, es, fr, it, nl, no, pl, sv, tr)
   - New translation keys: pageTitle, subtitle, intro1, intro2, exploreTitle, exploreSubtitle, ctaTitle, ctaSubtitle

5. **Breadcrumbs Navigation** ✅ NEW (Jan 2026)
   - Added breadcrumbs component to major pages
   - Displays "Home > Current Page" navigation
   - Added to: Search, Hotel Detail, Booking, Dashboard, Admin, How It Works
   - "home" translation added to all 11 language files

6. **Popular Destinations Admin & Frontend** ✅ NEW (Jan 2026)
   - Created admin tab "Destinations" to manage popular destinations
   - Admin can: add/edit/delete destinations, upload images, set destination IDs
   - Admin can set number of destinations to display (2-8)
   - Frontend fetches destinations from API dynamically
   - Destinations link correctly to search page with proper `destinationId` parameter
   - Default destinations: Santorini, Barcelona, Vienna, Amalfi
   - Translations added to all 11 languages (frontend & admin)
   - Backend API endpoints: GET/PUT `/api/destinations`, `/api/admin/destinations`

7. **Admin Testimonial Approval Workflow** ✅ (Jan 2026)
   - New "Testimonials" tab in Admin Panel
   - View pending/approved/rejected testimonials
   - Approve/Reject buttons with one-click actions
   - Only approved testimonials show on homepage

2. **Referral Program** ✅ NEW (Jan 2026)
   - Each user gets unique referral code (e.g., "FS6881CEA0")
   - €15 discount for new users who use a referral code
   - Discount amount editable in Admin Panel
   - Referral stats in admin: total referrals, pending, used, total discounts
   - Top referrers leaderboard
   - "Refer Friends & Earn" card in user dashboard
   - WhatsApp share integration

3. **Email Notifications for Price Drops** ✅ NEW (Jan 2026)
   - Settings for daily price drop checks
   - Branded email template for price drop alerts
   - Configurable minimum drop percentage

4. **Favorite Hotels Feature** ✅ (Jan 2026)
   - Heart icon on all hotel cards to save favorites
   - New Favorites tab in user dashboard
   - Backend API endpoints: POST/DELETE/GET `/api/favorites`

5. **Testimonials Section** ✅ (Jan 2026)
   - Beautiful testimonials section on homepage
   - 4 sample testimonials with ratings and hotel names
   - Stats bar showing: 4.9 rating, 15K+ guests, €2.5M saved, 98% recommend

6. **User Booking Management Enhancements** ✅ (Jan 2026)
   - Dashboard with My Bookings, Favorites, My Pass tabs
   - Booking cancel functionality
   - Social sharing for bookings (WhatsApp, Facebook, Twitter)

7. **Authentication Enhancement** ✅ (Jan 2026)
   - Email verification for new accounts
   - **Email Verification Enforcement** ✅ NEW (Jan 21, 2026)
     - Unverified users (email_verified=False) blocked from login with 403 error
     - Error UI in login dialog shows "Email Not Verified" message
     - "Resend Verification Email" button with success feedback
     - Legacy users (without email_verified field) treated as verified
     - Resend verification endpoint prevents email enumeration
   - Password reset / Forgot password functionality
   - Branded email templates with logo

8. **User Profile & Personal Data** ✅ NEW (Jan 2026)
   - "Personal Data" tab in user dashboard
   - Fields: first name, last name, phone, birth date, gender, address, city, postal code, country
   - Profile data saved to MongoDB users collection
   - Checkout page pre-fills with user's saved profile data
   - All fields with multilingual translations (11 languages)

9. **Booking Confirmation Popup** ✅ NEW (Jan 2026)
   - Confirmation dialog before proceeding to checkout on hotel detail page
   - Shows room selection, total price, and FreeStays Pass discount info
   - "Agree & Continue to Checkout" button
   - Multilingual translations for all text

10. **Company Logo Integration** ✅ (Dec 2025)
   - Logo throughout the application

11. **Destination Search via Sunhotels API**
   - Uses `GetDestinations` API to find destinations by name

12. **Admin Panel** (`/admin`)
    - Login: `rob.ozinga@freestays.eu` / `Barneveld2026!@`
    - Sunhotels Live/Test mode switch
    - Stripe Payment Settings (live/test keys)
    - Email Settings (SMTP configuration)

13. **Children Search with Age Selection**
    - GuestSelector component with popup for children ages (0-17)

14. **Email Notification System**
    - EmailService class with branded HTML templates
    - SMTP Configuration: smtp.strato.de, port 587
    - From: booking@freestays.eu
   - Auto-send after successful payment
   - Test email and resend functionality

9. **Pricing Calculation**
   - 16% markup on nett Sunhotels price
   - 21% VAT on markup only
   - 15% discount for FreeStays Pass holders
   - €15 booking fee (waived with pass)
   - Custom +22 day cancellation policy

10. **Booking Flow**
    - PreBookV3 API to secure prices
    - BookV3 API triggered after payment
    - Payment-first rule via Stripe webhooks

11. **Comprehensive Admin CMS** ✅ NEW (Jan 2026)
    - **Separate admin portal at `/cms/*` routes**
    - **Authentication**: Dedicated JWT-based auth for CMS admins
    - **Role-Based Access Control**: super_admin, support, finance, read_only
    - **Dashboard**: Real-time stats (users, passes, revenue, bookings) + charts
    - **User Management**: List, search, filter, view details, suspend/reactivate, GDPR export
    - **Pass Management**: List all passes, activate, deactivate, extend with audit trail
    - **Payment Management**: List payments, process refunds via Stripe, export CSV
    - **Reports**: Analytics with Users, Revenue, Bookings reports + charts (Recharts)
    - **Audit Logs**: Track all admin actions with filters and CSV export
    - **Admin User Management**: Create/edit/delete CMS admin accounts
    - **Light/Dark Mode Toggle**: Theme preference persisted in localStorage
    - **Email Notifications**: Auto-send to `administration@freestays.eu` for:
      - User suspended/reactivated
      - Pass activated/deactivated/extended
      - Payment refunds processed
      - Admin users created/updated/deleted
    - **CMS Credentials**: `rob.ozinga@freestays.eu` / `Barneveld2026!@`
    - **Backend**: `/app/backend/cms/` modular architecture (routes.py, models.py)
    - **Frontend**: `/app/frontend/src/cms/` with 15 React components
    - **Test Coverage**: 31 backend API tests (100% pass rate)

12. **CMS Phase 2 Features** ✅ NEW (Jan 2026)
    - **Two-Factor Authentication (2FA)**:
      - TOTP-based authentication (Google Authenticator compatible)
      - QR code generation for easy setup
      - Backup codes for account recovery
      - Enable/disable per admin account
    - **Fraud Detection Rules**:
      - Configurable rule types: rapid_pass_usage, invalid_pass_attempts, multiple_refunds, etc.
      - Severity levels: low, medium, high, critical
      - Customizable thresholds and time windows
      - Auto-suspend users on fraud triggers
      - Admin notification on rule triggers
    - **Alerts System**:
      - Real-time fraud alerts with severity levels
      - Alert workflow: new → acknowledged → resolved/dismissed
      - Filter by status, severity, type
    - **Advanced Analytics**:
      - Revenue trend with period comparison and growth %
      - User growth and pass conversion rates
      - Pass performance and expiration tracking
      - Booking funnel analysis (search → prebook → complete)
    - **Enhanced Pass Validation**:
      - Comprehensive validation with fraud checking
      - Validation logging for audit trail
      - IP tracking and user agent logging
      - Integration with fraud detection rules
    - **Automated Daily Summary Report** ✅ NEW:
      - Sent daily at 7:00 AM UTC to `administration@freestays.eu`
      - Includes: new users, revenue, bookings, fraud alerts, expiring passes
      - Week-over-week growth comparison
      - Manual trigger available via "Send Now" button on dashboard
      - API: `GET /api/cms/reports/daily-summary`, `POST /api/cms/reports/send-daily-summary`

13. **Affiliate Partner Integration** ✅ (Jan 2026)
    - Viator (Tours), DiscoverCars (Car Rental), Kiwi.com (Flights)
    - Admin controls for enabling/disabling each partner
    - Dedicated pages with embedded widgets
    - Homepage banner for affiliate services
    - Translations for all 11 languages

14. **Hotel Search Performance Caching** ✅ NEW (Jan 2026)
    - In-memory cache for hotel search results
    - 3-minute TTL (180 seconds) - balances freshness with performance
    - Cache key based on: destination_id, check_in, check_out, adults, children, rooms
    - First search: ~500-600ms (API call to Sunhotels)
    - Cached search: ~50-70ms (10x faster)
    - Admin cache stats endpoint: `GET /api/admin/cache/stats`
    - Admin cache clear endpoint: `POST /api/admin/cache/clear`
    - Max 100 cached searches (with automatic LRU eviction)

15. **Geo-Based Hotel Pre-Caching** ✅ NEW (Jan 2026)
    - Integrated with Welcome Popup warmup flow
    - When visitor lands on site, popup triggers `/api/warmup/geo`
    - Detects visitor's country (via Cloudflare headers or X-Country-Code)
    - Background task pre-caches hotel searches for top 2 cities in visitor's country
    - 16 countries supported: NL, DE, BE, FR, GB, ES, IT, PT, AT, CH, PL, SE, NO, DK, US, TR
    - Each country has 3 popular cities with Sunhotels destination IDs
    - Pre-cache uses dates 1-5 days from now (4-night stay, 2 adults, 1 room)
    - When user searches a pre-cached city → instant results (~50-70ms vs ~600ms)
    - Response includes `precached: true` flag when served from warmup cache

16. **Scheduled Cache Warming** ✅ NEW (Jan 2026)
    - Automatic cache warming runs every 30 minutes
    - Pre-caches top 10 global destinations: Amsterdam, Paris, Barcelona, Rome, London, Berlin, Vienna, Prague, Lisbon, Madrid
    - Multiple date ranges cached per destination: 1-3, 1-5, 3-5, 5-7, 7-9 days from now
    - ~50 search combinations cached per warming cycle
    - Admin can manually trigger: `POST /api/admin/cache/warm`
    - Benefits:
      - Popular destinations always have instant results
      - Cache stays hot even after TTL expires
      - Runs in background, doesn't affect user experience

17. **Search Results Pagination** ✅ NEW (Jan 2026)
    - 12 hotels per page (configurable via HOTELS_PER_PAGE constant)
    - Shows "Showing X-Y of Z hotels" at bottom
    - Page number buttons with Previous/Next navigation
    - First/Last page jump buttons
    - Auto-resets to page 1 when filters change
    - Reduces initial page load by only rendering 12 hotel cards instead of all

18. **Admin Panel Left Sidebar** ✅ NEW (Jan 2026)
    - Replaced top tab navigation with left sidebar (like CMS)
    - Collapsible sidebar (toggle with chevron button)
    - Mobile-responsive with hamburger menu
    - 23 navigation items with icons:
      - Overview, Settings, After Sale, Destinations, Price Compare
      - Last Minute, Nearby Hotels, Pass Codes, Referrals, Referral Tiers
      - Testimonials, Surveys & Feedback, Newsletter, Contact Page
      - Bookings, Users, Email Forwarding, Check-in Reminders
      - PWA Analytics, Transfers, Partners, Translations, Warmup Popup
    - Logout button at bottom of sidebar
    - Admin email and role badge displayed

19. **Airport Transfer Display Rules** ✅ NEW (Jan 2026)
    - Transfer section moved AFTER room availability cards (was before)
    - Transfer section only shows if transfers are available (not shown if no transfers)
    - Added "Transfer Available" button in each room card (under meal plan)
      - Shows car icon in circle with (i) info popup
      - Popup text: "Book also your Airport Transfer at checkout!"
    - Button only appears when transfers are available for the hotel
    - Translations added to all 11 language files:
      - `transfer.available`: Transfer Available
      - `transfer.bookAtCheckout`: Book also your Airport Transfer at checkout!

20. **Google Maps Integration** ✅ NEW (Jan 2026)
    - Interactive Google Map in hotel detail page sidebar
    - Shows hotel location with marker
    - Uses Google Maps JavaScript API
    - Requires user-provided API key (configured in Google Cloud Console)
    - Key restrictions: HTTP referrers (travelar.eu/*, *.preview.emergentagent.com/*)
    - Map loads only when hotel has valid coordinates (latitude/longitude)

21. **Admin Bookings Management** ✅ NEW (Jan 2026)
    - Enhanced Bookings tab in Admin Panel (`/admin/dashboard`)
    - Features:
      - Search bookings by hotel name, guest name, email, or booking ID
      - Filter by status (pending_payment, confirmed, cancelled, completed, refunded, no_show)
      - Color-coded cards: green (confirmed), amber (pending_payment), red (cancelled), etc.
      - Status change dropdown per booking (instant update via API)
      - Resend Email button
      - Sunhotels Sync button (fetch confirmation + voucher from Sunhotels)
      - Send Voucher button (with "Resend" if already sent)
      - Payment Reminder button (only for pending_payment bookings)
      - Delete button with confirmation dialog (archives to deleted_bookings collection)
    - API Endpoints:
      - `GET /api/admin/bookings` - List all bookings with pagination
      - `PUT /api/admin/bookings/{id}/status` - Update booking status
      - `DELETE /api/admin/bookings/{id}` - Delete and archive booking
      - `POST /api/admin/bookings/{id}/send-payment-reminder` - Send payment failure email
    - All data-testid attributes implemented for automated testing
    - Tests: 18 backend API tests + 7 frontend UI tests (100% pass rate)

22. **PWA VAPID Keys Setup** ✅ NEW (Jan 2026)
    - Generated VAPID keys using py-vapid for web push notifications
    - Keys stored in backend/.env: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_MAILTO
    - Service worker configured for push notification handling
    - Backend implementation for triggering notifications: TODO (keys ready)

23. **Country-Aware "View All" Destinations** ✅ NEW (Jan 2026)
    - Homepage destinations section "View all" link is now country-aware
    - Backend geolocation endpoint: `GET /api/geolocation`
      - Uses ip-api.com (server-side proxy to avoid CORS)
      - Returns visitor's country name and code
    - Frontend detects visitor's country on page load
    - Searches Sunhotels destinations for matching country
    - If country found (e.g., Netherlands, Spain, Italy):
      - "View all" links to `/search?destination=Netherlands&destinationId=122&...`
    - If country not found (e.g., USA - not in Sunhotels as country):
      - Graceful fallback to `/search` without parameters
    - Country name mapping for common variations:
      - "United States" → searches "USA"
      - "United Kingdom" → searches "England"
    - Files: `App.js` (HomePage component), `server.py` (geolocation endpoint)

24. **Frontend Refactoring - Admin Panel** ✅ NEW (Jan 2026)
    - **MAJOR**: Extracted AdminDashboardPage from monolithic App.js
    - Created `/app/frontend/src/admin/` module with:
      - `AdminDashboardPage.jsx` (9,712 lines) - Full admin dashboard
      - `AdminContext.jsx` - Shared utilities and helpers
      - `index.js` - Central exports
    - **App.js reduced from 20,239 lines to 10,623 lines (47% reduction!)**
    - All 28 admin tabs preserved and working:
      - Overview, Settings, After Sale, Destinations, Price Compare
      - Last Minute, Nearby Hotels, Pass Codes, Referrals, Referral Tiers
      - Testimonials, Surveys & Feedback, Newsletter, Contact Page
      - Bookings, Users, Email Forwarding, Check-in Reminders
      - Email Templates, PWA Analytics, Transfers, Partners
      - Partner Pages, Media Library, Translations, Warmup Popup
    - Admin login and all features verified working
    - Safe extraction approach: no logic changes, pure code organization

25. **News/Blog System** ✅ NEW (Jan 2026)
    - Complete blog/news management system with admin panel
    
    **Frontend Public Pages:**
    - `/news` - News listing page with:
      - Featured image, category badge, title, author, date, excerpt
      - Category filtering via sidebar
      - Pagination
      - "About FreeStays" widget
      - "Recent News" sidebar with thumbnails
    - `/news/:slug` - Single article page with:
      - Full article content (HTML supported)
      - Featured image, category, tags
      - Social share buttons (Facebook, Twitter, LinkedIn, Copy)
      - Related articles section
      - Breadcrumb navigation
    - "News" link added to header navigation (desktop + mobile)
    - Multi-language support (11 languages)
    - SEO meta tags via react-helmet-async
    
    **Admin Panel - "News" Tab:**
    - Posts list with search, status filter, category filter
    - Post editor with:
      - Language tabs (11 languages) with flag indicators
      - Title, Content (HTML), Excerpt fields
      - Status (Draft/Published)
      - Category dropdown with color indicators
      - Tags management
      - Featured image (with Media Library integration)
      - SEO section (title, description, indexing toggle)
    - Categories management:
      - CRUD operations
      - Color picker for badges
      - Multi-language translations
      - Post count display
    
    **Pre-configured Categories (9):**
    - Beach hotels (cyan)
    - Culinary Tours (orange)
    - Wintersport (sky blue)
    - Adventure Travel (green)
    - Sea Travel (teal)
    - Hosted Tour (navy)
    - City trips (purple)
    - Hotels (blue)
    - Travel Trips (amber)
    
    **Backend API Endpoints:**
    - `GET /api/news` - List published posts (paginated, with lang parameter)
    - `GET /api/news/:slug` - Get single post by slug
    - `GET /api/news/categories` - List all categories
    - `GET /api/admin/news` - Admin: List all posts
    - `GET /api/admin/news/:id` - Admin: Get post with all translations
    - `POST /api/admin/news` - Admin: Create post
    - `PUT /api/admin/news/:id` - Admin: Update post
    - `DELETE /api/admin/news/:id` - Admin: Delete post
    - `GET /api/admin/news/categories` - Admin: List categories
    - `POST /api/admin/news/categories` - Admin: Create category
    - `PUT /api/admin/news/categories/:id` - Admin: Update category
    - `DELETE /api/admin/news/categories/:id` - Admin: Delete category
    
    **Database Collections:**
    - `news_posts`: slug, status, category_id, author_id, author_name, tags, featured_image, translations, allow_indexing, created_at, updated_at
    - `news_categories`: slug, color, translations, created_at
    
    **Files Created/Modified:**
    - `/app/frontend/src/pages/NewsPage.jsx` - News list and article pages
    - `/app/frontend/src/admin/NewsManagement.jsx` - Admin news management component
    - `/app/frontend/src/admin/AdminDashboardPage.jsx` - Added News tab
    - `/app/frontend/src/App.js` - Added routes and header nav
    - `/app/frontend/src/locales/en.json` - English translations
    - `/app/frontend/src/locales/nl.json` - Dutch translations
    - `/app/backend/server.py` - News API endpoints

26. **AI Blog System** ✅ NEW (Jan 2026)
    - AI-powered travel blog that generates content daily using OpenAI
    - Uses Emergent LLM Key for OpenAI integration
    - Scheduled job runs daily at 8 AM via apscheduler
    - Posts created as drafts for admin review before publishing
    
    **Frontend Public Pages:**
    - `/blog` - Blog listing page with:
      - Featured image, category badge, title, author, date, excerpt
      - AI badge indicator ("Powered by AI")
      - Category filtering via sidebar (8 categories)
      - Pagination
      - "About Our Blog" widget
      - "Recent Posts" sidebar with thumbnails
      - "Ready to Book?" CTA card
    - `/blog/:slug` - Single article page with:
      - Full article content (HTML)
      - Featured image, category, tags
      - "AI-Powered Content" indicator
      - Social share buttons (Facebook, Twitter, LinkedIn, Copy)
      - Related articles section
      - Breadcrumb navigation
      - "Inspired to Travel?" CTA card
    - "Blog" link added to header navigation (desktop + mobile)
    - Multi-language support (11 languages)
    - SEO meta tags via react-helmet-async
    
    **Admin Panel - "AI Blog" Tab:**
    - Two sub-tabs: Settings and Posts
    
    **Settings Tab:**
    - Auto-Generate Blogs toggle
    - Schedule Time (default: 08:00 AM)
    - Max Tokens per Blog (default: 900, ~600-700 words)
    - Default Category dropdown
    - Add FreeStays Logo toggle
    - Blog Topics list (AI rotates through these)
    - Add/Remove topic buttons
    - Save Settings button
    - Generate Now button (manual trigger)
    - Last generated timestamp and count
    
    **Posts Tab:**
    - Drafts section with edit/delete actions
    - Published section with edit/view actions
    - Post editor with:
      - Language tabs (11 languages)
      - Title, Content (HTML), Excerpt fields
      - Slug field
      - Status (Draft/Published)
      - Category dropdown (8 categories)
      - Tags management
      - Featured image URL
      - Show FreeStays Logo toggle
    
    **Pre-configured Categories (8):**
    - Beach Destinations (cyan #0891b2)
    - City Travel (purple #7c3aed)
    - Budget Travel (green #16a34a)
    - Family Vacations (orange #ea580c)
    - Hotel Tips (blue #2563eb)
    - Travel Guides (amber #ca8a04)
    - Luxury Travel (pink #be185d)
    - Adventure (emerald #059669)
    
    **Pre-configured Topics (5):**
    - Beach & coastal destinations
    - City breaks & urban travel
    - Budget travel tips
    - Family vacation ideas
    - Hotel booking advice
    
    **Backend API Endpoints:**
    - `GET /api/blog` - List published posts (paginated, lang, category)
    - `GET /api/blog/categories` - List all categories
    - `GET /api/blog/:slug` - Get single post by slug
    - `GET /api/admin/blog/settings` - Admin: Get AI blog settings
    - `PUT /api/admin/blog/settings` - Admin: Update settings
    - `GET /api/admin/blog` - Admin: List all posts (draft + published)
    - `GET /api/admin/blog/:id` - Admin: Get post details
    - `PUT /api/admin/blog/:id` - Admin: Update post
    - `DELETE /api/admin/blog/:id` - Admin: Delete post
    - `POST /api/admin/blog/generate` - Admin: Manually trigger AI generation
    
    **Database Collections:**
    - `blog_settings`: enabled, schedule_time, topics, default_category, add_logo, max_tokens, last_generated, generation_count
    - `blog_posts`: slug, status, category, tags, featured_image, add_logo, ai_topic, translations, created_at, updated_at
    
    **Files Created/Modified:**
    - `/app/frontend/src/pages/BlogPage.jsx` - BlogListPage and BlogArticlePage components
    - `/app/frontend/src/admin/AIBlogManagement.jsx` - Admin AI Blog management component
    - `/app/frontend/src/admin/AdminDashboardPage.jsx` - Added AI Blog tab
    - `/app/frontend/src/App.js` - Added routes and header nav
    - All 11 locale files updated with blog translations
    - `/app/backend/server.py` - Blog API endpoints + AI generation + scheduler

### Not Yet Implemented ⏳

1. **PWA Push Notifications Backend** - Trigger logic using VAPID keys (keys ready, logic TODO)
2. **A/B Testing for Email Subject Lines** - Email variant tracking
3. **Frontend Refactoring - Phase 2** - Continue extracting remaining pages from App.js (~10,000 lines remaining)
4. **Testimonials Submission Flow** - Frontend form for customers to submit testimonials
5. **Merge /admin and /cms** - Unify the two admin systems
6. **Admin Testimonials Management UI** - Approve/deny submitted testimonials in admin panel

### Option A: Full Design Transformation 🎨

**Status:** IN PROGRESS (Phases 1-4 Complete)

**Completed Phases:**

27. **Option A Phase 1: Homepage Redesign** ✅ (Jan 2026)
    - Premium hero section with new gradient background
    - Value proposition pills
    - Bento grid for destinations

28. **Option A Phase 2: Search Page Redesign** ✅ (Jan 2026)
    - Split-view layout with dark header
    - Sticky search bar
    - Redesigned hotel cards with premium styling

29. **Option A Phase 3: Hotel Detail Page Redesign** ✅ (Jan 2026)
    - Masonry image gallery
    - Sticky booking widget
    - Redesigned room cards

30. **Option A Phase 4: Checkout Flow Redesign** ✅ (Jan 22, 2026)
    - Premium progress stepper (Room → Details → Payment)
    - Redesigned Guest Details card with icon badges
    - Premium Pass Purchase section:
      - Gradient accent bar (from-primary via-accent to-gold)
      - Crown icon in gold gradient circle
      - Pass code input with font-mono styling
      - One-Time Pass / Annual Pass / No Pass options
      - "Best Value" badge with sparkle icon on Annual Pass
    - Secure Payment card:
      - Shield icon with "Powered by Stripe" subtitle
      - Trust badges (256-bit SSL, PCI Compliant, Secure Checkout)
    - Premium "Pay Now" button with lock icon and shadow effects
    - Redesigned Summary Sidebar:
      - Hotel preview with star rating overlay
      - Booking details in grid layout
      - Price breakdown with discount highlighting
      - Savings/Referral banners with gradient backgrounds
    - Mobile-responsive layout
    - All elements tested (40/40 tests passed)

**Remaining Phases:**
- **Phase 5: Dashboard & Profile Redesign** ✅ COMPLETE (Already had premium design)
- **Phase 6: Global Branding Change** ✅ COMPLETE (Jan 22, 2026)
  - Changed all instances of "FreeStays" to "Freestays" (single capital letter)
  - Updated 51+ instances in App.js
  - Updated 14+ instances in AdminDashboardPage.jsx
  - Updated all 11 locale JSON files
  - Updated manifest.json, index.html, offline.html, sw.js
  - Updated database popup_settings and 14 other documents
  - All CSS comments updated for consistency
  - Testing: 15/15 branding tests passed

**Key Notes for Implementation:**
- ~~**IMPORTANT:** Change all "FreeStays" branding to "Freestays" (single capital letter)~~ ✅ DONE
- Dashboard already has premium styling with gradient cards
- Consistent value proposition messaging throughout

## API Credentials

### Sunhotels
- **Live**: `Freestays` / `Vision2024!@`
- **Test**: `FreestaysTEST` / `Vision2024!@`

### Admin
- `rob.ozinga@freestays.eu` / `Barneveld2026!@`

### SMTP
- Host: `smtp.strato.de`, Port: `587`
- From: `booking@freestays.eu`
- Credentials: Configure in admin panel

## Key API Endpoints

### Main App
- `GET /api/destinations/search?q={query}`
- `POST /api/hotels/search`
- `GET /api/hotels/{hotel_id}`
- `POST /api/hotels/prebook`
- `POST /api/payments/create-checkout`
- `POST /api/webhook/stripe`
- `GET/PUT /api/admin/settings`
- `POST /api/admin/email/test`
- `POST /api/admin/email/resend/{booking_id}`

### CMS API (Admin Panel)
- `POST /api/cms/auth/login` - Admin login (returns JWT)
- `GET /api/cms/auth/me` - Get current admin info
- `GET /api/cms/dashboard/stats` - Dashboard statistics
- `GET /api/cms/dashboard/charts` - Chart data (registrations, revenue, bookings)
- `GET /api/cms/users` - List users (pagination, search, filters)
- `GET /api/cms/users/{user_id}` - User details with bookings & payments
- `PATCH /api/cms/users/{user_id}` - Update user info
- `POST /api/cms/users/{user_id}/suspend` - Suspend user
- `POST /api/cms/users/{user_id}/reactivate` - Reactivate user
- `GET /api/cms/users/{user_id}/export` - GDPR data export (CSV)
- `GET /api/cms/passes` - List all passes
- `POST /api/cms/passes/{user_id}/activate` - Activate pass
- `POST /api/cms/passes/{user_id}/deactivate` - Deactivate pass
- `POST /api/cms/passes/{user_id}/extend` - Extend pass validity
- `GET /api/cms/payments` - List payments
- `POST /api/cms/payments/{payment_id}/refund` - Process Stripe refund
- `GET /api/cms/payments/export` - Export payments CSV
- `GET /api/cms/audit-logs` - List admin actions
- `GET /api/cms/audit-logs/export` - Export audit logs CSV
- `GET /api/cms/reports/users` - User analytics report
- `GET /api/cms/reports/revenue` - Revenue report
- `GET /api/cms/reports/bookings` - Bookings report
- `GET /api/cms/admins` - List CMS admin users
- `POST /api/cms/admins` - Create new admin
- `PATCH /api/cms/admins/{admin_id}` - Update admin
- `DELETE /api/cms/admins/{admin_id}` - Delete admin

## Files of Reference
- `/app/backend/server.py` - Main backend
- `/app/backend/cms/routes.py` - CMS API endpoints
- `/app/backend/cms/models.py` - CMS Pydantic models
- `/app/frontend/src/App.js` - Main frontend (~10,500+ lines after Phase 4)
- `/app/frontend/src/admin/` - Admin panel module (extracted from App.js)
  - `AdminDashboardPage.jsx` - Full admin dashboard (9,712 lines)
  - `AdminContext.jsx` - Shared utilities
  - `index.js` - Central exports
- `/app/frontend/src/cms/` - CMS frontend components
- `/app/frontend/src/pages/` - Extracted page components
- `/app/frontend/src/index.css` - Global styles and design system
- `/app/frontend/tailwind.config.js` - Theme configuration
- `/app/tests/` - API tests

## Test Reports
- `/app/test_reports/iteration_27.json` - Phase 4 Checkout Flow tests (40/40 passed)
- `/app/tests/test_cms_api.py` - CMS API tests (31 tests)

## Changelog

### 2025-12-31 - UI Improvements
- **Added Date/Guest Selector Row** on search results page
  - Sticky row with Check-in/Check-out date pickers
  - Nights count display
  - GuestSelector integration
  - Update search button
- **Added Change Booking Button** in booking page summary
  - Navigates to hotel detail with preserved parameters

### 2025-12-31 - Email Notification System
- EmailService class with branded HTML templates
- SMTP Settings in admin panel
- Company branding fields
- Test email and resend functionality
- Auto-send after successful booking

### 2025-12-31 - Children Ages & Stripe Admin
- ChildrenAgesDialog component (ages 0-17)
- GuestSelector with ages display
- Stripe Settings in Admin Panel
- Backend children_ages support

### 2026-01-01 - Database Performance Optimization ⚡
- **Optimized hotel enrichment using `ghwk_autocomplete_lookup` table**
  - First queries indexed lookup table to find valid hotel_ids
  - Only queries `ghwk_bravo_hotels` for hotels that exist in lookup
  - Reduced DB enrichment time from several seconds to ~1.3s for 99 hotels
- **Optimized destination autocomplete**
  - New `search_destinations_from_lookup()` method using indexed search
  - Falls back to Sunhotels API if DB not configured
  - ~0.6s response time for destination suggestions
- **Performance metrics:**
  - Destination autocomplete: ~0.6s
  - Hotel lookup (99 hotels): ~0.5s
  - Full DB enrichment (99 hotels): ~1.3s

## Static MySQL Database Integration
- **Host:** 52.59.115.196
- **Tables Used:**
  - `ghwk_autocomplete_lookup` - Fast indexed lookup for destinations and hotels
  - `ghwk_bravo_hotels` - Rich hotel data (features, themes, distances, images)
  - `ghwk_hotel_room_types` - Room images
  - `ghwk_room_facilities` - Room amenities and size
  - `ghwk_room_note_types` - Room descriptions
  - `ghwk_themes` - Hotel themes/types

### 2026-01-01 - Admin Panel Enhancements & Pass Codes 🎫

#### Last Minute Configuration (Admin → Last Minute tab)
- **Number of Offers**: Set how many deals to show (1-12)
- **Badge Text**: Customize the badge text (e.g., "Hot Deals", "Flash Sale")
- **Section Title**: Customize the heading text
- **Subtitle/Description**: Explain when/where offers are valid
- **Custom Dates**: Set specific check-in/check-out dates for promotions
- Homepage dynamically displays "Valid for: [date range]"

#### Pass Code Generator (Admin → Pass Codes tab)
- **Generate Codes**: Create One-Time (€35) or Annual (€129) pass codes in bulk (1-100)
- **Validate Codes**: Check if a code is valid, used, or expired
- **Stats Dashboard**: Shows Active/Used code counts
- **Code Management**: View all codes with delete option for active codes
- Code format: `PASS-XXXXXXXX` (one-time) / `GOLD-XXXXXXXX` (annual)

#### API Endpoints Added:
- `POST /api/admin/pass-codes/generate` - Generate new pass codes
- `GET /api/admin/pass-codes` - List all codes with stats
- `POST /api/admin/pass-codes/validate` - Validate a code
- `DELETE /api/admin/pass-codes/{code}` - Delete active code
- `POST /api/pass-codes/apply` - Public endpoint to apply code at checkout
- `POST /api/pass-codes/redeem` - Mark code as used after booking

#### Pass Code Integration
- Admin-generated codes can be used at checkout
- Codes are validated against `pass_codes` collection
- Codes marked as "used" after successful booking
- Pass codes included in booking confirmation emails

### 2026-01-01 - Last Minute Integration Fix
- Fixed b2c=1 parameter passing for Last Minute deals
- Updated `get_hotel_rooms` to accept `b2c` parameter
- Demo hotels correctly return rooms with 30% discount
- Last Minute page now shows correct dates from API

### Code Refactoring Started
- Created `/app/frontend/src/utils/pricing.js` - Pricing calculation utilities
- Created `/app/frontend/src/services/api.js` - API service layer
- Created `/app/frontend/src/hooks/useAuth.js` - Authentication hook
- Folder structure: `components/`, `pages/`, `hooks/`, `services/`, `utils/`

### 2026-01-01 - Room Images Bug Fix 🖼️
- **Issue:** Room images were not displaying on hotel detail page
- **Root Cause:** Database queries for `ghwk_room_note_types` and `ghwk_room_facilities` tables were failing due to column name mismatches, causing the entire `get_hotel_details_from_static_db` function to fail and return `None`
- **Fix:** Wrapped optional database queries in try-except blocks so the room_images query from `ghwk_hotel_room_types` can succeed independently
- **Result:** All room types now display their respective images (3-12 images per room)
- **Test:** Hotel 48665 (A.Roma Lifestyle Hotel) - 9 rooms with images verified

### 2026-01-01 - World-Class UI/UX Overhaul 🎨
- **Revolutionary Homepage Redesign:**
  - New hero: "Your Room is FREE." headline with dramatic messaging
  - Badge: "ROOM IS FREE — You Only Pay For Meals"
  - 3 feature badges: Room = FREE, 30% Saved, 450K+ Hotels
  - Split layout: Hero content left, Search card right
  - Floating gradient effects and premium animations

- **"How It Works" Section:**
  - 4-step visual process explaining the FreeStays model
  - Step 1: Hotels Pay 0% (vs 30% on Booking.com)
  - Step 2: We Get Commission (from hotels for bringing customers)
  - Step 3: We Give It to YOU (as discount = room price)
  - Step 4: Room = FREE! (highlighted in accent color)
  - Side-by-side comparison: Other Platforms vs FreeStays

- **FreeStays Pass Section Redesign:**
  - 3-tier pricing cards: One-Time (€35), Annual (€129), Guest (€15)
  - Annual Pass featured with "BEST VALUE" badge
  - Clear benefits listed for each tier
  - "Room is FREE" messaging throughout

- **Enhanced Destinations Section:**
  - New headline: "Where Will Your Free Room Be?"
  - Premium card design with hotel count badges
  - Smooth hover animations

- **Premium CSS Enhancements:**
  - New animations: pulse-glow, float-enhanced, shine-effect
  - Gradient borders and text gradients
  - Glass morphism effects
  - Ripple click effects
  - Premium shadows and hover states
  - Mobile-optimized touch feedback
  - Reduced motion support for accessibility

- **Footer Updated:**
  - Added "A product by Euro Hotel Cards GmbH"
  - Updated tagline: "Your room is FREE — you only pay for meals"

### 2026-01-01 - Dashboard Enhancement 📊
- **Hero Profile Section:** Gradient card with avatar, name, pass badge, and stats (total bookings, total saved)
- **Upcoming/Past Bookings:** Separated booking views with countdown badges, improved card design
- **My Pass Tab:** Side-by-side layout with premium pass card and benefits list
- **Animations:** fadeInUp stagger animations throughout

### 2026-01-01 - Search Results Enhancement 🔍
- **HotelCard Redesign:** Larger images, review scores prominent, theme badges with icons (not emojis), better price display
- **Filter Sidebar:** Already functional with price slider, star rating, themes, amenities

### 2026-01-01 - Booking Flow Enhancement 🛒
- **Progress Steps:** Visual 3-step progress indicator (Select Room > Your Details > Payment)
- **Centered Header:** Title and subtitle centered with animations
- **Form Styling:** Rounded inputs, section icons

### 2026-01-01 - User Authentication Enhancement 🔐
- **AuthDialog Redesign:**
  - Gradient header with dynamic icon (login/register)
  - "Sign in to access your FREE rooms" messaging
  - Rounded pill-style tab switcher
  - Taller (h-12) rounded input fields
  - Google OAuth with actual brand colors
  - Benefits reminder: "Free Rooms", "No Fees", "Secure"

### 2026-01-01 - Price Comparison Feature 📊
- **Backend:**
  - New `PriceComparisonService` class for calculating comparisons
  - Settings: OTA markup %, min savings %, email frequency, campaign email
  - Comparison only shown if FreeStays is ≥10% cheaper (configurable)
  - Background email sending to `campain@freestays.eu` on search
  - Formula: FreeStays = nett × 1.01 (pass holder), OTA = nett × (1 + OTA%)

- **Admin Panel:**
  - New "Price Compare" tab with all settings
  - Enable/disable toggle
  - OTA markup percentage (default 20%)
  - Minimum savings threshold (default 10%)
  - Email frequency: On Search / Daily / Weekly / Disabled
  - Campaign email address configuration
  - Live preview of how badge appears
  - Info box explaining fair comparison points

- **Hotel Card Display:**
  - Green "PRICE CHECK" badge with checkmark
  - "€X less than other platforms*" text
  - Crossed out OTA estimated price
  - "(total price)" indicator to contrast with per-person pricing
  - Legal disclaimer at bottom

### 2026-01-02 - Footer Navigation Links Connected 🔗
- **Refer a Friend Page** (`/refer-a-friend`) - Full referral page with code sharing, social buttons
- **Contact Page** (`/contact`) - Contact info cards (email, phone, address) + contact form
- Footer "Quick Links" now properly link to:
  - About Us → `/who-we-are`
  - Refer a Friend → `/refer-a-friend`
  - Contact → `/contact`
- Added `referFriend` translation key to en.json and nl.json

### 2026-01-03 - Referral Discount at Checkout 🎁
- **Automatic booking fee waiver** for users who sign up with a referral code
- When user has `referral_discount > 0`:
  - €15 booking fee is automatically waived at checkout
  - Green "Referral discount applied!" banner shown in price summary
  - Line item shows "-€15.00 Referral Discount" in green
- After successful booking, `referral_discount` is reset to 0 (one-time use)
- Backend `calculate_pricing()` updated to accept `use_referral_discount` parameter
- Booking creation validates user's referral discount from database
- Stripe webhook resets referral discount after payment confirmation
- Added translation keys: `referralDiscount`, `referralApplied`, `referralSaved` (EN/NL)

### 2026-01-03 - Referral Code Input in Registration Form 📝
- Added optional "Referral Code" input field to the Create Account form
- Users can now enter a friend's referral code during registration
- Hint text: "Have a friend's code? Enter it to get €15 off your first booking!"
- Referral code auto-converts to uppercase
- Backend updated: `UserCreate` model now accepts `referral_code` in request body
- Added translation keys: `referralCode`, `referralCodeHint` (EN/NL)

### 2026-01-03 - Admin User Management 👤
- Enhanced Users tab in Admin Panel with edit/delete/verify options
- **Edit User**: Update name, email, pass type, referral credit
- **Delete User**: Removes user and related data (favorites, referrals)
- **Verify Email**: Manually confirm user's email address
- Visual badges: "Email Verified" (green), "Unverified" (orange), "€X Credit" (blue)
- **Referral count badge**: Shows "X referrals" with trophy 🏆 at 10+
- Three-dot dropdown menu for each user with all management options
- Added backend endpoints: `PUT /admin/users/{id}`, `DELETE /admin/users/{id}`, `POST /admin/users/{id}/verify-email`

### 2026-01-03 - Email System Enhanced 📧
- All emails now have consistent branding:
  - **Header**: FreeStays logo (left) + "Commission-free bookings" slogan (right)
  - **Footer**: Van Haersoltelaan 19, Barneveld-Netherlands + contact info
- **Logo Upload**: Admin can now upload logo image instead of entering URL
  - Supports PNG, JPEG, GIF, WebP
  - Files stored in `/static/uploads/`
  - `POST /admin/upload-logo` and `DELETE /admin/delete-logo` endpoints
- **8 Email Templates**:
  1. Verification Email
  2. Referral Welcome Email (for invited user - €15 discount)
  3. Referrer Notification Email (when someone uses their code)
  4. Booking Confirmation Email - One-Time Pass (with specific benefits)
  5. Booking Confirmation Email - Annual Pass (with specific benefits)
  6. Password Reset Email
  7. Referral Milestone Email (FREE Annual Pass at 10 referrals)
  8. Price Comparison Campaign Email (sent to campain@freestays.eu on search)

### 2026-01-03 - Booking Confirmation Email Updates 📨
- **Pass Benefits Updated** (removed "Only 1% markup"):
  - **One-Time Pass**: 
    - ✓ Book worldwide at any hotel
    - ✓ Single use during this booking
    - ✓ No €15,00 booking costs at your first booking
  - **Annual Pass**:
    - ✓ Book worldwide at any hotel
    - ✓ Unlimited use during 12 months
    - ✓ No €15,00 booking costs at your first booking

### 2026-01-03 - Referral Milestone Reward System 🏆
- When a referrer reaches **10 successful referrals**:
  - Automatically awarded a FREE Annual Pass (worth €129)
  - Pass code generated and applied to their account
  - Milestone email sent with pass code and benefits
- `referral_milestone_reached` flag prevents duplicate awards
- Admin can see referral count in Users tab

### 2026-01-03 - Price Comparison Campaign Email Fix 📊
- Fixed async execution using `run_in_executor` to prevent blocking
- Added detailed logging for debugging email sending
- Added SMTP credential validation before sending
- Updated email template with FreeStays branding (logo, slogan, address)
- Email sent to `campain@freestays.eu` on each search with savings

### 2026-01-03 - Checkout Summary Enhancement 🛒
- Added **Mealplan** row to booking summary (right side)
- Shows selected package: Room Only, Breakfast, Half Board, Full Board, All Inclusive

### 2026-01-03 - User Portal Menu Update 👤
- Added "Refer a Friend" link to:
  - Desktop user dropdown menu (with Gift icon)
  - Mobile hamburger menu (with Gift icon)
- Menu order: My Bookings → My Pass → Refer a Friend → Log Out

## Upcoming Tasks
1. **Code Refactoring** - Split App.js and server.py (Low priority - deferred per user request)

### 2026-01-04 - Post-Stay Feedback, Surveys & Analytics 📊 (NEW)
**Complete guest feedback loop with analytics dashboard:**

- **Survey Page (`/survey?token=xxx`):**
  - Token-based validation (generated when feedback request email is sent)
  - Multi-category ratings: Overall, Cleanliness, Service, Value, Location, Amenities
  - Star rating components (1-5 scale)
  - "Would you recommend?" Yes/No buttons
  - Travel type selector (Business, Leisure, Family, Couple, Solo)
  - Review title and text fields (2000 char max)
  - Success page with "Book Your Next Stay" CTA
  - Error handling for missing/invalid/expired tokens

- **Admin Panel - Surveys & Feedback Tab:**
  - **Stats Overview Cards:**
    - Total Feedback, Pending Review, Approved, Published, Average Rating
  - **Rating Distribution Chart:**
    - Visual bar chart showing 1-5 star distribution
  - **Response Metrics:**
    - Feedback Requests Sent, Responses Received
    - Response Rate %, Would Recommend %
    - Reviews in Last 30 Days
  - **Category Ratings Breakdown:**
    - Average scores for each category
  - **Traveler Types Breakdown:**
    - Count and average rating by travel type
  - **Guest Feedback List:**
    - Filter by status (All, Pending, Approved, Rejected)
    - Full review details with category scores
    - Approve, Publish, Reject action buttons
    - "Published" badge for public reviews
    - "Send Requests" button to manually trigger feedback job

- **Backend Services:**
  - Scheduled job at 10 AM UTC (3 days after checkout)
  - Survey token generation with SHA-256 hash
  - Token stored in `survey_tokens` collection
  - Feedback stored in `guest_feedback` collection
  - Automatic booking status update when feedback submitted

- **API Endpoints:**
  - `POST /api/survey/submit` - Submit guest survey (public with token)
  - `GET /api/survey/validate/{token}` - Validate survey token (public)
  - `GET /api/admin/feedback` - List all feedback with filters
  - `GET /api/admin/feedback/stats` - Analytics dashboard data
  - `PUT /api/admin/feedback/{id}/status` - Approve/Reject/Publish
  - `GET /api/admin/feedback/trigger-test` - Manual trigger
  - `GET /api/hotels/{id}/reviews` - Public hotel reviews

- **Database Collections:**
  - `survey_tokens`: token, booking_id, guest_email, hotel_name, used
  - `guest_feedback`: ratings, review, status, is_public, submitted_at

- **Test Coverage:**
  - 17 backend API tests (100% pass rate)
  - Frontend UI tests verified
  - Test file: `/app/tests/test_survey_feedback.py`

## Completed Tasks

### 2026-01-03 - PWA (Progressive Web App) Support 📱 (NEW)
**Full PWA implementation for app-like experience:**

- **manifest.json:**
  - App name: "FreeStays - Commission-Free Hotel Booking"
  - Theme color: #1e3a5f (dark blue)
  - 8 icon sizes (72x72 to 512x512)
  - App shortcuts: Search Hotels, My Bookings, Favorites
  - Screenshots for app store listing
  - Standalone display mode

- **Service Worker (sw.js):**
  - **Cache strategies:**
    - Network First: API calls, search, hotel pages
    - Cache First: Images, fonts, static assets
    - Stale While Revalidate: CSS, JS, translations
  - **Offline support:**
    - Custom offline.html page
    - Cached pages available offline
    - Graceful degradation for images
  - **Push notifications:**
    - Price drop alerts
    - Booking reminders
    - Deal notifications
  - **Background sync:**
    - Sync favorites when back online
    - Queue offline actions

- **Install App Prompt:**
  - Beautiful slide-in card with FreeStays branding
  - Shows after 30 seconds on site
  - "Install" and "Not Now" buttons
  - Dismissal stored for 7 days
  - Auto-hides if already installed

- **App Icons:**
  - Custom generated icon with hotel/checkmark design
  - Green accent (#4ade80) on dark blue (#1e3a5f)
  - All sizes from 72x72 to 512x512
  - Badge icon for notifications

- **Offline Page:**
  - Branded offline experience
  - "Try Again" button
  - Tips for what users can do offline
  - Matches app theme

- **Translations:**
  - EN: Install FreeStays App, Get quick access...
  - NL: Installeer FreeStays App, Krijg snelle toegang...

### 2026-01-03 - Dark Mode Support 🌙
**Complete dark mode implementation with system preference detection:**

- **Theme Context & Provider:**
  - `ThemeContext` with `theme`, `setTheme`, `toggleTheme`
  - `ThemeProvider` wrapping entire app
  - `useTheme` hook for accessing theme state
  - Persists to localStorage
  - Respects system preference on first visit

- **Theme Toggle Component:**
  - Moon/Sun icon toggle in header
  - Available in desktop header and mobile menu
  - `data-testid="theme-toggle"` for testing
  - Smooth icon transition

- **Dark Mode CSS Enhancements:**
  - Custom scrollbars for dark mode
  - Glass effect adjustments
  - Input field styling
  - Button glow effects
  - Skeleton loading animations
  - Selection highlighting
  - Price comparison visuals
  - Testimonial card styling
  - CTA pulse animations

- **Pages with full dark mode support:**
  - Homepage with hero section
  - Search results page
  - Hotel detail pages
  - User dashboard
  - Admin panel
  - All dialogs and modals

- **Translations:**
  - English: "Dark Mode", "Light Mode", "Theme"
  - Dutch: "Donkere Modus", "Lichte Modus", "Thema"

### 2026-01-03 - Email Template Translations 🌐
**All email templates now support multi-language (English & Dutch):**

- **Updated email templates:**
  - Verification email (`send_verification_email`) - Now uses `EMAIL_TRANSLATIONS`
  - Password reset email (`send_password_reset_email`) - Translated
  - Price drop alert (`send_price_drop_email`) - Translated
  - Referral welcome email (`send_referral_welcome_email`) - Translated
  - Referrer notification email (`send_referrer_notification_email`) - Translated
  - Referral milestone/reward email (`send_referral_milestone_email`) - Translated

- **All emails now use:**
  - `get_email_translation(key, lang)` function
  - `EmailService.get_email_header()` with language parameter
  - `EmailService.get_email_footer()` with language parameter
  - Consistent FreeStays branding

### 2026-01-03 - Premium UI/UX Enhancements ✨ (NEW)
**Added world-class CSS animations and effects:**

- **New CSS classes:**
  - `.gradient-text` - Gradient text effect
  - `.shine-effect` - Card shine on hover
  - `.price-highlight` - Price animation
  - `.confetti-bg` - Celebration background
  - `.btn-glow` - Glowing button effect
  - `.stats-animate` - Counter animation
  - `.img-reveal` - Image zoom effect
  - `.testimonial-card` - Quote styling
  - `.star-twinkle` - Star animation
  - `.search-input-enhanced` - Input focus effect
  - `.cta-pulse` - Call-to-action pulse ring
  - `.badge-bounce` - Badge bounce animation

- **Enhanced interactions:**
  - Smooth page transitions
  - Price comparison visual bar
  - Floating label animations
  - Selection styling

### 2026-01-03 - Travel Voucher Email System 🎫
**Send travel vouchers to customers after booking confirmation:**

- **Backend:**
  - New `send_voucher_email` method in EmailService class
  - Fetches voucher content from Sunhotels voucher URL
  - Embeds voucher details in FreeStays branded email template
  - Includes booking summary, voucher link button, travel tips
  - New endpoint: `POST /api/admin/bookings/{id}/send-voucher`
  - Tracks `voucher_sent` and `voucher_sent_at` in booking record

- **Admin Panel - Bookings Tab:**
  - New "Send Voucher" button (FileText icon) for confirmed bookings with voucher
  - Button shows in green if voucher already sent
  - Shows "Voucher: ✓ Sent [date]" in booking details
  - Only visible for confirmed bookings that have a voucher_url

- **User Dashboard - Booking Details:**
  - "View Voucher" button added to booking details dialog
  - Opens Sunhotels voucher in new tab
  - "Print / Download" button for booking confirmation

### 2026-01-03 - Automatic Follow-up Emails 📧 (NEW)
**Complete overhaul of the Price Comparison system with marketing capabilities:**

- **Backend Enhancements:**
  - Search API now returns `comparison_data` with full hotel details (name, freestays_price, estimated_ota_price, savings_percent)
  - New `PriceComparisonResult` model for storing comparison searches in MongoDB
  - New endpoints:
    - `GET /api/admin/price-comparisons` - Admin retrieves all stored comparisons
    - `GET /api/admin/price-comparisons/{id}/download` - Download comparison as CSV
    - `POST /api/admin/price-comparisons/send-marketing` - Send marketing emails to selected customers
    - `GET /api/user/price-comparisons` - User retrieves their saved comparisons
    - `POST /api/price-comparison/save` - Save comparison with visitor email

- **Marketing Email Template Update:**
  - Enhanced email with full hotel list (top 10 hotels by savings)
  - Hotel details: name, stars, FreeStays price, OTA price, savings amount/percentage
  - Clickable hotel links to booking page with search parameters
  - **CTAs added:**
    - "Get Your FreeStays Pass" with One-Time (€35) and Annual (€129) options
    - "Not registered yet? Create Free Account" box
    - "Share & Earn" referral box with €15 discount info
  - Search details summary (destination, dates, guests)
  - Total potential savings highlight

- **Automatic Follow-up Emails (NEW):**
  - Background scheduler runs at 8 AM and 8 PM UTC
  - Targets visitors who:
    - Captured their email via popup
    - Searched 24-48 hours ago
    - Haven't registered with that email
  - Follow-up email includes:
    - "Don't Let These Deals Slip Away!" headline
    - Saved hotels with current pricing
    - "Complete Your Booking" CTA
    - "Why Book with FreeStays?" benefits
    - Pass purchase options
    - Referral program hint
  - Admin controls:
    - View stats (total captures, pending, sent)
    - Send Test button
    - Send Pending button for manual trigger
  - New endpoints:
    - `GET /api/admin/follow-up-emails/stats`
    - `POST /api/admin/follow-up-emails/trigger`
    - `POST /api/admin/follow-up-emails/test`

- **Admin Panel - Comparison History Section:**
  - New "Comparison History" card in Price Compare tab
  - List view of all stored comparisons with destination, dates, email, savings
  - View details dialog with:
    - Stats (hotels found, with savings, total savings)
    - Top hotels list with prices and savings
    - Send Marketing Email form (comma-separated recipient emails)
  - Download individual comparison as CSV
  - Refresh button to reload data

- **Admin Panel - Follow-up Emails Section:**
  - Stats cards: Total Email Captures, Pending Follow-ups, Follow-ups Sent
  - "Send Test" button to preview follow-up email
  - "Send Pending" button to manually trigger processing
  - Info about automatic schedule (8 AM and 8 PM UTC)

- **User Dashboard - "My Searches" Tab:**
  - New tab between "Favorites" and "My Pass" (data-testid="tab-comparisons")
  - Lists user's saved price comparison searches
  - Click to re-run search with same parameters
  - Shows destination, dates, guests, potential savings, search date
  - Empty state with "Search Hotels" CTA

- **Email Capture Popup for Non-Logged-In Users:**
  - Appears 3 seconds after search with comparison savings
  - Shows "Price Comparison" title with potential savings amount
  - Email input with "Subscribe" button
  - "Register Now" and "Sign In" buttons prompting account creation
  - Session-based (shows once per session via sessionStorage)
  - Saves comparison with visitor email to database

- **Test Coverage:**
  - 12 backend tests (100% pass rate)
  - All frontend components validated
  - Test file: `/app/tests/test_price_comparison.py`

### 2026-01-03 - Homepage "How It Works" Section Redesign 🏠
- Completely redesigned the "How It Works" section with new marketing copy
- New structure:
  - Badge: "The Freestays Way"
  - Title: "How Freestays Works"
  - Subtitle: "Booking as it should be in this day and age"
  - Intro paragraphs about modern travel
  - **3 Step Cards:**
    1. Discover Hotels Worldwide - 450K+ hotels, real-time availability
    2. Activate Your Freestays Pass - One-Time €35 or Annual €129
    3. Save Every Time - 1% markup, no booking fees, full transparency
  - **CTA Box:** "This Is Not A Deal. This Is A New Way Of Traveling."
  - 4 Persona Cards: fast online booker, conscious traveler, young explorer, experienced bon vivant
- Full Dutch translations added to `nl.json`
- Full English translations added to `en.json`

### 2026-01-03 - Header Navigation Links 🔗
- Added "Refer a Friend" and "Contact" to main header navigation (desktop)
- Added "Refer a Friend" and "Contact" to mobile hamburger menu
- Links visible to all users (not just logged in)
- Data-testid attributes for testing: `nav-refer`, `nav-contact`

### 2026-01-03 - Email Translation System 🌍
- Created `EMAIL_TRANSLATIONS` dictionary with English and Dutch translations
- Added `get_email_translation()` function for dynamic email text
- Updated email header/footer methods to accept `lang` parameter
- Translated booking confirmation email (hotel details, guest details, payment summary, pass info)
- Dutch translations include:
  - All booking confirmation fields (Hotel, Room Type, Check-in, etc.)
  - Pass benefits text
  - Footer text

### 2026-01-03 - User Booking Management Enhancements 📋
- **BookingDetailsDialog component** for viewing complete booking information
- **Print Confirmation** - Opens printable booking confirmation in new window
- **Request Cancellation** - Submit cancellation request for upcoming confirmed bookings
  - Only available for confirmed bookings with future check-in date
  - Creates cancellation request record for admin review
  - Endpoint: `POST /api/bookings/{booking_id}/cancellation-request`
- **View Details button** added to upcoming booking cards
- **Past bookings clickable** to view details
- All booking info displayed: status, dates, guests, payment, special requests

## Refactoring Notes

### Frontend Structure (Ready for incremental refactoring)
```
/app/frontend/src/
├── components/
│   ├── ui/              # Shadcn UI components (existing)
│   ├── Header.jsx       # ✅ Extracted
│   ├── Footer.jsx       # ✅ Extracted
│   ├── AuthDialog.jsx   # ✅ Extracted
│   └── index.js
├── contexts/
│   └── AuthContext.jsx  # ✅ Created
├── hooks/
│   └── useAuth.js       # ✅ Created
├── services/
│   └── api.js           # ✅ Created
├── utils/
│   ├── constants.js     # ✅ Updated with pricing constants
│   └── pricing.js       # ✅ Created
├── pages/               # To be created for page extraction
└── App.js               # ~4400 lines (needs splitting)
```

### Backend Structure (Ready for routing extraction)
```
/app/backend/
├── server.py            # ~4000 lines (needs splitting)
├── routes/              # To be created
│   ├── hotels.py        # Hotel search, detail, rooms
│   ├── bookings.py      # PreBook, Book, Stripe webhook
│   ├── admin.py         # Settings, Pass codes
│   └── destinations.py  # Destination search
└── requirements.txt
```

### Refactoring Priority
1. Extract GuestSelector, DestinationAutocomplete, HotelCard components
2. Create pages/ directory and extract page components
3. Create backend routes/ and split server.py

### 2026-01-03 - Bug Fixes: Last Minute Deals & Dark Mode Admin Control 🐛

**Bug #1: Last Minute Deals Count Fix (P0)**
- **Issue:** Homepage "Last Minute Offers" section was hardcoded to show only 3 hotels regardless of admin setting
- **Root Cause:** `hotels.slice(0, 3).map()` in `LastMinuteDeals` component (App.js ~line 1430)
- **Fix:** Removed `.slice(0, 3)` - frontend now displays all hotels returned by backend
- **Added:** Dynamic grid columns based on hotel count (3, 4, or 5 columns)
- **Result:** Admin "last_minute_count" setting now works correctly (tested with 9 hotels)

**Bug #2: b2c API Parameter Isolation Verified (P1)**
- **Issue:** User wanted confirmation that `b2c=1` (last minute) doesn't interfere with normal search `b2c=0`
- **Verification:** API tests confirm isolation
  - `/api/hotels/last-minute` returns `is_last_minute: true` with b2c=1
  - Normal search returns `is_last_minute: false` with b2c=0
  - Different result counts (9 vs 93 hotels in tests)
- **Status:** Working as designed

**Bug #3: Admin Option to Disable Dark Mode (P1)**
- **Issue:** Admin wanted ability to globally disable dark mode for all users
- **Implementation:**
  - **Backend:**
    - Added `darkMode_enabled: bool` field to `AdminSettings` model
    - Added field handling in `update_admin_settings` endpoint
    - Created new public endpoint: `GET /api/settings/ui` (returns `darkMode_enabled` without auth)
    - Default value: `true` (dark mode enabled)
  - **Frontend:**
    - Updated `ThemeProvider` to fetch from `/api/settings/ui` on mount
    - `ThemeToggle` component returns `null` when `darkModeEnabled=false`
    - Added "UI Settings" card in Admin Panel → Settings tab
    - Toggle switch with ENABLED/DISABLED badge
    - Info box explaining the setting
- **Result:** When disabled, theme toggle hidden from header and mobile menu, all users see light mode only

**New API Endpoints:**
- `GET /api/settings/ui` - Public endpoint returning UI settings (darkMode_enabled)

**Test Coverage:**
- 15 backend tests (100% pass rate)
- All frontend behaviors validated
- Test file: `/app/tests/test_dark_mode_last_minute.py`
- Report: `/app/test_reports/iteration_11.json`

### 2026-01-03 - Complete Booking & Payment Flow Documentation 📋

## BOOKING & PAYMENT FLOW (CRITICAL)

### Database Collections Used
1. **`bookings`** - Stores all booking records
2. **`payment_transactions`** - Stores Stripe payment sessions
3. **`pass_purchases`** - Stores pass-only purchases (not tied to hotel booking)
4. **`users`** - Updated with pass info after purchase

### Complete Flow: Hotel Booking with Payment

#### Step 1: Create Booking (Pre-Payment)
- **Endpoint:** `POST /api/bookings`
- **Action:** Creates booking record with `status: "pending_payment"` and `payment_confirmed: false`
- **Database:** Inserts into `bookings` collection
- **Returns:** `booking_id`, pricing details

#### Step 2: Create Stripe Checkout Session
- **Endpoint:** `POST /api/payments/create-checkout`
- **Action:** Creates Stripe checkout session for the booking
- **Database:** Inserts into `payment_transactions` with `status: "pending"`
- **Returns:** Stripe checkout URL (redirects to checkout.travelar.eu)

#### Step 3: Customer Completes Payment
- Customer pays on Stripe hosted checkout (checkout.travelar.eu)
- Stripe redirects to `/booking/success?session_id={session_id}`

#### Step 4: Verify Payment & Confirm with Sunhotels
- **Endpoint:** `GET /api/payments/status/{session_id}`
- **CRITICAL CONDITIONS CHECKED:**
  1. `session.payment_status == "paid"` (Stripe confirms payment)
  2. `booking.payment_confirmed == false` (not already processed)
- **If Payment Confirmed:**
  1. Updates `payment_transactions.status = "completed"`
  2. **ONLY THEN:** Calls `confirm_booking_with_sunhotels()` 
  3. Updates `bookings` with:
     - `status: "confirmed"`
     - `payment_confirmed: true`
     - `sunhotels_booking_id` (from Sunhotels API response)
     - `confirmation_number`
  4. Updates user's pass if purchased
  5. Sends confirmation email

### ABSOLUTE CONDITIONS Before Sunhotels API Call:
```python
if session.payment_status == "paid":  # ✅ Stripe confirms payment
    if booking and not booking.get("payment_confirmed"):  # ✅ Not already processed
        sunhotels_result = await sunhotels_client.confirm_booking_with_sunhotels(booking)
```

### Stripe Test Mode Safety
- When `stripe_mode == "test"`, Sunhotels API is **NOT called**
- Returns simulated confirmation: `TEST-{booking_id}`
- Prevents test payments from creating real hotel reservations

### Pass-Only Purchase Flow (No Hotel Booking)

#### Step 1: Create Pass Purchase
- **Endpoint:** `POST /api/payments/purchase-pass`
- **Database:** Inserts into `pass_purchases` with `status: "pending"`
- **Returns:** Stripe checkout URL

#### Step 2: Customer Completes Payment
- Redirects to `/pass/success?session_id={session_id}&purchase_id={purchase_id}`

#### Step 3: Verify Pass Purchase
- **Endpoint:** `GET /api/pass/verify/{session_id}`
- **CRITICAL CONDITIONS:**
  1. `session.payment_status == "paid"`
- **If Paid:**
  1. Updates `pass_purchases.status = "completed"`
  2. Updates `users` with pass_code, pass_type, pass_expiry

### Emails Sent During Booking Flow
1. **Booking Confirmation Email** - Sent after payment confirmed & Sunhotels booking made
   - Contains: Booking reference, Sunhotels reference, hotel details, pricing, pass info
   - Template: `EmailService.send_booking_confirmation()`

2. **Pass Purchase Confirmation** - Shown on success page (no separate email currently)

### Database Record States

#### Booking States (`bookings.status`):
- `pending_payment` - Booking created, awaiting payment
- `confirmed` - Payment received, Sunhotels booking confirmed
- `cancelled` - Booking cancelled

#### Payment Transaction States (`payment_transactions.status`):
- `pending` - Checkout session created
- `completed` - Payment confirmed by Stripe

#### Pass Purchase States (`pass_purchases.status`):
- `pending` - Checkout created
- `completed` - Payment confirmed

### Key Safety Checks
1. ✅ **Payment MUST be confirmed by Stripe before ANY Sunhotels API call**
2. ✅ **`payment_confirmed` flag prevents duplicate Sunhotels bookings**
3. ✅ **Test mode skips real Sunhotels API to prevent test bookings**
4. ✅ **All transactions logged with timestamps for audit trail**

### Stripe Admin Settings (4 Keys)
- **Test Secret Key** (`sk_test_...`) - Backend API key for test mode
- **Test Publishable Key** (`pk_test_...`) - Frontend key for test mode
- **Live Secret Key** (`sk_live_...`) - Backend API key for live mode
- **Live Publishable Key** (`pk_live_...`) - Frontend key for live mode
- **Mode Toggle** - Switch between TEST and LIVE


### 2026-01-03 - Admin Pass Codes Enhanced 🎫

**Enhanced "All Pass Codes" section in Admin Panel with:**

1. **Search Functionality:**
   - Search bar with placeholder "Search code, email, name..."
   - Searches by code, purchased_by email, used_by email, and user_name
   - Search and Clear buttons
   - Real-time filtering of pass codes

2. **Additional Fields Displayed:**
   - **User** - Name of the user who purchased/used the code
   - **Email** - Email address (purchased_by or used_by)
   - **Purchased/Created Date** - When the code was created or purchased
   - **Expires** - Expiration date for annual passes, "Single use" for one-time passes

3. **Backend Enhancements:**
   - `GET /api/admin/pass-codes?search=<term>` - Added search parameter
   - Returns enriched codes with user_name and expires_at fields
   - Looks up user data from users collection for purchased/used codes

4. **UI Improvements:**
   - Card-based layout for each pass code
   - Grid layout showing 4 columns: User, Email, Date, Expires
   - Icons for each field (User, Mail, Calendar, Clock)
   - SOLD badge for purchased codes
   - Delete button only for admin-generated active codes

**Files Modified:**
- `/app/backend/server.py` - Added search param, user enrichment to get_pass_codes endpoint
- `/app/frontend/src/App.js` - Enhanced PassCodes section with search and new fields

**Export Filtered Results Feature:**
- Dynamic "Export All (X)" / "Export Filtered (X)" button
- Exports only the currently displayed pass codes to CSV
- CSV includes: Code, Type, Status, Source, User Name, Email, Created/Purchased date, Expires, Price
- Filename format: `pass_codes_filtered_<search_term>_<date>.csv` or `pass_codes_all_<date>.csv`
- Toast notification shows number of codes exported
- Search now correctly finds codes by user name (looks up users collection)

### 2026-01-03 - My Bookings Section Redesign 🎨

**Complete UI/UX overhaul of the "My Bookings" section with state-of-the-art design:**

**1. Travel Journey Statistics Header**
- Beautiful gradient card with decorative blur effects
- 4 key stats: Total Trips, Upcoming, Total Saved, Nights Booked
- Animated stat cards with icons in colored circles
- Inspiring tagline: "Every stay is a story waiting to be told"

**2. Upcoming Adventures Section**
- Premium card design with decorative gradient elements
- Large countdown timer (e.g., "6 days to go!")
- "Confirmed" status with animated green pulse indicator
- "X Nights" badge in corner
- Date timeline with plane icon between check-in/check-out dates
- Rich booking details: hotel name, room type, guests
- Action buttons: Ref (popover), Share (social sharing), View Details

**3. Travel Memories Section (Past Bookings)**
- 2-column grid layout for past trips
- Hover effects with arrow reveal
- Nights badge and savings badge
- Click-to-view details

**4. Book Another Trip CTA**
- Eye-catching gradient banner (primary to accent)
- "Ready for your next adventure?" messaging
- "Find Your Next Stay" button

**5. Inspiring Empty State**
- Gradient background with floating blur effects
- Plane icon in gradient circle
- Compelling copy: "Your Journey Begins Here"
- Two CTAs: "Explore Hotels" and "How It Works"
- Trust indicators: 450,000+ Hotels, Room is FREE, Instant Booking

**Design Features:**
- Glass morphism effects
- Smooth animations and transitions
- Hover states with scale transforms
- Dark mode compatible
- Mobile responsive
- Premium gradient backgrounds with SVG patterns

### 2026-01-04 - Hotel Name Search Added 🔍

**Added hotel name search to the destination autocomplete:**

**Backend Changes (`/api/destinations/autocomplete`):**
- Modified query to include `type = 'hotel'` from `ghwk_autocomplete_lookup` table
- Uses UNION query: destinations (limit 8) + hotels (limit 7)
- Hotels only searched when query >= 3 characters (for performance)
- Returns `hotel_id` field for hotel results
- Average search time: ~1.5s for combined results

**Frontend Changes (DestinationAutocomplete):**
- Separate sections: "DESTINATIONS" and "HOTELS"
- Destinations show MapPin icon + hotel count (e.g., "Paris (TX) • USA • 14 hotels")
- Hotels show Building2 icon + arrow for navigation
- Clicking hotel navigates directly to `/hotel/{hotel_id}` page
- Updated placeholder: "City, region, or hotel name"

**Search Flow:**
1. User types >= 3 characters
2. API returns destinations + hotels in one response
3. Dropdown shows two sections with appropriate icons
4. Selecting destination → sets search parameters
5. Selecting hotel → navigates to hotel detail page

**Database Tables Used:**
- `ghwk_autocomplete_lookup` - Main lookup table with type field (city/country/region/hotel)
- Hotel records have `hotel_id` field for navigation

**Hotel Thumbnails Added to Search Dropdown:**
- Backend joins `ghwk_bravo_hotels` to get `images_json` for hotel results
- Extracts first image as thumbnail (100x75 size optimized)
- Frontend displays 48x48 rounded thumbnails for each hotel
- Fallback to Building2 icon if no image available
- Search performance: ~1.5-2s (unchanged with JOIN)

**Visual Enhancement:**
- Hotels show actual property photos in dropdown
- Destinations continue to show MapPin icon with hotel count
- Clear visual distinction between destinations and hotels

### 2026-01-04 - Search Caching Implemented ⚡

**In-memory cache for autocomplete search results:**

**Cache Implementation (SearchCache class):**
- Max size: 500 entries
- TTL: 5 minutes (300 seconds)
- Automatic eviction: removes 20% oldest when full
- Thread-safe dictionary storage

**Performance Improvement:**
- First search (cache miss): ~1.5-2 seconds
- Subsequent searches (cache hit): ~0.05 seconds (**40x faster!**)

**Cache Statistics:**
- Tracks hits, misses, hit rate
- Admin endpoint: `GET /api/admin/cache/stats`
- Clear cache: `POST /api/admin/cache/clear`

**Technical Details:**
- Cache key: lowercase, trimmed query string
- Caches full response (destinations + hotels with thumbnails)
- Logged: "⚡ CACHE HIT: 'query' (X results)"

**Admin Endpoints Added:**
- `GET /api/admin/cache/stats` - View cache statistics
- `POST /api/admin/cache/clear` - Clear all cached entries

**Cache Statistics Widget (Admin Dashboard):**

Added a real-time cache performance widget to the admin Overview tab:

**Visual Components:**
- Circular hit rate gauge (green progress indicator)
- 4-column stats grid: Cache Hits, Misses, Cached Items, Max Capacity
- Color-coded cards: Green (hits), Orange (misses), Blue (items), Purple (capacity)
- Info bar showing TTL and usage percentage
- Performance tips based on hit rate (>50% = "performing well", ≤50% = "warming up")

**Actions:**
- "Clear Cache" button to manually reset the cache
- Auto-refreshes with dashboard data

**Files Modified:**
- `/app/frontend/src/App.js`:
  - Added `cacheStats` and `clearingCache` state variables
  - Added cache stats fetch to `loadData()`
  - Added `clearCache()` function
  - Added Search Cache Performance widget component
  - Added `Database` icon import

### 2026-01-04 - Enhanced Image Galleries 📸

**Room Images Carousel:**
- Room cards now show ALL available images (not just one)
- Horizontal scrolling carousel with snap-scroll behavior
- Image counter badge showing total photos (e.g., "📷 7")
- Scroll hint arrow on hover for multiple images
- Handles different image formats (URL string or object with id)
- Lazy loading for performance

**Hotel Gallery - 2/3 + 1/3 Layout:**
- Main image takes 2/3 width (left side)
- 3 stacked thumbnail images in 1/3 width (right side)
- "+X photos" button showing additional images available
- Hover effects: zoom on main image, scale on thumbnails
- "View all photos" tooltip on hover
- Mobile: Single image with "X photos" button

**Fullscreen Gallery Modal:**
- Opened by clicking any hotel image
- Black fullscreen overlay with centered image
- Image counter (e.g., "1 / 10")
- Previous/Next navigation arrows
- Close button (X) in top right
- Thumbnail strip at bottom with:
  - Current image highlighted with white border
  - Scrollable for all images
  - Click to jump to any image
- Keyboard navigation support

**Technical Details:**
- Added `galleryOpen` and `galleryIndex` state variables
- Added `Camera` and `Image` lucide-react icons
- Room images limit: up to 5 images per room
- Hotel images limit: up to 10 images
- Backend parses images from Sunhotels XML API

**Keyboard Navigation for Gallery:**
- `←` Left arrow: Previous image (loops to last)
- `→` Right arrow: Next image (loops to first)
- `ESC` Escape: Close gallery
- Body scroll locked when gallery is open
- Keyboard hints displayed in top-left: "← → navigate ESC close"
- Tooltips on buttons: "Previous (←)", "Next (→)", "Close (ESC)"
- useEffect cleanup removes event listener and restores body scroll

### 2026-01-04 - Database Sync Feature Implemented 🔄

**Hotel Images Database Sync:**
Implemented a feature to sync hotel images from Sunhotels API to the local MySQL database (`ghwk_bravo_hotels` table).

**Backend Endpoints:**
- `GET /api/admin/db-sync/status` - Get sync status (total hotels, with/without images, coverage %)
- `POST /api/admin/db-sync/sync-hotel/{hotel_id}` - Sync single hotel images
- `POST /api/admin/db-sync/batch?limit=N` - Batch sync N hotels missing images

**Admin Dashboard Widget:**
- Image Coverage progress bar
- Stats grid: Total Hotels, With Images, Missing Images, In Bravo Table
- Batch sync buttons: Sync 5, Sync 10, Sync 20, Sync 50
- Last Sync Results display
- Sample list of hotels missing images with individual sync buttons

**Technical Details:**
- Fetches images from Sunhotels `GetStaticHotelsAndRooms` API
- Updates/inserts into `ghwk_bravo_hotels.images_json`
- Clears autocomplete cache after sync
- Non-blocking async load for dashboard (doesn't slow down page load)
- Rate-limited API calls (0.5s delay between hotels)

**Database Query Optimizations:**
- Added LIMIT clauses for faster queries
- Timeout handling for slow queries
- Async loading for dashboard (non-blocking)

**Files Modified:**
- `/app/backend/server.py` - Added 3 new endpoints
- `/app/frontend/src/App.js` - Added DB sync widget, state, functions

### 2026-01-04 - Admin Authentication Fix 🔐

**Bug Fix:** Admin panel's `verify_admin` function was checking for a `role` field in JWT tokens that was never being set, causing "Admin access required" errors.

**Root Cause:**
- `create_jwt_token()` function did not include a `role` field
- `verify_admin()` was checking `payload.get("role") == "admin"` which always returned False

**Solution:**
- Modified `verify_admin()` to first check for explicit role (backwards compatibility)
- Then lookup user in MongoDB and check `is_admin` flag in database
- This allows existing users with `is_admin: true` to access admin features

**Code Change:**
```python
async def verify_admin(request: Request) -> bool:
    # ... extract token ...
    # First check explicit role (backwards compatibility)
    if payload.get("role") == "admin":
        return True
    # Check is_admin flag in database
    user_id = payload.get("user_id")
    if user_id:
        user = await db.users.find_one({"user_id": user_id}, {"is_admin": 1})
        if user and user.get("is_admin") == True:
            return True
    return False
```

**Result:** Admin panel's Database Sync widget and all admin-protected endpoints now work correctly for users with `is_admin: true` in their database record.

### 2026-01-04 - Scheduled Auto-Sync Feature 🔄⏰

**New Feature:** Automatic daily synchronization of hotel images from Sunhotels API to the local MySQL database.

**Backend Implementation:**
- Added `scheduled_hotel_image_sync()` async function in `server.py`
- Registered with APScheduler to run daily at 3:00 AM UTC
- Respects enable/disable setting from admin panel
- Configurable batch size (10-200 hotels per run)
- Rate-limited API calls (0.5s delay between hotels)
- Logs sync results to MongoDB settings

**New API Endpoints:**
- `GET /api/admin/db-sync/auto-sync-settings` - Get auto-sync configuration
- `PUT /api/admin/db-sync/auto-sync-settings` - Update auto-sync settings
- `POST /api/admin/db-sync/trigger-auto-sync` - Manually trigger sync job

**Admin Panel UI:**
- New "Scheduled Auto-Sync" card on Overview tab
- Enable/Disable toggle switch
- Batch size input (10-200)
- "Run Now" button for manual trigger
- "Refresh Status" button
- Last run timestamp and results display
- Next scheduled run time info

**Settings Stored in MongoDB:**
```json
{
  "auto_sync_enabled": true,
  "auto_sync_batch_size": 50,
  "auto_sync_last_run": "2026-01-04T03:00:00Z",
  "auto_sync_last_result": {
    "synced": 45,
    "failed": 5,
    "total": 50,
    "message": "Synced 45/50 hotels"
  }
}
```

**Files Modified:**
- `/app/backend/server.py` - Added scheduler job and 3 new endpoints
- `/app/frontend/src/App.js` - Added auto-sync settings UI widget

### 2026-01-04 - PWA Analytics Admin Dashboard 📱📊

**New Feature:** Comprehensive PWA (Progressive Web App) install tracking and analytics dashboard with push update capability.

**Backend Implementation:**
- Added PWA install tracking endpoints in `server.py`
- MongoDB collections: `pwa_installs`, `pwa_updates`
- Automatic user/device identification with browser detection

**New API Endpoints:**
- `POST /api/pwa/track-install` - Track new PWA installations (public)
- `POST /api/pwa/track-activity` - Heartbeat for active installs (public)
- `POST /api/pwa/save-push-subscription` - Save push notification subscription (public)
- `GET /api/admin/pwa/analytics` - Get comprehensive PWA analytics (admin)
- `POST /api/admin/pwa/push-update` - Send update notification to all devices (admin)
- `GET /api/admin/pwa/updates` - Get history of pushed updates (admin)
- `GET /api/pwa/check-update` - Check if update is available (public)

**Admin Panel UI (New "PWA Analytics" Tab):**
- **Stats Overview Cards:**
  - Total Installs
  - Registered Users (users who installed while logged in)
  - Anonymous Users (users who installed without login)
  - Active (7 days)
  
- **Push Update Section:**
  - Text area for update message
  - "Push Update to X Devices" button
  - Refresh Data button
  - Note about Service Worker cache invalidation

- **Platform & Browser Breakdown:**
  - Platform stats: Android, iOS, Windows, macOS, Linux
  - Browser stats: Chrome, Safari, Firefox, Edge

- **Recent Installs Table:**
  - User type (Registered/Anonymous badge)
  - Platform
  - Browser
  - Install date/time
  - Last active date/time

- **Update Push History:**
  - List of all pushed updates
  - Title, message, target devices count, timestamp

- **Additional Stats:**
  - Active (30 days)
  - Push Enabled count
  - Retention Rate percentage

**Frontend PWA Tracking:**
- Updated `PWAInstallProvider` to:
  - Track installs to backend on `appinstalled` event
  - Detect platform (Android/iOS/Windows/macOS/Linux)
  - Detect browser (Chrome/Safari/Firefox/Edge)
  - Send activity heartbeat every 10 minutes for installed apps
  - Store install_id in localStorage for tracking

**PWA Install Data Model:**
```json
{
  "install_id": "uuid",
  "user_id": "user_id or null",
  "user_email": "email or null",
  "is_registered_user": true/false,
  "device_info": { "screen_width": 1920, "screen_height": 1080, "standalone": true },
  "user_agent": "Mozilla/5.0...",
  "platform": "Android",
  "browser": "Chrome",
  "installed_at": "2026-01-04T14:20:00Z",
  "last_active": "2026-01-04T14:20:00Z",
  "app_version": "1.0.0",
  "push_subscription": null,
  "is_active": true
}
```

**Files Modified:**
- `/app/backend/server.py` - Added 7 new PWA endpoints
- `/app/frontend/src/App.js` - Updated PWAInstallProvider, added PWA Analytics admin tab

### 2026-01-04 - Code Refactoring Phase 1: Dead Code Removal & Page Extraction 🔧

**Major cleanup milestone reducing App.js from ~11,631 lines to ~11,074 lines (~557 lines removed):**

**1. Dead Code Removal - CheckoutPage Component (~157 lines removed)**
- Removed unused `CheckoutPage` component (lines 5484-5637)
- This component was using Stripe Embedded Checkout, which has been replaced with Stripe Hosted Checkout
- Removed unused `EmbeddedCheckoutProvider` and `EmbeddedCheckout` imports from `@stripe/react-stripe-js`
- Route `/checkout` was already non-functional and has been removed from router

**2. Page Extraction - ContactPage (~207 lines moved)**
- Extracted `ContactPage` component to `/app/frontend/src/pages/ContactPage.jsx`
- Self-contained component with:
  - Contact form with name, email, subject, message fields
  - Contact info cards (email, phone, address)
  - 24/7 support card
  - FAQ section
- Full i18n translation support
- Fetches settings from `/api/contact-settings` endpoint

**3. Page Extraction - WhoWeArePage (~208 lines moved)**
- Extracted `WhoWeArePage` component to `/app/frontend/src/pages/WhoWeArePage.jsx`
- Self-contained component with:
  - Hero section with background image and CTA
  - Benefits section (5 benefit cards)
  - Considerations section
  - What We Offer section
  - Final CTA section
- Uses `useNavigate` to redirect to home with signup param (avoids AuthContext dependency issue)
- Full dark mode support with proper border/background classes

**4. Technical Fix - AuthContext Conflict Resolution**
- Identified dual AuthContext issue: one in App.js (line 467), one in `/app/frontend/src/contexts/AuthContext.jsx`
- WhoWeArePage CTA buttons now use `navigate('/?signup=true')` instead of directly embedding AuthDialog
- This avoids the "useAuth must be used within AuthProvider" error that occurs when using the wrong context

**Files Modified:**
- `/app/frontend/src/App.js` - Removed CheckoutPage, ContactPage, WhoWeArePage; added imports for extracted pages
- `/app/frontend/src/pages/ContactPage.jsx` - New file (206 lines)
- `/app/frontend/src/pages/WhoWeArePage.jsx` - New file (188 lines)

**Next Refactoring Steps:**
1. Extract more static pages (AboutPage, ReferFriendPage)
2. Extract reusable components (GuestSelector, DestinationAutocomplete, HotelCard)
3. Consider consolidating AuthContext (currently has two separate implementations)
4. Begin backend server.py route extraction

**Frontend Structure Updated:**
```
/app/frontend/src/
├── components/
│   ├── ui/              # Shadcn UI components
│   ├── Header.jsx       # ✅ Extracted
│   ├── Footer.jsx       # ✅ Extracted
│   ├── AuthDialog.jsx   # ✅ Extracted
│   └── index.js
├── pages/
│   ├── ContactPage.jsx  # ✅ NEW - Extracted from App.js
│   ├── WhoWeArePage.jsx # ✅ NEW - Extracted from App.js
│   ├── AboutPage.jsx    # ✅ NEW - Extracted from App.js (Phase 2)
│   ├── ReferFriendPage.jsx # ✅ NEW - Extracted from App.js (Phase 2)
│   └── *.content.js     # Content reference files
├── contexts/
│   └── AuthContext.jsx
├── hooks/
│   └── useAuth.js
├── services/
│   └── api.js
├── utils/
│   ├── constants.js
│   └── pricing.js
└── App.js               # ~10,723 lines (reduced from ~11,631 → ~11,074 → ~10,723)
```

### 2026-01-04 - Code Refactoring Phase 2: Additional Page Extractions 🔧

**Continued cleanup reducing App.js from ~11,074 lines to ~10,723 lines (~351 more lines removed):**

**1. Page Extraction - AboutPage (~147 lines moved)**
- Extracted `AboutPage` component to `/app/frontend/src/pages/AboutPage.jsx`
- Self-contained component with:
  - "How Freestays Works" hero section with badge and intro text
  - 3-step process cards (Discover Hotels, Activate Pass, Save Every Time)
  - CTA section with persona cards and signup button
- Uses `useNavigate` to redirect to home with signup param (avoids AuthContext dependency issue)
- Full i18n translation support

**2. Page Extraction - ReferFriendPage (~218 lines moved)**
- Extracted `ReferFriendPage` component to `/app/frontend/src/pages/ReferFriendPage.jsx`
- Self-contained component with:
  - Hero section with "Refer Friends, Earn Rewards!" messaging
  - Referral code box with copy functionality
  - Social sharing buttons (WhatsApp, Twitter, Email)
  - How it works section (4 steps)
  - Benefits section (4 benefit cards)
  - CTA section
- **Special handling:** Created `ReferFriendPageWrapper` in App.js to pass `user` prop from App.js's internal `useAuth` context
- This avoids the AuthContext conflict issue

**3. Route Updates**
- Added `ReferFriendPageWrapper` component to bridge the auth context
- Updated route for `/refer-a-friend` to use wrapper component

**Total Lines Removed in Phase 2:** ~351 lines
**Total Lines Removed Overall:** ~908 lines (11,631 → 10,723)

**Files Modified:**
- `/app/frontend/src/App.js` - Removed AboutPage, ReferFriendPage; added imports and wrapper component
- `/app/frontend/src/pages/AboutPage.jsx` - New file (167 lines)
- `/app/frontend/src/pages/ReferFriendPage.jsx` - New file (245 lines)

**All Pages Verified Working:**
- Homepage ✅
- Contact ✅
- Who We Are ✅
- About (How It Works) ✅
- Refer a Friend ✅

**Safe to Save to GitHub:** YES - All pages tested and working correctly

### 2026-01-04 - Enhanced Referral Program & Cookie Consent 🎮🍪

**1. Gamified Referral Program - Complete Redesign**

The referral page has been completely redesigned with a modern, engaging, gamified experience:

**Visual Design:**
- Animated hero section with gradient text "Share. Earn. Travel."
- Floating animated badges ("Earn €15 Per Friend", "Reach Gold = FREE Pass")
- Animated background blobs and pulse effects
- Social proof stats banner (50K+ Members, €750K+ Rewards, 89% Book Again)

**Reward Tier System:**
| Tier | Referrals | Reward |
|------|-----------|--------|
| Starter | 0-2 | €15 per referral |
| Bronze | 3-5 | €15 + 5% extra discount |
| Silver | 6-9 | €15 + 10% extra discount |
| Gold | 10-19 | FREE Annual Pass + 15% discount |
| Diamond | 20+ | VIP Status + 20% lifetime discount |

**User Dashboard Features (logged in):**
- Circular progress indicator showing referral count
- Current tier badge with icon
- "X more to next tier" motivational message
- Quick copy code button with confetti celebration
- Social sharing buttons (WhatsApp, Twitter, Facebook, Email)

**Backend:**
- New endpoint: `GET /api/referral/leaderboard` - Returns top 10 referrers (anonymized)
- Returns total_referrals and total_referrers stats

**2. Cookie Consent Banner**

Modern, slim banner design (not a popup):
- Fixed to bottom of screen
- FreeStays logo on left
- Short, friendly message: "We use cookies to enhance your experience..."
- Two buttons: "Deny" (ghost) and "Accept All" (primary)
- Slides in from bottom with animation
- Stores preference in localStorage (`freestays_cookie_consent`)
- Only shows once per browser

**3. Email Verification Reminder**

Banner for unverified users:
- Amber-colored banner below header
- Message: "Please verify your email address to unlock all features"
- "Resend Email" button with loading state
- Dismiss button (X) to hide for session
- Only shows for logged-in users with `email_verified: false`
- Admin panel already shows Verified/Unverified status per user

**Files Created/Modified:**
- `/app/frontend/src/pages/ReferFriendPage.jsx` - Complete rewrite with gamification
- `/app/frontend/src/components/CookieConsent.jsx` - New component
- `/app/frontend/src/index.css` - Added confetti and gradient animations
- `/app/frontend/src/App.js` - Added CookieConsent, EmailVerificationReminder components
- `/app/backend/server.py` - Added leaderboard endpoint

**CSS Animations Added:**
- `animate-confetti` - Falling confetti effect
- `animate-gradient` - Moving gradient for text
- `animate-slideInUp` - Cookie banner entrance

**Testing Status:** ✅ All features verified working
- Referral page loads with tiers ✅
- Cookie banner displays on first visit ✅
- Admin shows user verification status ✅

### 2026-01-04 - Referral Leaderboard UI & Sunhotels Email Forwarding 🏆📧

**1. Referral Leaderboard UI (Enhancement)**

Added a stunning leaderboard section to the referral page:

**Left Column - Leaderboard Card:**
- Trophy icon header with "Leaderboard - Top 10 referrers"
- Ranked list with medals for top 3 (gold/silver/bronze)
- Each entry shows: rank, name, tier badge, referral count
- Empty state: "Be the first on the leaderboard!"

**Right Column - Stats & Motivation:**
- **Community Stats Card** (blue gradient):
  - Total referrals across all users
  - Active referrers count
- **Your Position Card** (for logged-in users with referrals):
  - Current rank in leaderboard
  - Progress to next tier with motivation message
- **"Did you know?" Card** (green accent):
  - Social proof: "Top referrers save €500+ per year"

**2. Sunhotels Email Forwarding Service (NEW)**

Automated service that monitors `info@freestays.eu` for Sunhotels voucher emails and forwards them with FreeStays branding to customers.

**How it works:**
1. Cron job checks inbox every 5 minutes via IMAP
2. Searches for unread emails with subject "Voucher SH*"
3. Extracts voucher info (hotel, dates, booking ref, links)
4. Matches booking to customer in database
5. Sends FreeStays-branded email with:
   - FreeStays logo & styling
   - All booking details
   - Original Sunhotels voucher links (required for hotel check-in)
   - FreeStays customer service contact
6. Marks original email as read
7. Stores in `forwarded_vouchers` collection

**New Database Collection:**
- `forwarded_vouchers`:
  - `sunhotels_ref`: "SH27827772"
  - `voucher_info`: {extracted details}
  - `forwarded_at`: timestamp
  - `original_subject`: email subject

**New API Endpoints (Admin):**
- `POST /api/admin/email-forwarding/trigger` - Manual trigger
- `GET /api/admin/email-forwarding/history` - View forwarded vouchers
- `GET /api/admin/email-forwarding/status` - Service status

**Environment Variables Added:**
```
IMAP_SERVER=imap.strato.com
IMAP_EMAIL=info@freestays.eu
IMAP_PASSWORD=***
IMAP_PORT=993
```

**Email Template Features:**
- FreeStays branding (logo, colors)
- Booking details card (hotel, dates, room, meals)
- Voucher buttons: "🖨️ Printable Voucher" & "📱 Mobile Voucher"
- Important notice warning
- Hotel notes (if present)
- Customer service contact

**Testing Status:**
- ✅ IMAP connection working
- ✅ Scheduler running (every 5 min)
- ✅ API endpoints functional
- ✅ 0 errors in manual test

**Files Modified:**
- `/app/backend/server.py` - Added SunhotelsEmailForwarder class, scheduler job, admin endpoints
- `/app/backend/.env` - Added IMAP credentials
- `/app/frontend/src/pages/ReferFriendPage.jsx` - Added leaderboard section

### 2026-01-04 - Admin Panel: Email Forwarding & Referral Tiers UI 📧🏆

**1. Email Forwarding Admin Tab (NEW)**

Full admin UI to manage and monitor the Sunhotels email forwarding service:

**Status Overview Section:**
- ✅ Configured / ❌ Not Configured indicator with IMAP status
- Total Forwarded count
- Forwarded Today count
- Scheduler status (Running/Stopped) with next check interval
- "Check Now" button to manually trigger email check

**Configuration Details:**
- IMAP Server display
- Email account display

**Forwarded Vouchers History:**
- ScrollArea with recent voucher emails
- Each voucher shows: SH reference, hotel name, client name, dates
- External link button to open original voucher
- Empty state with helpful message

**2. Referral Tiers Management Tab (NEW)**

Admin UI to configure the referral program reward tiers:

**Tier Cards (5 tiers):**
Each tier has a color-coded card with:
- Icon: ⭐ Starter, 🥉 Bronze, 🥈 Silver, 🥇 Gold, 💎 Diamond
- Editable "Min Referrals" input
- Editable "Max Referrals" input  
- Editable "Extra Discount %" input
- Calculated reward display (€15 + X%)

**Info Box:**
- Explains how the tier system works
- Base reward €15 per referral
- Extra discount applied on top of base
- Gold tier = FREE Annual Pass
- Diamond tier = VIP status

**Preview Section:**
- Shows tier configuration as badges (as seen by users)

**"Save Changes" Button:**
- Saves tier configuration to database
- Loading state while saving

**New API Endpoints:**
- `GET /api/admin/referral-tiers` - Get tier configuration (admin)
- `POST /api/admin/referral-tiers` - Save tier configuration (admin)
- `GET /api/referral/tiers` - Get tiers for frontend display (public)

**Files Modified:**
- `/app/frontend/src/App.js`:
  - Added state variables for email forwarding and referral tiers
  - Added functions: `loadEmailForwardingData`, `triggerEmailForwarding`, `loadReferralTiers`, `updateReferralTier`, `saveReferralTiers`
  - Added 2 new TabsTrigger elements
  - Added 2 new TabsContent sections (~300 lines total)
  - Added Trophy, Save, ExternalLink icons to imports
- `/app/backend/server.py`:
  - Added `ReferralTiersRequest` model
  - Added `/admin/referral-tiers` GET/POST endpoints
  - Added `/referral/tiers` public endpoint

**Testing Status:** ✅ All features verified working via screenshots
- Email Forwarding tab loads and displays status correctly
- Referral Tiers tab shows all 5 tiers with editable fields
- Save Changes button functional

### 2026-01-04 - Dynamic Referral Tiers & Check-in Reminder Emails 🎯📧

**1. Dynamic Referral Tiers (Frontend Update)**

Updated `/app/frontend/src/pages/ReferFriendPage.jsx` to fetch tiers from API:

**Changes:**
- Removed hardcoded `REWARD_TIERS` array
- Added `DEFAULT_TIERS` fallback + `TIER_STYLES` for visual styling
- Added `rewardTiers` and `loadingTiers` state variables
- New `fetchRewardTiers()` function calls `/api/referral/tiers`
- `getTier()` and `getNextTier()` now use dynamic `rewardTiers` state
- Merged API tier data with styling (`color`, `bgColor`, `textColor`, `icon`)
- Added loading spinner while fetching tiers

**Benefits:**
- Admin can change tier thresholds/discounts in real-time
- Changes reflect immediately on referral page
- No frontend deployment needed to update tiers

**2. Check-in Reminder Emails (NEW)**

Automated service that sends reminder emails 3 days before check-in:

**Email Content:**
- FreeStays branding with green accent (travel vibes!)
- "🎉 Your Trip is in 3 Days!" header
- Big "3 DAYS" countdown box
- Booking details card (hotel, dates, room type, reference)
- "View Your Voucher" button (if voucher URL available)
- Pre-trip checklist (passport, voucher, hotel address, check-in time)
- Support contact info

**Scheduler:**
- Runs daily at 9 AM UTC
- Checks for bookings where `check_in` = today + 3 days
- Only sends to `status: completed/confirmed/paid`
- Marks booking with `checkin_reminder_sent: true` after sending
- Prevents duplicate reminders

**Database Updates:**
- New fields on bookings collection:
  - `checkin_reminder_sent`: boolean
  - `checkin_reminder_sent_at`: ISO timestamp

**New API Endpoints (Admin):**
- `POST /api/admin/checkin-reminders/trigger` - Manual trigger
- `GET /api/admin/checkin-reminders/status` - Get stats (total sent, sent today, pending)
- `GET /api/admin/checkin-reminders/upcoming?days=7` - Get upcoming check-ins

**Files Modified:**
- `/app/frontend/src/pages/ReferFriendPage.jsx` - Dynamic tiers from API
- `/app/backend/server.py`:
  - Added `CheckInReminderService` class (~200 lines)
  - Added `scheduled_checkin_reminders` function
  - Added scheduler job (9 AM UTC daily)
  - Added 3 admin endpoints

**Testing Status:**
- ✅ Referral page loads tiers from API
- ✅ Check-in reminder API endpoints functional
- ✅ Scheduler running with 5 jobs

### 2026-01-04 - Check-in Reminders Admin Tab 🔔

**New Admin Tab: Check-in Reminders**

Full admin UI to monitor and manage check-in reminder emails:

**Status Overview (4 stat cards):**
- 📧 **Total Sent** (green) - All-time reminder count
- 📅 **Sent Today** (blue) - Reminders sent today
- ⏰ **Pending (3 days)** (amber) - Bookings needing reminders
- 🔄 **Next Check** - Shows "Daily at 9 AM UTC"

**"Send Now" Button:**
- Manually triggers reminder check
- Shows loading spinner while processing
- Auto-refreshes data after 5 seconds

**Last Reminder Sent:**
- Shows guest email, hotel name, and timestamp
- Only displays if at least one reminder has been sent

**Upcoming Check-ins (Next 7 Days):**
- ScrollArea with upcoming bookings
- Each card shows:
  - Days until check-in badge (Today/Tomorrow/In X days)
  - "Reminder Sent" badge (green) if already sent
  - Guest name and hotel
  - Date range and email
  - Formatted check-in date
- Amber highlight for bookings within 3 days
- Empty state with calendar icon if no upcoming check-ins

**Info Box:**
- Explains how the reminder system works
- Lists key details: 9 AM UTC, 3 days before, one reminder per booking

**Files Modified:**
- `/app/frontend/src/App.js`:
  - Added state: `checkinReminderStatus`, `upcomingCheckins`, `loadingCheckinReminders`, `triggeringReminders`
  - Added functions: `loadCheckinRemindersData`, `triggerCheckinReminders`
  - Added TabsTrigger for "Check-in Reminders"
  - Added TabsContent (~150 lines)

**Admin Panel Tabs (14 total):**
1. Overview
2. Settings
3. Price Compare
4. Last Minute
5. Pass Codes
6. Referrals
7. Referral Tiers
8. Testimonials
9. Contact Page
10. Bookings
11. Users
12. Email Forwarding
13. **Check-in Reminders** ← NEW
14. PWA Analytics


### 2026-01-06 - Editable Footer from Admin Panel 🦶

**New Admin Feature: Footer Settings**

Full admin UI to edit website footer content directly from admin panel:

**Footer Settings Card (Settings Tab):**
- **Column 1 (Company Info):**
  - Editable tagline text
  - Editable company name
  - Falls back to translation if empty
  
- **Column 2 (Quick Links):**
  - Editable column title
  - Add/remove links dynamically
  - Each link has label + URL fields
  
- **Column 3 (Legal):**
  - Editable column title
  - Add/remove links dynamically
  - Each link has label + URL fields
  
- **Column 4 (Social Links):**
  - Editable column title
  - Add/remove social links
  - Type dropdown: Website, Email, Facebook, Twitter/X, Instagram, LinkedIn, YouTube
  - Icon automatically changes based on type
  
- **Copyright:**
  - Editable copyright text
  - Supports {{year}} placeholder for auto-updating year

**Save Button:**
- Saves all footer settings to database
- Shows success toast on save

**Backend API:**
- `GET /api/settings/footer` - Public endpoint for footer settings
- `PUT /api/admin/settings` - Extended to handle footer fields

**Frontend Changes:**
- HomePage fetches footer settings from API on load
- Footer renders dynamically based on API settings
- Falls back to i18n translations if no custom settings

**Files Modified:**
- `/app/backend/server.py`:
  - Added 9 footer fields to AdminSettings model
  - Added `/api/settings/footer` endpoint
  - Extended `update_admin_settings` for footer fields
- `/app/frontend/src/App.js`:
  - Added footer settings state and fetch in HomePage
  - Added Footer Settings card in admin Settings tab (~200 lines)
  - Updated footer JSX to render dynamically

**Testing Status:**
- ✅ All 14 backend tests passed
- ✅ All frontend tests passed
- ✅ Footer content correctly updates from API

### 2026-01-06 - Popular Destinations Translations Complete 🌍

**Completed Admin Translations for Destinations Feature:**

Added missing translations to all 10 non-English languages for:
- "destinationsDesc" - Admin description
- "displayCount" - Display count label
- "currentDestinations" - Current destinations heading
- "addNewDestination" - Add button label
- "cityName", "country", "destinationId", "hotelCount" - Form labels
- "image", "imageUrl", "add" - Image labels
- "saveDestinations", "destinationsSaved", "destinationAdded" - Save actions
- "fillRequiredFields", "imageUploaded" - Validation messages
- "howToFindDestId", "destIdTip1", "destIdTip2", "destIdTip3" - Help text
- "dragToReorder" - Drag and drop instruction

**Languages Updated:**
- Danish (da), German (de), Spanish (es), French (fr)
- Italian (it), Dutch (nl), Norwegian (no), Polish (pl)
- Swedish (sv), Turkish (tr)

**Files Modified:**
- All 10 locale files in `/app/frontend/src/locales/`



### 2026-01-06 - PWA Install Banner Enhancement 📱

**Fixed PWA Banner Visibility Across All Devices:**

**Key Changes:**
- Banner now shows for ALL new visitors regardless of platform (iOS, Android, Desktop)
- Reduced banner dismissal timeout from 7 days to 3 days
- Added proper iOS Safari support with step-by-step instructions
- Added desktop browser-specific install instructions

**iOS Support:**
- Detects iOS devices (iPhone, iPad, iPod)
- Shows "Share → Add to Home Screen" instructions with visual steps
- Uses Share2 icon for visual guidance

**Android/Desktop Support:**
- Uses native `beforeinstallprompt` when available
- Falls back to manual instructions for browsers without native support
- Browser-specific instructions for Chrome, Edge, Safari, Samsung Browser
- Firefox users see message to use Chrome/Edge

**Technical Changes:**
- Added `isFirstVisit` detection for faster banner display (3s vs 5s)
- Exposed `deferredPrompt` in context for checking native install availability
- Added `pwa-banner-shown` localStorage flag
- Service worker updated to v3

**Manifest.json Updates:**
- Added unique `id: "freestays-pwa"` for proper installation
- Updated `start_url` to track PWA source
- Split maskable icon to separate entry for better compatibility

**Files Modified:**
- `/app/frontend/src/App.js` - Enhanced PWAInstallProvider and InstallAppPrompt
- `/app/frontend/public/manifest.json` - Added id, fixed icon purposes
- `/app/frontend/public/sw.js` - Bumped to v3
- `/app/frontend/src/locales/en.json` - Added iOS instruction translations


### 2026-01-06 - City Search & Next Availability Tested ✅

**Testing Completed:**
All 10 backend tests passed (100%) and all frontend tests passed.

**City Search Feature - VERIFIED WORKING:**
- Autocomplete (`/api/destinations/search`) returns cities with type='city' and proper destination_id
- Barcelona city found with destination_id=695, Barcelona Cruise Port has destination_id=21583
- When user selects a city from dropdown, `handleDestinationSelect()` correctly sets `destinationId`
- Hotel search with `destination_id` parameter works correctly via Sunhotels SearchV3 API

**Find Next Available Feature - VERIFIED WORKING:**
- Backend endpoint: `GET /api/hotels/{hotel_id}/next-availability`
- Searches up to 60 days ahead to find available dates
- Returns proper response structure: hotel_id, found, check_in, check_out, message
- Frontend: `NoRoomsAvailable` component displays "Find Next Available" button with data-testid
- Button triggers API call and shows results (either found dates or "no availability" message)

**Test Reports:**
- `/app/test_reports/iteration_15.json`
- `/app/tests/test_city_search_and_next_availability.py`

**Known Behavior (Not a Bug):**
- If user types city name but doesn't select from autocomplete dropdown, destinationId remains empty
- This is expected UX - users should select from the dropdown to get proper destination filtering

### 2026-01-06 - UI Color Changes & Dutch Translations ✅

**Button Colors Changed from Green to FreeStays Blue:**
- Homepage: "Find Next Available" button changed from `bg-green-600` to `bg-primary`
- Admin Panel: "Save Last Minute Offers" button changed to primary blue
- Admin Panel: Newsletter "Send to All" button changed to primary blue
- Admin Panel: Testimonial "Approve" button changed to primary blue
- Admin Panel: Feedback "Approve" button changed to primary blue

**FreeStays Comparison Card Changed:**
- Homepage "How It Works" section: FreeStays card changed from green to primary blue
- HowItWorksPage: Same change applied to FreeStays card

**Who We Are Page:**
- "Stay for Free!" text changed from accent (green) to white
- "Freestays" brand text changed from green to white
- CTA button changed from green to white with blue text
- Checkmarks in "What We Offer" section changed from green to primary blue

**Dutch Translations Added:**
- Added complete `contact` section to nl.json with 17 translation keys:
  - badge, emailTitle, phoneTitle, officeTitle, formTitle
  - name, email, subject, message, sending, send
  - support247, alwaysHere, faqTitle
  - faq1q, faq1a, faq2q, faq2a, faq3q, faq3a
- Also added corresponding English translations in en.json

**Files Modified:**
- `/app/frontend/src/App.js` - Button color changes
- `/app/frontend/src/pages/HowItWorksPage.jsx` - FreeStays card color
- `/app/frontend/src/pages/WhoWeArePage.jsx` - Hero and CTA colors
- `/app/frontend/src/locales/en.json` - Added contact section
- `/app/frontend/src/locales/nl.json` - Added contact section

### 2026-01-06 - Comprehensive i18n Translations Update ✅

**Pass Section - Added to all 11 languages:**
- sectionTitle, sectionSubtitle (Your FreeStays Pass section)
- guestBooking, perBooking, perYear, bookingFee
- bestValue label
- oneTimeDesc, annualDesc, guestDesc (descriptions for each pass type)
- roomFree, onlyPayMeals, noBookingFee, noBookingFeeEver
- unlimitedFreeRooms, prioritySupport, accessAllHotels
- noCommissionPrices, roomNotFree
- getPass, getAnnualPass, browseHotels
- limitedTime banner text

**Last Minute Section - Added to all 11 languages:**
- badge (Hot Deals), sectionTitle, sectionSubtitle
- viewAll, emptyTitle, emptySubtitle
- subscribeTitle, subscribeButton

**Footer Section - Added to all 11 languages:**
- tagline2, poweredBy, followUs, referFriend

**CTA Section - Added to all 11 languages:**
- heroTitle, heroSubtitle
- createAccount, learnMore

**Languages Updated:**
1. English (en.json)
2. Dutch (nl.json) 
3. German (de.json)
4. French (fr.json)
5. Spanish (es.json)
6. Italian (it.json)
7. Danish (da.json)
8. Norwegian (no.json)
9. Polish (pl.json)
10. Swedish (sv.json)
11. Turkish (tr.json)

**Note:** All pages now use translations from locale files. The How It Works section with tabs (Discover, Activate Pass, Save Big, Book & Enjoy) was already translated in previous sessions.

### 2026-01-06 - Settings Backup/Restore Feature & Translation Fixes ✅

**Settings Backup/Restore Feature:**
- Added `/api/admin/settings/export` endpoint - exports all settings as JSON
- Added `/api/admin/settings/import` endpoint - imports settings from JSON backup
- Added UI in Admin Panel > Settings tab with "Export Settings" and "Import Settings" buttons
- Warning message explains that each deployment creates fresh database

**Workflow for Settings Persistence:**
1. Before deployment: Click "Export Settings" in Admin > Settings
2. Deploy the app
3. After deployment: Login to admin, click "Import Settings" and select the JSON file
4. All settings (Stripe keys, SMTP, footer, destinations) are restored

**Translation Fixes:**
- Fixed `LastMinuteDeals` component - added `useTranslation()` hook
- Fixed `LastMinuteSection` component - added `useTranslation()` hook
- Fixed Pass Selector section - replaced all hardcoded English text with `t()` translations
- Fixed CTA section - replaced hardcoded text with translations
- Fixed Last Minute empty state text with translations
- Added missing Lucide icons: `AlertTriangle`, `Upload`

**Files Modified:**
- `/app/backend/server.py` - Added export/import endpoints
- `/app/frontend/src/App.js` - Fixed translations, added backup UI

**Note:** The preview and deployed environments use different MongoDB instances (by design). The backup/restore feature allows settings to persist across deployments.

### 2026-01-06 - Comprehensive Translation Fixes ✅

**Fixed Duplicate howItWorks Key Issue:**
- JSON had duplicate `howItWorks` sections causing second to overwrite first
- Renamed second section to `howItWorksLanding` in all 11 language files
- Homepage How It Works section now properly translates

**Fixed LastMinute Section Translation:**
- Changed from `data?.title || t()` to `t('key', fallback)` to prioritize translations
- Last Minute section now shows translated titles

**Fixed WhoWeArePage Translations:**
- Replaced all hardcoded English text with `t()` function calls
- Added comprehensive `whoWeAre` section to en.json and nl.json with:
  - Hero section (badge, titles, subtitle, CTA button)
  - Introduction text
  - Benefits section (5 cards with titles and descriptions)
  - Offerings section (9 items)
  - Considerations section (2 items with titles and descriptions)
  - Footer text

**Files Modified:**
- `/app/frontend/src/App.js` - Fixed LastMinute translation priority
- `/app/frontend/src/pages/WhoWeArePage.jsx` - Added all t() translations
- `/app/frontend/src/locales/en.json` - Added whoWeAre section, fixed duplicate howItWorks
- `/app/frontend/src/locales/nl.json` - Added whoWeAre section, fixed duplicate howItWorks
- All other locale files (de, fr, es, it, da, no, pl, sv, tr) - Fixed duplicate howItWorks

**Verified Working:**
- Homepage How It Works tabs: "Ontdek", "Activeer Pas", "Bespaar Veel", "Boek & Geniet"
- Who We Are page: "Dineer in het Hotel. Verblijf Gratis!"
- Benefit cards: "Kosteneffectief", "Eindeloze Bestemmingen", "Flexibiliteit"

### 2026-01-06 - Admin Credentials Save UX Improvement ✅

**Problem:**
Admin panel was auto-saving on every keystroke when editing sensitive credential fields (API keys, passwords). This was poor UX as it could save partial/incorrect values.

**Solution:**
Implemented explicit "Save Credentials" button workflow:

**Technical Implementation:**
1. Created `credentials` state object to hold all sensitive fields locally:
   - stripe_test_secret_key, stripe_test_publishable_key
   - stripe_live_secret_key, stripe_live_publishable_key  
   - smtp_password
   - webhook_secret, webhook_secret_2

2. Added `updateCredential(key, value)` handler - updates local state only, no API calls
3. Added `saveCredentials()` function - makes API call when user explicitly clicks save
4. Added `credentialsChanged` flag - tracks if any credential was modified
5. Added amber warning banner "You have unsaved credential changes" that appears in both Stripe and Email Settings sections when changes are pending

**User Flow:**
1. User modifies any credential field → Local state updates, `credentialsChanged = true`
2. Amber banner appears with "Save All Credentials" button
3. User clicks save → API call made, credentials persisted
4. Success toast shown, banner disappears

**Files Modified:**
- `/app/frontend/src/App.js`:
  - Added `credentials` state (lines 7934-7943)
  - Added `credentialsChanged`, `savingCredentials` state (7944-7945)
  - Added `saveCredentials()` function (8740-8756)
  - Added `updateCredential()` handler (8759-8762)
  - Updated Stripe inputs to use new handlers (10059-10104)
  - Updated SMTP password input to use new handler (10231-10232)
  - Added Save Credentials button in Stripe section (10135-10161)
  - Added Save Credentials button in Email section (10237-10263)

**Testing:**
- ✅ Backend API verified working with curl
- ✅ Settings update endpoint saves credentials correctly
- ✅ UI shows Save button in both Stripe and Email sections

### 2026-01-06 - Three New Features Implemented ✅

**1. Reset Button for Admin Credentials**
- Added "Reset" button next to "Save All Credentials" in both Stripe and Email Settings sections
- Clicking Reset restores all credential fields to their last saved values
- Added `resetCredentials()` function and `RotateCcw` icon import

**2. Dutch Translations for Refer-a-Friend Page**
- Added comprehensive Dutch translations to `nl.json` for the referral page
- Added 40+ new translation keys for the referral system
- Updated `ReferFriendPage.jsx` to use `t()` function for all text
- Translated: hero section, badges, stats, reward tiers, leaderboard, how it works steps, CTAs

**3. Translations Admin Tab (NEW FEATURE)**
- Created new "Translations" tab in Admin Panel
- Backend endpoints:
  - `GET /api/admin/translations` - Get all translations for a language
  - `GET /api/admin/translations/languages` - Get all languages with completion stats
  - `PUT /api/admin/translations` - Update translations
  - `GET /api/admin/translations/missing` - Get missing keys for a language
  - `POST /api/admin/translations/auto-translate` - AI-powered auto-translation
- Frontend features:
  - Language selector with completion percentage
  - Stats cards: Total Keys, Translated, Missing
  - Search and filter (All/Missing/Translated)
  - Inline translation editing
  - Auto-translate missing keys using Emergent LLM
  - Save and Reset buttons with change tracking
  - Languages overview grid with progress bars

**Files Modified:**
- `/app/frontend/src/App.js` - Added Reset button, Translations tab state/functions/UI
- `/app/backend/server.py` - Added translations API endpoints
- `/app/frontend/src/pages/ReferFriendPage.jsx` - Added i18n translations
- `/app/frontend/src/locales/en.json` - Added referral page translations
- `/app/frontend/src/locales/nl.json` - Added referral page translations

### 2026-01-07 - Travel Credits System & Referral Notifications ✅

**1. Travel Credits System Implemented:**

**Backend (`server.py`):**
- New tier configuration with credit amounts
- `award_travel_credits()` - Awards credits to referrer when referee buys pass
- `send_referral_credit_notification()` - Email notification with credit details
- `GET /api/user/travel-credits` - Returns user's credit balance, tier, and history
- `POST /api/user/use-credits` - Use credits during booking (cumulative deduction)
- Updated `verify_pass_purchase` to trigger credit awards

**Frontend (`App.js`):**
- New "Travel Credits" tab in user dashboard
- Credit balance card with gradient design
- Shows: Available, Total Earned, Used, Max Credits (€64.50)
- Tier badge with emoji (⭐🥉🥈🥇💎)
- "Annual Pass Required" warning for non-Annual users
- Credit usage options: F&B, Upgrades, Bookings, Services
- Credits History with transaction log

**Credit Rules:**
- Only Annual Pass holders earn credits
- 50% hard cap (€64.50 max for Annual Pass)
- Cumulative deduction: used credits reduce available balance
- Credits awarded when referee purchases a pass

**Tier Structure:**
| Tier | Refs | % | Annual Credit | One-Time Credit |
|------|------|---|---------------|-----------------|
| ⭐ Starter | 0-1 | 5% | €6.45 | €1.75 |
| 🥉 Explorer | 2-4 | 10% | €12.90 | €3.50 |
| 🥈 Insider | 5-9 | 20% | €25.80 | €7.00 |
| 🥇 Elite | 10-19 | 35% | €45.15 | €12.25 |
| 💎 Diamond | 20+ | 50% | €64.50 | €17.50 |

**2. Referral Notification Email:**
- Branded HTML email template
- Shows credit amount earned, tier, and total balance
- Lists credit usage options
- CTA to view credits in dashboard

**Translations Added:**
- English + Dutch locale files updated with 20+ new dashboard keys
- Other languages available via admin Translations tab

### 2026-01-07 - Admin Panel Referral Tiers Fix ✅

**Issue Fixed:**
- Admin panel was showing old referral tier structure (Starter, Bronze, Silver, Gold, Diamond with "extraDiscount")
- Public-facing `ReferFriendPage` showed the new system correctly
- Admin UI was out of sync with backend data

**Root Cause:**
- Backend `/api/admin/referral-tiers` endpoint had hardcoded old tier defaults
- Frontend admin UI had hardcoded old tier state and wrong field names
- Admin endpoint was using different DB key (`referral_tiers`) than public endpoint (`referral_tiers_v2`)

**Fix Applied:**

**Backend (`server.py`):**
- Updated `GET /api/admin/referral-tiers` default tiers to new structure
- Changed DB key to `referral_tiers_v2` for consistency with public endpoint
- Updated `POST /api/admin/referral-tiers` validation for new fields (feedbackPercent instead of extraDiscount)

**Frontend (`App.js`):**
- Updated default `referralTiers` state to new 5-tier structure
- Updated `updateReferralTier()` to handle new numeric fields (annualCredit, oneTimeCredit)
- Completely redesigned Referral Tiers tab UI:
  - Shows tier emoji + name + credit percentage
  - Editable fields: Min/Max Referrals, Credit % (feedback), Annual €, One-Time €
  - Displays perks badges for each tier
  - Updated info box to explain "How Travel Credit Tiers Work"
  - Preview section shows tier badges with emoji and percentages

**Verification:**
- Both `/api/referral/tiers` (public) and `/api/admin/referral-tiers` (admin) now return identical tier structure
- Admin UI correctly displays: Starter, Explorer, Insider, Elite, Diamond
- Save functionality tested and working

### 2026-01-07 - Login Popup Mobile & Forgot Password Fix ✅

**Issues Fixed:**
1. **Mobile popup too large:** The login/register dialog was extending beyond the mobile screen, cutting off the header with logo
2. **Forgot password link not working properly:** The click handler used a fragile DOM selector that didn't reliably close the dialog

**Fixes Applied:**

**Frontend (`App.js` - AuthModal component):**
- Added `max-h-[90vh] overflow-y-auto` to DialogContent for mobile scrolling
- Made header padding responsive: `p-4 sm:p-8`
- Made logo size responsive: `w-14 h-14 sm:w-20 sm:h-20`
- Made title/subtitle text responsive: `text-xl sm:text-2xl` and `text-xs sm:text-sm`
- Made form padding responsive: `p-4 sm:p-6`
- Made input heights responsive: `h-10 sm:h-12`
- Made button heights responsive: `h-10 sm:h-12`
- Reduced spacing on mobile: `space-y-3 sm:space-y-4`, `my-4 sm:my-6`, `mt-4 sm:mt-6`
- Added proper `handleForgotPassword` function that:
  - Uses the dialogCloseRef to properly close the dialog
  - Navigates to `/forgot-password` after a small delay
- Changed forgot password link from `<Link>` to `<button>` with proper click handler

**Result:**
- Login popup now fits properly on mobile screens with all elements visible
- Header with logo is no longer cut off
- Forgot password link now reliably closes the dialog and navigates to the forgot password page
- Desktop view remains unchanged and fully functional

### 2026-01-07 - Placeholder Translations & SMTP Email Options ✅

**1. Placeholder Translations for All Languages:**

Added translated placeholders for customer-facing input fields across all 11 languages:

| Field | EN | NL | DE | FR | ES |
|-------|----|----|----|----|----| 
| Name | John Doe | Jan Jansen | Max Mustermann | Jean Dupont | Juan García |
| Email | john@example.com | jan@voorbeeld.nl | max@beispiel.de | jean@exemple.fr | juan@ejemplo.es |
| Search | Where to? | Waar naartoe? | Wohin? | Où aller? | ¿A dónde? |
| Age | Age | Leeftijd | Alter | Âge | Edad |

Also translated: IT, PL, TR, SV, NO, DA

**Files Updated:**
- All 11 locale files in `/app/frontend/src/locales/`
- Added keys: `auth.namePlaceholder`, `auth.emailPlaceholder`, `auth.passwordPlaceholder`, `auth.referralCodePlaceholder`, `search.whereTo`, `search.agePlaceholder`, `newsletter.emailPlaceholder`, `booking.emailPlaceholder`
- Added child age translations: `search.childNumber`, `search.underOneYear`, `search.oneYear`, `search.years`

**Frontend Updates (`App.js`):**
- Updated auth form inputs to use `t('auth.namePlaceholder')` etc.
- Updated search destination input to use `t('search.whereTo')`
- Updated newsletter subscribe input to use `t('newsletter.emailPlaceholder')`
- Updated ChildrenAgesDialog with translations for child labels and age values
- Fixed crash: Added `useTranslation()` hook to `ChildrenAgesDialog` component

**2. SMTP Email Options:**

Updated admin panel to show a dropdown for selecting the "From Email" address:
- **Option 1:** booking@freestays.eu
- **Option 2:** info@freestays.eu

Changed from text input to `<Select>` dropdown with helper text "Email address shown as sender".

**SMTP Configuration Status:**
- Host: smtp.strato.de (port 587)
- Username: info@freestays.eu
- Email Notifications: Currently DISABLED in admin settings
- To enable: Toggle "Email Notifications" switch in Admin → Settings → Email Settings

**FRONTEND_URL Note:**
- Currently set to `https://travelar.eu` in backend/.env
- Used for password reset email links
- This is correct for production deployment

### 2026-01-07 - Admin Reset Password Feature ✅

**Feature:** Added "Reset Password" option to admin user management dropdown

**Frontend Changes (`App.js`):**
- Added state variables: `showResetPasswordDialog`, `userToResetPassword`, `newPassword`, `resettingPassword`
- Added `KeyRound` icon import from lucide-react
- Added "Reset Password" dropdown menu item with key icon
- Created Reset Password dialog with:
  - Password input (min 6 characters)
  - Validation before submission
  - Loading state during API call
  - Success/error toast notifications

**Backend Changes (`server.py`):**
- Added `AdminResetPasswordRequest` Pydantic model
- Created `POST /api/admin/users/{user_id}/reset-password` endpoint that:
  - Validates admin authentication
  - Validates password length (min 6 chars)
  - Hashes and updates the user's password
  - Invalidates all user sessions
  - Deletes any pending password reset tokens
  - Logs the action

**Dropdown Menu Order:**
1. Edit User
2. Verify Email (if not verified)
3. Reset Password ← NEW
4. ──────────────
5. Delete User (red)

**API Tested:**
- Successfully reset password for test user
- Verified login with new password works

### 2026-01-07 - CORS Fix for Login Authentication ✅

**Issues Fixed:**
1. Login with email/password was failing with "Authentication failed" error
2. Referral code showing "Loading..." instead of actual code
3. Authentication errors after password reset

**Root Cause:**
- CORS configuration had `allow_credentials=True` with `allow_origins=["*"]`
- When credentials mode is 'include', CORS cannot use wildcard '*' for origin
- Browser blocked requests due to CORS policy violation

**Fix Applied (`server.py`):**
Updated CORS middleware configuration to:
1. Specify explicit allowed origins instead of wildcard
2. Added `allow_origin_regex` to support preview subdomains
3. Allowed origins now include:
   - `http://localhost:3000`, `http://localhost:3001`
   - `https://freestays.eu`, `https://www.freestays.eu`
   - `https://travelar.eu`, `https://www.travelar.eu`
   - `https://csv-import-tool-1.preview.emergentagent.com` (regex)

**Code Change:**
```python
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=allowed_origins,  # Explicit list instead of ["*"]
    allow_origin_regex=r"https://.*\.preview\.emergentagent\.com",
    allow_methods=["*"],
    allow_headers=["*"],
)
```

**Verification:**
- Login with email/password: ✅ Working
- Referral code display: ✅ Shows "ADMIN001" 
- Dashboard access: ✅ Working
- Google login: ✅ Working (was already working)

### 2026-01-07 - Hotels Nearby Feature ✅

**Feature:** Show "Hotels nearby:" section on hotel detail page

**Implementation:**

**Frontend (`App.js` - HotelDetailPage):**
- Added state: `nearbyHotels`, `loadingNearby`, `nearbyHotelsCount`
- Added useEffect to fetch nearby hotels when viewing hotel detail
- Uses `/api/hotels/{hotelId}/alternatives` endpoint
- Displays in 4-column grid below room availability section
- Each hotel card shows: image, star rating, name, address, price, "View" button
- Clicking a hotel navigates to its detail page with same search params

**Backend (`server.py`):**
- Added default settings: `nearby_hotels_count: 4`, `nearby_hotels_title: "Hotels nearby:"`

**Admin Panel:**
- Added "Nearby Hotels" tab in admin dashboard
- Settings:
  - Number of Hotels to Show (1-8, default 4)
  - Section Title (default "Hotels nearby:")
- Info box explaining how the feature works

**Translations (all 11 languages):**
- Added `hotel.nearbyHotels` key:
  - EN: "Hotels nearby:"
  - NL: "Hotels in de buurt:"
  - DE: "Hotels in der Nähe:"
  - FR: "Hôtels à proximité:"
  - ES: "Hoteles cercanos:"
  - IT: "Hotel nelle vicinanze:"
  - PL: "Hotele w pobliżu:"
  - TR: "Yakındaki oteller:"
  - SV: "Hotell i närheten:"
  - NO: "Hoteller i nærheten:"
  - DA: "Hoteller i nærheden:"
- Added `hotel.fromPrice` key ("From", "Vanaf", "Ab", etc.)

**UI Design:**
- 4-column grid layout on desktop
- Card format with image, star badge, name, address, price
- Hover effect on cards
- "View" button with outline style
- Building2 icon in section title

### 2026-01-07 - Hotels Nearby Feature (Updated) ✅

**IMPORTANT:** This feature is SEPARATE from Last Minute and does NOT use Last Minute data.

**Location:** Right sidebar on hotel detail page, under "Complete Your Booking" card

**Implementation:**

**Frontend (`App.js` - HotelDetailPage):**
- Moved "Hotels nearby:" section from main content to right sidebar
- Always visible when viewing any hotel
- Uses same search parameters (check-in, check-out, adults, children)
- Uses hotel's destination_id or URL param
- Column layout (not grid) - shows hotel image, name, city, price per stay
- Clicking a hotel navigates to its detail page with same search params

**Design:**
- Compact card in sidebar with Building2 icon in header
- Each hotel row: 64x64 thumbnail, name, city, price per nights
- Shows "No nearby hotels found" if none available
- Loading spinner while fetching

**Admin Panel:**
- "Nearby Hotels" tab in admin dashboard
- Settings:
  - Number of Hotels to Show (1-8, default 4)
  - Section Title (default "Hotels nearby:")
- Info box explaining the feature works based on same search, NOT last minute

**Translations:**
- Added `hotel.noNearbyHotels` key in all 11 languages

**Note:** The `/api/hotels/{hotelId}/alternatives` endpoint is used to fetch nearby hotels based on destination.


### 2026-01-09 - Transfer Integration Feature ✅

**Feature:** Allow users to book airport transfers during hotel checkout using Sunhotels Transfer API.

**Backend Implementation:**
- New Pydantic models: `TransferSearchRequest`, `TransferOption`, `TransferBookingRequest`, `TransferSettingsUpdate`
- New `SunhotelsClient` methods: `search_transfers()`, `add_transfer()`
- New API endpoints:
  - `GET /api/transfers/settings` - Public endpoint for transfer configuration
  - `POST /api/transfers/search` - Search available transfers for hotel
  - `POST /api/transfers/book` - Book a transfer (called after hotel booking)
  - `GET /api/admin/transfers/settings` - Admin get transfer settings
  - `PUT /api/admin/transfers/settings` - Admin update transfer settings
  - `GET /api/admin/transfers/bookings` - Admin list transfer bookings
- Default settings stored in MongoDB: `transfers_enabled=True`, `transfers_markup_percentage=5.0`
- Transfer details included in `BookingCreate` model and stored with hotel booking
- Transfer section added to booking confirmation email template

**Frontend Implementation:**
- **Hotel Detail Page:**
  - New transfer section after facilities card
  - Shows available transfers with vehicle type, capacity, price
  - Transfer selection dialog with time picker and flight number input
  - Selected transfer carried to booking flow via URL params
- **Booking Page:**
  - Transfer params parsed from URL (`transferId`, `transferPrice`, `transferVehicle`, `transferTime`, `transferFlight`)
  - Transfer checkbox in price summary to include/exclude transfer
  - Transfer details shown: vehicle, pickup time, flight number
  - Transfer price added to total amount
- **Admin Panel:**
  - New "Transfers" tab added after "PWA Analytics"
  - Settings: Enable toggle, Markup Percentage, Show on Hotel Page, Show in Checkout
  - Save Settings button with success toast
  - Transfer Bookings table showing all booked transfers

**Email Confirmation:**
- New `generate_transfer_section_html()` helper function
- Transfer section in confirmation email shows: pickup, dropoff, date, time, flight number, price
- Message: "The driver will wait for you at the airport arrivals hall with a sign showing your name"

**Translations:**
- Added `transfer` namespace in English locale with all UI strings

**Testing:**
- All 10 backend tests passed (pytest)
- All frontend UI tests passed (Playwright)
- Test file: `/app/tests/test_transfer_integration.py`
- Report: `/app/test_reports/iteration_16.json`

### 2026-01-09 - Return Transfer Feature ✅

**Enhancement:** Added return transfer (Hotel → Airport) booking option.

**Backend Updates:**
- Extended `BookingCreate` model with return transfer fields:
  - `return_transfer_selected`, `return_transfer_id`, `return_transfer_price`
  - `return_transfer_pickup`, `return_transfer_dropoff`, `return_transfer_date`
  - `return_transfer_time`, `return_transfer_flight_number`
- Updated booking document storage to include `has_return_transfer` and `return_transfer_details`
- Updated `generate_transfer_section_html()` to show both arrival and return transfers
- Total transfer cost calculated and displayed when both are booked

**Frontend Updates:**
- **Hotel Detail Page:**
  - Added return transfer state and loading
  - UI now shows two sections: "Arrival Transfer" (Airport → Hotel) and "Return Transfer" (Hotel → Airport)
  - Both transfers use checkout date for return searches
  - Separate dialogs for selecting arrival vs return transfers
  - Total transfer cost summary when both are selected
- **Booking Page:**
  - Added return transfer URL params parsing
  - Separate checkboxes for arrival and return transfers
  - Transfer subtotal shown when any transfers selected
  - Both transfers included in final total calculation

**Email Updates:**
- Confirmation email now shows both transfers if booked
- Arrival: ✈️ Arrival Transfer (Airport → Hotel)
- Return: 🛫 Return Transfer (Hotel → Airport)
- Total transfer cost displayed when both are booked

**Translations:**
- Added new keys: `roundTrip`, `arrivalTransfer`, `returnTransfer`, `arrival`, `return`, `selectArrivalTransfer`, `selectReturnTransfer`, `arrivalTransferDesc`, `returnTransferDesc`, `transferSubtotal`


### 2026-01-09 - Affiliate Partner Integration ✅

**Feature:** Three new affiliate partner pages (Tours, Cars, Flights) with homepage banner section and admin configuration.

**Backend Implementation:**
- New API endpoints:
  - `GET /api/partners/settings` - Public endpoint for partner widget configuration
  - `GET /api/admin/partners/settings` - Admin get partner settings (flat structure)
  - `PUT /api/admin/partners/settings` - Admin update partner settings
- Default partner settings stored in MongoDB settings document:
  - `partners_section_enabled`, `partners_section_title`, `partners_section_subtitle`
  - Viator: `viator_enabled`, `viator_partner_id`, `viator_widget_ref`, `viator_page_title`, `viator_page_subtitle`
  - DiscoverCars: `discovercars_enabled`, `discovercars_aff_code`, `discovercars_utm_source`, `discovercars_utm_medium`, page title/subtitle
  - Kiwi: `kiwi_enabled`, `kiwi_affilid`, `kiwi_default_from`, `kiwi_default_to`, `kiwi_currency`, page title/subtitle

**Frontend Implementation:**
- **Homepage Partner Banner Section (`PartnersBannerSection`):**
  - "Complete Your Trip" badge
  - "Explore More Travel Experiences" title
  - "Complete your perfect vacation with our trusted partners" subtitle
  - 3 gradient cards: Tours (purple), Cars (green), Flights (blue)
  - Each card with icon, title, description, and CTA button
  - Links to respective partner pages

- **Partner Pages:**
  - `/tours` - ToursPage component with Viator widget
  - `/car-rental` - CarRentalPage component with DiscoverCars widget
  - `/flights` - FlightsPage component with Kiwi.com widget
  - Each page features:
    - Gradient hero header with badge ("Powered by [Partner]")
    - Title and subtitle (configurable from admin)
    - "Pro Tip" box encouraging hotel booking first
    - Third-party widget container
    - Benefits cards (3 per page)
    - Bottom CTA linking to other partner services

- **Admin Panel - Partners Tab:**
  - Section settings: Enable toggle, title, subtitle
  - Viator settings: Enable, Partner ID, Widget Ref, Page Title, Page Subtitle
  - DiscoverCars settings: Enable, Affiliate Code, UTM Source/Medium, Page Title/Subtitle
  - Kiwi settings: Enable, Affiliate ID, Default From/To, Currency, Page Title/Subtitle
  - "Save Partner Settings" button

**Third-Party Widget Integration:**
- **Viator:** Dynamic script injection with partner ID and widget ref
- **DiscoverCars:** Script with affiliate code and UTM parameters
- **Kiwi.com:** Iframe embed with affiliate ID and customization

**Translations:**
- Added complete `partners` section to all 11 locale files:
  - da.json, de.json, en.json, es.json, fr.json, it.json, nl.json, no.json, pl.json, sv.json, tr.json
- Translation keys: badge, sectionTitle, sectionSubtitle, hotelFirst, searchHotels, notAvailable, checkBack, loadingWidget, hotelTip, completeTrip
- Tours: title, description, cta, badge, pageTitle, pageSubtitle, hotelTip, bottomCta
- Cars: title, description, cta, badge, pageTitle, pageSubtitle, hotelTip, bottomCta, searchButton, benefit1-3 titles/descs
- Flights: title, description, cta, badge, pageTitle, pageSubtitle, hotelTip, bottomCta, benefit1-3 titles/descs

**Testing:**
- 13 backend API tests passed (100%)
- All frontend UI tests passed
- Test file: `/app/tests/test_partner_affiliates.py`
- Report: `/app/test_reports/iteration_17.json`

**Pre-configured Partner IDs:**
- Viator: Partner ID `U00202819`, Widget Ref `W-46e0b4fc-2d24-4a08-8178-2464b72e88a1`
- DiscoverCars: Affiliate Code `a_aid`, UTM Source `Travelar`
- Kiwi: Currency `EUR`


### 2026-01-10 - B2B CMS Integration & Dialog Styling Fix ✅

**Feature:** Complete B2B Pass Management CMS page with create order functionality and fix for CMS dialog styling issues.

**B2B CMS Implementation:**
- **New Page:** `/cms/b2b` - B2B Orders Management page
- **Stats Cards:** Total Orders, Pending, Revenue (€), Passes Sold
- **Orders Table:** Business name/email, Pass Type, Qty, Total, Invoice #, Status, Actions
- **Actions:** View details, Generate Invoice, Mark as Paid
- **Create B2B Order Dialog:**
  - Business Name, Address, Email, Phone, VAT Number
  - Pass Type (One-Time/Annual), Quantity, Unit Price (editable)
  - Auto-calculated total
  - Notes field
- **Order Detail Modal:** View complete order info including generated pass codes

**CMS Navigation Updated:**
- Added "B2B Orders" link to sidebar navigation (Building2 icon)
- Roles: super_admin, finance

**Dialog Styling Fix:**
- Fixed dark/unreadable dialog popups in CMS
- Changed all CMS dialogs from `bg-slate-800` to `bg-white border-gray-200 text-gray-900`
- Updated:
  - CMSB2B.jsx - Create B2B Order dialog
  - CMSAdmins.jsx - Edit Admin dialog
  - All dialogs now have white background with dark text for readability

**Files Changed:**
- `/app/frontend/src/cms/CMSB2B.jsx` - Theme-aware styling added
- `/app/frontend/src/cms/CMSLayout.jsx` - Added B2B navigation item
- `/app/frontend/src/cms/CMSAdmins.jsx` - Fixed Edit dialog styling
- `/app/frontend/src/cms/index.js` - Added CMSB2B export
- `/app/frontend/src/App.js` - Added CMSB2B import and route

**API Endpoints Used:**
- `GET /api/cms/b2b/orders` - List orders (paginated)
- `GET /api/cms/b2b/stats` - B2B statistics
- `POST /api/cms/b2b/orders` - Create B2B order
- `GET /api/cms/b2b/orders/{id}` - Order detail
- `POST /api/cms/b2b/orders/{id}/generate-invoice` - Generate invoice
- `POST /api/cms/b2b/orders/{id}/mark-paid` - Mark as paid & generate passes

**Pass Purchase API Verified:**
- `POST /api/payments/purchase-pass` - Returns Stripe checkout URL
- Works correctly for both one_time and annual pass types
- handleBuyExtraPass function in user dashboard calls this endpoint

**Testing:**
- 13 backend API tests passed (100%)
- All frontend UI tests passed
- Test file: `/app/tests/test_b2b_and_pass_purchase.py`
- Report: `/app/test_reports/iteration_20.json`


### 2026-01-10 - Admin Panel Fixes ✅

**Issue:** Multiple admin panel items not being saved to database.

**Root Causes Fixed:**

1. **After-sale templates not saving:**
   - **Cause:** Route conflict - `/admin/aftersale/{session_id}` was matching `/admin/aftersale/templates` 
   - **Fix:** Reordered routes so specific routes (`/templates`) come before parameterized routes (`/{session_id}`)

2. **Newsletter creating not stored:**
   - **Cause:** No draft/save functionality existed for newsletters
   - **Fix:** Added new endpoints:
     - `GET /api/admin/newsletter/drafts` - List drafts
     - `POST /api/admin/newsletter/drafts` - Save draft
     - `DELETE /api/admin/newsletter/drafts/{draft_id}` - Delete draft

3. **No user creation in admin Users tab:**
   - **Cause:** Only GET and PUT endpoints existed, no POST
   - **Fix:** Added `POST /api/admin/users` endpoint with:
     - Auto-generated user_id, referral_code
     - Optional password (auto-generated if not provided)
     - Pass code generation for paid passes
     - Frontend: Added "Create User" button and dialog

4. **Email forwarding:**
   - **Status:** Already automated via APScheduler (runs every 5 minutes)
   - Note: IMAP authentication failing with current credentials (`info@freestays.eu`)

5. **Auto-translate not working:**
   - **Status:** Working correctly - tested and verified
   - Uses Emergent LLM (gpt-4o-mini) for translation
   - Requires `EMERGENT_LLM_KEY` in backend/.env

**API Endpoints Added/Fixed:**
- `POST /api/admin/users` - Create new user
- `GET /api/admin/aftersale/templates` - Get templates (route reordered)
- `PUT /api/admin/aftersale/templates` - Save templates (route reordered)
- `GET /api/admin/newsletter/drafts` - List newsletter drafts
- `POST /api/admin/newsletter/drafts` - Save newsletter draft
- `DELETE /api/admin/newsletter/drafts/{draft_id}` - Delete draft

**Frontend Changes:**
- Added Create User dialog in admin Users tab
- Added `showCreateUserDialog` and `createUserForm` state variables

**Testing:**
- 22/23 tests passed (96%)
- Test file: `/app/tests/test_admin_panel_fixes.py`
- Report: `/app/test_reports/iteration_21.json`


### 2026-01-10 - B2B Manager Tab Implementation ✅

**Features Implemented:**

1. **B2B Tab for Managers:**
   - Added "B2B Orders" tab to user dashboard
   - Conditionally renders for users with `role='manager'` OR `is_admin=true`
   - Tab shows list of user's B2B orders with status badges
   - "New B2B Order" button opens order form dialog
   - Order form captures: business name, address, email, phone, VAT number, pass type, quantity, notes

2. **B2B User API Endpoints:**
   - `GET /api/b2b/my-orders` - Returns logged-in user's B2B orders
   - `POST /api/b2b/orders` - Creates B2B order request (sends email notification to admin)

3. **User Role Support:**
   - Added `role` and `is_admin` fields to login response
   - Added `role` and `is_admin` to PUT /api/admin/users endpoint
   - Roles: user, manager, admin

4. **B2BOrdersTab Component:**
   - Shows order history with status (pending, invoiced, paid, cancelled)
   - Displays pass codes when order is marked as paid
   - Empty state with CTA to create first order

**Known External Issue:**
- OAuth "Invalid state parameter" error is from Emergent Google Auth service (external)
- This happens when OAuth state token expires or session was already processed
- Not fixable on app side - users should try logging in again

**Testing:**
- Backend: 9/9 tests passed (100%)
- Frontend: 5/5 UI tests passed (100%)
- Report: `/app/test_reports/iteration_22.json`

**Files Changed:**
- `/app/backend/server.py` - B2B user endpoints, login/me response fields, user update
- `/app/frontend/src/App.js` - B2BOrdersTab component, B2B tab trigger in dashboard


### 2026-01-10 - B2B Print/PDF & CMS Fixes ✅

**Features Implemented:**

1. **B2B Print & Export Functions:**
   - **Print Stats:** Opens printable statistics report in new window
   - **Export CSV:** Downloads all B2B orders as CSV file
   - **Print Invoice:** Print button for each order with invoice number
   - Invoice HTML includes: business details, order details, pass codes, totals

2. **CMS Passes Fix:**
   - Fixed datetime comparison error (offset-naive vs offset-aware)
   - Now handles both string and datetime formats from MongoDB
   - Status badges: Active (green), Expired (red), One-Time (blue), Unknown (gray)

3. **CMS User Role Update:**
   - rob.ozinga@freestays.eu set back to role=admin, is_admin=true

**Known Issues:**
- Payments table shows payments synced from Stripe without user_email (expected - Stripe doesn't store our user IDs)
- Free passes show "unknown" status (expected - no expiry date)

**Files Changed:**
- `/app/frontend/src/cms/CMSB2B.jsx` - Added print/export functions and buttons
- `/app/frontend/src/cms/CMSPasses.jsx` - Fixed status badge handling
- `/app/backend/cms/routes.py` - Fixed datetime comparison in passes endpoint


### 2026-01-10 - Stripe Sync User Enrichment ✅

**Enhancement:** Stripe sync now enriches payments with user data by looking up emails.

**How it works:**
1. Checks multiple email sources (in priority order):
   - Checkout metadata (`user_email`, `user_id`)
   - `receipt_email` from PaymentIntent
   - `customer.email` from Stripe Customer object
   - `customer_email` from Checkout Session
2. For each email found, looks up user in database to get `user_id`
3. Updates existing payments missing user data
4. Reports `enriched` count in sync response

**Files Changed:**
- `/app/backend/cms/routes.py` - Enhanced sync_stripe_data endpoint


### 2026-01-10 - B2B Order Edit/Delete Functionality ✅

**Features Added:**

1. **Edit Order:**
   - Pencil icon button in actions column
   - Edit dialog with all order fields editable
   - Can modify: business details, pass type, quantity, price, status, notes
   - Auto-calculates total price

2. **Delete Order:**
   - Trash icon button (only for pending orders)
   - Confirmation prompt before deletion
   - Only pending orders can be deleted (paid/invoiced are protected)

**Backend Endpoints:**
- `PATCH /api/cms/b2b/orders/{order_id}` - Update any order field
- `DELETE /api/cms/b2b/orders/{order_id}` - Delete pending orders only

**Actions by Status:**
| Status | Available Actions |
|--------|-------------------|
| Pending | View, Edit, Generate Invoice, Delete |
| Invoiced | View, Edit, Print Invoice, Mark as Paid |
| Paid | View, Edit, Print Invoice |

**Files Changed:**
- `/app/frontend/src/cms/CMSB2B.jsx` - Edit dialog, delete handler, action buttons
- `/app/backend/cms/routes.py` - DELETE endpoint for B2B orders

---

## Current Status Summary (Jan 10, 2026)

### CMS Features Complete:
- ✅ Dashboard with daily summary & Stripe sync
- ✅ Users management (view, edit, create, delete)
- ✅ Passes management with status badges
- ✅ Payments with Stripe sync & user enrichment
- ✅ B2B Orders (create, edit, delete, invoice, print, export)
- ✅ Reports & Analytics
- ✅ Fraud Rules & Alerts
- ✅ Admin Users & 2FA Security
- ✅ Audit Logs
- ✅ Light/Dark mode toggle
- ✅ Email notifications for admin actions

### User Dashboard Features:
- ✅ Bookings tab
- ✅ Favorites tab
- ✅ Comparisons tab
- ✅ Pass code tab with Buy Extra Pass
- ✅ Travel Credits tab
- ✅ B2B Orders tab (for managers/admins)

### API Integrations:
- Sunhotels (hotel search/booking)
- Stripe (payments)
- Viator, DiscoverCars, Kiwi.com (affiliate widgets)
- Emergent Google Auth
- Emergent LLM (translations)
- APScheduler (background jobs)

### 2026-01-15 - Admin Authentication Fix 🔐

**Issue:** Admin login (`/admin`) was broken with "Invalid salt" error. The user's password in the `users` collection was stored as SHA256 hash (64 chars) but the login code expected bcrypt format.

**Root Cause:**
- The `users` collection had password hashed with SHA256
- The `verify_password()` function in server.py uses bcrypt
- This mismatch caused "Invalid salt" error during login

**Fix Applied:**
1. Updated admin user password to use bcrypt hash format
2. Fixed `init_database.py` script to use correct collection:
   - Changed from `cms_admins` to `admin_users` (what CMS actually uses)
   - Changed CMS password hashing from SHA256 to bcrypt
3. Both admin panels now work with same credentials

**Login System Architecture:**
| Panel | Endpoint | Collection | Password Hash |
|-------|----------|------------|---------------|
| Admin (`/admin`) | `POST /api/admin/login` | `users` (with `is_admin=true`) | bcrypt |
| CMS (`/cms`) | `POST /api/cms/auth/login` | `admin_users` | bcrypt |

**Files Changed:**
- `/app/backend/scripts/init_database.py` - Fixed collection names and hash type
- Database: Updated `rob.ozinga@freestays.eu` password to bcrypt format

**Credentials (same for both panels):**
- Email: `rob.ozinga@freestays.eu`
- Password: `Barneveld2026!@`

**Deployment Note:**
For new deployments, run: `python3 backend/scripts/init_database.py` to initialize admin credentials in both collections.


### 2026-01-18 - P0 Fix: After Sales Email Editor Media Picker 🔧

**Issue:** "Add Media" button in the After Sales Email Editor was not loading images when clicked.

**Root Cause:**
- The "Add Media" buttons opened the media picker dialog but didn't call `loadMediaLibrary()` to fetch images from MongoDB

**Fix Applied:**
- Added `loadMediaLibrary()` call to all four "Add Media" button onClick handlers in `/app/frontend/src/admin/AdminDashboardPage.jsx`:
  - No Payment / Payment Failed template
  - Stop Payment / Cancelled template
  - Not Interested template
  - New Offers / Promotions template

**Files Changed:**
- `/app/frontend/src/admin/AdminDashboardPage.jsx` (lines 3046-3180)

**Testing Verified:**
- ✅ Media picker dialog opens correctly
- ✅ Folder buttons (Root, test-images) display properly
- ✅ Images load and display in grid
- ✅ No console errors

### 2026-01-18 - Verification: Admin Panel Features ✅

**Nearby Hotels Settings:**
- ✅ UI present at Admin > Nearby Hotels
- ✅ "Number of Hotels to Show" configurable (default: 4)
- ✅ "Section Title" customizable
- ✅ Explanation of how nearby hotels work

**Testimonials Management:**
- ✅ UI present at Admin > Testimonials
- ✅ "Testimonial Management" section shows submitted testimonials
- ✅ Empty state message: "No testimonials submitted yet"
- ✅ Note: "Sample testimonials will be shown until real ones are approved"


### 2026-01-22 - Admin User Import/Export & Welcome Emails 📤📥

**User Export Feature:**
- Export all users to JSON or CSV format
- Download includes all user data (user_id, email, name, pass_code, etc.)
- API: `GET /api/admin/users/export/json` and `GET /api/admin/users/export/csv`

**User Import Feature:**
- Import new users from JSON or CSV files
- Skips users with existing emails
- Auto-generates `user_id` if not provided (pass_code is NOT auto-generated)
- API: `POST /api/admin/users/import/json` and `POST /api/admin/users/import/csv`

**Welcome Email System:**
- Post-import dialog to send welcome emails with temporary passwords
- Option to download temporary passwords or send emails
- Welcome email includes login link and temporary password
- API: `POST /api/admin/users/send-welcome-emails`

**Editable Welcome Email Template:**
- New "Email Templates" section in Admin > Email Forwarding
- Edit welcome email subject and HTML body
- Placeholders supported: `{user_name}`, `{temp_password}`, `{site_url}`
- API: `GET/PUT /api/admin/email-templates/welcome`

**Files Modified:**
- `/app/backend/server.py` - Added import/export endpoints
- `/app/frontend/src/admin/AdminDashboardPage.jsx` - Added UI for import/export

### 2026-01-22 - User Dashboard: Change Password Feature 🔑

**Feature:**
- Added "Change Password" section to Personal Data tab in user dashboard
- Validates current password before allowing change
- Password confirmation field for new password
- API: `POST /api/users/change-password`

**Files Modified:**
- `/app/backend/server.py` - Added change-password endpoint
- `/app/frontend/src/App.js` - Added Change Password UI

### 2026-01-22 - Configurable Site Domain 🌐

**Admin Domain Settings:**
- New "Domain Settings" card in Admin > Settings
- Choose between: freestays.eu, traveler.eu, or custom domain
- Custom domain input field when "Custom" is selected
- Settings stored in MongoDB `settings` collection as `site_settings`
- API: `PUT /api/admin/settings` (now accepts `site_domain` and `custom_site_domain`)

**Backend Refactoring:**
- Created `get_site_url()` helper function
- All transactional emails now use the configured domain dynamically
- Fixed hardcoded `travelar.eu` typo to use correct domain
- Emails affected: verification, password reset, welcome emails, booking confirmations

**Files Modified:**
- `/app/backend/server.py` - Added domain settings logic and get_site_url()
- `/app/frontend/src/admin/AdminDashboardPage.jsx` - Added Domain Settings UI

### 2026-01-22 - UI Fixes 🎨

**Mobile Booking Confirmation Popup:**
- Redesigned with compact layout to fit on mobile screens
- Better spacing and responsive design

**Price Comparison Popup:**
- Updated text and layout as per user request
- New translations for all 11 languages

**Mobile Checkout Summary:**
- Moved booking summary to top on mobile
- Made it sticky for better UX

### 2026-01-22 - Global Branding Change: FreeStays → Freestays ✏️

**Changed all instances of "FreeStays" to "Freestays" (single capital):**
- 51+ instances in App.js
- 14+ instances in AdminDashboardPage.jsx
- All 11 locale JSON files
- manifest.json, index.html, offline.html, sw.js
- Database documents (popup_settings, etc.)
- Testing: 15/15 branding tests passed

---

## Critical Technical Debt

### 🔴 P0: App.js Refactoring Required
- **Current size:** 11,000+ lines
- **Problem:** Causes development instability, IDE slowdowns, and merge conflicts
- **Solution:** Break down into separate page components under `/app/frontend/src/pages/`
- **Status:** CRITICAL - Must be addressed before major new features

### 🟠 P1: AdminDashboardPage.jsx Refactoring
- **Current size:** 11,000+ lines
- **Problem:** Same issues as App.js
- **Solution:** Break into smaller tab components
- **Status:** HIGH PRIORITY

---

## Pending User Verification

1. **"Apply to Live Site" button** - Admin translations tab (recurring issue)
2. **Change Password feature** - User dashboard
3. **Domain Settings feature** - Admin settings

---

## Upcoming Tasks (Prioritized)

1. **(P0)** App.js Refactoring - CRITICAL
2. **(P1)** AdminDashboardPage.jsx Refactoring  
3. **(P1)** Dashboard & Profile Redesign (Phase 5) - Verify if needed
4. **(P2)** Downloadable App proposal (PWA/Capacitor/Tauri)
5. **(P2)** A/B Testing for Email Subject Lines
6. **(P2)** Monthly Referral Contests
7. **(P3)** Consolidate /admin and /cms
8. **(P3)** Fix React child error (postponed per user)

### 2026-01-29 - Last Minute Destination Selector 🎯

**New Feature: Destination selector for Last Minute B2C=1 downloads**

Previously, the admin had to fetch from all 67 destinations at once (taking 1-2 minutes). Now admins can:

1. **Select "All Destinations"** (67 cities) - Original behavior
2. **Select a Region** (Europe 35, Asia 14, Americas 10, Africa 5, Oceania 3)
3. **Select a Specific City** (e.g., Amsterdam, Dubai, Paris)

**Features:**
- **Search box** to filter cities by name
- **Region grouping** with emojis (🇪🇺 Europe, 🌏 Asia, 🌎 Americas, 🌍 Africa, 🏝️ Oceania)
- **City IDs displayed** next to each city
- **Selected badge** shows current selection (blue for all, orange for region, red for city)
- **Clear button** to reset selection
- **Dynamic help text** showing how many cities will be fetched

**Backend Changes:**
- New endpoint: `GET /api/admin/lastminute/destinations` - Returns destinations organized by region
- Modified: `POST /api/admin/lastminute/fetch` - Now accepts optional `region` and `destination_id` parameters
- Destinations organized in `LASTMINUTE_DESTINATIONS` dictionary by region

**Frontend Changes:**
- Added destination selector UI in Admin > Last Minute tab
- Search input with icon
- Scrollable list with regions and cities
- Selection state management with `lastMinuteSelectedRegion` and `lastMinuteSelectedCity`

**Files Modified:**
- `/app/backend/server.py` - Added destinations endpoint and filtering logic
- `/app/frontend/src/admin/AdminDashboardPage.jsx` - Added destination selector UI
