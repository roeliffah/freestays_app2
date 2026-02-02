"""
Test Admin Panel Fixes - Testing specific endpoints for:
1. After-sale templates save/get
2. Admin user creation
3. Auto-translate
4. Newsletter drafts save/get
5. Email forwarding status
"""

import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test credentials
ADMIN_EMAIL = "rob.ozinga@freestays.eu"
ADMIN_PASSWORD = "Barneveld2026!@"


class TestAdminAuth:
    """Test admin authentication to get token for subsequent tests"""
    
    @pytest.fixture(scope="class")
    def admin_token(self):
        """Get admin token for authenticated requests"""
        response = requests.post(
            f"{BASE_URL}/api/auth/login",
            json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}
        )
        if response.status_code == 200:
            data = response.json()
            return data.get("token")
        pytest.skip(f"Admin login failed: {response.status_code} - {response.text}")
    
    def test_admin_login(self):
        """Test admin login returns token"""
        response = requests.post(
            f"{BASE_URL}/api/auth/login",
            json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}
        )
        assert response.status_code == 200, f"Login failed: {response.text}"
        data = response.json()
        assert "token" in data, "No token in response"
        assert data.get("user", {}).get("is_admin") == True, "User should be admin"
        print(f"✓ Admin login successful, is_admin={data.get('user', {}).get('is_admin')}")


class TestAfterSaleTemplates:
    """Test after-sale email templates save and get"""
    
    @pytest.fixture(scope="class")
    def admin_token(self):
        """Get admin token"""
        response = requests.post(
            f"{BASE_URL}/api/auth/login",
            json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}
        )
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip("Admin login failed")
    
    def test_get_aftersale_templates_unauthorized(self):
        """Test GET /api/admin/aftersale/templates returns 401 without auth"""
        response = requests.get(f"{BASE_URL}/api/admin/aftersale/templates")
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ GET /api/admin/aftersale/templates returns 401 without auth")
    
    def test_get_aftersale_templates(self, admin_token):
        """Test GET /api/admin/aftersale/templates returns templates"""
        response = requests.get(
            f"{BASE_URL}/api/admin/aftersale/templates",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        
        # Verify response structure
        assert "no_payment" in data, "Missing no_payment template"
        assert "stop_payment" in data, "Missing stop_payment template"
        assert "not_interested" in data, "Missing not_interested template"
        assert "new_offers" in data, "Missing new_offers template"
        assert "auto_send" in data, "Missing auto_send field"
        
        print(f"✓ GET /api/admin/aftersale/templates returns templates: {list(data.keys())}")
    
    def test_put_aftersale_templates_unauthorized(self):
        """Test PUT /api/admin/aftersale/templates returns 401 without auth"""
        response = requests.put(
            f"{BASE_URL}/api/admin/aftersale/templates",
            json={"no_payment": "Test content"}
        )
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ PUT /api/admin/aftersale/templates returns 401 without auth")
    
    def test_put_aftersale_templates(self, admin_token):
        """Test PUT /api/admin/aftersale/templates saves templates to database"""
        test_content = f"TEST_CONTENT_{uuid.uuid4().hex[:8]}"
        
        # Save templates
        response = requests.put(
            f"{BASE_URL}/api/admin/aftersale/templates",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={
                "no_payment": test_content,
                "stop_payment": f"Stop payment test {test_content}",
                "not_interested": f"Not interested test {test_content}",
                "new_offers": f"New offers test {test_content}",
                "auto_send": True
            }
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert data.get("success") == True, "Expected success=True"
        print(f"✓ PUT /api/admin/aftersale/templates saved successfully")
        
        # Verify by getting templates again
        get_response = requests.get(
            f"{BASE_URL}/api/admin/aftersale/templates",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert get_response.status_code == 200
        get_data = get_response.json()
        
        assert get_data.get("no_payment") == test_content, f"no_payment not saved correctly: {get_data.get('no_payment')}"
        assert get_data.get("auto_send") == True, f"auto_send not saved correctly: {get_data.get('auto_send')}"
        print(f"✓ After-sale templates persisted correctly in database")


class TestAdminUserCreation:
    """Test admin user creation endpoint"""
    
    @pytest.fixture(scope="class")
    def admin_token(self):
        """Get admin token"""
        response = requests.post(
            f"{BASE_URL}/api/auth/login",
            json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}
        )
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip("Admin login failed")
    
    def test_create_user_unauthorized(self):
        """Test POST /api/admin/users returns 401 without auth"""
        response = requests.post(
            f"{BASE_URL}/api/admin/users",
            json={"email": "test@test.com", "name": "Test User"}
        )
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ POST /api/admin/users returns 401 without auth")
    
    def test_create_user_missing_email(self, admin_token):
        """Test POST /api/admin/users returns 400 without email"""
        response = requests.post(
            f"{BASE_URL}/api/admin/users",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={"name": "Test User"}
        )
        assert response.status_code == 400, f"Expected 400, got {response.status_code}"
        print("✓ POST /api/admin/users returns 400 without email")
    
    def test_create_user_missing_name(self, admin_token):
        """Test POST /api/admin/users returns 400 without name"""
        response = requests.post(
            f"{BASE_URL}/api/admin/users",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={"email": f"test_{uuid.uuid4().hex[:8]}@test.com"}
        )
        assert response.status_code == 400, f"Expected 400, got {response.status_code}"
        print("✓ POST /api/admin/users returns 400 without name")
    
    def test_create_user_success(self, admin_token):
        """Test POST /api/admin/users creates user and returns generated password"""
        test_email = f"TEST_user_{uuid.uuid4().hex[:8]}@test.com"
        test_name = f"TEST User {uuid.uuid4().hex[:4]}"
        
        response = requests.post(
            f"{BASE_URL}/api/admin/users",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={
                "email": test_email,
                "name": test_name,
                "pass_type": "free",
                "newsletter_subscribed": True
            }
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        
        # Verify response structure
        assert data.get("success") == True, "Expected success=True"
        assert "user" in data, "Missing user in response"
        assert "generated_password" in data, "Missing generated_password in response"
        
        user = data["user"]
        assert user.get("email") == test_email.lower(), f"Email mismatch: {user.get('email')}"
        assert user.get("name") == test_name, f"Name mismatch: {user.get('name')}"
        assert user.get("user_id") is not None, "Missing user_id"
        assert user.get("referral_code") is not None, "Missing referral_code"
        
        # Verify generated password is returned
        generated_password = data.get("generated_password")
        assert generated_password is not None, "Generated password should be returned"
        assert len(generated_password) >= 8, f"Password too short: {len(generated_password)}"
        
        print(f"✓ POST /api/admin/users created user: {test_email}")
        print(f"  - user_id: {user.get('user_id')}")
        print(f"  - referral_code: {user.get('referral_code')}")
        print(f"  - generated_password length: {len(generated_password)}")
        
        # Cleanup - delete the test user
        # Note: There's no delete endpoint, so we'll leave it for now
    
    def test_create_user_with_pass(self, admin_token):
        """Test POST /api/admin/users creates user with annual pass"""
        test_email = f"TEST_passuser_{uuid.uuid4().hex[:8]}@test.com"
        test_name = f"TEST Pass User {uuid.uuid4().hex[:4]}"
        
        response = requests.post(
            f"{BASE_URL}/api/admin/users",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={
                "email": test_email,
                "name": test_name,
                "pass_type": "annual",
                "email_verified": True
            }
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        
        user = data["user"]
        assert user.get("pass_type") == "annual", f"Pass type mismatch: {user.get('pass_type')}"
        assert user.get("pass_code") is not None, "Missing pass_code for annual pass"
        assert user.get("pass_expires_at") is not None, "Missing pass_expires_at for annual pass"
        
        print(f"✓ POST /api/admin/users created user with annual pass")
        print(f"  - pass_code: {user.get('pass_code')}")
        print(f"  - pass_expires_at: {user.get('pass_expires_at')}")
    
    def test_create_user_duplicate_email(self, admin_token):
        """Test POST /api/admin/users returns 400 for duplicate email"""
        # Try to create user with existing admin email
        response = requests.post(
            f"{BASE_URL}/api/admin/users",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={
                "email": ADMIN_EMAIL,
                "name": "Duplicate Test"
            }
        )
        assert response.status_code == 400, f"Expected 400, got {response.status_code}"
        assert "already in use" in response.text.lower(), f"Expected 'already in use' error: {response.text}"
        print("✓ POST /api/admin/users returns 400 for duplicate email")


class TestAutoTranslate:
    """Test auto-translate endpoint"""
    
    @pytest.fixture(scope="class")
    def admin_token(self):
        """Get admin token"""
        response = requests.post(
            f"{BASE_URL}/api/auth/login",
            json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}
        )
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip("Admin login failed")
    
    def test_auto_translate_unauthorized(self):
        """Test POST /api/admin/translations/auto-translate returns 401 without auth"""
        response = requests.post(
            f"{BASE_URL}/api/admin/translations/auto-translate",
            json={"language": "nl", "keys": ["test.key"]}
        )
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ POST /api/admin/translations/auto-translate returns 401 without auth")
    
    def test_auto_translate_invalid_language(self, admin_token):
        """Test POST /api/admin/translations/auto-translate returns 400 for invalid language"""
        response = requests.post(
            f"{BASE_URL}/api/admin/translations/auto-translate",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={"language": "invalid", "keys": ["test.key"]}
        )
        assert response.status_code == 400, f"Expected 400, got {response.status_code}"
        print("✓ POST /api/admin/translations/auto-translate returns 400 for invalid language")
    
    def test_auto_translate_english_rejected(self, admin_token):
        """Test POST /api/admin/translations/auto-translate returns 400 for English"""
        response = requests.post(
            f"{BASE_URL}/api/admin/translations/auto-translate",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={"language": "en", "keys": ["test.key"]}
        )
        assert response.status_code == 400, f"Expected 400, got {response.status_code}"
        assert "english" in response.text.lower(), f"Expected English rejection message: {response.text}"
        print("✓ POST /api/admin/translations/auto-translate returns 400 for English (reference language)")
    
    def test_auto_translate_empty_keys(self, admin_token):
        """Test POST /api/admin/translations/auto-translate with empty keys"""
        response = requests.post(
            f"{BASE_URL}/api/admin/translations/auto-translate",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={"language": "nl", "keys": []}
        )
        # Should return success with empty translated
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert data.get("success") == True, "Expected success=True"
        assert data.get("translated") == {}, "Expected empty translated dict"
        print("✓ POST /api/admin/translations/auto-translate handles empty keys")
    
    def test_auto_translate_with_valid_keys(self, admin_token):
        """Test POST /api/admin/translations/auto-translate with valid keys"""
        # Use a common key that should exist in en.json
        response = requests.post(
            f"{BASE_URL}/api/admin/translations/auto-translate",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={"language": "nl", "keys": ["common.search", "common.book_now"]}
        )
        
        # This may fail if LLM key is not configured or keys don't exist
        if response.status_code == 500:
            error_msg = response.json().get("detail", "")
            if "LLM" in error_msg or "API key" in error_msg:
                print(f"⚠ Auto-translate LLM not configured: {error_msg}")
                pytest.skip("LLM not configured for auto-translate")
            elif "No valid keys" in error_msg:
                print(f"⚠ Translation keys not found in en.json")
                pytest.skip("Translation keys not found")
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert data.get("success") == True, "Expected success=True"
        print(f"✓ POST /api/admin/translations/auto-translate translated {data.get('count', 0)} keys")


class TestNewsletterDrafts:
    """Test newsletter drafts save and get"""
    
    @pytest.fixture(scope="class")
    def admin_token(self):
        """Get admin token"""
        response = requests.post(
            f"{BASE_URL}/api/auth/login",
            json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}
        )
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip("Admin login failed")
    
    def test_get_newsletter_drafts_unauthorized(self):
        """Test GET /api/admin/newsletter/drafts returns 401 without auth"""
        response = requests.get(f"{BASE_URL}/api/admin/newsletter/drafts")
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ GET /api/admin/newsletter/drafts returns 401 without auth")
    
    def test_get_newsletter_drafts(self, admin_token):
        """Test GET /api/admin/newsletter/drafts returns drafts list"""
        response = requests.get(
            f"{BASE_URL}/api/admin/newsletter/drafts",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        
        assert "drafts" in data, "Missing drafts in response"
        assert isinstance(data["drafts"], list), "drafts should be a list"
        print(f"✓ GET /api/admin/newsletter/drafts returns {len(data['drafts'])} drafts")
    
    def test_post_newsletter_draft_unauthorized(self):
        """Test POST /api/admin/newsletter/drafts returns 401 without auth"""
        response = requests.post(
            f"{BASE_URL}/api/admin/newsletter/drafts",
            json={"subject": "Test", "content": "Test content"}
        )
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ POST /api/admin/newsletter/drafts returns 401 without auth")
    
    def test_post_newsletter_draft(self, admin_token):
        """Test POST /api/admin/newsletter/drafts saves draft"""
        test_subject = f"TEST_Newsletter_{uuid.uuid4().hex[:8]}"
        test_content = f"<p>Test newsletter content {uuid.uuid4().hex[:8]}</p>"
        
        response = requests.post(
            f"{BASE_URL}/api/admin/newsletter/drafts",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={
                "subject": test_subject,
                "content": test_content,
                "include_last_minute": True
            }
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        
        assert data.get("success") == True, "Expected success=True"
        assert "draft" in data, "Missing draft in response"
        
        draft = data["draft"]
        assert draft.get("subject") == test_subject, f"Subject mismatch: {draft.get('subject')}"
        assert draft.get("content") == test_content, f"Content mismatch: {draft.get('content')}"
        assert draft.get("draft_id") is not None, "Missing draft_id"
        assert draft.get("include_last_minute") == True, "include_last_minute not saved"
        
        print(f"✓ POST /api/admin/newsletter/drafts saved draft: {draft.get('draft_id')}")
        
        # Verify by getting drafts again
        get_response = requests.get(
            f"{BASE_URL}/api/admin/newsletter/drafts",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert get_response.status_code == 200
        get_data = get_response.json()
        
        # Find our draft
        found_draft = None
        for d in get_data["drafts"]:
            if d.get("subject") == test_subject:
                found_draft = d
                break
        
        assert found_draft is not None, f"Draft not found in list: {test_subject}"
        assert found_draft.get("content") == test_content, "Content not persisted correctly"
        print(f"✓ Newsletter draft persisted correctly in database")
        
        # Cleanup - delete the test draft
        draft_id = draft.get("draft_id")
        delete_response = requests.delete(
            f"{BASE_URL}/api/admin/newsletter/drafts/{draft_id}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert delete_response.status_code == 200, f"Failed to delete draft: {delete_response.text}"
        print(f"✓ Test draft cleaned up: {draft_id}")
    
    def test_delete_newsletter_draft_not_found(self, admin_token):
        """Test DELETE /api/admin/newsletter/drafts returns 404 for non-existent draft"""
        response = requests.delete(
            f"{BASE_URL}/api/admin/newsletter/drafts/nonexistent_draft_id",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print("✓ DELETE /api/admin/newsletter/drafts returns 404 for non-existent draft")


class TestEmailForwardingStatus:
    """Test email forwarding status endpoint"""
    
    @pytest.fixture(scope="class")
    def admin_token(self):
        """Get admin token"""
        response = requests.post(
            f"{BASE_URL}/api/auth/login",
            json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}
        )
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip("Admin login failed")
    
    def test_get_email_forwarding_status_unauthorized(self):
        """Test GET /api/admin/email-forwarding/status returns 401 without auth"""
        response = requests.get(f"{BASE_URL}/api/admin/email-forwarding/status")
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ GET /api/admin/email-forwarding/status returns 401 without auth")
    
    def test_get_email_forwarding_status(self, admin_token):
        """Test GET /api/admin/email-forwarding/status returns status"""
        response = requests.get(
            f"{BASE_URL}/api/admin/email-forwarding/status",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        
        # Verify response structure
        assert "configured" in data, "Missing configured field"
        assert "total_forwarded" in data, "Missing total_forwarded field"
        assert "forwarded_today" in data, "Missing forwarded_today field"
        assert "scheduler_running" in data, "Missing scheduler_running field"
        
        print(f"✓ GET /api/admin/email-forwarding/status returns status:")
        print(f"  - configured: {data.get('configured')}")
        print(f"  - imap_server: {data.get('imap_server')}")
        print(f"  - total_forwarded: {data.get('total_forwarded')}")
        print(f"  - forwarded_today: {data.get('forwarded_today')}")
        print(f"  - scheduler_running: {data.get('scheduler_running')}")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
