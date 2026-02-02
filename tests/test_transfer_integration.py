"""
Test Transfer Integration Feature
- Admin transfer settings (GET/PUT)
- Public transfer settings endpoint
- Transfer search API
- Admin transfer bookings endpoint
"""

import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Admin credentials
ADMIN_EMAIL = "rob.ozinga@freestays.eu"
ADMIN_PASSWORD = "Barneveld2026!@"


class TestTransferSettings:
    """Test transfer settings endpoints"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Setup admin token for authenticated requests"""
        self.session = requests.Session()
        self.session.headers.update({"Content-Type": "application/json"})
        
        # Login as admin
        login_response = self.session.post(f"{BASE_URL}/api/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        
        if login_response.status_code == 200:
            self.admin_token = login_response.json().get("token")
            self.session.headers.update({"Authorization": f"Bearer {self.admin_token}"})
        else:
            pytest.skip(f"Admin login failed: {login_response.status_code}")
    
    def test_public_transfer_settings_endpoint(self):
        """Test GET /api/transfers/settings - public endpoint"""
        response = requests.get(f"{BASE_URL}/api/transfers/settings")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        # Verify response structure
        assert "enabled" in data, "Response should have 'enabled' field"
        assert "markup_percentage" in data, "Response should have 'markup_percentage' field"
        assert "show_on_hotel_page" in data, "Response should have 'show_on_hotel_page' field"
        assert "show_in_checkout" in data, "Response should have 'show_in_checkout' field"
        
        # Verify data types
        assert isinstance(data["enabled"], bool), "enabled should be boolean"
        assert isinstance(data["markup_percentage"], (int, float)), "markup_percentage should be numeric"
        assert isinstance(data["show_on_hotel_page"], bool), "show_on_hotel_page should be boolean"
        assert isinstance(data["show_in_checkout"], bool), "show_in_checkout should be boolean"
        
        print(f"Public transfer settings: enabled={data['enabled']}, markup={data['markup_percentage']}%")
    
    def test_admin_get_transfer_settings(self):
        """Test GET /api/admin/transfers/settings - admin endpoint"""
        response = self.session.get(f"{BASE_URL}/api/admin/transfers/settings")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        # Verify response structure
        assert "enabled" in data, "Response should have 'enabled' field"
        assert "markup_percentage" in data, "Response should have 'markup_percentage' field"
        assert "show_on_hotel_page" in data, "Response should have 'show_on_hotel_page' field"
        assert "show_in_checkout" in data, "Response should have 'show_in_checkout' field"
        
        print(f"Admin transfer settings: {data}")
    
    def test_admin_update_transfer_settings(self):
        """Test PUT /api/admin/transfers/settings - update settings"""
        # First get current settings
        get_response = self.session.get(f"{BASE_URL}/api/admin/transfers/settings")
        assert get_response.status_code == 200
        original_settings = get_response.json()
        
        # Update settings with new values
        new_settings = {
            "enabled": True,
            "markup_percentage": 7.5,
            "show_on_hotel_page": True,
            "show_in_checkout": True
        }
        
        update_response = self.session.put(
            f"{BASE_URL}/api/admin/transfers/settings",
            json=new_settings
        )
        
        assert update_response.status_code == 200, f"Expected 200, got {update_response.status_code}"
        
        data = update_response.json()
        assert data.get("success") == True, "Update should return success=True"
        assert "transfers_enabled" in data or "enabled" in data, "Response should confirm enabled status"
        
        # Verify settings were persisted by fetching again
        verify_response = self.session.get(f"{BASE_URL}/api/admin/transfers/settings")
        assert verify_response.status_code == 200
        
        verified_data = verify_response.json()
        assert verified_data["markup_percentage"] == 7.5, f"Markup should be 7.5, got {verified_data['markup_percentage']}"
        
        print(f"Transfer settings updated and verified: markup={verified_data['markup_percentage']}%")
        
        # Restore original settings
        restore_settings = {
            "enabled": original_settings.get("enabled", True),
            "markup_percentage": original_settings.get("markup_percentage", 5.0),
            "show_on_hotel_page": original_settings.get("show_on_hotel_page", True),
            "show_in_checkout": original_settings.get("show_in_checkout", True)
        }
        self.session.put(f"{BASE_URL}/api/admin/transfers/settings", json=restore_settings)
    
    def test_admin_transfer_settings_requires_auth(self):
        """Test that admin transfer settings requires authentication"""
        # Make request without auth header
        response = requests.get(f"{BASE_URL}/api/admin/transfers/settings")
        
        assert response.status_code == 403, f"Expected 403 without auth, got {response.status_code}"
        print("Admin transfer settings correctly requires authentication")


class TestTransferSearch:
    """Test transfer search API"""
    
    def test_transfer_search_endpoint_exists(self):
        """Test POST /api/transfers/search endpoint exists and accepts requests"""
        # Search with minimal required params
        search_params = {
            "destination_id": "695",  # Barcelona
            "hotel_id": "12345",
            "arrival_date": "2025-02-15",
            "arrival_time": "14:00",
            "adults": 2,
            "children": 0,
            "transfer_type": "arrival"
        }
        
        response = requests.post(f"{BASE_URL}/api/transfers/search", json=search_params)
        
        # Should return 200 even if no transfers found
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        # Response should have success field and transfers array
        assert "success" in data or "transfers" in data, "Response should have success or transfers field"
        
        if "transfers" in data:
            assert isinstance(data["transfers"], list), "transfers should be a list"
        
        print(f"Transfer search response: success={data.get('success')}, transfers_count={len(data.get('transfers', []))}")
    
    def test_transfer_search_with_disabled_feature(self):
        """Test transfer search when feature is disabled returns appropriate message"""
        # This test verifies the API handles disabled state gracefully
        search_params = {
            "destination_id": "695",
            "hotel_id": "12345",
            "arrival_date": "2025-02-15",
            "arrival_time": "14:00",
            "adults": 2,
            "children": 0,
            "transfer_type": "arrival"
        }
        
        response = requests.post(f"{BASE_URL}/api/transfers/search", json=search_params)
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        # If disabled, should have message field
        if data.get("success") == False:
            assert "message" in data or "error" in data, "Failed response should have message or error"
            print(f"Transfer search (disabled): {data.get('message', data.get('error'))}")
        else:
            print(f"Transfer search (enabled): found {len(data.get('transfers', []))} transfers")


class TestTransferBookings:
    """Test admin transfer bookings endpoint"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Setup admin token for authenticated requests"""
        self.session = requests.Session()
        self.session.headers.update({"Content-Type": "application/json"})
        
        # Login as admin
        login_response = self.session.post(f"{BASE_URL}/api/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        
        if login_response.status_code == 200:
            self.admin_token = login_response.json().get("token")
            self.session.headers.update({"Authorization": f"Bearer {self.admin_token}"})
        else:
            pytest.skip(f"Admin login failed: {login_response.status_code}")
    
    def test_admin_get_transfer_bookings(self):
        """Test GET /api/admin/transfers/bookings - list transfer bookings"""
        response = self.session.get(f"{BASE_URL}/api/admin/transfers/bookings")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        # Verify response structure
        assert "bookings" in data, "Response should have 'bookings' field"
        assert "total" in data, "Response should have 'total' field"
        assert isinstance(data["bookings"], list), "bookings should be a list"
        assert isinstance(data["total"], int), "total should be an integer"
        
        print(f"Transfer bookings: total={data['total']}, returned={len(data['bookings'])}")
    
    def test_admin_transfer_bookings_pagination(self):
        """Test transfer bookings pagination parameters"""
        response = self.session.get(f"{BASE_URL}/api/admin/transfers/bookings?limit=10&skip=0")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert "limit" in data, "Response should have 'limit' field"
        assert "skip" in data, "Response should have 'skip' field"
        assert data["limit"] == 10, f"Limit should be 10, got {data['limit']}"
        assert data["skip"] == 0, f"Skip should be 0, got {data['skip']}"
        
        print(f"Transfer bookings pagination: limit={data['limit']}, skip={data['skip']}")
    
    def test_admin_transfer_bookings_requires_auth(self):
        """Test that admin transfer bookings requires authentication"""
        response = requests.get(f"{BASE_URL}/api/admin/transfers/bookings")
        
        assert response.status_code == 403, f"Expected 403 without auth, got {response.status_code}"
        print("Admin transfer bookings correctly requires authentication")


class TestTransferIntegrationFlow:
    """Test complete transfer integration flow"""
    
    def test_full_transfer_settings_flow(self):
        """Test complete flow: login -> get settings -> update -> verify"""
        session = requests.Session()
        session.headers.update({"Content-Type": "application/json"})
        
        # Step 1: Admin login
        login_response = session.post(f"{BASE_URL}/api/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        assert login_response.status_code == 200, "Admin login should succeed"
        
        token = login_response.json().get("token")
        session.headers.update({"Authorization": f"Bearer {token}"})
        
        # Step 2: Get current settings
        get_response = session.get(f"{BASE_URL}/api/admin/transfers/settings")
        assert get_response.status_code == 200, "Get settings should succeed"
        original = get_response.json()
        
        # Step 3: Update settings
        update_response = session.put(f"{BASE_URL}/api/admin/transfers/settings", json={
            "enabled": True,
            "markup_percentage": 10.0,
            "show_on_hotel_page": True,
            "show_in_checkout": False
        })
        assert update_response.status_code == 200, "Update settings should succeed"
        
        # Step 4: Verify public endpoint reflects changes
        public_response = requests.get(f"{BASE_URL}/api/transfers/settings")
        assert public_response.status_code == 200, "Public settings should succeed"
        public_data = public_response.json()
        
        assert public_data["markup_percentage"] == 10.0, "Public endpoint should show updated markup"
        assert public_data["show_in_checkout"] == False, "Public endpoint should show updated checkout setting"
        
        # Step 5: Restore original settings
        session.put(f"{BASE_URL}/api/admin/transfers/settings", json={
            "enabled": original.get("enabled", True),
            "markup_percentage": original.get("markup_percentage", 5.0),
            "show_on_hotel_page": original.get("show_on_hotel_page", True),
            "show_in_checkout": original.get("show_in_checkout", True)
        })
        
        print("Full transfer settings flow completed successfully")


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
