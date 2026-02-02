#!/usr/bin/env python3
"""
Direct CSV Import Script - Imports users without sending emails
Run this script to import CSV data directly to MongoDB
"""

import csv
import uuid
import hashlib
import os
from datetime import datetime, timezone, timedelta
from pymongo import MongoClient

# MongoDB connection
MONGO_URL = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
DB_NAME = os.environ.get('DB_NAME', 'test_database')

client = MongoClient(MONGO_URL)
db = client[DB_NAME]

def hash_password(password: str) -> str:
    """Hash password using SHA256"""
    return hashlib.sha256(password.encode()).hexdigest()

def generate_user_id():
    """Generate unique user ID"""
    return f"user_{uuid.uuid4().hex[:16]}"

def generate_referral_code():
    """Generate unique referral code"""
    return f"REF{uuid.uuid4().hex[:8].upper()}"

def generate_pass_code():
    """Generate unique GOLD pass code"""
    return f"GOLD-{uuid.uuid4().hex[:8].upper()}"

def import_newsletter_subscribers(filepath):
    """Import newsletter subscribers - auto-generate Annual Pass for each"""
    print(f"\n{'='*60}")
    print("IMPORTING NEWSLETTER SUBSCRIBERS")
    print(f"{'='*60}")
    
    imported = 0
    skipped = 0
    errors = []
    
    with open(filepath, 'r', encoding='utf-8-sig') as f:
        # Skip "Tabel 1" row
        lines = f.readlines()
        if lines[0].strip().startswith('Tabel'):
            lines = lines[1:]
        
        reader = csv.DictReader(lines, delimiter=';')
        
        for row in reader:
            try:
                email = row.get('Email', '').lower().strip()
                if not email or '@' not in email:
                    continue
                
                first_name = row.get('First name', '').strip()
                last_name = row.get('Last name', '').strip()
                name = f"{first_name} {last_name}".strip() or email.split('@')[0].title()
                
                # Check if user exists
                existing = db.users.find_one({"email": email})
                if existing:
                    skipped += 1
                    continue
                
                # Generate IDs
                user_id = generate_user_id()
                while db.users.find_one({"user_id": user_id}):
                    user_id = generate_user_id()
                
                referral_code = generate_referral_code()
                while db.users.find_one({"referral_code": referral_code}):
                    referral_code = generate_referral_code()
                
                # Generate Annual Pass
                pass_code = generate_pass_code()
                while db.pass_codes.find_one({"code": pass_code}):
                    pass_code = generate_pass_code()
                
                pass_expiry = (datetime.now(timezone.utc) + timedelta(days=365)).isoformat()
                
                # Generate temp password
                temp_password = uuid.uuid4().hex[:12]
                hashed_password = hash_password(temp_password)
                
                # Create user
                user_doc = {
                    "user_id": user_id,
                    "email": email,
                    "name": name,
                    "password": hashed_password,
                    "temp_password": temp_password,  # Store for later email
                    "picture": None,
                    "pass_code": pass_code,
                    "pass_type": "annual",
                    "pass_expires_at": pass_expiry,
                    "email_verified": True,
                    "referral_code": referral_code,
                    "referral_count": 0,
                    "referral_discount": 0,
                    "is_admin": False,
                    "role": "user",
                    "newsletter_subscribed": True,
                    "created_at": datetime.now(timezone.utc).isoformat(),
                    "updated_at": datetime.now(timezone.utc).isoformat(),
                    "import_type": "newsletter",
                    "import_source": "csv_direct",
                    "imported_at": datetime.now(timezone.utc).isoformat(),
                    "welcome_email_sent": False
                }
                
                db.users.insert_one(user_doc)
                
                # Store pass code
                db.pass_codes.insert_one({
                    "code": pass_code,
                    "type": "annual",
                    "used_by": user_id,
                    "used_at": datetime.now(timezone.utc).isoformat(),
                    "expires_at": pass_expiry,
                    "source": "newsletter_import",
                    "created_at": datetime.now(timezone.utc).isoformat()
                })
                
                # Add to newsletter_subscribers
                db.newsletter_subscribers.update_one(
                    {"email": email},
                    {"$set": {
                        "email": email,
                        "name": name,
                        "user_id": user_id,
                        "subscribed_at": datetime.now(timezone.utc).isoformat(),
                        "source": "csv_import"
                    }},
                    upsert=True
                )
                
                imported += 1
                
            except Exception as e:
                errors.append(f"{email}: {str(e)}")
    
    print(f"✅ Imported: {imported}")
    print(f"⏭️  Skipped (existing): {skipped}")
    if errors:
        print(f"❌ Errors: {len(errors)}")
    return imported, skipped, errors


def import_users_with_passcode(filepath):
    """Import users that already have pass codes"""
    print(f"\n{'='*60}")
    print("IMPORTING USERS WITH PASS CODES")
    print(f"{'='*60}")
    
    imported = 0
    skipped = 0
    errors = []
    
    with open(filepath, 'r', encoding='utf-8-sig') as f:
        lines = f.readlines()
        if lines[0].strip().startswith('Tabel'):
            lines = lines[1:]
        
        reader = csv.DictReader(lines, delimiter=';')
        
        for row in reader:
            try:
                email = row.get('Email', '').lower().strip()
                if not email or '@' not in email:
                    continue
                
                # Check if user exists
                existing = db.users.find_one({"email": email})
                if existing:
                    skipped += 1
                    continue
                
                name = row.get('Name', '').replace('_', ' ').strip()
                last_name = row.get('Last name', '').strip()
                if not name:
                    name = last_name or email.split('@')[0].title()
                
                pass_code = row.get('pass_code', '').strip()
                pass_type = row.get('Pass type', 'annual').lower().strip()
                pass_expires = row.get('pass_expires_at', '').strip()
                
                # Generate IDs
                user_id = generate_user_id()
                while db.users.find_one({"user_id": user_id}):
                    user_id = generate_user_id()
                
                referral_code = generate_referral_code()
                while db.users.find_one({"referral_code": referral_code}):
                    referral_code = generate_referral_code()
                
                # Parse expiry date or default to 1 year
                if pass_expires:
                    try:
                        pass_expiry = datetime.strptime(pass_expires, '%Y-%m-%d').replace(tzinfo=timezone.utc).isoformat()
                    except:
                        pass_expiry = (datetime.now(timezone.utc) + timedelta(days=365)).isoformat()
                else:
                    pass_expiry = (datetime.now(timezone.utc) + timedelta(days=365)).isoformat()
                
                # Generate temp password
                temp_password = uuid.uuid4().hex[:12]
                hashed_password = hash_password(temp_password)
                
                user_doc = {
                    "user_id": user_id,
                    "email": email,
                    "name": name,
                    "password": hashed_password,
                    "temp_password": temp_password,
                    "phone": row.get('Phone', '').strip(),
                    "address": row.get('Address', '').strip(),
                    "city": row.get('City', '').strip(),
                    "country": row.get('Country', '').strip(),
                    "postal_code": row.get('postal_code', '').strip(),
                    "picture": None,
                    "pass_code": pass_code,
                    "pass_type": pass_type if pass_type in ['annual', 'one_time', 'free'] else 'annual',
                    "pass_expires_at": pass_expiry,
                    "email_verified": True,
                    "referral_code": referral_code,
                    "referral_count": 0,
                    "referral_discount": 0,
                    "is_admin": False,
                    "role": "user",
                    "language": row.get('language', 'en').strip() or 'en',
                    "created_at": datetime.now(timezone.utc).isoformat(),
                    "updated_at": datetime.now(timezone.utc).isoformat(),
                    "import_type": "with_passcode",
                    "import_source": "csv_direct",
                    "imported_at": datetime.now(timezone.utc).isoformat(),
                    "welcome_email_sent": False
                }
                
                db.users.insert_one(user_doc)
                
                # Store pass code if provided
                if pass_code:
                    db.pass_codes.update_one(
                        {"code": pass_code},
                        {"$set": {
                            "code": pass_code,
                            "type": pass_type,
                            "used_by": user_id,
                            "used_at": datetime.now(timezone.utc).isoformat(),
                            "expires_at": pass_expiry,
                            "source": "csv_import"
                        }},
                        upsert=True
                    )
                
                imported += 1
                
            except Exception as e:
                errors.append(f"{email}: {str(e)}")
    
    print(f"✅ Imported: {imported}")
    print(f"⏭️  Skipped (existing): {skipped}")
    if errors:
        print(f"❌ Errors: {len(errors)}")
    return imported, skipped, errors


def import_users_without_passcode(filepath):
    """Import regular users without pass codes"""
    print(f"\n{'='*60}")
    print("IMPORTING REGULAR USERS (NO PASS CODE)")
    print(f"{'='*60}")
    
    imported = 0
    skipped = 0
    errors = []
    
    with open(filepath, 'r', encoding='utf-8-sig') as f:
        lines = f.readlines()
        if lines[0].strip().startswith('Tabel'):
            lines = lines[1:]
        
        reader = csv.DictReader(lines, delimiter=';')
        
        for row in reader:
            try:
                email = row.get('Email', '').lower().strip()
                if not email or '@' not in email:
                    continue
                
                # Check if user exists
                existing = db.users.find_one({"email": email})
                if existing:
                    skipped += 1
                    continue
                
                name = row.get('Name', '').replace('_', ' ').strip()
                last_name = row.get('Last name', '').strip()
                if not name:
                    name = last_name or email.split('@')[0].title()
                
                # Generate IDs
                user_id = generate_user_id()
                while db.users.find_one({"user_id": user_id}):
                    user_id = generate_user_id()
                
                referral_code = generate_referral_code()
                while db.users.find_one({"referral_code": referral_code}):
                    referral_code = generate_referral_code()
                
                # Generate temp password
                temp_password = uuid.uuid4().hex[:12]
                hashed_password = hash_password(temp_password)
                
                user_doc = {
                    "user_id": user_id,
                    "email": email,
                    "name": name,
                    "password": hashed_password,
                    "temp_password": temp_password,
                    "phone": row.get('Phone', '').strip(),
                    "address": row.get('Address', '').strip(),
                    "city": row.get('City', '').strip(),
                    "country": row.get('Country', '').strip(),
                    "postal_code": row.get('postal_code', '').strip(),
                    "picture": None,
                    "pass_code": None,
                    "pass_type": "free",
                    "pass_expires_at": None,
                    "email_verified": True,
                    "referral_code": referral_code,
                    "referral_count": 0,
                    "referral_discount": 0,
                    "is_admin": False,
                    "role": "user",
                    "language": row.get('language', 'en').strip() or 'en',
                    "created_at": datetime.now(timezone.utc).isoformat(),
                    "updated_at": datetime.now(timezone.utc).isoformat(),
                    "import_type": "regular",
                    "import_source": "csv_direct",
                    "imported_at": datetime.now(timezone.utc).isoformat(),
                    "welcome_email_sent": False
                }
                
                db.users.insert_one(user_doc)
                imported += 1
                
            except Exception as e:
                errors.append(f"{email}: {str(e)}")
    
    print(f"✅ Imported: {imported}")
    print(f"⏭️  Skipped (existing): {skipped}")
    if errors:
        print(f"❌ Errors: {len(errors)}")
    return imported, skipped, errors


def import_stripe_customers(filepath):
    """Import customers from Stripe CSV export"""
    print(f"\n{'='*60}")
    print("IMPORTING STRIPE CUSTOMERS")
    print(f"{'='*60}")
    
    imported = 0
    skipped = 0
    errors = []
    
    with open(filepath, 'r', encoding='utf-8-sig') as f:
        lines = f.readlines()
        if lines[0].strip().startswith('Tabel'):
            lines = lines[1:]
        
        # Stripe CSV uses comma delimiter
        reader = csv.DictReader(lines, delimiter=',')
        
        for row in reader:
            try:
                email = row.get('Customer Email', '').lower().strip()
                if not email or '@' not in email:
                    continue
                
                # Check if user exists
                existing = db.users.find_one({"email": email})
                if existing:
                    # Update existing user with Stripe data
                    db.users.update_one(
                        {"email": email},
                        {"$set": {
                            "is_stripe_customer": True,
                            "stripe_customer_id": row.get('Customer', ''),
                            "stripe_data": {
                                "invoice_id": row.get('id', ''),
                                "currency": row.get('Currency', ''),
                                "total": row.get('Total', ''),
                                "amount_paid": row.get('Amount Paid', ''),
                                "paid_at": row.get('Paid At (UTC)', ''),
                                "status": row.get('Status', '')
                            },
                            "updated_at": datetime.now(timezone.utc).isoformat()
                        }}
                    )
                    skipped += 1
                    continue
                
                name = row.get('Customer Name', '').strip()
                if not name:
                    name = email.split('@')[0].title()
                
                # Generate IDs
                user_id = generate_user_id()
                while db.users.find_one({"user_id": user_id}):
                    user_id = generate_user_id()
                
                referral_code = generate_referral_code()
                while db.users.find_one({"referral_code": referral_code}):
                    referral_code = generate_referral_code()
                
                # Generate Annual Pass for Stripe customers (they paid!)
                pass_code = generate_pass_code()
                while db.pass_codes.find_one({"code": pass_code}):
                    pass_code = generate_pass_code()
                
                pass_expiry = (datetime.now(timezone.utc) + timedelta(days=365)).isoformat()
                
                # Generate temp password
                temp_password = uuid.uuid4().hex[:12]
                hashed_password = hash_password(temp_password)
                
                user_doc = {
                    "user_id": user_id,
                    "email": email,
                    "name": name,
                    "password": hashed_password,
                    "temp_password": temp_password,
                    "picture": None,
                    "pass_code": pass_code,
                    "pass_type": "annual",
                    "pass_expires_at": pass_expiry,
                    "email_verified": True,
                    "referral_code": referral_code,
                    "referral_count": 0,
                    "referral_discount": 0,
                    "is_admin": False,
                    "role": "user",
                    "is_stripe_customer": True,
                    "stripe_customer_id": row.get('Customer', ''),
                    "stripe_data": {
                        "invoice_id": row.get('id', ''),
                        "currency": row.get('Currency', ''),
                        "date": row.get('Date (UTC)', ''),
                        "description": row.get('Description', ''),
                        "paid_at": row.get('Paid At (UTC)', ''),
                        "subscription": row.get('Subscription', ''),
                        "subtotal": row.get('Subtotal', ''),
                        "total_discount": row.get('Total Discount Amount', ''),
                        "applied_coupons": row.get('Applied Coupons', ''),
                        "tax": row.get('Tax', ''),
                        "tax_percent": row.get('Tax Percent', ''),
                        "total": row.get('Total', ''),
                        "amount_paid": row.get('Amount Paid', ''),
                        "exclusive_tax": row.get('Exclusive Tax Amount', ''),
                        "inclusive_tax": row.get('Inclusive Tax Amount', ''),
                        "status": row.get('Status', '')
                    },
                    "address": row.get('Customer Address Line1', '').strip(),
                    "address_line2": row.get('Customer Address Line2', '').strip(),
                    "city": row.get('Customer Address City', '').strip(),
                    "state": row.get('Customer Address State', '').strip(),
                    "postal_code": row.get('Customer Address Zip', '').strip(),
                    "country": row.get('Customer Address Country', '').strip(),
                    "created_at": datetime.now(timezone.utc).isoformat(),
                    "updated_at": datetime.now(timezone.utc).isoformat(),
                    "import_type": "stripe",
                    "import_source": "csv_direct",
                    "imported_at": datetime.now(timezone.utc).isoformat(),
                    "welcome_email_sent": False
                }
                
                db.users.insert_one(user_doc)
                
                # Store pass code
                db.pass_codes.insert_one({
                    "code": pass_code,
                    "type": "annual",
                    "used_by": user_id,
                    "used_at": datetime.now(timezone.utc).isoformat(),
                    "expires_at": pass_expiry,
                    "source": "stripe_import",
                    "created_at": datetime.now(timezone.utc).isoformat()
                })
                
                imported += 1
                
            except Exception as e:
                errors.append(f"{row.get('Customer Email', 'unknown')}: {str(e)}")
    
    print(f"✅ Imported: {imported}")
    print(f"⏭️  Skipped/Updated (existing): {skipped}")
    if errors:
        print(f"❌ Errors: {len(errors)}")
    return imported, skipped, errors


def main():
    print("\n" + "="*60)
    print("FREESTAYS CSV IMPORT - DIRECT TO DATABASE")
    print("NO EMAILS WILL BE SENT")
    print("="*60)
    
    # Get current user count
    initial_count = db.users.count_documents({})
    print(f"\nCurrent users in database: {initial_count}")
    
    # Import each file
    results = {}
    
    # 1. Newsletter subscribers
    results['newsletter'] = import_newsletter_subscribers('/tmp/newsletter_subscriptions.csv')
    
    # 2. Users with pass codes
    results['with_passcode'] = import_users_with_passcode('/tmp/user_met_code.csv')
    
    # 3. Users without pass codes
    results['regular'] = import_users_without_passcode('/tmp/users_zonder_code.csv')
    
    # 4. Stripe customers
    results['stripe'] = import_stripe_customers('/tmp/users_metpass_uitstripe.csv')
    
    # Summary
    final_count = db.users.count_documents({})
    
    print("\n" + "="*60)
    print("IMPORT COMPLETE - SUMMARY")
    print("="*60)
    print(f"Initial user count: {initial_count}")
    print(f"Final user count: {final_count}")
    print(f"Total new users: {final_count - initial_count}")
    print("\nBreakdown:")
    print(f"  Newsletter subscribers: {results['newsletter'][0]} imported, {results['newsletter'][1]} skipped")
    print(f"  Users with pass codes: {results['with_passcode'][0]} imported, {results['with_passcode'][1]} skipped")
    print(f"  Regular users: {results['regular'][0]} imported, {results['regular'][1]} skipped")
    print(f"  Stripe customers: {results['stripe'][0]} imported, {results['stripe'][1]} skipped")
    
    print("\n⚠️  IMPORTANT: Welcome emails have NOT been sent.")
    print("Users have 'welcome_email_sent': False flag.")
    print("You can send emails later from the Admin panel.")


if __name__ == "__main__":
    main()
