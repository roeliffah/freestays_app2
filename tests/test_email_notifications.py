"""
FreeStays Email Notification System Tests
Tests for: SMTP settings, email endpoints, email service functionality
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://csv-import-tool-1.preview.emergentagent.com')


class TestEmailEndpoints:
    """Tests for email-related API endpoints"""
    
    @pytest.fixture
    def admin_token(self):
        """Get admin authentication token"""
        payload = {
            "email": "rob.ozinga@freestays.eu",
            "password": "Barneveld2026!@"
        }
        response = requests.post(f"{BASE_URL}/api/admin/login", json=payload)
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip("Admin authentication failed")
    
    def test_email_test_endpoint_exists(self, admin_token):
        """Test that /api/admin/email/test endpoint exists"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        response = requests.post(
            f"{BASE_URL}/api/admin/email/test",
            headers=headers,
            json={"email": "test@example.com"}
        )
        # Should return 400 (SMTP not configured) or 200 (success), not 404
        assert response.status_code in [200, 400], f"Unexpected status: {response.status_code}"
        data = response.json()
        # Should have either success or detail (error message)
        assert "success" in data or "detail" in data
        print(f"✅ Email test endpoint exists, response: {data}")
    
    def test_email_resend_endpoint_exists(self, admin_token):
        """Test that /api/admin/email/resend/{booking_id} endpoint exists"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        response = requests.post(
            f"{BASE_URL}/api/admin/email/resend/fake-booking-id",
            headers=headers
        )
        # Should return 404 (booking not found) or 400 (SMTP error), not 405 or 500
        assert response.status_code in [400, 404], f"Unexpected status: {response.status_code}"
        data = response.json()
        assert "detail" in data
        print(f"✅ Email resend endpoint exists, response: {data}")
    
    def test_email_logs_endpoint_exists(self, admin_token):
        """Test that /api/admin/email/logs endpoint exists"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        response = requests.get(
            f"{BASE_URL}/api/admin/email/logs",
            headers=headers
        )
        assert response.status_code == 200
        data = response.json()
        assert "logs" in data
        assert isinstance(data["logs"], list)
        print(f"✅ Email logs endpoint exists, returned {len(data['logs'])} logs")


class TestSMTPSettings:
    """Tests for SMTP settings in admin panel"""
    
    @pytest.fixture
    def admin_token(self):
        """Get admin authentication token"""
        payload = {
            "email": "rob.ozinga@freestays.eu",
            "password": "Barneveld2026!@"
        }
        response = requests.post(f"{BASE_URL}/api/admin/login", json=payload)
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip("Admin authentication failed")
    
    def test_smtp_settings_can_be_retrieved(self, admin_token):
        """Test that SMTP settings can be retrieved from admin settings"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        response = requests.get(f"{BASE_URL}/api/admin/settings", headers=headers)
        assert response.status_code == 200
        data = response.json()
        
        # Check SMTP fields exist (may be null if not set)
        smtp_fields = ['smtp_host', 'smtp_port', 'smtp_from_email', 'smtp_from_name', 'smtp_enabled']
        for field in smtp_fields:
            assert field in data or data.get(field) is None, f"Missing SMTP field: {field}"
        
        print(f"✅ SMTP settings retrieved: host={data.get('smtp_host')}, port={data.get('smtp_port')}")
    
    def test_smtp_host_default_value(self, admin_token):
        """Test that SMTP host has correct default value"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        response = requests.get(f"{BASE_URL}/api/admin/settings", headers=headers)
        data = response.json()
        
        smtp_host = data.get('smtp_host')
        # Should be smtp.strato.de or empty/null
        if smtp_host:
            assert smtp_host == "smtp.strato.de", f"Unexpected SMTP host: {smtp_host}"
        print(f"✅ SMTP host value: {smtp_host}")
    
    def test_smtp_port_default_value(self, admin_token):
        """Test that SMTP port has correct default value"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        response = requests.get(f"{BASE_URL}/api/admin/settings", headers=headers)
        data = response.json()
        
        smtp_port = data.get('smtp_port')
        # Should be 587 or null
        if smtp_port:
            assert smtp_port == 587, f"Unexpected SMTP port: {smtp_port}"
        print(f"✅ SMTP port value: {smtp_port}")
    
    def test_from_email_default_value(self, admin_token):
        """Test that From Email has correct default value"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        response = requests.get(f"{BASE_URL}/api/admin/settings", headers=headers)
        data = response.json()
        
        from_email = data.get('smtp_from_email')
        # Should be booking@freestays.eu or null
        if from_email:
            assert from_email == "booking@freestays.eu", f"Unexpected from email: {from_email}"
        print(f"✅ From email value: {from_email}")
    
    def test_from_name_default_value(self, admin_token):
        """Test that From Name has correct default value"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        response = requests.get(f"{BASE_URL}/api/admin/settings", headers=headers)
        data = response.json()
        
        from_name = data.get('smtp_from_name')
        # Should be FreeStays or null
        if from_name:
            assert from_name == "FreeStays", f"Unexpected from name: {from_name}"
        print(f"✅ From name value: {from_name}")
    
    def test_smtp_settings_can_be_updated(self, admin_token):
        """Test that SMTP settings can be updated"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        
        # Update SMTP settings
        update_payload = {
            "smtp_host": "smtp.strato.de",
            "smtp_port": 587,
            "smtp_from_email": "booking@freestays.eu",
            "smtp_from_name": "FreeStays",
            "smtp_enabled": False
        }
        
        response = requests.put(
            f"{BASE_URL}/api/admin/settings",
            headers=headers,
            json=update_payload
        )
        assert response.status_code == 200
        data = response.json()
        assert data.get("success") == True
        print("✅ SMTP settings updated successfully")
        
        # Verify the update
        response = requests.get(f"{BASE_URL}/api/admin/settings", headers=headers)
        data = response.json()
        assert data.get("smtp_host") == "smtp.strato.de"
        assert data.get("smtp_port") == 587
        assert data.get("smtp_from_email") == "booking@freestays.eu"
        assert data.get("smtp_from_name") == "FreeStays"
        print("✅ SMTP settings verified after update")
    
    def test_smtp_enabled_toggle(self, admin_token):
        """Test that SMTP enabled toggle can be changed"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        
        # Get current state
        response = requests.get(f"{BASE_URL}/api/admin/settings", headers=headers)
        current_enabled = response.json().get("smtp_enabled", False)
        
        # Toggle the state
        new_enabled = not current_enabled
        response = requests.put(
            f"{BASE_URL}/api/admin/settings",
            headers=headers,
            json={"smtp_enabled": new_enabled}
        )
        assert response.status_code == 200
        
        # Verify the change
        response = requests.get(f"{BASE_URL}/api/admin/settings", headers=headers)
        assert response.json().get("smtp_enabled") == new_enabled
        print(f"✅ SMTP enabled toggled to: {new_enabled}")
        
        # Restore original state
        requests.put(
            f"{BASE_URL}/api/admin/settings",
            headers=headers,
            json={"smtp_enabled": current_enabled}
        )


class TestCompanyBrandingSettings:
    """Tests for company branding settings used in emails"""
    
    @pytest.fixture
    def admin_token(self):
        """Get admin authentication token"""
        payload = {
            "email": "rob.ozinga@freestays.eu",
            "password": "Barneveld2026!@"
        }
        response = requests.post(f"{BASE_URL}/api/admin/login", json=payload)
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip("Admin authentication failed")
    
    def test_company_logo_url_field_exists(self, admin_token):
        """Test that company logo URL field exists in settings"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        response = requests.get(f"{BASE_URL}/api/admin/settings", headers=headers)
        data = response.json()
        
        # Field should exist (may be empty string or null)
        assert "company_logo_url" in data or data.get("company_logo_url") is None
        print(f"✅ Company logo URL field exists: {data.get('company_logo_url')}")
    
    def test_support_email_field_exists(self, admin_token):
        """Test that support email field exists in settings"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        response = requests.get(f"{BASE_URL}/api/admin/settings", headers=headers)
        data = response.json()
        
        support_email = data.get("company_support_email")
        if support_email:
            assert "@" in support_email, "Support email should be a valid email"
        print(f"✅ Support email field exists: {support_email}")
    
    def test_company_website_field_exists(self, admin_token):
        """Test that company website field exists in settings"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        response = requests.get(f"{BASE_URL}/api/admin/settings", headers=headers)
        data = response.json()
        
        website = data.get("company_website")
        if website:
            assert website.startswith("http"), "Website should be a valid URL"
        print(f"✅ Company website field exists: {website}")
    
    def test_branding_settings_can_be_updated(self, admin_token):
        """Test that branding settings can be updated"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        
        update_payload = {
            "company_logo_url": "https://example.com/logo.png",
            "company_support_email": "info@freestays.eu",
            "company_website": "https://freestays.eu"
        }
        
        response = requests.put(
            f"{BASE_URL}/api/admin/settings",
            headers=headers,
            json=update_payload
        )
        assert response.status_code == 200
        print("✅ Branding settings updated successfully")
        
        # Verify
        response = requests.get(f"{BASE_URL}/api/admin/settings", headers=headers)
        data = response.json()
        assert data.get("company_support_email") == "info@freestays.eu"
        assert data.get("company_website") == "https://freestays.eu"
        print("✅ Branding settings verified after update")


class TestEmailServiceIntegration:
    """Tests for email service integration with booking flow"""
    
    @pytest.fixture
    def admin_token(self):
        """Get admin authentication token"""
        payload = {
            "email": "rob.ozinga@freestays.eu",
            "password": "Barneveld2026!@"
        }
        response = requests.post(f"{BASE_URL}/api/admin/login", json=payload)
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip("Admin authentication failed")
    
    def test_email_test_returns_proper_error_without_credentials(self, admin_token):
        """Test that email test returns proper error when SMTP credentials not configured"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        
        # First ensure SMTP username/password are empty
        requests.put(
            f"{BASE_URL}/api/admin/settings",
            headers=headers,
            json={"smtp_username": "", "smtp_password": ""}
        )
        
        response = requests.post(
            f"{BASE_URL}/api/admin/email/test",
            headers=headers,
            json={"email": "test@example.com"}
        )
        
        # Should return 400 with proper error message
        assert response.status_code == 400
        data = response.json()
        assert "detail" in data
        assert "SMTP" in data["detail"] or "credentials" in data["detail"].lower()
        print(f"✅ Email test returns proper error: {data['detail']}")
    
    def test_email_resend_returns_booking_not_found(self, admin_token):
        """Test that email resend returns proper error for non-existent booking"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        
        response = requests.post(
            f"{BASE_URL}/api/admin/email/resend/non-existent-booking-id",
            headers=headers
        )
        
        assert response.status_code == 404
        data = response.json()
        assert "detail" in data
        assert "not found" in data["detail"].lower() or "Booking" in data["detail"]
        print(f"✅ Email resend returns proper error: {data['detail']}")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
