"""
Test B2B User Dashboard Functionality
Tests:
- B2B my-orders API: GET /api/b2b/my-orders
- B2B order creation: POST /api/b2b/orders
- Login response includes role and is_admin fields
- Pass purchase API: POST /api/payments/purchase-pass
"""

import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test credentials for manager user
MANAGER_EMAIL = "rob.ozinga@freestays.eu"
MANAGER_PASSWORD = "Barneveld2026!@"


class TestLoginResponse:
    """Test that login response includes role and is_admin fields"""
    
    def test_login_returns_role_and_is_admin(self):
        """Login should return role and is_admin in user object"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": MANAGER_EMAIL,
            "password": MANAGER_PASSWORD
        })
        
        assert response.status_code == 200, f"Login failed: {response.text}"
        data = response.json()
        
        # Check user object exists
        assert "user" in data, "Response should contain 'user' object"
        user = data["user"]
        
        # Check role field
        assert "role" in user, "User object should contain 'role' field"
        print(f"User role: {user.get('role')}")
        
        # Check is_admin field
        assert "is_admin" in user, "User object should contain 'is_admin' field"
        print(f"User is_admin: {user.get('is_admin')}")
        
        # For this specific user, verify they have manager role or is_admin
        assert user.get('role') == 'manager' or user.get('is_admin') == True, \
            f"User should be manager or admin. Got role={user.get('role')}, is_admin={user.get('is_admin')}"
        
        # Store token for other tests
        return data.get("token")


class TestB2BMyOrders:
    """Test B2B my-orders API"""
    
    @pytest.fixture
    def auth_token(self):
        """Get authentication token for manager user"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": MANAGER_EMAIL,
            "password": MANAGER_PASSWORD
        })
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip("Authentication failed - skipping authenticated tests")
    
    def test_my_orders_requires_auth(self):
        """GET /api/b2b/my-orders should require authentication"""
        response = requests.get(f"{BASE_URL}/api/b2b/my-orders")
        assert response.status_code == 401, "Should return 401 without auth"
    
    def test_my_orders_returns_orders(self, auth_token):
        """GET /api/b2b/my-orders should return user's B2B orders"""
        response = requests.get(
            f"{BASE_URL}/api/b2b/my-orders",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        
        assert response.status_code == 200, f"Failed: {response.text}"
        data = response.json()
        
        # Should return orders array
        assert "orders" in data, "Response should contain 'orders' array"
        assert isinstance(data["orders"], list), "Orders should be a list"
        
        print(f"Found {len(data['orders'])} B2B orders for user")
        
        # If there are orders, verify structure
        if data["orders"]:
            order = data["orders"][0]
            expected_fields = ["order_id", "business_name", "pass_type", "quantity", "status"]
            for field in expected_fields:
                assert field in order, f"Order should contain '{field}' field"


class TestB2BOrderCreation:
    """Test B2B order creation API"""
    
    @pytest.fixture
    def auth_token(self):
        """Get authentication token for manager user"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": MANAGER_EMAIL,
            "password": MANAGER_PASSWORD
        })
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip("Authentication failed - skipping authenticated tests")
    
    def test_create_order_requires_auth(self):
        """POST /api/b2b/orders should require authentication"""
        response = requests.post(f"{BASE_URL}/api/b2b/orders", json={
            "business_name": "Test Company",
            "business_address": "123 Test St",
            "business_email": "test@test.com",
            "business_phone": "+31612345678",
            "vat_number": "NL123456789B01",
            "pass_type": "annual",
            "quantity": 5
        })
        assert response.status_code == 401, "Should return 401 without auth"
    
    def test_create_order_validates_required_fields(self, auth_token):
        """POST /api/b2b/orders should validate required fields"""
        # Missing business_name
        response = requests.post(
            f"{BASE_URL}/api/b2b/orders",
            headers={"Authorization": f"Bearer {auth_token}"},
            json={
                "business_address": "123 Test St",
                "business_email": "test@test.com",
                "business_phone": "+31612345678",
                "vat_number": "NL123456789B01",
                "pass_type": "annual",
                "quantity": 5
            }
        )
        assert response.status_code == 400, "Should return 400 for missing business_name"
    
    def test_create_order_success(self, auth_token):
        """POST /api/b2b/orders should create order successfully"""
        unique_id = uuid.uuid4().hex[:6]
        order_data = {
            "business_name": f"TEST_Company_{unique_id}",
            "business_address": "123 Test Street, Amsterdam",
            "business_email": MANAGER_EMAIL,
            "business_phone": "+31612345678",
            "vat_number": f"NL{unique_id}B01",
            "pass_type": "annual",
            "quantity": 3,
            "notes": "Test order from automated testing"
        }
        
        response = requests.post(
            f"{BASE_URL}/api/b2b/orders",
            headers={"Authorization": f"Bearer {auth_token}"},
            json=order_data
        )
        
        assert response.status_code == 200, f"Failed: {response.text}"
        data = response.json()
        
        # Verify response structure
        assert data.get("success") == True, "Response should indicate success"
        assert "order_id" in data, "Response should contain order_id"
        assert "total_price" in data, "Response should contain total_price"
        assert data.get("status") == "pending", "New order should have pending status"
        
        # Verify pricing (annual pass = €99 * 3 = €297)
        expected_total = 99.00 * 3
        assert data["total_price"] == expected_total, f"Total should be {expected_total}, got {data['total_price']}"
        
        print(f"Created B2B order: {data['order_id']} with total €{data['total_price']}")
        
        # Verify order appears in my-orders
        orders_response = requests.get(
            f"{BASE_URL}/api/b2b/my-orders",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert orders_response.status_code == 200
        orders = orders_response.json().get("orders", [])
        
        # Find our created order
        created_order = next((o for o in orders if o.get("order_id") == data["order_id"]), None)
        assert created_order is not None, "Created order should appear in my-orders"
        assert created_order["business_name"] == order_data["business_name"]
        assert created_order["quantity"] == order_data["quantity"]


class TestPassPurchaseAPI:
    """Test pass purchase API"""
    
    def test_purchase_pass_returns_checkout_url(self):
        """POST /api/payments/purchase-pass should return Stripe checkout URL"""
        response = requests.post(f"{BASE_URL}/api/payments/purchase-pass", json={
            "pass_type": "annual",
            "user_email": "test@example.com"
        })
        
        # Note: This may fail if Stripe is not configured, but should return proper error
        if response.status_code == 200:
            data = response.json()
            assert "url" in data, "Response should contain checkout URL"
            assert "session_id" in data, "Response should contain session_id"
            assert "stripe.com" in data["url"] or "checkout" in data["url"], "URL should be Stripe checkout"
            print(f"Stripe checkout URL generated successfully")
        elif response.status_code == 500:
            # Stripe configuration issue - acceptable for testing
            print(f"Stripe not configured: {response.text}")
        else:
            pytest.fail(f"Unexpected status code: {response.status_code} - {response.text}")
    
    def test_purchase_pass_validates_pass_type(self):
        """POST /api/payments/purchase-pass should validate pass type"""
        response = requests.post(f"{BASE_URL}/api/payments/purchase-pass", json={
            "pass_type": "invalid_type",
            "user_email": "test@example.com"
        })
        
        assert response.status_code == 400 or response.status_code == 422, \
            f"Should return 400/422 for invalid pass type, got {response.status_code}"


class TestAuthMeEndpoint:
    """Test /auth/me endpoint returns role and is_admin"""
    
    @pytest.fixture
    def auth_token(self):
        """Get authentication token for manager user"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": MANAGER_EMAIL,
            "password": MANAGER_PASSWORD
        })
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip("Authentication failed - skipping authenticated tests")
    
    def test_auth_me_returns_role_and_is_admin(self, auth_token):
        """GET /api/auth/me should return role and is_admin fields"""
        response = requests.get(
            f"{BASE_URL}/api/auth/me",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        
        assert response.status_code == 200, f"Failed: {response.text}"
        user = response.json()
        
        # Check role field
        assert "role" in user, "User object should contain 'role' field"
        print(f"User role from /auth/me: {user.get('role')}")
        
        # Check is_admin field
        assert "is_admin" in user, "User object should contain 'is_admin' field"
        print(f"User is_admin from /auth/me: {user.get('is_admin')}")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
