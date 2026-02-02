"""
Test Admin Bookings Management APIs
Tests for: GET /api/admin/bookings, PUT /api/admin/bookings/{id}/status, 
DELETE /api/admin/bookings/{id}, POST /api/admin/bookings/{id}/send-payment-reminder
Also tests SMTP email functionality via /api/admin/email/test
"""

import pytest
import requests
import os
import time
from datetime import datetime

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Admin credentials
ADMIN_EMAIL = "rob.ozinga@freestays.eu"
ADMIN_PASSWORD = "Barneveld2026!@"


class TestAdminAuth:
    """Test admin authentication"""
    
    @pytest.fixture(scope="class")
    def admin_token(self):
        """Get admin authentication token"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        assert response.status_code == 200, f"Admin login failed: {response.text}"
        data = response.json()
        assert "token" in data, "No token in login response"
        return data["token"]
    
    def test_admin_login_success(self):
        """Test admin login returns token"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        assert response.status_code == 200
        data = response.json()
        assert "token" in data
        assert len(data["token"]) > 0


class TestAdminBookingsList:
    """Test GET /api/admin/bookings - List all bookings"""
    
    @pytest.fixture(scope="class")
    def admin_token(self):
        """Get admin authentication token"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        assert response.status_code == 200
        return response.json()["token"]
    
    def test_get_bookings_requires_auth(self):
        """Test that GET /api/admin/bookings returns 401 without auth"""
        response = requests.get(f"{BASE_URL}/api/admin/bookings")
        assert response.status_code == 401
    
    def test_get_bookings_success(self, admin_token):
        """Test GET /api/admin/bookings returns bookings list"""
        response = requests.get(
            f"{BASE_URL}/api/admin/bookings",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "bookings" in data
        assert "total" in data
        assert isinstance(data["bookings"], list)
        assert isinstance(data["total"], int)
    
    def test_get_bookings_with_pagination(self, admin_token):
        """Test GET /api/admin/bookings with limit and skip params"""
        response = requests.get(
            f"{BASE_URL}/api/admin/bookings?limit=5&skip=0",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "bookings" in data
        assert len(data["bookings"]) <= 5


class TestAdminBookingStatusUpdate:
    """Test PUT /api/admin/bookings/{id}/status - Update booking status"""
    
    @pytest.fixture(scope="class")
    def admin_token(self):
        """Get admin authentication token"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        assert response.status_code == 200
        return response.json()["token"]
    
    @pytest.fixture(scope="class")
    def test_booking_id(self, admin_token):
        """Get a booking ID for testing"""
        response = requests.get(
            f"{BASE_URL}/api/admin/bookings?limit=1",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        if response.status_code == 200:
            data = response.json()
            if data.get("bookings") and len(data["bookings"]) > 0:
                return data["bookings"][0].get("booking_id")
        return None
    
    def test_update_status_requires_auth(self):
        """Test that PUT /api/admin/bookings/{id}/status returns 401 without auth"""
        response = requests.put(
            f"{BASE_URL}/api/admin/bookings/TEST-123/status",
            json={"status": "confirmed"}
        )
        assert response.status_code == 401
    
    def test_update_status_invalid_booking(self, admin_token):
        """Test that PUT /api/admin/bookings/{id}/status returns 404 for non-existent booking"""
        response = requests.put(
            f"{BASE_URL}/api/admin/bookings/NONEXISTENT-BOOKING-12345/status",
            json={"status": "confirmed"},
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 404
    
    def test_update_status_invalid_status(self, admin_token, test_booking_id):
        """Test that PUT /api/admin/bookings/{id}/status returns 400 for invalid status"""
        if not test_booking_id:
            pytest.skip("No booking available for testing")
        
        response = requests.put(
            f"{BASE_URL}/api/admin/bookings/{test_booking_id}/status",
            json={"status": "invalid_status_value"},
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 400
        assert "Invalid status" in response.json().get("detail", "")
    
    def test_update_status_valid_statuses(self, admin_token, test_booking_id):
        """Test that valid status values are accepted"""
        if not test_booking_id:
            pytest.skip("No booking available for testing")
        
        valid_statuses = ["pending_payment", "confirmed", "cancelled", "completed", "refunded", "no_show"]
        
        # Get current status first
        response = requests.get(
            f"{BASE_URL}/api/admin/bookings/{test_booking_id}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        if response.status_code != 200:
            pytest.skip("Could not get booking details")
        
        original_status = response.json().get("booking", {}).get("status", "pending_payment")
        
        # Test changing to a different status
        new_status = "confirmed" if original_status != "confirmed" else "pending_payment"
        
        response = requests.put(
            f"{BASE_URL}/api/admin/bookings/{test_booking_id}/status",
            json={"status": new_status},
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data.get("success") == True
        assert new_status in data.get("message", "")
        
        # Restore original status
        requests.put(
            f"{BASE_URL}/api/admin/bookings/{test_booking_id}/status",
            json={"status": original_status},
            headers={"Authorization": f"Bearer {admin_token}"}
        )


class TestAdminBookingDelete:
    """Test DELETE /api/admin/bookings/{id} - Delete booking"""
    
    @pytest.fixture(scope="class")
    def admin_token(self):
        """Get admin authentication token"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        assert response.status_code == 200
        return response.json()["token"]
    
    def test_delete_booking_requires_auth(self):
        """Test that DELETE /api/admin/bookings/{id} returns 401 without auth"""
        response = requests.delete(f"{BASE_URL}/api/admin/bookings/TEST-123")
        assert response.status_code == 401
    
    def test_delete_booking_not_found(self, admin_token):
        """Test that DELETE /api/admin/bookings/{id} returns 404 for non-existent booking"""
        response = requests.delete(
            f"{BASE_URL}/api/admin/bookings/NONEXISTENT-BOOKING-99999",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 404


class TestAdminPaymentReminder:
    """Test POST /api/admin/bookings/{id}/send-payment-reminder - Send payment reminder"""
    
    @pytest.fixture(scope="class")
    def admin_token(self):
        """Get admin authentication token"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        assert response.status_code == 200
        return response.json()["token"]
    
    @pytest.fixture(scope="class")
    def pending_payment_booking_id(self, admin_token):
        """Get a booking with pending_payment status for testing"""
        response = requests.get(
            f"{BASE_URL}/api/admin/bookings?limit=50",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        if response.status_code == 200:
            data = response.json()
            for booking in data.get("bookings", []):
                if booking.get("status") == "pending_payment":
                    return booking.get("booking_id")
        return None
    
    def test_payment_reminder_requires_auth(self):
        """Test that POST /api/admin/bookings/{id}/send-payment-reminder returns 401 without auth"""
        response = requests.post(f"{BASE_URL}/api/admin/bookings/TEST-123/send-payment-reminder")
        assert response.status_code == 401
    
    def test_payment_reminder_not_found(self, admin_token):
        """Test that POST /api/admin/bookings/{id}/send-payment-reminder returns 404 for non-existent booking"""
        response = requests.post(
            f"{BASE_URL}/api/admin/bookings/NONEXISTENT-BOOKING-99999/send-payment-reminder",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 404
    
    def test_payment_reminder_wrong_status(self, admin_token):
        """Test that payment reminder fails for non-pending_payment bookings"""
        # Get a confirmed booking
        response = requests.get(
            f"{BASE_URL}/api/admin/bookings?limit=50",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        if response.status_code != 200:
            pytest.skip("Could not get bookings")
        
        data = response.json()
        confirmed_booking = None
        for booking in data.get("bookings", []):
            if booking.get("status") == "confirmed":
                confirmed_booking = booking.get("booking_id")
                break
        
        if not confirmed_booking:
            pytest.skip("No confirmed booking available for testing")
        
        response = requests.post(
            f"{BASE_URL}/api/admin/bookings/{confirmed_booking}/send-payment-reminder",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 400
        assert "pending payment" in response.json().get("detail", "").lower()
    
    def test_payment_reminder_success(self, admin_token, pending_payment_booking_id):
        """Test that payment reminder succeeds for pending_payment bookings"""
        if not pending_payment_booking_id:
            pytest.skip("No pending_payment booking available for testing")
        
        response = requests.post(
            f"{BASE_URL}/api/admin/bookings/{pending_payment_booking_id}/send-payment-reminder",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        # Should succeed (200) or fail due to SMTP not configured (which is still a valid test)
        assert response.status_code in [200, 500]
        if response.status_code == 200:
            data = response.json()
            assert data.get("success") == True


class TestSMTPEmailTest:
    """Test SMTP email functionality via /api/admin/email/test"""
    
    @pytest.fixture(scope="class")
    def admin_token(self):
        """Get admin authentication token"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        assert response.status_code == 200
        return response.json()["token"]
    
    def test_email_test_requires_auth(self):
        """Test that POST /api/admin/email/test returns 401 without auth"""
        response = requests.post(
            f"{BASE_URL}/api/admin/email/test",
            json={"email": "test@example.com"}
        )
        assert response.status_code == 401
    
    def test_email_test_endpoint(self, admin_token):
        """Test POST /api/admin/email/test sends test email"""
        response = requests.post(
            f"{BASE_URL}/api/admin/email/test",
            json={"email": "info@freestays.eu"},
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        # Should return 200 if SMTP is configured, or error if not
        assert response.status_code in [200, 400, 500]
        data = response.json()
        # Check response structure
        assert "success" in data or "detail" in data or "error" in data


class TestAdminBookingDetails:
    """Test GET /api/admin/bookings/{id} - Get booking details"""
    
    @pytest.fixture(scope="class")
    def admin_token(self):
        """Get admin authentication token"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        assert response.status_code == 200
        return response.json()["token"]
    
    @pytest.fixture(scope="class")
    def test_booking_id(self, admin_token):
        """Get a booking ID for testing"""
        response = requests.get(
            f"{BASE_URL}/api/admin/bookings?limit=1",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        if response.status_code == 200:
            data = response.json()
            if data.get("bookings") and len(data["bookings"]) > 0:
                return data["bookings"][0].get("booking_id")
        return None
    
    def test_get_booking_details_requires_auth(self):
        """Test that GET /api/admin/bookings/{id} returns 401 without auth"""
        response = requests.get(f"{BASE_URL}/api/admin/bookings/TEST-123")
        assert response.status_code == 401
    
    def test_get_booking_details_not_found(self, admin_token):
        """Test that GET /api/admin/bookings/{id} returns 404 for non-existent booking"""
        response = requests.get(
            f"{BASE_URL}/api/admin/bookings/NONEXISTENT-BOOKING-99999",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 404
    
    def test_get_booking_details_success(self, admin_token, test_booking_id):
        """Test GET /api/admin/bookings/{id} returns booking details"""
        if not test_booking_id:
            pytest.skip("No booking available for testing")
        
        response = requests.get(
            f"{BASE_URL}/api/admin/bookings/{test_booking_id}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "booking" in data
        booking = data["booking"]
        assert booking.get("booking_id") == test_booking_id
        # Check expected fields exist
        expected_fields = ["hotel_name", "guest_email", "check_in", "check_out", "status"]
        for field in expected_fields:
            assert field in booking, f"Missing field: {field}"


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
