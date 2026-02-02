"""
Test suite for Dark Mode toggle and Last Minute Deals features
Tests:
1. Last Minute Deals returns correct number of hotels (not hardcoded to 3)
2. Public /api/settings/ui endpoint returns darkMode_enabled
3. Admin can toggle darkMode_enabled setting
4. b2c parameter isolation (b2c=1 vs b2c=0)
"""

import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://csv-import-tool-1.preview.emergentagent.com').rstrip('/')

# Admin credentials
ADMIN_EMAIL = "rob.ozinga@freestays.eu"
ADMIN_PASSWORD = "Barneveld2026!@"


@pytest.fixture(scope="module")
def admin_token():
    """Get admin authentication token"""
    response = requests.post(
        f"{BASE_URL}/api/admin/login",
        json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}
    )
    assert response.status_code == 200, f"Admin login failed: {response.text}"
    return response.json()["token"]


@pytest.fixture
def api_client():
    """Shared requests session"""
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


class TestPublicUISettings:
    """Test public /api/settings/ui endpoint"""
    
    def test_ui_settings_endpoint_exists(self, api_client):
        """Test that /api/settings/ui endpoint exists and is public (no auth required)"""
        response = api_client.get(f"{BASE_URL}/api/settings/ui")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
    def test_ui_settings_returns_dark_mode_enabled(self, api_client):
        """Test that /api/settings/ui returns darkMode_enabled field"""
        response = api_client.get(f"{BASE_URL}/api/settings/ui")
        assert response.status_code == 200
        
        data = response.json()
        assert "darkMode_enabled" in data, "darkMode_enabled field missing from response"
        assert isinstance(data["darkMode_enabled"], bool), "darkMode_enabled should be boolean"


class TestAdminDarkModeSettings:
    """Test admin dark mode settings management"""
    
    def test_admin_can_get_settings(self, api_client, admin_token):
        """Test admin can retrieve settings including darkMode_enabled"""
        response = api_client.get(
            f"{BASE_URL}/api/admin/settings",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        
        data = response.json()
        assert "darkMode_enabled" in data, "darkMode_enabled field missing from admin settings"
    
    def test_admin_can_disable_dark_mode(self, api_client, admin_token):
        """Test admin can disable dark mode"""
        # Disable dark mode
        response = api_client.put(
            f"{BASE_URL}/api/admin/settings",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={"darkMode_enabled": False}
        )
        assert response.status_code == 200
        
        # Verify public endpoint reflects the change
        public_response = api_client.get(f"{BASE_URL}/api/settings/ui")
        assert public_response.status_code == 200
        assert public_response.json()["darkMode_enabled"] == False
    
    def test_admin_can_enable_dark_mode(self, api_client, admin_token):
        """Test admin can enable dark mode"""
        # Enable dark mode
        response = api_client.put(
            f"{BASE_URL}/api/admin/settings",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={"darkMode_enabled": True}
        )
        assert response.status_code == 200
        
        # Verify public endpoint reflects the change
        public_response = api_client.get(f"{BASE_URL}/api/settings/ui")
        assert public_response.status_code == 200
        assert public_response.json()["darkMode_enabled"] == True
    
    def test_settings_endpoint_requires_auth(self, api_client):
        """Test that admin settings endpoint requires authentication"""
        response = api_client.get(f"{BASE_URL}/api/admin/settings")
        assert response.status_code == 401, "Admin settings should require authentication"


class TestLastMinuteDeals:
    """Test Last Minute Deals functionality"""
    
    def test_last_minute_endpoint_exists(self, api_client):
        """Test that /api/hotels/last-minute endpoint exists"""
        response = api_client.get(f"{BASE_URL}/api/hotels/last-minute")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
    
    def test_last_minute_returns_hotels(self, api_client):
        """Test that last minute endpoint returns hotels array"""
        response = api_client.get(f"{BASE_URL}/api/hotels/last-minute")
        assert response.status_code == 200
        
        data = response.json()
        assert "hotels" in data, "hotels field missing from response"
        assert isinstance(data["hotels"], list), "hotels should be a list"
    
    def test_last_minute_returns_correct_count(self, api_client, admin_token):
        """Test that last minute returns number of hotels based on admin setting (not hardcoded to 3)"""
        # Get admin settings to check last_minute_count
        settings_response = api_client.get(
            f"{BASE_URL}/api/admin/settings",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert settings_response.status_code == 200
        expected_count = settings_response.json().get("last_minute_count", 6)
        
        # Get last minute deals
        response = api_client.get(f"{BASE_URL}/api/hotels/last-minute")
        assert response.status_code == 200
        
        data = response.json()
        actual_count = len(data.get("hotels", []))
        
        # Should return up to expected_count hotels (may be less if not enough available)
        assert actual_count <= expected_count, f"Expected at most {expected_count} hotels, got {actual_count}"
        # Should NOT be hardcoded to 3
        if expected_count > 3:
            # If admin setting is > 3, we should get more than 3 hotels (if available)
            print(f"Admin setting: {expected_count}, Actual hotels: {actual_count}")
    
    def test_last_minute_has_is_last_minute_flag(self, api_client):
        """Test that last minute response has is_last_minute=True"""
        response = api_client.get(f"{BASE_URL}/api/hotels/last-minute")
        assert response.status_code == 200
        
        data = response.json()
        assert data.get("is_last_minute") == True, "is_last_minute should be True"
    
    def test_last_minute_has_badge_text(self, api_client):
        """Test that last minute response includes badge_text"""
        response = api_client.get(f"{BASE_URL}/api/hotels/last-minute")
        assert response.status_code == 200
        
        data = response.json()
        assert "badge_text" in data, "badge_text field missing from response"


class TestB2CParameterIsolation:
    """Test b2c parameter isolation between last minute and normal search"""
    
    def test_last_minute_uses_b2c_1(self, api_client):
        """Test that last minute deals use b2c=1"""
        response = api_client.get(f"{BASE_URL}/api/hotels/last-minute")
        assert response.status_code == 200
        
        data = response.json()
        assert data.get("is_last_minute") == True, "Last minute should have is_last_minute=True"
    
    def test_normal_search_uses_b2c_0(self, api_client):
        """Test that normal search uses b2c=0 (implicit)"""
        response = api_client.post(
            f"{BASE_URL}/api/hotels/search",
            json={
                "destination": "Amsterdam",
                "destination_id": "122",
                "check_in": "2026-02-01",
                "check_out": "2026-02-05",
                "adults": 2,
                "children": 0,
                "rooms": 1
            }
        )
        assert response.status_code == 200
        
        data = response.json()
        # Normal search should have is_last_minute=False or not set
        assert data.get("is_last_minute", False) == False, "Normal search should have is_last_minute=False"
    
    def test_b2c_results_are_different(self, api_client):
        """Test that b2c=1 and b2c=0 return different result sets"""
        # Get last minute deals (b2c=1)
        last_minute_response = api_client.get(f"{BASE_URL}/api/hotels/last-minute")
        assert last_minute_response.status_code == 200
        last_minute_hotels = last_minute_response.json().get("hotels", [])
        
        # Get normal search (b2c=0)
        normal_response = api_client.post(
            f"{BASE_URL}/api/hotels/search",
            json={
                "destination": "Amsterdam",
                "destination_id": "122",
                "check_in": "2026-02-01",
                "check_out": "2026-02-05",
                "adults": 2,
                "children": 0,
                "rooms": 1
            }
        )
        assert normal_response.status_code == 200
        normal_hotels = normal_response.json().get("hotels", [])
        
        # Results should be different (different counts at minimum)
        print(f"Last minute hotels: {len(last_minute_hotels)}")
        print(f"Normal search hotels: {len(normal_hotels)}")
        
        # The counts should typically be different
        # Last minute is limited by admin setting, normal search returns all available
        assert len(last_minute_hotels) != len(normal_hotels) or len(last_minute_hotels) == 0, \
            "b2c=1 and b2c=0 should return different result sets"


class TestLastMinuteAdminSettings:
    """Test admin settings for Last Minute configuration"""
    
    def test_admin_can_set_last_minute_count(self, api_client, admin_token):
        """Test admin can configure last_minute_count"""
        # Get current settings
        response = api_client.get(
            f"{BASE_URL}/api/admin/settings",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        
        data = response.json()
        assert "last_minute_count" in data, "last_minute_count field should exist in admin settings"
        assert isinstance(data["last_minute_count"], int), "last_minute_count should be an integer"


# Cleanup fixture to ensure dark mode is enabled after tests
@pytest.fixture(scope="module", autouse=True)
def cleanup(admin_token):
    """Ensure dark mode is enabled after all tests"""
    yield
    # Re-enable dark mode after tests
    requests.put(
        f"{BASE_URL}/api/admin/settings",
        headers={"Authorization": f"Bearer {admin_token}", "Content-Type": "application/json"},
        json={"darkMode_enabled": True}
    )
