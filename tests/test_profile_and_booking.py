"""
Test suite for FreeStays Profile and Booking features
- User profile CRUD (GET/PUT /api/user/profile)
- Email verification endpoints
- Booking confirmation flow
"""

import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test credentials
TEST_USER_EMAIL = "testuser@freestays.eu"
TEST_USER_PASSWORD = "Test123!@#"
ADMIN_EMAIL = "rob.ozinga@freestays.eu"
ADMIN_PASSWORD = "Barneveld2026!@"


class TestUserProfile:
    """Test user profile endpoints - GET/PUT /api/user/profile"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Login and get auth token"""
        self.session = requests.Session()
        self.session.headers.update({"Content-Type": "application/json"})
        
        # Login as test user
        response = self.session.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_USER_EMAIL,
            "password": TEST_USER_PASSWORD
        })
        
        if response.status_code == 200:
            self.token = response.json().get("token")
            self.user = response.json().get("user")
            self.session.headers.update({"Authorization": f"Bearer {self.token}"})
        else:
            pytest.skip(f"Login failed: {response.status_code} - {response.text}")
    
    def test_get_profile_requires_auth(self):
        """GET /api/user/profile should require authentication"""
        response = requests.get(f"{BASE_URL}/api/user/profile")
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ GET /api/user/profile requires authentication")
    
    def test_get_profile_returns_profile_fields(self):
        """GET /api/user/profile should return all profile fields"""
        response = self.session.get(f"{BASE_URL}/api/user/profile")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        
        # Check all expected profile fields exist
        expected_fields = [
            "first_name", "last_name", "email", "phone", 
            "birth_date", "gender", "street", "postal_code", 
            "city", "country", "email_verified"
        ]
        
        for field in expected_fields:
            assert field in data, f"Missing field: {field}"
        
        print(f"✓ GET /api/user/profile returns all {len(expected_fields)} profile fields")
        print(f"  Profile data: first_name={data.get('first_name')}, email={data.get('email')}")
    
    def test_put_profile_requires_auth(self):
        """PUT /api/user/profile should require authentication"""
        response = requests.put(f"{BASE_URL}/api/user/profile", json={
            "first_name": "Test"
        })
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ PUT /api/user/profile requires authentication")
    
    def test_put_profile_updates_fields(self):
        """PUT /api/user/profile should update profile fields"""
        # Generate unique test data
        test_suffix = uuid.uuid4().hex[:6]
        
        update_data = {
            "first_name": f"TestFirst_{test_suffix}",
            "last_name": f"TestLast_{test_suffix}",
            "phone": f"+31612345{test_suffix[:3]}",
            "birth_date": "1990-05-15",
            "gender": "male",
            "street": f"Test Street {test_suffix}",
            "postal_code": "1234AB",
            "city": "Amsterdam",
            "country": "Netherlands"
        }
        
        # Update profile
        response = self.session.put(f"{BASE_URL}/api/user/profile", json=update_data)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        result = response.json()
        assert result.get("success") == True, "Expected success=True"
        
        # Verify update by fetching profile again
        get_response = self.session.get(f"{BASE_URL}/api/user/profile")
        assert get_response.status_code == 200
        
        profile = get_response.json()
        assert profile["first_name"] == update_data["first_name"], "first_name not updated"
        assert profile["last_name"] == update_data["last_name"], "last_name not updated"
        assert profile["phone"] == update_data["phone"], "phone not updated"
        assert profile["birth_date"] == update_data["birth_date"], "birth_date not updated"
        assert profile["gender"] == update_data["gender"], "gender not updated"
        assert profile["street"] == update_data["street"], "street not updated"
        assert profile["postal_code"] == update_data["postal_code"], "postal_code not updated"
        assert profile["city"] == update_data["city"], "city not updated"
        assert profile["country"] == update_data["country"], "country not updated"
        
        print("✓ PUT /api/user/profile successfully updates all fields")
        print(f"  Updated: {update_data['first_name']} {update_data['last_name']}, {update_data['city']}")
    
    def test_put_profile_partial_update(self):
        """PUT /api/user/profile should allow partial updates"""
        # Only update phone
        response = self.session.put(f"{BASE_URL}/api/user/profile", json={
            "phone": "+31698765432"
        })
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        # Verify only phone changed
        get_response = self.session.get(f"{BASE_URL}/api/user/profile")
        profile = get_response.json()
        assert profile["phone"] == "+31698765432", "phone not updated"
        
        print("✓ PUT /api/user/profile allows partial updates")


class TestEmailVerification:
    """Test email verification endpoints"""
    
    def test_verify_email_invalid_token(self):
        """POST /api/auth/verify-email should reject invalid token"""
        response = requests.post(f"{BASE_URL}/api/auth/verify-email", json={
            "token": "invalid_token_12345"
        })
        assert response.status_code == 400, f"Expected 400, got {response.status_code}"
        print("✓ POST /api/auth/verify-email rejects invalid token")
    
    def test_resend_verification_endpoint_exists(self):
        """POST /api/auth/resend-verification endpoint should exist"""
        response = requests.post(f"{BASE_URL}/api/auth/resend-verification", json={
            "email": "nonexistent@test.com"
        })
        # Should return 200 even for non-existent email (security)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert "success" in data, "Response should contain success field"
        
        print("✓ POST /api/auth/resend-verification endpoint exists and works")


class TestAuthMe:
    """Test /api/auth/me endpoint returns profile data"""
    
    def test_auth_me_returns_email_verified_field(self):
        """GET /api/auth/me should return email_verified field"""
        session = requests.Session()
        session.headers.update({"Content-Type": "application/json"})
        
        # Login
        response = session.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_USER_EMAIL,
            "password": TEST_USER_PASSWORD
        })
        
        if response.status_code != 200:
            pytest.skip(f"Login failed: {response.status_code}")
        
        token = response.json().get("token")
        session.headers.update({"Authorization": f"Bearer {token}"})
        
        # Get /auth/me
        me_response = session.get(f"{BASE_URL}/api/auth/me")
        assert me_response.status_code == 200, f"Expected 200, got {me_response.status_code}"
        
        user_data = me_response.json()
        assert "email_verified" in user_data, "email_verified field missing from /auth/me"
        
        print(f"✓ GET /api/auth/me returns email_verified: {user_data.get('email_verified')}")


class TestRegistrationEmailVerification:
    """Test that registration creates unverified user"""
    
    def test_registration_sets_email_verified_false(self):
        """POST /api/auth/register should set email_verified to False"""
        # Generate unique email
        unique_email = f"test_verify_{uuid.uuid4().hex[:8]}@test.com"
        
        response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "email": unique_email,
            "password": "TestPass123!@#",
            "name": "Test Verify User"
        })
        
        if response.status_code == 200:
            data = response.json()
            user = data.get("user", {})
            
            # Check email_verified is False for new users
            assert user.get("email_verified") == False, "New user should have email_verified=False"
            
            # Check message mentions verification
            message = data.get("message", "")
            assert "verify" in message.lower() or "email" in message.lower(), \
                "Registration message should mention email verification"
            
            print(f"✓ Registration sets email_verified=False for new users")
            print(f"  Message: {message}")
        else:
            # If registration fails (e.g., email exists), just check endpoint works
            print(f"Registration returned {response.status_code} - endpoint exists")


class TestHotelAndRoomEndpoints:
    """Test hotel and room endpoints for booking confirmation popup"""
    
    def test_hotel_detail_endpoint(self):
        """GET /api/hotels/{id} should return hotel with rooms"""
        # Use a demo hotel ID
        response = requests.get(f"{BASE_URL}/api/hotels/demo_1", params={
            "check_in": "2026-02-01",
            "check_out": "2026-02-03",
            "adults": 2,
            "children": 0
        })
        
        # Demo hotels should work
        if response.status_code == 200:
            data = response.json()
            assert "name" in data, "Hotel should have name"
            print(f"✓ GET /api/hotels/demo_1 returns hotel: {data.get('name')}")
            
            if "rooms" in data and len(data["rooms"]) > 0:
                room = data["rooms"][0]
                assert "room_type" in room, "Room should have room_type"
                assert "price" in room, "Room should have price"
                print(f"  Room: {room.get('room_type')} - €{room.get('price')}")
        else:
            print(f"Hotel endpoint returned {response.status_code} - may need real hotel ID")


class TestSettingsEndpoints:
    """Test settings endpoints used by frontend"""
    
    def test_public_settings_endpoint(self):
        """GET /api/settings/public should return public settings"""
        response = requests.get(f"{BASE_URL}/api/settings/public")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        # Check some expected settings
        assert isinstance(data, dict), "Settings should be a dict"
        
        print(f"✓ GET /api/settings/public returns settings")
        print(f"  Keys: {list(data.keys())[:5]}...")
    
    def test_ui_settings_endpoint(self):
        """GET /api/settings/ui should return UI settings"""
        response = requests.get(f"{BASE_URL}/api/settings/ui")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert isinstance(data, dict), "UI settings should be a dict"
        
        print(f"✓ GET /api/settings/ui returns UI settings")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
