"""
CMS API Tests - Admin Backend API for FreeStays CMS
Tests authentication, admin management, user management, pass management, 
payment management, audit logs, dashboard, and reports endpoints.
"""
import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# CMS Admin credentials
CMS_ADMIN_EMAIL = "rob.ozinga@freestays.eu"
CMS_ADMIN_PASSWORD = "Barneveld2026!@"


class TestCMSAuth:
    """CMS Authentication endpoint tests"""
    
    def test_cms_login_success(self):
        """Test successful CMS admin login"""
        response = requests.post(f"{BASE_URL}/api/cms/auth/login", json={
            "email": CMS_ADMIN_EMAIL,
            "password": CMS_ADMIN_PASSWORD
        })
        assert response.status_code == 200, f"Login failed: {response.text}"
        
        data = response.json()
        assert "token" in data, "Response should contain token"
        assert "admin" in data, "Response should contain admin info"
        assert data["admin"]["email"] == CMS_ADMIN_EMAIL.lower()
        assert "admin_id" in data["admin"]
        assert "role" in data["admin"]
        
    def test_cms_login_invalid_credentials(self):
        """Test login with invalid credentials"""
        response = requests.post(f"{BASE_URL}/api/cms/auth/login", json={
            "email": "wrong@example.com",
            "password": "wrongpassword"
        })
        assert response.status_code == 401
        
    def test_cms_login_missing_password(self):
        """Test login with missing password"""
        response = requests.post(f"{BASE_URL}/api/cms/auth/login", json={
            "email": CMS_ADMIN_EMAIL
        })
        assert response.status_code == 422  # Validation error
        
    def test_cms_get_current_admin_without_auth(self):
        """Test /auth/me without authentication"""
        response = requests.get(f"{BASE_URL}/api/cms/auth/me")
        assert response.status_code == 401
        
    def test_cms_get_current_admin_with_auth(self, cms_auth_token):
        """Test /auth/me with valid token"""
        response = requests.get(
            f"{BASE_URL}/api/cms/auth/me",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "admin_id" in data
        assert "email" in data
        assert "role" in data
        
    def test_cms_logout(self, cms_auth_token):
        """Test CMS logout"""
        response = requests.post(
            f"{BASE_URL}/api/cms/auth/logout",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        assert "message" in response.json()


class TestCMSDashboard:
    """CMS Dashboard endpoint tests"""
    
    def test_dashboard_stats_without_auth(self):
        """Test dashboard stats without authentication"""
        response = requests.get(f"{BASE_URL}/api/cms/dashboard/stats")
        assert response.status_code == 401
        
    def test_dashboard_stats_with_auth(self, cms_auth_token):
        """Test dashboard stats with valid token"""
        response = requests.get(
            f"{BASE_URL}/api/cms/dashboard/stats",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        # Verify all expected stats fields
        expected_fields = [
            "total_users", "active_users", "total_passes", "active_passes",
            "total_revenue", "monthly_revenue", "total_bookings", 
            "monthly_bookings", "pending_refunds"
        ]
        for field in expected_fields:
            assert field in data, f"Missing field: {field}"
            
    def test_dashboard_charts_with_auth(self, cms_auth_token):
        """Test dashboard charts data"""
        response = requests.get(
            f"{BASE_URL}/api/cms/dashboard/charts?days=30",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        assert "registrations" in data
        assert "revenue" in data
        assert "bookings" in data
        
    def test_dashboard_charts_custom_days(self, cms_auth_token):
        """Test dashboard charts with custom days parameter"""
        response = requests.get(
            f"{BASE_URL}/api/cms/dashboard/charts?days=7",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200


class TestCMSUsers:
    """CMS User Management endpoint tests"""
    
    def test_list_users_without_auth(self):
        """Test listing users without authentication"""
        response = requests.get(f"{BASE_URL}/api/cms/users")
        assert response.status_code == 401
        
    def test_list_users_with_auth(self, cms_auth_token):
        """Test listing users with valid token"""
        response = requests.get(
            f"{BASE_URL}/api/cms/users",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        assert "users" in data
        assert "total" in data
        assert "page" in data
        assert "limit" in data
        assert "pages" in data
        
    def test_list_users_with_pagination(self, cms_auth_token):
        """Test user listing with pagination"""
        response = requests.get(
            f"{BASE_URL}/api/cms/users?page=1&limit=10",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["page"] == 1
        assert data["limit"] == 10
        
    def test_list_users_with_search(self, cms_auth_token):
        """Test user listing with search filter"""
        response = requests.get(
            f"{BASE_URL}/api/cms/users?search=test",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        
    def test_list_users_with_pass_filter(self, cms_auth_token):
        """Test user listing with has_pass filter"""
        response = requests.get(
            f"{BASE_URL}/api/cms/users?has_pass=true",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200


class TestCMSPasses:
    """CMS Pass Management endpoint tests"""
    
    def test_list_passes_without_auth(self):
        """Test listing passes without authentication"""
        response = requests.get(f"{BASE_URL}/api/cms/passes")
        assert response.status_code == 401
        
    def test_list_passes_with_auth(self, cms_auth_token):
        """Test listing passes with valid token"""
        response = requests.get(
            f"{BASE_URL}/api/cms/passes",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        assert "passes" in data
        assert "total" in data
        assert "page" in data
        
    def test_list_passes_with_status_filter(self, cms_auth_token):
        """Test pass listing with status filter"""
        response = requests.get(
            f"{BASE_URL}/api/cms/passes?status=active",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        
    def test_list_passes_with_type_filter(self, cms_auth_token):
        """Test pass listing with pass_type filter"""
        response = requests.get(
            f"{BASE_URL}/api/cms/passes?pass_type=annual",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200


class TestCMSPayments:
    """CMS Payment Management endpoint tests"""
    
    def test_list_payments_without_auth(self):
        """Test listing payments without authentication"""
        response = requests.get(f"{BASE_URL}/api/cms/payments")
        assert response.status_code == 401
        
    def test_list_payments_with_auth(self, cms_auth_token):
        """Test listing payments with valid token"""
        response = requests.get(
            f"{BASE_URL}/api/cms/payments",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        assert "payments" in data
        assert "total" in data
        assert "page" in data
        
    def test_list_payments_with_status_filter(self, cms_auth_token):
        """Test payment listing with status filter"""
        response = requests.get(
            f"{BASE_URL}/api/cms/payments?status=paid",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200


class TestCMSAuditLogs:
    """CMS Audit Logs endpoint tests"""
    
    def test_list_audit_logs_without_auth(self):
        """Test listing audit logs without authentication"""
        response = requests.get(f"{BASE_URL}/api/cms/audit-logs")
        assert response.status_code == 401
        
    def test_list_audit_logs_with_auth(self, cms_auth_token):
        """Test listing audit logs with valid token"""
        response = requests.get(
            f"{BASE_URL}/api/cms/audit-logs",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        assert "logs" in data
        assert "total" in data
        assert "page" in data
        
    def test_list_audit_logs_with_action_filter(self, cms_auth_token):
        """Test audit logs with action filter"""
        response = requests.get(
            f"{BASE_URL}/api/cms/audit-logs?action=login",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200


class TestCMSReports:
    """CMS Reports endpoint tests"""
    
    def test_users_report_without_auth(self):
        """Test users report without authentication"""
        response = requests.get(f"{BASE_URL}/api/cms/reports/users")
        assert response.status_code == 401
        
    def test_users_report_with_auth(self, cms_auth_token):
        """Test users report with valid token"""
        response = requests.get(
            f"{BASE_URL}/api/cms/reports/users?period=month",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        assert "period" in data
        assert "new_users" in data
        assert "by_country" in data
        assert "pass_distribution" in data
        
    def test_revenue_report_with_auth(self, cms_auth_token):
        """Test revenue report with valid token"""
        response = requests.get(
            f"{BASE_URL}/api/cms/reports/revenue?period=month",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        assert "total_revenue" in data
        assert "payment_count" in data
        assert "net_revenue" in data
        
    def test_bookings_report_with_auth(self, cms_auth_token):
        """Test bookings report with valid token"""
        response = requests.get(
            f"{BASE_URL}/api/cms/reports/bookings?period=month",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        assert "total_bookings" in data
        assert "by_status" in data


class TestCMSAdminManagement:
    """CMS Admin User Management endpoint tests"""
    
    def test_list_admins_without_auth(self):
        """Test listing admin users without authentication"""
        response = requests.get(f"{BASE_URL}/api/cms/admins")
        assert response.status_code == 401
        
    def test_list_admins_with_auth(self, cms_auth_token):
        """Test listing admin users with valid token"""
        response = requests.get(
            f"{BASE_URL}/api/cms/admins",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        assert "admins" in data
        assert isinstance(data["admins"], list)
        
        # Verify admin structure
        if len(data["admins"]) > 0:
            admin = data["admins"][0]
            assert "admin_id" in admin
            assert "email" in admin
            assert "role" in admin
            assert "password_hash" not in admin  # Should not expose password


# Fixtures
@pytest.fixture(scope="module")
def cms_auth_token():
    """Get CMS authentication token"""
    response = requests.post(f"{BASE_URL}/api/cms/auth/login", json={
        "email": CMS_ADMIN_EMAIL,
        "password": CMS_ADMIN_PASSWORD
    })
    if response.status_code != 200:
        pytest.skip(f"CMS authentication failed: {response.text}")
    return response.json()["token"]


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
