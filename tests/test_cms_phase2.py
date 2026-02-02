"""
CMS Phase 2 API Tests - 2FA, Fraud Detection, Alerts, Analytics, Enhanced Pass Validation
Tests all Phase 2 features implemented for FreeStays CMS Admin Panel.
"""
import pytest
import requests
import os
import uuid
import time

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# CMS Admin credentials
CMS_ADMIN_EMAIL = "rob.ozinga@freestays.eu"
CMS_ADMIN_PASSWORD = "Barneveld2026!@"


# ==================== 2FA TESTS ====================
class TestCMS2FA:
    """Two-Factor Authentication endpoint tests"""
    
    def test_2fa_setup_without_auth(self):
        """Test 2FA setup without authentication"""
        response = requests.post(f"{BASE_URL}/api/cms/auth/2fa/setup", json={"method": "totp"})
        assert response.status_code == 401
        
    def test_2fa_setup_with_auth(self, cms_auth_token):
        """Test 2FA setup generates TOTP secret"""
        response = requests.post(
            f"{BASE_URL}/api/cms/auth/2fa/setup",
            headers={"Authorization": f"Bearer {cms_auth_token}"},
            json={"method": "totp"}
        )
        assert response.status_code == 200
        data = response.json()
        
        # Verify response contains required fields
        assert "secret" in data, "Response should contain TOTP secret"
        assert "provisioning_uri" in data, "Response should contain provisioning URI"
        assert len(data["secret"]) >= 16, "Secret should be at least 16 characters"
        assert "otpauth://" in data["provisioning_uri"], "Provisioning URI should be valid TOTP URI"
        
    def test_2fa_verify_without_auth(self):
        """Test 2FA verify without authentication"""
        response = requests.post(f"{BASE_URL}/api/cms/auth/2fa/verify", json={"code": "123456"})
        assert response.status_code == 401
        
    def test_2fa_verify_invalid_code(self, cms_auth_token):
        """Test 2FA verify with invalid code"""
        response = requests.post(
            f"{BASE_URL}/api/cms/auth/2fa/verify",
            headers={"Authorization": f"Bearer {cms_auth_token}"},
            json={"code": "000000"}
        )
        # Should return 200 with valid: false or 400 for invalid code
        assert response.status_code in [200, 400]
        
    def test_2fa_disable_without_auth(self):
        """Test 2FA disable without authentication"""
        response = requests.delete(f"{BASE_URL}/api/cms/auth/2fa?password=test")
        assert response.status_code == 401
        
    def test_2fa_disable_wrong_password(self, cms_auth_token):
        """Test 2FA disable with wrong password"""
        response = requests.delete(
            f"{BASE_URL}/api/cms/auth/2fa?password=wrongpassword",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        # Should return 401 for invalid password
        assert response.status_code == 401


# ==================== FRAUD RULES TESTS ====================
class TestCMSFraudRules:
    """Fraud Detection Rules endpoint tests"""
    
    def test_list_fraud_rules_without_auth(self):
        """Test listing fraud rules without authentication"""
        response = requests.get(f"{BASE_URL}/api/cms/fraud-rules")
        assert response.status_code == 401
        
    def test_list_fraud_rules_with_auth(self, cms_auth_token):
        """Test listing fraud rules with valid token"""
        response = requests.get(
            f"{BASE_URL}/api/cms/fraud-rules",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        assert "rules" in data, "Response should contain rules array"
        assert "total" in data, "Response should contain total count"
        assert isinstance(data["rules"], list)
        
    def test_create_fraud_rule(self, cms_auth_token):
        """Test creating a new fraud detection rule"""
        rule_data = {
            "name": f"TEST_Rule_{uuid.uuid4().hex[:8]}",
            "rule_type": "rapid_pass_usage",
            "description": "Test rule for rapid pass usage detection",
            "is_active": True,
            "severity": "medium",
            "threshold": 5,
            "time_window_hours": 24,
            "auto_suspend": False,
            "notify_admin": True
        }
        
        response = requests.post(
            f"{BASE_URL}/api/cms/fraud-rules",
            headers={"Authorization": f"Bearer {cms_auth_token}"},
            json=rule_data
        )
        assert response.status_code == 200, f"Create failed: {response.text}"
        data = response.json()
        
        assert "rule_id" in data, "Response should contain rule_id"
        assert data["name"] == rule_data["name"]
        assert data["rule_type"] == rule_data["rule_type"]
        assert data["severity"] == rule_data["severity"]
        assert data["threshold"] == rule_data["threshold"]
        
        # Store rule_id for cleanup
        return data["rule_id"]
        
    def test_update_fraud_rule(self, cms_auth_token, test_fraud_rule_id):
        """Test updating a fraud detection rule"""
        update_data = {
            "is_active": False,
            "threshold": 10
        }
        
        response = requests.patch(
            f"{BASE_URL}/api/cms/fraud-rules/{test_fraud_rule_id}",
            headers={"Authorization": f"Bearer {cms_auth_token}"},
            json=update_data
        )
        assert response.status_code == 200
        assert "message" in response.json()
        
    def test_update_fraud_rule_not_found(self, cms_auth_token):
        """Test updating non-existent fraud rule"""
        response = requests.patch(
            f"{BASE_URL}/api/cms/fraud-rules/nonexistent-rule-id",
            headers={"Authorization": f"Bearer {cms_auth_token}"},
            json={"is_active": False}
        )
        assert response.status_code == 404
        
    def test_delete_fraud_rule(self, cms_auth_token, test_fraud_rule_id):
        """Test deleting a fraud detection rule"""
        response = requests.delete(
            f"{BASE_URL}/api/cms/fraud-rules/{test_fraud_rule_id}",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        assert "message" in response.json()
        
    def test_delete_fraud_rule_not_found(self, cms_auth_token):
        """Test deleting non-existent fraud rule"""
        response = requests.delete(
            f"{BASE_URL}/api/cms/fraud-rules/nonexistent-rule-id",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 404


# ==================== ALERTS TESTS ====================
class TestCMSAlerts:
    """Alerts System endpoint tests"""
    
    def test_list_alerts_without_auth(self):
        """Test listing alerts without authentication"""
        response = requests.get(f"{BASE_URL}/api/cms/alerts")
        assert response.status_code == 401
        
    def test_list_alerts_with_auth(self, cms_auth_token):
        """Test listing alerts with valid token"""
        response = requests.get(
            f"{BASE_URL}/api/cms/alerts",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        assert "alerts" in data, "Response should contain alerts array"
        assert "total" in data, "Response should contain total count"
        assert "new_count" in data, "Response should contain new_count"
        assert "page" in data
        assert "limit" in data
        
    def test_list_alerts_with_filters(self, cms_auth_token):
        """Test listing alerts with status and severity filters"""
        response = requests.get(
            f"{BASE_URL}/api/cms/alerts?status=new&severity=high",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        
    def test_create_alert(self, cms_auth_token):
        """Test creating a new alert"""
        alert_data = {
            "alert_type": "system_warning",
            "title": f"TEST_Alert_{uuid.uuid4().hex[:8]}",
            "message": "This is a test alert created by automated testing",
            "severity": "low",
            "entity_type": "test",
            "entity_id": "test-123"
        }
        
        response = requests.post(
            f"{BASE_URL}/api/cms/alerts",
            headers={"Authorization": f"Bearer {cms_auth_token}"},
            json=alert_data
        )
        assert response.status_code == 200, f"Create failed: {response.text}"
        data = response.json()
        
        assert "alert_id" in data, "Response should contain alert_id"
        assert data["title"] == alert_data["title"]
        assert data["alert_type"] == alert_data["alert_type"]
        assert data["status"] == "new"
        
        return data["alert_id"]
        
    def test_acknowledge_alert(self, cms_auth_token, test_alert_id):
        """Test acknowledging an alert"""
        response = requests.post(
            f"{BASE_URL}/api/cms/alerts/{test_alert_id}/acknowledge",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        # May return 200 or 400 if already acknowledged
        assert response.status_code in [200, 400]
        
    def test_update_alert_status(self, cms_auth_token, test_alert_id):
        """Test updating alert status to resolved"""
        update_data = {
            "status": "resolved",
            "resolution_note": "Resolved by automated test"
        }
        
        response = requests.patch(
            f"{BASE_URL}/api/cms/alerts/{test_alert_id}",
            headers={"Authorization": f"Bearer {cms_auth_token}"},
            json=update_data
        )
        assert response.status_code == 200
        assert "message" in response.json()
        
    def test_update_alert_not_found(self, cms_auth_token):
        """Test updating non-existent alert"""
        response = requests.patch(
            f"{BASE_URL}/api/cms/alerts/nonexistent-alert-id",
            headers={"Authorization": f"Bearer {cms_auth_token}"},
            json={"status": "resolved"}
        )
        assert response.status_code == 404


# ==================== ENHANCED PASS VALIDATION TESTS ====================
class TestCMSEnhancedPassValidation:
    """Enhanced Pass Validation endpoint tests"""
    
    def test_validate_pass_invalid_code(self):
        """Test pass validation with invalid code"""
        response = requests.post(
            f"{BASE_URL}/api/cms/pass/validate-enhanced",
            json={
                "pass_code": "INVALID123",
                "booking_amount": 100.00
            }
        )
        assert response.status_code == 200
        data = response.json()
        
        assert "valid" in data
        assert data["valid"] == False
        assert "fraud_check" in data
        assert "message" in data
        
    def test_validate_pass_with_user_agent(self):
        """Test pass validation with user agent info"""
        response = requests.post(
            f"{BASE_URL}/api/cms/pass/validate-enhanced",
            json={
                "pass_code": "TESTCODE123",
                "booking_amount": 150.00,
                "user_agent": "Mozilla/5.0 Test Agent",
                "user_ip": "192.168.1.1"
            }
        )
        assert response.status_code == 200
        data = response.json()
        
        assert "valid" in data
        assert "fraud_check" in data
        
    def test_validation_logs_without_auth(self):
        """Test validation logs without authentication"""
        response = requests.get(f"{BASE_URL}/api/cms/pass/validation-logs")
        assert response.status_code == 401
        
    def test_validation_logs_with_auth(self, cms_auth_token):
        """Test getting pass validation logs"""
        response = requests.get(
            f"{BASE_URL}/api/cms/pass/validation-logs",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        assert "logs" in data, "Response should contain logs array"
        assert "total" in data, "Response should contain total count"
        assert "page" in data
        assert "limit" in data
        
    def test_validation_logs_with_filters(self, cms_auth_token):
        """Test validation logs with filters"""
        response = requests.get(
            f"{BASE_URL}/api/cms/pass/validation-logs?result=false&limit=10",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200


# ==================== ADVANCED ANALYTICS TESTS ====================
class TestCMSAdvancedAnalytics:
    """Advanced Analytics endpoint tests"""
    
    def test_revenue_trend_without_auth(self):
        """Test revenue trend without authentication"""
        response = requests.get(f"{BASE_URL}/api/cms/analytics/revenue-trend")
        assert response.status_code == 401
        
    def test_revenue_trend_with_auth(self, cms_auth_token):
        """Test revenue trend analytics"""
        response = requests.get(
            f"{BASE_URL}/api/cms/analytics/revenue-trend?period=daily&days=30",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        assert "period" in data
        assert "days" in data
        assert "data_points" in data
        assert "current_total" in data
        assert "previous_total" in data
        assert "growth_percentage" in data
        assert "insights" in data
        assert isinstance(data["data_points"], list)
        assert isinstance(data["insights"], list)
        
    def test_revenue_trend_weekly(self, cms_auth_token):
        """Test revenue trend with weekly period"""
        response = requests.get(
            f"{BASE_URL}/api/cms/analytics/revenue-trend?period=weekly&days=90",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["period"] == "weekly"
        
    def test_revenue_trend_monthly(self, cms_auth_token):
        """Test revenue trend with monthly period"""
        response = requests.get(
            f"{BASE_URL}/api/cms/analytics/revenue-trend?period=monthly&days=365",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["period"] == "monthly"
        
    def test_user_growth_without_auth(self):
        """Test user growth without authentication"""
        response = requests.get(f"{BASE_URL}/api/cms/analytics/user-growth")
        assert response.status_code == 401
        
    def test_user_growth_with_auth(self, cms_auth_token):
        """Test user growth analytics"""
        response = requests.get(
            f"{BASE_URL}/api/cms/analytics/user-growth?period=daily&days=30",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        assert "period" in data
        assert "days" in data
        assert "data_points" in data
        assert "total_new_users" in data
        assert "total_with_pass" in data
        assert "conversion_rate" in data
        assert "active_users_30d" in data
        assert "insights" in data
        
    def test_pass_performance_without_auth(self):
        """Test pass performance without authentication"""
        response = requests.get(f"{BASE_URL}/api/cms/analytics/pass-performance")
        assert response.status_code == 401
        
    def test_pass_performance_with_auth(self, cms_auth_token):
        """Test pass performance analytics"""
        response = requests.get(
            f"{BASE_URL}/api/cms/analytics/pass-performance?days=30",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        assert "days" in data
        assert "sales_by_type" in data
        assert "active_passes" in data
        assert "pass_bookings" in data
        assert "expiring_in_30_days" in data
        assert "insights" in data
        
    def test_booking_funnel_without_auth(self):
        """Test booking funnel without authentication"""
        response = requests.get(f"{BASE_URL}/api/cms/analytics/booking-funnel")
        assert response.status_code == 401
        
    def test_booking_funnel_with_auth(self, cms_auth_token):
        """Test booking funnel analytics"""
        response = requests.get(
            f"{BASE_URL}/api/cms/analytics/booking-funnel?days=30",
            headers={"Authorization": f"Bearer {cms_auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        assert "days" in data
        assert "funnel" in data
        assert "conversion_rates" in data
        assert "insights" in data
        
        # Verify funnel structure
        funnel = data["funnel"]
        assert "searches" in funnel
        assert "prebooks" in funnel
        assert "completed_bookings" in funnel
        assert "cancelled" in funnel
        
        # Verify conversion rates structure
        rates = data["conversion_rates"]
        assert "search_to_prebook" in rates
        assert "prebook_to_booking" in rates
        assert "overall" in rates


# ==================== FIXTURES ====================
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


@pytest.fixture(scope="function")
def test_fraud_rule_id(cms_auth_token):
    """Create a test fraud rule and return its ID, cleanup after test"""
    rule_data = {
        "name": f"TEST_Rule_{uuid.uuid4().hex[:8]}",
        "rule_type": "rapid_pass_usage",
        "description": "Test rule for automated testing",
        "is_active": True,
        "severity": "low",
        "threshold": 10,
        "time_window_hours": 24,
        "auto_suspend": False,
        "notify_admin": False
    }
    
    response = requests.post(
        f"{BASE_URL}/api/cms/fraud-rules",
        headers={"Authorization": f"Bearer {cms_auth_token}"},
        json=rule_data
    )
    
    if response.status_code != 200:
        pytest.skip(f"Failed to create test fraud rule: {response.text}")
    
    rule_id = response.json()["rule_id"]
    yield rule_id
    
    # Cleanup
    requests.delete(
        f"{BASE_URL}/api/cms/fraud-rules/{rule_id}",
        headers={"Authorization": f"Bearer {cms_auth_token}"}
    )


@pytest.fixture(scope="function")
def test_alert_id(cms_auth_token):
    """Create a test alert and return its ID"""
    alert_data = {
        "alert_type": "system_warning",
        "title": f"TEST_Alert_{uuid.uuid4().hex[:8]}",
        "message": "Test alert for automated testing",
        "severity": "low",
        "entity_type": "test",
        "entity_id": "test-fixture"
    }
    
    response = requests.post(
        f"{BASE_URL}/api/cms/alerts",
        headers={"Authorization": f"Bearer {cms_auth_token}"},
        json=alert_data
    )
    
    if response.status_code != 200:
        pytest.skip(f"Failed to create test alert: {response.text}")
    
    return response.json()["alert_id"]


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
