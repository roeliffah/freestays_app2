"""
Test Email Verification Enforcement and Resend Verification
Tests for:
1. Unverified users blocked from login with 403 error
2. Resend verification email endpoint
3. Legacy users (without email_verified field) can still login
4. Translations for Personal Data and Booking Confirmation
"""
import pytest
import requests
import os
import json

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestEmailVerificationEnforcement:
    """Test email verification enforcement on login"""
    
    def test_unverified_user_blocked_from_login(self):
        """Test that unverified users get 403 error when trying to login"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "test-unverified@test.com",
            "password": "test123456"
        })
        
        # Should return 403 Forbidden for unverified users
        assert response.status_code == 403, f"Expected 403, got {response.status_code}: {response.text}"
        
        # Check error message contains verification info
        data = response.json()
        assert "detail" in data
        assert "verify" in data["detail"].lower(), f"Error message should mention verification: {data['detail']}"
    
    def test_unverified_user_error_message_content(self):
        """Test that the error message is informative"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "test-unverified@test.com",
            "password": "test123456"
        })
        
        assert response.status_code == 403
        data = response.json()
        
        # Error message should guide user to verify email
        error_msg = data.get("detail", "").lower()
        assert "verify" in error_msg or "verification" in error_msg
        assert "email" in error_msg
    
    def test_wrong_password_still_returns_401(self):
        """Test that wrong password returns 401, not 403"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "test-unverified@test.com",
            "password": "wrongpassword123"
        })
        
        # Wrong password should return 401 Unauthorized
        assert response.status_code == 401, f"Expected 401 for wrong password, got {response.status_code}"
    
    def test_nonexistent_user_returns_401(self):
        """Test that non-existent user returns 401"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "nonexistent-user-12345@test.com",
            "password": "anypassword"
        })
        
        assert response.status_code == 401, f"Expected 401 for non-existent user, got {response.status_code}"


class TestResendVerificationEndpoint:
    """Test the resend verification email endpoint"""
    
    def test_resend_verification_endpoint_exists(self):
        """Test that the resend verification endpoint exists"""
        response = requests.post(f"{BASE_URL}/api/auth/resend-verification", json={
            "email": "test-unverified@test.com"
        })
        
        # Should not return 404 (endpoint exists)
        assert response.status_code != 404, "Resend verification endpoint should exist"
        # Should return 200 (success)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
    
    def test_resend_verification_returns_success(self):
        """Test that resend verification returns success message"""
        response = requests.post(f"{BASE_URL}/api/auth/resend-verification", json={
            "email": "test-unverified@test.com"
        })
        
        assert response.status_code == 200
        data = response.json()
        assert "success" in data
        assert data["success"] == True
    
    def test_resend_verification_nonexistent_email(self):
        """Test resend verification with non-existent email (should not reveal if email exists)"""
        response = requests.post(f"{BASE_URL}/api/auth/resend-verification", json={
            "email": "nonexistent-email-xyz@test.com"
        })
        
        # Should return 200 to prevent email enumeration
        assert response.status_code == 200, f"Should return 200 to prevent email enumeration, got {response.status_code}"
        data = response.json()
        assert "success" in data
    
    def test_resend_verification_already_verified_user(self):
        """Test resend verification for already verified user"""
        # Using admin user which should be verified
        response = requests.post(f"{BASE_URL}/api/auth/resend-verification", json={
            "email": "rob.ozinga@freestays.eu"
        })
        
        # Should return 200 with appropriate message
        assert response.status_code == 200
        data = response.json()
        assert "success" in data


class TestLegacyUserLogin:
    """Test that legacy users (without email_verified field) can still login"""
    
    def test_admin_user_can_login(self):
        """Test that admin user (legacy/verified) can login"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "rob.ozinga@freestays.eu",
            "password": "Barneveld2026!@"
        })
        
        # Admin user should be able to login
        assert response.status_code == 200, f"Admin user should be able to login, got {response.status_code}: {response.text}"
        
        data = response.json()
        assert "user" in data
        assert "token" in data
        assert data["user"]["email"] == "rob.ozinga@freestays.eu"
    
    def test_verified_user_response_includes_email_verified(self):
        """Test that login response includes email_verified field"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "rob.ozinga@freestays.eu",
            "password": "Barneveld2026!@"
        })
        
        assert response.status_code == 200
        data = response.json()
        
        # Response should include email_verified field
        assert "user" in data
        # Legacy users should have email_verified = True (default)
        assert "email_verified" in data["user"]


class TestTranslationsLoaded:
    """Test that translations are loaded correctly for Personal Data and Booking Confirmation"""
    
    def test_german_translations_personal_data(self):
        """Test German translations for Personal Data section"""
        # Read German locale file
        with open('/app/frontend/src/locales/de.json', 'r') as f:
            de_translations = json.load(f)
        
        # Check dashboard.personalData exists
        assert "dashboard" in de_translations
        assert "personalData" in de_translations["dashboard"]
        assert de_translations["dashboard"]["personalData"] == "Persönliche Daten"
        
        # Check other personal data fields
        assert "personalInfo" in de_translations["dashboard"]
        assert "birthDate" in de_translations["dashboard"]
        assert "gender" in de_translations["dashboard"]
        assert "street" in de_translations["dashboard"]
        assert "postalCode" in de_translations["dashboard"]
        assert "city" in de_translations["dashboard"]
        assert "country" in de_translations["dashboard"]
        assert "saveProfile" in de_translations["dashboard"]
    
    def test_german_translations_booking_confirmation(self):
        """Test German translations for Booking Confirmation section"""
        with open('/app/frontend/src/locales/de.json', 'r') as f:
            de_translations = json.load(f)
        
        # Check booking.confirmSelection exists
        assert "booking" in de_translations
        assert "confirmSelection" in de_translations["booking"]
        assert de_translations["booking"]["confirmSelection"] == "Bestätigen Sie Ihre Auswahl"
        
        # Check other booking confirmation fields
        assert "reviewBeforeCheckout" in de_translations["booking"]
        assert "totalPrice" in de_translations["booking"]
        assert "agreeAndContinue" in de_translations["booking"]
    
    def test_spanish_translations_personal_data(self):
        """Test Spanish translations for Personal Data section"""
        with open('/app/frontend/src/locales/es.json', 'r') as f:
            es_translations = json.load(f)
        
        assert "dashboard" in es_translations
        assert "personalData" in es_translations["dashboard"]
        assert es_translations["dashboard"]["personalData"] == "Datos personales"
    
    def test_spanish_translations_booking_confirmation(self):
        """Test Spanish translations for Booking Confirmation section"""
        with open('/app/frontend/src/locales/es.json', 'r') as f:
            es_translations = json.load(f)
        
        assert "booking" in es_translations
        assert "confirmSelection" in es_translations["booking"]
        assert es_translations["booking"]["confirmSelection"] == "Confirma tu selección"
    
    def test_all_9_languages_have_personal_data_translations(self):
        """Test that all 9 non-EN/NL languages have Personal Data translations"""
        languages = ['de', 'da', 'es', 'fr', 'it', 'no', 'pl', 'sv', 'tr']
        
        for lang in languages:
            with open(f'/app/frontend/src/locales/{lang}.json', 'r') as f:
                translations = json.load(f)
            
            # Check dashboard.personalData exists
            assert "dashboard" in translations, f"{lang}: Missing 'dashboard' section"
            assert "personalData" in translations["dashboard"], f"{lang}: Missing 'personalData' in dashboard"
            assert translations["dashboard"]["personalData"], f"{lang}: 'personalData' is empty"
            
            # Check other personal data fields
            assert "personalInfo" in translations["dashboard"], f"{lang}: Missing 'personalInfo'"
            assert "birthDate" in translations["dashboard"], f"{lang}: Missing 'birthDate'"
            assert "gender" in translations["dashboard"], f"{lang}: Missing 'gender'"
            assert "saveProfile" in translations["dashboard"], f"{lang}: Missing 'saveProfile'"
    
    def test_all_9_languages_have_booking_confirmation_translations(self):
        """Test that all 9 non-EN/NL languages have Booking Confirmation translations"""
        languages = ['de', 'da', 'es', 'fr', 'it', 'no', 'pl', 'sv', 'tr']
        
        for lang in languages:
            with open(f'/app/frontend/src/locales/{lang}.json', 'r') as f:
                translations = json.load(f)
            
            # Check booking.confirmSelection exists
            assert "booking" in translations, f"{lang}: Missing 'booking' section"
            assert "confirmSelection" in translations["booking"], f"{lang}: Missing 'confirmSelection' in booking"
            assert translations["booking"]["confirmSelection"], f"{lang}: 'confirmSelection' is empty"
            
            # Check other booking confirmation fields
            assert "reviewBeforeCheckout" in translations["booking"], f"{lang}: Missing 'reviewBeforeCheckout'"
            assert "totalPrice" in translations["booking"], f"{lang}: Missing 'totalPrice'"
            assert "agreeAndContinue" in translations["booking"], f"{lang}: Missing 'agreeAndContinue'"


class TestAuthVerificationUI:
    """Test auth verification error translations"""
    
    def test_german_auth_verification_translations(self):
        """Test German translations for auth verification error messages"""
        with open('/app/frontend/src/locales/de.json', 'r') as f:
            de_translations = json.load(f)
        
        assert "auth" in de_translations
        assert "emailNotVerified" in de_translations["auth"]
        assert "emailNotVerifiedTitle" in de_translations["auth"]
        assert "emailNotVerifiedDesc" in de_translations["auth"]
        assert "verificationEmailSent" in de_translations["auth"]
        assert "resendVerification" in de_translations["auth"]
    
    def test_spanish_auth_verification_translations(self):
        """Test Spanish translations for auth verification error messages"""
        with open('/app/frontend/src/locales/es.json', 'r') as f:
            es_translations = json.load(f)
        
        assert "auth" in es_translations
        assert "emailNotVerified" in es_translations["auth"]
        assert "emailNotVerifiedTitle" in es_translations["auth"]
        assert "emailNotVerifiedDesc" in es_translations["auth"]
        assert "verificationEmailSent" in es_translations["auth"]
        assert "resendVerification" in es_translations["auth"]


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
