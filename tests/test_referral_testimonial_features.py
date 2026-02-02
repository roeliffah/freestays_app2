"""
Test suite for FreeStays new features:
1. Admin Testimonial Approval Workflow
2. Referral Program with €15 discount
3. Admin Referral Management

Tests cover:
- Admin testimonials API (GET /api/admin/testimonials)
- Admin testimonial approval/rejection (PUT /api/admin/testimonials/{id})
- Admin referrals API (GET /api/admin/referrals)
- Admin referral stats API (GET /api/admin/referral-stats)
- User referral code API (GET /api/referral/my-code)
- Referral code validation API (GET /api/referral/validate/{code})
- New user referral_code field generation
"""

import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test credentials
TEST_USER_EMAIL = "newuser_test@example.com"
TEST_USER_PASSWORD = "test123456"
ADMIN_EMAIL = "rob.ozinga@freestays.eu"
ADMIN_PASSWORD = "Barneveld2026!@"


class TestAdminAuthentication:
    """Test admin authentication for protected endpoints"""
    
    def test_admin_login_success(self):
        """Admin can login with valid credentials"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        assert response.status_code == 200, f"Admin login failed: {response.text}"
        data = response.json()
        assert "token" in data, "No token in admin login response"
        assert data.get("success") == True
        return data["token"]


class TestAdminTestimonials:
    """Test admin testimonial management endpoints"""
    
    @pytest.fixture
    def admin_token(self):
        """Get admin authentication token"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip("Admin authentication failed")
    
    def test_get_admin_testimonials_requires_auth(self):
        """GET /api/admin/testimonials requires admin authentication"""
        response = requests.get(f"{BASE_URL}/api/admin/testimonials")
        assert response.status_code == 401, "Should require admin auth"
    
    def test_get_admin_testimonials_success(self, admin_token):
        """GET /api/admin/testimonials returns testimonials list"""
        response = requests.get(
            f"{BASE_URL}/api/admin/testimonials",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200, f"Failed to get testimonials: {response.text}"
        data = response.json()
        assert "testimonials" in data, "Response should contain testimonials key"
        assert isinstance(data["testimonials"], list), "Testimonials should be a list"
    
    def test_update_testimonial_status_requires_auth(self):
        """PUT /api/admin/testimonials/{id} requires admin authentication"""
        response = requests.put(f"{BASE_URL}/api/admin/testimonials/test_id?status=approved")
        assert response.status_code == 401, "Should require admin auth"


class TestAdminReferrals:
    """Test admin referral management endpoints"""
    
    @pytest.fixture
    def admin_token(self):
        """Get admin authentication token"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip("Admin authentication failed")
    
    def test_get_admin_referrals_requires_auth(self):
        """GET /api/admin/referrals requires admin authentication"""
        response = requests.get(f"{BASE_URL}/api/admin/referrals")
        assert response.status_code == 401, "Should require admin auth"
    
    def test_get_admin_referrals_success(self, admin_token):
        """GET /api/admin/referrals returns referrals list"""
        response = requests.get(
            f"{BASE_URL}/api/admin/referrals",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200, f"Failed to get referrals: {response.text}"
        data = response.json()
        assert "referrals" in data, "Response should contain referrals key"
        assert isinstance(data["referrals"], list), "Referrals should be a list"
        assert "total" in data, "Response should contain total count"
    
    def test_get_admin_referral_stats_requires_auth(self):
        """GET /api/admin/referral-stats requires admin authentication"""
        response = requests.get(f"{BASE_URL}/api/admin/referral-stats")
        assert response.status_code == 401, "Should require admin auth"
    
    def test_get_admin_referral_stats_success(self, admin_token):
        """GET /api/admin/referral-stats returns stats with required fields"""
        response = requests.get(
            f"{BASE_URL}/api/admin/referral-stats",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200, f"Failed to get referral stats: {response.text}"
        data = response.json()
        
        # Verify required stats fields
        assert "total_referrals" in data, "Should have total_referrals"
        assert "pending_referrals" in data, "Should have pending_referrals"
        assert "used_referrals" in data, "Should have used_referrals"
        assert "total_discount_given" in data, "Should have total_discount_given"
        
        # Verify types
        assert isinstance(data["total_referrals"], int), "total_referrals should be int"
        assert isinstance(data["pending_referrals"], int), "pending_referrals should be int"
        assert isinstance(data["used_referrals"], int), "used_referrals should be int"


class TestUserReferralCode:
    """Test user referral code endpoints"""
    
    @pytest.fixture
    def user_token(self):
        """Get user authentication token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_USER_EMAIL,
            "password": TEST_USER_PASSWORD
        })
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip("User authentication failed")
    
    def test_get_my_referral_code_requires_auth(self):
        """GET /api/referral/my-code requires authentication"""
        response = requests.get(f"{BASE_URL}/api/referral/my-code")
        assert response.status_code == 401, "Should require authentication"
    
    def test_get_my_referral_code_success(self, user_token):
        """GET /api/referral/my-code returns user's referral code and stats"""
        response = requests.get(
            f"{BASE_URL}/api/referral/my-code",
            headers={"Authorization": f"Bearer {user_token}"}
        )
        assert response.status_code == 200, f"Failed to get referral code: {response.text}"
        data = response.json()
        
        # Verify required fields
        assert "referral_code" in data, "Should have referral_code"
        assert "referral_count" in data, "Should have referral_count"
        assert "discount_amount" in data, "Should have discount_amount"
        assert "referral_enabled" in data, "Should have referral_enabled"
        
        # Verify referral code format (starts with FS)
        referral_code = data["referral_code"]
        assert referral_code.startswith("FS"), f"Referral code should start with FS, got: {referral_code}"
        assert len(referral_code) == 10, f"Referral code should be 10 chars, got: {len(referral_code)}"
        
        # Verify discount amount is €15 by default
        assert data["discount_amount"] == 15.0, f"Default discount should be €15, got: {data['discount_amount']}"


class TestReferralCodeValidation:
    """Test referral code validation endpoint"""
    
    @pytest.fixture
    def valid_referral_code(self):
        """Get a valid referral code from test user"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_USER_EMAIL,
            "password": TEST_USER_PASSWORD
        })
        if response.status_code == 200:
            token = response.json().get("token")
            code_response = requests.get(
                f"{BASE_URL}/api/referral/my-code",
                headers={"Authorization": f"Bearer {token}"}
            )
            if code_response.status_code == 200:
                return code_response.json().get("referral_code")
        pytest.skip("Could not get valid referral code")
    
    def test_validate_referral_code_invalid(self):
        """GET /api/referral/validate/{code} returns invalid for non-existent code"""
        response = requests.get(f"{BASE_URL}/api/referral/validate/INVALID123")
        assert response.status_code == 200, f"Validation endpoint failed: {response.text}"
        data = response.json()
        assert data["valid"] == False, "Invalid code should return valid=False"
    
    def test_validate_referral_code_valid(self, valid_referral_code):
        """GET /api/referral/validate/{code} returns valid for existing code"""
        response = requests.get(f"{BASE_URL}/api/referral/validate/{valid_referral_code}")
        assert response.status_code == 200, f"Validation endpoint failed: {response.text}"
        data = response.json()
        
        assert data["valid"] == True, f"Valid code should return valid=True, got: {data}"
        assert "referrer_name" in data, "Should include referrer name"
        assert "discount_amount" in data, "Should include discount amount"
        assert data["discount_amount"] == 15.0, f"Discount should be €15, got: {data['discount_amount']}"


class TestNewUserReferralCodeGeneration:
    """Test that new users get referral_code field automatically"""
    
    def test_user_has_referral_code_field(self):
        """Existing user should have referral_code field"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_USER_EMAIL,
            "password": TEST_USER_PASSWORD
        })
        assert response.status_code == 200, f"Login failed: {response.text}"
        data = response.json()
        
        # Check user object has referral_code
        user = data.get("user", {})
        assert "referral_code" in user, "User should have referral_code field"
        
        referral_code = user["referral_code"]
        assert referral_code is not None, "referral_code should not be None"
        assert referral_code.startswith("FS"), f"Referral code should start with FS, got: {referral_code}"


class TestAdminReferralSettings:
    """Test admin can update referral settings"""
    
    @pytest.fixture
    def admin_token(self):
        """Get admin authentication token"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip("Admin authentication failed")
    
    def test_get_settings_includes_referral_settings(self, admin_token):
        """GET /api/admin/settings includes referral program settings"""
        response = requests.get(
            f"{BASE_URL}/api/admin/settings",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200, f"Failed to get settings: {response.text}"
        data = response.json()
        
        # Verify referral settings exist
        assert "referral_enabled" in data, "Should have referral_enabled setting"
        assert "referral_discount_amount" in data, "Should have referral_discount_amount setting"
    
    def test_update_referral_discount_amount(self, admin_token):
        """Admin can update referral discount amount"""
        # First get current value
        get_response = requests.get(
            f"{BASE_URL}/api/admin/settings",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        original_amount = get_response.json().get("referral_discount_amount", 15.0)
        
        # Update to new value
        new_amount = 20.0
        update_response = requests.put(
            f"{BASE_URL}/api/admin/settings",
            json={"referral_discount_amount": new_amount},
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert update_response.status_code == 200, f"Failed to update settings: {update_response.text}"
        
        # Verify update
        verify_response = requests.get(
            f"{BASE_URL}/api/admin/settings",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert verify_response.json().get("referral_discount_amount") == new_amount
        
        # Restore original value
        requests.put(
            f"{BASE_URL}/api/admin/settings",
            json={"referral_discount_amount": original_amount},
            headers={"Authorization": f"Bearer {admin_token}"}
        )


class TestPublicTestimonialsAPI:
    """Test public testimonials endpoint"""
    
    def test_get_public_testimonials(self):
        """GET /api/testimonials returns testimonials for homepage"""
        response = requests.get(f"{BASE_URL}/api/testimonials")
        assert response.status_code == 200, f"Failed to get testimonials: {response.text}"
        data = response.json()
        
        assert "testimonials" in data, "Response should contain testimonials"
        testimonials = data["testimonials"]
        assert isinstance(testimonials, list), "Testimonials should be a list"
        
        # Should have sample testimonials if no approved ones
        if len(testimonials) > 0:
            testimonial = testimonials[0]
            assert "testimonial_id" in testimonial, "Should have testimonial_id"
            assert "user_name" in testimonial, "Should have user_name"
            assert "rating" in testimonial, "Should have rating"
            assert "title" in testimonial, "Should have title"
            assert "content" in testimonial, "Should have content"


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
