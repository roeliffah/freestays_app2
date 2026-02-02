# FreeStays Voucher System Documentation

## Overview

The FreeStays booking voucher system integrates with Sunhotels API to fetch and send travel vouchers to customers after their booking is confirmed.

---

## Voucher Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           VOUCHER FLOW                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  1. BOOKING CREATION                                                         │
│     ┌──────────────┐         ┌──────────────┐         ┌──────────────┐      │
│     │   Customer   │ ──────► │   FreeStays  │ ──────► │  Sunhotels   │      │
│     │   Books Room │         │   Backend    │         │    API       │      │
│     └──────────────┘         └──────────────┘         └──────────────┘      │
│                                    │                         │               │
│                                    │                         │               │
│  2. BOOKING CONFIRMATION           │                         │               │
│                                    │◄────────────────────────┘               │
│                                    │  Returns:                               │
│                                    │  - sunhotels_booking_id                 │
│                                    │  - voucher URL (sunhotels.com/Voucher)  │
│                                    │                                         │
│                                    ▼                                         │
│  3. VOUCHER EMAIL                ┌──────────────┐                           │
│                                  │   MongoDB    │                           │
│                                  │   Booking    │                           │
│                                  └──────────────┘                           │
│                                    │                                         │
│                                    │ Trigger: voucher_url exists            │
│                                    ▼                                         │
│                               ┌──────────────┐                              │
│                               │  Send Email  │                              │
│                               │  with Voucher│                              │
│                               └──────────────┘                              │
│                                    │                                         │
│                                    ▼                                         │
│                               ┌──────────────┐                              │
│                               │   Customer   │                              │
│                               │   Inbox      │                              │
│                               └──────────────┘                              │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Sunhotels Voucher URL Format

```
https://www.sunhotels.com/en/Voucher/?id={SUNHOTELS_BOOKING_ID}
```

Example:
```
https://www.sunhotels.com/en/Voucher/?id=SH27827772
```

---

## Voucher Content Structure

The Sunhotels voucher contains the following fields:

| Field | Description | Example |
|-------|-------------|---------|
| **PROPERTY** | Hotel name | Citymax Hotel Sharjah |
| **ADDRESS** | Full hotel address | Wahda Road Abu Shagara District 25243 Sharjah UAE |
| **PHONE** | Hotel phone number | +971 6 598 5000 |
| **ROOMS/APTS** | Number of rooms booked | 1 |
| **ROOM TYPE** | Type of room | Twin room |
| **BOARD/REGIMEN** | Meal plan | No meals / Breakfast included |
| **ARRIVAL DATE** | Check-in date | 2026-01-05 |
| **DEPARTURE DATE** | Check-out date | 2026-01-06 |
| **CLIENT'S NAME** | Guest names | TALAL ALQASMI, ABEER ALSULAIMI |
| **Sunhotels BOOKING NO** | Sunhotels reference | SH27827772 |
| **IMPORTANT INFORMATION** | Contact info and booking reference | 881013405 |
| **BOOKING NOTES** | Terms, policies, special notes | No show policy, Tourism fees, etc. |

---

## Email Flow

### 1. Booking Confirmation Email
Sent immediately after successful Sunhotels booking.

**Subject:** `Your Booking is Confirmed! - {Hotel Name} - FreeStays`

**Contains:**
- Booking reference numbers
- Hotel details
- Check-in/out dates
- Guest information
- Payment confirmation

### 2. Voucher Email
Sent when voucher URL is available (usually within seconds of booking).

**Subject:** `Your Travel Voucher for {Hotel Name} - FreeStays`

**Contains:**
- FreeStays branded header (NOT WebBeds logo)
- Booking summary (hotel, dates, references)
- "View & Print Voucher" button → links to Sunhotels voucher page
- Important notice about presenting voucher at check-in
- Travel tips

---

## Backend Implementation

### File: `/app/backend/server.py`

### Key Functions:

#### 1. `SunhotelsAPI.book()` (Line ~5100)
Creates booking with Sunhotels and retrieves voucher URL.

```python
# Returns from Sunhotels booking:
{
    "success": True,
    "sunhotels_booking_id": "SH27827772",
    "voucher": "https://www.sunhotels.com/en/Voucher/?id=SH27827772",
    "hotel_name": "...",
    # ... other details
}
```

#### 2. `EmailService.send_voucher_email()` (Line ~2203)
Sends voucher email to customer.

```python
async def send_voucher_email(booking: Dict, voucher_url: str):
    """Send travel voucher email to customer with voucher content embedded"""
    # Fetches voucher content from Sunhotels
    # Strips WebBeds branding
    # Wraps in FreeStays branded email template
    # Sends via SMTP
```

#### 3. Automatic Voucher Sending (Line ~8954)
After booking creation, voucher is automatically sent:

```python
# In booking confirmation flow:
voucher_url = sunhotels_result.get("voucher")
if voucher_url:
    await EmailService.send_voucher_email(updated_booking, voucher_url)
```

---

## Admin Panel Management

### Location: `/admin/dashboard` → "Bookings" tab

### Admin Actions for Vouchers:

| Button | Endpoint | Description |
|--------|----------|-------------|
| **Resend Email** | `POST /api/admin/email/resend/{booking_id}` | Resend confirmation email |
| **Sunhotels Sync** | `POST /api/admin/bookings/{id}/send-confirmation` | Fetch fresh data from Sunhotels + send confirmation + voucher |
| **Send Voucher** | `POST /api/admin/bookings/{id}/send-voucher` | Resend just the voucher email |

### Booking Card Shows:
- ✓ **Voucher Sent** indicator if `voucher_sent: true`
- Sent date: `voucher_sent_at`

---

## Database Schema

### `bookings` collection:

```javascript
{
  "_id": ObjectId,
  "booking_id": "BK-XXXXXXXX",
  "sunhotels_booking_id": "SH27827772",
  "voucher_url": "https://www.sunhotels.com/en/Voucher/?id=SH27827772",
  "voucher_sent": true,
  "voucher_sent_at": "2026-01-05T10:30:00Z",
  // ... other booking fields
}
```

---

## API Endpoints

### Public:
- None (vouchers are internal)

### Admin:
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/admin/bookings/{id}/send-voucher` | Send/resend voucher email |
| POST | `/api/admin/bookings/{id}/send-confirmation` | Fetch from Sunhotels + send all emails |
| GET | `/api/admin/bookings/{id}` | Get booking with voucher status |

---

## Troubleshooting

### Voucher Not Received

1. **Check booking status**
   - Is `sunhotels_booking_id` present?
   - Is `voucher_url` present?

2. **Check voucher_sent status**
   - Is `voucher_sent: true`?
   - When was `voucher_sent_at`?

3. **Manual resend**
   - Go to Admin → Bookings
   - Find the booking
   - Click "Send Voucher" or "Sunhotels Sync"

4. **Check SMTP settings**
   - Admin → Settings → SMTP Configuration
   - Verify credentials are correct

### Voucher URL Missing

If `voucher_url` is null after booking:

1. The booking might still be processing at Sunhotels
2. Use "Sunhotels Sync" button to fetch fresh data
3. Check Sunhotels booking ID format (should be SH + numbers)

---

## Future Improvements

1. **PDF Voucher Generation**
   - Generate FreeStays-branded PDF voucher locally
   - Include QR code for easy scanning at hotel

2. **Voucher Caching**
   - Cache voucher content to avoid repeated API calls
   - Serve from local storage

3. **Multi-language Vouchers**
   - Generate vouchers in customer's preferred language
   - Use Sunhotels language parameter if available

4. **WhatsApp Integration**
   - Send voucher via WhatsApp in addition to email
   - Better delivery rates in some regions

---

## Quick Reference

### Voucher Email Trigger Points:
1. ✅ Automatic after successful booking (if voucher_url exists)
2. ✅ Manual via "Sunhotels Sync" button in admin
3. ✅ Manual via "Send Voucher" button in admin

### Required for Voucher:
- ✅ `sunhotels_booking_id` in booking
- ✅ `voucher_url` in booking (or fetched via API)
- ✅ SMTP enabled and configured
- ✅ Guest email address

### Voucher URL Construction:
```
https://www.sunhotels.com/en/Voucher/?id={sunhotels_booking_id}
```

---

*Last updated: January 2026*
