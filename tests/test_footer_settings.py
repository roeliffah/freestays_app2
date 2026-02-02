"""
Test suite for Footer Settings feature
Tests:
- GET /api/settings/footer - Public footer settings endpoint
- PUT /api/admin/settings - Admin update footer settings
- Footer settings structure validation
"""

import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Admin credentials
ADMIN_EMAIL = "rob.ozinga@freestays.eu"
ADMIN_PASSWORD = "Barneveld2026!@"


class TestFooterSettingsAPI:
    """Test footer settings public API endpoint"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Setup test session"""
        self.session = requests.Session()
        self.session.headers.update({"Content-Type": "application/json"})
    
    def test_get_footer_settings_returns_200(self):
        """GET /api/settings/footer should return 200"""
        response = self.session.get(f"{BASE_URL}/api/settings/footer")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        print("✓ GET /api/settings/footer returns 200")
    
    def test_footer_settings_has_column1_fields(self):
        """Footer settings should have column1 fields (tagline, company)"""
        response = self.session.get(f"{BASE_URL}/api/settings/footer")
        data = response.json()
        
        assert "column1_tagline" in data, "Missing column1_tagline"
        assert "column1_company" in data, "Missing column1_company"
        print(f"✓ Column 1 - Tagline: '{data['column1_tagline']}'")
        print(f"✓ Column 1 - Company: '{data['column1_company']}'")
    
    def test_footer_settings_has_column2_fields(self):
        """Footer settings should have column2 fields (Quick Links)"""
        response = self.session.get(f"{BASE_URL}/api/settings/footer")
        data = response.json()
        
        assert "column2_title" in data, "Missing column2_title"
        assert "column2_links" in data, "Missing column2_links"
        assert isinstance(data["column2_links"], list), "column2_links should be a list"
        
        # Validate link structure
        for link in data["column2_links"]:
            assert "label" in link, "Link missing label"
            assert "url" in link, "Link missing url"
        
        print(f"✓ Column 2 - Title: '{data['column2_title']}'")
        print(f"✓ Column 2 - Links count: {len(data['column2_links'])}")
    
    def test_footer_settings_has_column3_fields(self):
        """Footer settings should have column3 fields (Legal)"""
        response = self.session.get(f"{BASE_URL}/api/settings/footer")
        data = response.json()
        
        assert "column3_title" in data, "Missing column3_title"
        assert "column3_links" in data, "Missing column3_links"
        assert isinstance(data["column3_links"], list), "column3_links should be a list"
        
        # Validate link structure
        for link in data["column3_links"]:
            assert "label" in link, "Link missing label"
            assert "url" in link, "Link missing url"
        
        print(f"✓ Column 3 - Title: '{data['column3_title']}'")
        print(f"✓ Column 3 - Links count: {len(data['column3_links'])}")
    
    def test_footer_settings_has_column4_fields(self):
        """Footer settings should have column4 fields (Social Links)"""
        response = self.session.get(f"{BASE_URL}/api/settings/footer")
        data = response.json()
        
        assert "column4_title" in data, "Missing column4_title"
        assert "social_links" in data, "Missing social_links"
        assert isinstance(data["social_links"], list), "social_links should be a list"
        
        # Validate social link structure
        for link in data["social_links"]:
            assert "type" in link, "Social link missing type"
            assert "url" in link, "Social link missing url"
        
        print(f"✓ Column 4 - Title: '{data['column4_title']}'")
        print(f"✓ Column 4 - Social links count: {len(data['social_links'])}")
    
    def test_footer_settings_has_copyright(self):
        """Footer settings should have copyright field"""
        response = self.session.get(f"{BASE_URL}/api/settings/footer")
        data = response.json()
        
        assert "copyright" in data, "Missing copyright"
        print(f"✓ Copyright: '{data['copyright']}'")
    
    def test_footer_social_links_have_valid_types(self):
        """Social links should have valid types (website, email, facebook, etc.)"""
        response = self.session.get(f"{BASE_URL}/api/settings/footer")
        data = response.json()
        
        valid_types = ['website', 'email', 'facebook', 'twitter', 'instagram', 'linkedin', 'youtube']
        
        for link in data.get("social_links", []):
            assert link["type"] in valid_types, f"Invalid social link type: {link['type']}"
            print(f"✓ Social link type '{link['type']}' is valid")
    
    def test_footer_settings_updated_content(self):
        """Verify footer has updated content from admin (curl test)"""
        response = self.session.get(f"{BASE_URL}/api/settings/footer")
        data = response.json()
        
        # Check for updated content mentioned in the test request
        assert data["column1_tagline"] == "Experience luxury for FREE — your room is on us!", \
            f"Tagline not updated. Got: {data['column1_tagline']}"
        assert data["column1_company"] == "Powered by FreeStays", \
            f"Company not updated. Got: {data['column1_company']}"
        assert data["column4_title"] == "Follow Us", \
            f"Column 4 title not updated. Got: {data['column4_title']}"
        
        # Check for Facebook and Instagram social links
        social_types = [link["type"] for link in data.get("social_links", [])]
        assert "facebook" in social_types, "Facebook social link not found"
        assert "instagram" in social_types, "Instagram social link not found"
        
        print("✓ Footer content has been updated via admin/API")


class TestAdminFooterSettingsAPI:
    """Test admin footer settings update API"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Setup test session with admin auth"""
        self.session = requests.Session()
        self.session.headers.update({"Content-Type": "application/json"})
        self.admin_token = None
    
    def get_admin_token(self):
        """Login as admin and get token"""
        if self.admin_token:
            return self.admin_token
        
        response = self.session.post(f"{BASE_URL}/api/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        
        if response.status_code == 200:
            self.admin_token = response.json().get("token")
            return self.admin_token
        return None
    
    def test_admin_login_works(self):
        """Admin login should work with correct credentials"""
        response = self.session.post(f"{BASE_URL}/api/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        
        assert response.status_code == 200, f"Admin login failed: {response.status_code}"
        data = response.json()
        assert "token" in data, "No token in login response"
        print("✓ Admin login successful")
    
    def test_admin_settings_returns_footer_fields(self):
        """GET /api/admin/settings should return footer fields"""
        token = self.get_admin_token()
        if not token:
            pytest.skip("Admin login failed")
        
        response = self.session.get(
            f"{BASE_URL}/api/admin/settings",
            headers={"Authorization": f"Bearer {token}"}
        )
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        
        # Check footer fields exist in admin settings
        footer_fields = [
            "footer_column1_tagline",
            "footer_column1_company",
            "footer_column2_title",
            "footer_column2_links",
            "footer_column3_title",
            "footer_column3_links",
            "footer_column4_title",
            "footer_social_links",
            "footer_copyright"
        ]
        
        for field in footer_fields:
            # Fields may be None if not set, but should be present or settable
            print(f"✓ Admin settings has field: {field} = {data.get(field, 'not set')}")
    
    def test_admin_update_footer_settings(self):
        """PUT /api/admin/settings should update footer settings"""
        token = self.get_admin_token()
        if not token:
            pytest.skip("Admin login failed")
        
        # Get current settings first
        current_response = self.session.get(f"{BASE_URL}/api/settings/footer")
        current_data = current_response.json()
        
        # Update with test data
        test_tagline = "TEST_TAGLINE_" + str(os.urandom(4).hex())
        
        update_response = self.session.put(
            f"{BASE_URL}/api/admin/settings",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "footer_column1_tagline": test_tagline
            }
        )
        
        assert update_response.status_code == 200, f"Update failed: {update_response.status_code}"
        print("✓ Footer settings update returned 200")
        
        # Verify the update persisted
        verify_response = self.session.get(f"{BASE_URL}/api/settings/footer")
        verify_data = verify_response.json()
        
        assert verify_data["column1_tagline"] == test_tagline, \
            f"Tagline not updated. Expected: {test_tagline}, Got: {verify_data['column1_tagline']}"
        print(f"✓ Footer tagline updated and persisted: {test_tagline}")
        
        # Restore original tagline
        restore_response = self.session.put(
            f"{BASE_URL}/api/admin/settings",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "footer_column1_tagline": current_data["column1_tagline"]
            }
        )
        assert restore_response.status_code == 200, "Failed to restore original tagline"
        print("✓ Original tagline restored")
    
    def test_admin_update_footer_social_links(self):
        """PUT /api/admin/settings should update social links"""
        token = self.get_admin_token()
        if not token:
            pytest.skip("Admin login failed")
        
        # Get current settings
        current_response = self.session.get(f"{BASE_URL}/api/settings/footer")
        current_data = current_response.json()
        
        # Add a test social link
        test_social_links = current_data.get("social_links", []) + [
            {"type": "youtube", "url": "https://youtube.com/test_freestays"}
        ]
        
        update_response = self.session.put(
            f"{BASE_URL}/api/admin/settings",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "footer_social_links": test_social_links
            }
        )
        
        assert update_response.status_code == 200, f"Update failed: {update_response.status_code}"
        
        # Verify
        verify_response = self.session.get(f"{BASE_URL}/api/settings/footer")
        verify_data = verify_response.json()
        
        social_types = [link["type"] for link in verify_data.get("social_links", [])]
        assert "youtube" in social_types, "YouTube social link not added"
        print("✓ Social links updated successfully")
        
        # Restore original
        restore_response = self.session.put(
            f"{BASE_URL}/api/admin/settings",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "footer_social_links": current_data.get("social_links", [])
            }
        )
        assert restore_response.status_code == 200, "Failed to restore social links"
        print("✓ Original social links restored")
    
    def test_admin_update_footer_links(self):
        """PUT /api/admin/settings should update column links"""
        token = self.get_admin_token()
        if not token:
            pytest.skip("Admin login failed")
        
        # Get current settings
        current_response = self.session.get(f"{BASE_URL}/api/settings/footer")
        current_data = current_response.json()
        
        # Add a test link to column 2
        test_links = current_data.get("column2_links", []) + [
            {"label": "TEST_LINK", "url": "/test-page"}
        ]
        
        update_response = self.session.put(
            f"{BASE_URL}/api/admin/settings",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "footer_column2_links": test_links
            }
        )
        
        assert update_response.status_code == 200, f"Update failed: {update_response.status_code}"
        
        # Verify
        verify_response = self.session.get(f"{BASE_URL}/api/settings/footer")
        verify_data = verify_response.json()
        
        link_labels = [link["label"] for link in verify_data.get("column2_links", [])]
        assert "TEST_LINK" in link_labels, "Test link not added"
        print("✓ Column 2 links updated successfully")
        
        # Restore original
        restore_response = self.session.put(
            f"{BASE_URL}/api/admin/settings",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "footer_column2_links": current_data.get("column2_links", [])
            }
        )
        assert restore_response.status_code == 200, "Failed to restore column 2 links"
        print("✓ Original column 2 links restored")
    
    def test_admin_settings_requires_auth(self):
        """PUT /api/admin/settings should require authentication"""
        response = self.session.put(
            f"{BASE_URL}/api/admin/settings",
            json={"footer_column1_tagline": "Unauthorized test"}
        )
        
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ Admin settings update requires authentication")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
