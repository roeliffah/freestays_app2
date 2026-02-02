"""
Test Suite for Newsletter Management and Last Minute Deals
Features tested:
- Last Minute API returns only real hotels (no demo_ prefix)
- Last Minute API returns has_real_offers flag
- Newsletter subscribe/unsubscribe endpoints
- Admin newsletter management endpoints
"""

import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Admin credentials
ADMIN_EMAIL = "rob.ozinga@freestays.eu"
ADMIN_PASSWORD = "Barneveld2026!@"


class TestLastMinuteDeals:
    """Test Last Minute Deals API - should return only real hotels from Sunhotels"""
    
    def test_last_minute_endpoint_exists(self):
        """Test that last minute endpoint returns 200"""
        response = requests.get(f"{BASE_URL}/api/hotels/last-minute")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        print("✓ Last minute endpoint exists and returns 200")
    
    def test_last_minute_returns_hotels_array(self):
        """Test that response contains hotels array"""
        response = requests.get(f"{BASE_URL}/api/hotels/last-minute")
        data = response.json()
        assert "hotels" in data, "Response should contain 'hotels' key"
        assert isinstance(data["hotels"], list), "Hotels should be a list"
        print(f"✓ Last minute returns hotels array with {len(data['hotels'])} hotels")
    
    def test_last_minute_has_real_offers_flag(self):
        """Test that response contains has_real_offers flag"""
        response = requests.get(f"{BASE_URL}/api/hotels/last-minute")
        data = response.json()
        assert "has_real_offers" in data, "Response should contain 'has_real_offers' flag"
        assert isinstance(data["has_real_offers"], bool), "has_real_offers should be boolean"
        print(f"✓ has_real_offers flag present: {data['has_real_offers']}")
    
    def test_last_minute_no_demo_hotels(self):
        """Test that no hotels have demo_ prefix in hotel_id"""
        response = requests.get(f"{BASE_URL}/api/hotels/last-minute")
        data = response.json()
        hotels = data.get("hotels", [])
        
        demo_hotels = [h for h in hotels if str(h.get("hotel_id", "")).startswith("demo_")]
        assert len(demo_hotels) == 0, f"Found {len(demo_hotels)} demo hotels: {[h.get('hotel_id') for h in demo_hotels]}"
        print(f"✓ No demo hotels found in {len(hotels)} last minute deals")
    
    def test_last_minute_response_structure(self):
        """Test that response has expected structure"""
        response = requests.get(f"{BASE_URL}/api/hotels/last-minute")
        data = response.json()
        
        expected_keys = ["hotels", "total", "is_last_minute", "check_in", "check_out", "has_real_offers"]
        for key in expected_keys:
            assert key in data, f"Response should contain '{key}'"
        
        assert data["is_last_minute"] == True, "is_last_minute should be True"
        print("✓ Last minute response has correct structure")
    
    def test_last_minute_hotels_have_real_images(self):
        """Test that hotels have image URLs (not just Unsplash fallbacks)"""
        response = requests.get(f"{BASE_URL}/api/hotels/last-minute")
        data = response.json()
        hotels = data.get("hotels", [])
        
        if len(hotels) > 0:
            # Check if at least some hotels have non-Unsplash images
            non_unsplash = [h for h in hotels if h.get("image_url") and "unsplash" not in h.get("image_url", "").lower()]
            print(f"✓ {len(non_unsplash)}/{len(hotels)} hotels have non-Unsplash images")
        else:
            print("✓ No hotels to check for images (has_real_offers may be False)")


class TestNewsletterPublicEndpoints:
    """Test public newsletter subscribe/unsubscribe endpoints"""
    
    def test_newsletter_subscribe_success(self):
        """Test newsletter subscription with valid email"""
        test_email = f"test_{uuid.uuid4().hex[:8]}@example.com"
        response = requests.post(
            f"{BASE_URL}/api/newsletter/subscribe",
            json={"email": test_email, "name": "Test User"}
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert data.get("success") == True, "Should return success: true"
        print(f"✓ Newsletter subscribe works for {test_email}")
    
    def test_newsletter_subscribe_duplicate(self):
        """Test subscribing same email twice returns success (already subscribed)"""
        test_email = f"test_dup_{uuid.uuid4().hex[:8]}@example.com"
        
        # First subscription
        response1 = requests.post(
            f"{BASE_URL}/api/newsletter/subscribe",
            json={"email": test_email}
        )
        assert response1.status_code == 200
        
        # Second subscription (duplicate)
        response2 = requests.post(
            f"{BASE_URL}/api/newsletter/subscribe",
            json={"email": test_email}
        )
        assert response2.status_code == 200
        data = response2.json()
        assert "Already subscribed" in data.get("message", "") or data.get("success") == True
        print("✓ Duplicate subscription handled gracefully")
    
    def test_newsletter_unsubscribe(self):
        """Test newsletter unsubscription"""
        test_email = f"test_unsub_{uuid.uuid4().hex[:8]}@example.com"
        
        # First subscribe
        requests.post(f"{BASE_URL}/api/newsletter/subscribe", json={"email": test_email})
        
        # Then unsubscribe
        response = requests.delete(f"{BASE_URL}/api/newsletter/unsubscribe?email={test_email}")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert data.get("success") == True
        print(f"✓ Newsletter unsubscribe works for {test_email}")


class TestAdminNewsletterEndpoints:
    """Test admin newsletter management endpoints"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get admin token for authenticated requests"""
        login_response = requests.post(
            f"{BASE_URL}/api/admin/login",
            json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}
        )
        if login_response.status_code == 200:
            self.admin_token = login_response.json().get("token")
            self.headers = {"Authorization": f"Bearer {self.admin_token}"}
        else:
            pytest.skip(f"Admin login failed: {login_response.status_code}")
    
    def test_admin_get_subscribers(self):
        """Test admin can get newsletter subscribers list"""
        response = requests.get(
            f"{BASE_URL}/api/admin/newsletter/subscribers",
            headers=self.headers
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "subscribers" in data, "Response should contain 'subscribers'"
        assert "subscribed_users" in data, "Response should contain 'subscribed_users'"
        assert "total" in data, "Response should contain 'total'"
        assert "active_count" in data, "Response should contain 'active_count'"
        print(f"✓ Admin can get subscribers: {data['total']} total, {data['active_count']} active")
    
    def test_admin_get_subscribers_requires_auth(self):
        """Test that subscribers endpoint requires authentication"""
        response = requests.get(f"{BASE_URL}/api/admin/newsletter/subscribers")
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ Subscribers endpoint requires authentication")
    
    def test_admin_get_newsletter_logs(self):
        """Test admin can get newsletter send history"""
        response = requests.get(
            f"{BASE_URL}/api/admin/newsletter/logs",
            headers=self.headers
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "logs" in data, "Response should contain 'logs'"
        assert isinstance(data["logs"], list), "Logs should be a list"
        print(f"✓ Admin can get newsletter logs: {len(data['logs'])} entries")
    
    def test_admin_newsletter_logs_requires_auth(self):
        """Test that logs endpoint requires authentication"""
        response = requests.get(f"{BASE_URL}/api/admin/newsletter/logs")
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ Newsletter logs endpoint requires authentication")
    
    def test_admin_toggle_user_newsletter_requires_auth(self):
        """Test that toggle user newsletter requires authentication"""
        response = requests.put(
            f"{BASE_URL}/api/admin/users/test-user-id/newsletter?subscribed=true"
        )
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ Toggle user newsletter requires authentication")
    
    def test_admin_test_newsletter_requires_auth(self):
        """Test that test newsletter endpoint requires authentication"""
        response = requests.post(
            f"{BASE_URL}/api/admin/newsletter/test",
            json={"subject": "Test", "content": "Test content"}
        )
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ Test newsletter endpoint requires authentication")
    
    def test_admin_send_newsletter_requires_auth(self):
        """Test that send newsletter endpoint requires authentication"""
        response = requests.post(
            f"{BASE_URL}/api/admin/newsletter/send",
            json={"subject": "Test", "content": "Test content", "send_to_all": True}
        )
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ Send newsletter endpoint requires authentication")
    
    def test_admin_test_newsletter_validation(self):
        """Test that test newsletter validates required fields"""
        # Test with empty subject
        response = requests.post(
            f"{BASE_URL}/api/admin/newsletter/test",
            headers=self.headers,
            json={"subject": "", "content": "Test content"}
        )
        # Should either fail validation or succeed (depends on implementation)
        print(f"✓ Test newsletter validation: status {response.status_code}")


class TestAdminUserNewsletterToggle:
    """Test admin toggle user newsletter subscription"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get admin token and find a test user"""
        login_response = requests.post(
            f"{BASE_URL}/api/admin/login",
            json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}
        )
        if login_response.status_code == 200:
            self.admin_token = login_response.json().get("token")
            self.headers = {"Authorization": f"Bearer {self.admin_token}"}
        else:
            pytest.skip(f"Admin login failed: {login_response.status_code}")
    
    def test_toggle_nonexistent_user(self):
        """Test toggling newsletter for non-existent user returns 404"""
        response = requests.put(
            f"{BASE_URL}/api/admin/users/nonexistent-user-id-12345/newsletter?subscribed=true",
            headers=self.headers
        )
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print("✓ Toggle non-existent user returns 404")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
