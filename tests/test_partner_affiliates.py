"""
Test Partner Affiliates Integration Feature
Tests for:
- GET /api/partners/settings (public endpoint)
- GET /api/admin/partners/settings (admin endpoint)
- PUT /api/admin/partners/settings (admin endpoint)
"""

import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test credentials
ADMIN_EMAIL = "rob.ozinga@freestays.eu"
ADMIN_PASSWORD = "Barneveld2026!@"


class TestPartnerSettingsPublic:
    """Test public partner settings endpoint"""
    
    def test_get_partner_settings_returns_200(self):
        """GET /api/partners/settings should return 200"""
        response = requests.get(f"{BASE_URL}/api/partners/settings")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
    
    def test_get_partner_settings_structure(self):
        """GET /api/partners/settings should return correct structure"""
        response = requests.get(f"{BASE_URL}/api/partners/settings")
        assert response.status_code == 200
        
        data = response.json()
        
        # Check top-level fields
        assert "section_enabled" in data, "Missing section_enabled field"
        assert "section_title" in data, "Missing section_title field"
        assert "section_subtitle" in data, "Missing section_subtitle field"
        
        # Check viator settings
        assert "viator" in data, "Missing viator settings"
        viator = data["viator"]
        assert "enabled" in viator, "Missing viator.enabled"
        assert "partner_id" in viator, "Missing viator.partner_id"
        assert "widget_ref" in viator, "Missing viator.widget_ref"
        assert "page_title" in viator, "Missing viator.page_title"
        assert "page_subtitle" in viator, "Missing viator.page_subtitle"
        
        # Check discovercars settings
        assert "discovercars" in data, "Missing discovercars settings"
        discovercars = data["discovercars"]
        assert "enabled" in discovercars, "Missing discovercars.enabled"
        assert "aff_code" in discovercars, "Missing discovercars.aff_code"
        assert "utm_source" in discovercars, "Missing discovercars.utm_source"
        assert "utm_medium" in discovercars, "Missing discovercars.utm_medium"
        assert "page_title" in discovercars, "Missing discovercars.page_title"
        assert "page_subtitle" in discovercars, "Missing discovercars.page_subtitle"
        
        # Check kiwi settings
        assert "kiwi" in data, "Missing kiwi settings"
        kiwi = data["kiwi"]
        assert "enabled" in kiwi, "Missing kiwi.enabled"
        assert "affilid" in kiwi, "Missing kiwi.affilid"
        assert "default_from" in kiwi, "Missing kiwi.default_from"
        assert "default_to" in kiwi, "Missing kiwi.default_to"
        assert "currency" in kiwi, "Missing kiwi.currency"
        assert "page_title" in kiwi, "Missing kiwi.page_title"
        assert "page_subtitle" in kiwi, "Missing kiwi.page_subtitle"
    
    def test_partner_settings_default_values(self):
        """Partner settings should have sensible defaults"""
        response = requests.get(f"{BASE_URL}/api/partners/settings")
        assert response.status_code == 200
        
        data = response.json()
        
        # Check that boolean fields are actually booleans
        assert isinstance(data["section_enabled"], bool), "section_enabled should be boolean"
        assert isinstance(data["viator"]["enabled"], bool), "viator.enabled should be boolean"
        assert isinstance(data["discovercars"]["enabled"], bool), "discovercars.enabled should be boolean"
        assert isinstance(data["kiwi"]["enabled"], bool), "kiwi.enabled should be boolean"


class TestPartnerSettingsAdmin:
    """Test admin partner settings endpoints"""
    
    @pytest.fixture
    def auth_token(self):
        """Get authentication token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip(f"Authentication failed: {response.status_code} - {response.text}")
    
    def test_admin_get_partner_settings_requires_auth(self):
        """GET /api/admin/partners/settings should require authentication"""
        response = requests.get(f"{BASE_URL}/api/admin/partners/settings")
        assert response.status_code == 403, f"Expected 403 without auth, got {response.status_code}"
    
    def test_admin_get_partner_settings_with_auth(self, auth_token):
        """GET /api/admin/partners/settings should return 200 with auth"""
        headers = {"Authorization": f"Bearer {auth_token}"}
        response = requests.get(f"{BASE_URL}/api/admin/partners/settings", headers=headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
    
    def test_admin_get_partner_settings_structure(self, auth_token):
        """Admin endpoint should return flat structure for editing"""
        headers = {"Authorization": f"Bearer {auth_token}"}
        response = requests.get(f"{BASE_URL}/api/admin/partners/settings", headers=headers)
        assert response.status_code == 200
        
        data = response.json()
        
        # Check flat structure for admin editing
        expected_fields = [
            "section_enabled", "section_title", "section_subtitle",
            "viator_enabled", "viator_partner_id", "viator_widget_ref",
            "viator_page_title", "viator_page_subtitle",
            "discovercars_enabled", "discovercars_aff_code", "discovercars_utm_source",
            "discovercars_utm_medium", "discovercars_page_title", "discovercars_page_subtitle",
            "kiwi_enabled", "kiwi_affilid", "kiwi_default_from", "kiwi_default_to",
            "kiwi_currency", "kiwi_page_title", "kiwi_page_subtitle"
        ]
        
        for field in expected_fields:
            assert field in data, f"Missing field: {field}"
    
    def test_admin_update_partner_settings_requires_auth(self):
        """PUT /api/admin/partners/settings should require authentication"""
        response = requests.put(f"{BASE_URL}/api/admin/partners/settings", json={
            "section_enabled": True
        })
        assert response.status_code == 403, f"Expected 403 without auth, got {response.status_code}"
    
    def test_admin_update_partner_settings(self, auth_token):
        """PUT /api/admin/partners/settings should update settings"""
        headers = {"Authorization": f"Bearer {auth_token}"}
        
        # Get current settings
        get_response = requests.get(f"{BASE_URL}/api/admin/partners/settings", headers=headers)
        assert get_response.status_code == 200
        original_settings = get_response.json()
        
        # Update with test values
        test_title = "TEST_Partner_Title_" + str(os.urandom(4).hex())
        update_response = requests.put(
            f"{BASE_URL}/api/admin/partners/settings",
            headers=headers,
            json={"partners_section_title": test_title}
        )
        assert update_response.status_code == 200, f"Update failed: {update_response.text}"
        
        # Verify update persisted
        verify_response = requests.get(f"{BASE_URL}/api/admin/partners/settings", headers=headers)
        assert verify_response.status_code == 200
        updated_settings = verify_response.json()
        assert updated_settings["section_title"] == test_title, "Update did not persist"
        
        # Restore original settings
        restore_response = requests.put(
            f"{BASE_URL}/api/admin/partners/settings",
            headers=headers,
            json={"partners_section_title": original_settings.get("section_title", "")}
        )
        assert restore_response.status_code == 200
    
    def test_admin_toggle_viator_enabled(self, auth_token):
        """Should be able to toggle viator enabled setting"""
        headers = {"Authorization": f"Bearer {auth_token}"}
        
        # Get current settings
        get_response = requests.get(f"{BASE_URL}/api/admin/partners/settings", headers=headers)
        original_viator_enabled = get_response.json().get("viator_enabled", True)
        
        # Toggle viator enabled
        new_value = not original_viator_enabled
        update_response = requests.put(
            f"{BASE_URL}/api/admin/partners/settings",
            headers=headers,
            json={"viator_enabled": new_value}
        )
        assert update_response.status_code == 200
        
        # Verify change
        verify_response = requests.get(f"{BASE_URL}/api/admin/partners/settings", headers=headers)
        assert verify_response.json()["viator_enabled"] == new_value
        
        # Restore original
        requests.put(
            f"{BASE_URL}/api/admin/partners/settings",
            headers=headers,
            json={"viator_enabled": original_viator_enabled}
        )
    
    def test_admin_update_kiwi_settings(self, auth_token):
        """Should be able to update kiwi settings"""
        headers = {"Authorization": f"Bearer {auth_token}"}
        
        # Get current settings
        get_response = requests.get(f"{BASE_URL}/api/admin/partners/settings", headers=headers)
        original_currency = get_response.json().get("kiwi_currency", "EUR")
        
        # Update kiwi currency
        test_currency = "USD"
        update_response = requests.put(
            f"{BASE_URL}/api/admin/partners/settings",
            headers=headers,
            json={"kiwi_currency": test_currency}
        )
        assert update_response.status_code == 200
        
        # Verify change
        verify_response = requests.get(f"{BASE_URL}/api/admin/partners/settings", headers=headers)
        assert verify_response.json()["kiwi_currency"] == test_currency
        
        # Restore original
        requests.put(
            f"{BASE_URL}/api/admin/partners/settings",
            headers=headers,
            json={"kiwi_currency": original_currency}
        )


class TestPartnerPagesRoutes:
    """Test that partner page routes are accessible"""
    
    def test_tours_page_accessible(self):
        """Tours page should be accessible"""
        # This tests the frontend route exists - actual page content tested via Playwright
        response = requests.get(f"{BASE_URL}/tours", allow_redirects=True)
        # Frontend routes return 200 (SPA serves index.html for all routes)
        assert response.status_code == 200
    
    def test_car_rental_page_accessible(self):
        """Car rental page should be accessible"""
        response = requests.get(f"{BASE_URL}/car-rental", allow_redirects=True)
        assert response.status_code == 200
    
    def test_flights_page_accessible(self):
        """Flights page should be accessible"""
        response = requests.get(f"{BASE_URL}/flights", allow_redirects=True)
        assert response.status_code == 200


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
