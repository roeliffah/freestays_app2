"""
Test cancellation request API endpoint
Tests the POST /api/bookings/{booking_id}/cancellation-request endpoint
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test credentials
TEST_USER_EMAIL = "freestayseu@gmail.com"
TEST_USER_PASSWORD = "Test123!"

class TestCancellationRequestAPI:
    """Tests for the cancellation request endpoint"""
    
    @pytest.fixture
    def auth_token(self):
        """Get authentication token for test user"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_USER_EMAIL,
            "password": TEST_USER_PASSWORD
        })
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip(f"Authentication failed: {response.status_code} - {response.text}")
    
    @pytest.fixture
    def user_bookings(self, auth_token):
        """Get user's bookings"""
        response = requests.get(f"{BASE_URL}/api/bookings", headers={
            "Authorization": f"Bearer {auth_token}"
        })
        if response.status_code == 200:
            return response.json().get("bookings", [])
        return []
    
    def test_cancellation_request_without_auth(self):
        """Test that cancellation request requires authentication"""
        response = requests.post(f"{BASE_URL}/api/bookings/fake-booking-id/cancellation-request")
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ Cancellation request correctly requires authentication")
    
    def test_cancellation_request_invalid_booking(self, auth_token):
        """Test cancellation request for non-existent booking"""
        response = requests.post(
            f"{BASE_URL}/api/bookings/non-existent-booking-123/cancellation-request",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print("✓ Cancellation request correctly returns 404 for non-existent booking")
    
    def test_cancellation_request_endpoint_exists(self, auth_token):
        """Test that the cancellation request endpoint exists and responds"""
        # Use a fake booking ID - should return 404 (not 405 Method Not Allowed)
        response = requests.post(
            f"{BASE_URL}/api/bookings/test-booking-id/cancellation-request",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        # Should be 404 (booking not found) not 405 (method not allowed)
        assert response.status_code in [404, 400, 403], f"Expected 404/400/403, got {response.status_code}"
        print(f"✓ Cancellation request endpoint exists (returned {response.status_code})")


class TestHeaderNavigationAPI:
    """Tests for header navigation pages"""
    
    def test_refer_a_friend_page_loads(self):
        """Test that /refer-a-friend page loads"""
        response = requests.get(f"{BASE_URL}/refer-a-friend", allow_redirects=True)
        # Frontend routes return 200 from the React app
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        print("✓ Refer a Friend page loads")
    
    def test_contact_page_loads(self):
        """Test that /contact page loads"""
        response = requests.get(f"{BASE_URL}/contact", allow_redirects=True)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        print("✓ Contact page loads")


class TestUserDashboard:
    """Tests for user dashboard functionality"""
    
    @pytest.fixture
    def auth_token(self):
        """Get authentication token for test user"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_USER_EMAIL,
            "password": TEST_USER_PASSWORD
        })
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip(f"Authentication failed: {response.status_code}")
    
    def test_login_success(self):
        """Test login with test credentials"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_USER_EMAIL,
            "password": TEST_USER_PASSWORD
        })
        assert response.status_code == 200, f"Login failed: {response.status_code}"
        data = response.json()
        assert "token" in data, "Token not in response"
        assert "user" in data, "User not in response"
        print(f"✓ Login successful for {TEST_USER_EMAIL}")
    
    def test_get_user_bookings(self, auth_token):
        """Test fetching user bookings"""
        response = requests.get(f"{BASE_URL}/api/bookings", headers={
            "Authorization": f"Bearer {auth_token}"
        })
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "bookings" in data, "Bookings key not in response"
        print(f"✓ User has {len(data.get('bookings', []))} bookings")
    
    def test_get_user_profile(self, auth_token):
        """Test fetching user profile"""
        response = requests.get(f"{BASE_URL}/api/auth/me", headers={
            "Authorization": f"Bearer {auth_token}"
        })
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "email" in data, "Email not in response"
        print(f"✓ User profile fetched: {data.get('email')}")


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
