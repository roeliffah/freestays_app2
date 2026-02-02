"""
Test B2B CMS API and Pass Purchase Endpoint
Tests for:
1. CMS B2B Orders API endpoints
2. Pass purchase endpoint for logged-in users
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://csv-import-tool-1.preview.emergentagent.com')

# CMS Admin credentials
CMS_EMAIL = "rob.ozinga@freestays.eu"
CMS_PASSWORD = "Barneveld2026!@"


class TestCMSAuth:
    """CMS Authentication tests"""
    
    @pytest.fixture(scope="class")
    def cms_token(self):
        """Get CMS admin token"""
        response = requests.post(f"{BASE_URL}/api/cms/auth/login", json={
            "email": CMS_EMAIL,
            "password": CMS_PASSWORD
        })
        assert response.status_code == 200, f"CMS login failed: {response.text}"
        data = response.json()
        assert "token" in data
        return data["token"]
    
    def test_cms_login_success(self):
        """Test CMS login with valid credentials"""
        response = requests.post(f"{BASE_URL}/api/cms/auth/login", json={
            "email": CMS_EMAIL,
            "password": CMS_PASSWORD
        })
        assert response.status_code == 200
        data = response.json()
        assert "token" in data
        assert "admin" in data
        assert data["admin"]["email"] == CMS_EMAIL
        print(f"✓ CMS login successful for {CMS_EMAIL}")
    
    def test_cms_login_invalid_credentials(self):
        """Test CMS login with invalid credentials"""
        response = requests.post(f"{BASE_URL}/api/cms/auth/login", json={
            "email": "wrong@email.com",
            "password": "wrongpassword"
        })
        assert response.status_code == 401
        print("✓ CMS login correctly rejects invalid credentials")


class TestB2BOrders:
    """B2B Orders CMS API tests"""
    
    @pytest.fixture(scope="class")
    def cms_token(self):
        """Get CMS admin token"""
        response = requests.post(f"{BASE_URL}/api/cms/auth/login", json={
            "email": CMS_EMAIL,
            "password": CMS_PASSWORD
        })
        assert response.status_code == 200
        return response.json()["token"]
    
    def test_b2b_orders_requires_auth(self):
        """Test B2B orders endpoint requires authentication"""
        response = requests.get(f"{BASE_URL}/api/cms/b2b/orders")
        assert response.status_code == 401
        print("✓ B2B orders endpoint correctly requires authentication")
    
    def test_b2b_orders_list(self, cms_token):
        """Test listing B2B orders"""
        response = requests.get(
            f"{BASE_URL}/api/cms/b2b/orders",
            headers={"Authorization": f"Bearer {cms_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "orders" in data
        assert "total" in data
        assert "page" in data
        assert isinstance(data["orders"], list)
        print(f"✓ B2B orders list returned {data['total']} orders")
    
    def test_b2b_stats_requires_auth(self):
        """Test B2B stats endpoint requires authentication"""
        response = requests.get(f"{BASE_URL}/api/cms/b2b/stats")
        assert response.status_code == 401
        print("✓ B2B stats endpoint correctly requires authentication")
    
    def test_b2b_stats(self, cms_token):
        """Test B2B stats endpoint"""
        response = requests.get(
            f"{BASE_URL}/api/cms/b2b/stats",
            headers={"Authorization": f"Bearer {cms_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "total_orders" in data
        assert "pending_orders" in data
        assert "total_revenue" in data
        assert "total_passes_sold" in data
        print(f"✓ B2B stats: {data['total_orders']} orders, €{data['total_revenue']} revenue")
    
    def test_b2b_create_order(self, cms_token):
        """Test creating a B2B order"""
        order_data = {
            "business_name": "TEST_Business Corp",
            "business_address": "123 Test Street, Test City",
            "business_email": "test@testbusiness.com",
            "business_phone": "+31612345678",
            "vat_number": "NL123456789B01",
            "pass_type": "one_time",
            "quantity": 5,
            "unit_price": 28.00,
            "notes": "Test order for automated testing"
        }
        
        response = requests.post(
            f"{BASE_URL}/api/cms/b2b/orders",
            json=order_data,
            headers={"Authorization": f"Bearer {cms_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "order_id" in data
        assert data["business_name"] == "TEST_Business Corp"
        assert data["quantity"] == 5
        assert data["total_price"] == 140.00  # 5 * 28
        assert data["status"] == "pending"
        print(f"✓ B2B order created: {data['order_id']}")
        
        # Store order_id for cleanup
        return data["order_id"]
    
    def test_b2b_order_detail(self, cms_token):
        """Test getting B2B order detail"""
        # First create an order
        order_data = {
            "business_name": "TEST_Detail Corp",
            "business_address": "456 Detail Street",
            "business_email": "detail@test.com",
            "business_phone": "+31698765432",
            "vat_number": "NL987654321B01",
            "pass_type": "annual",
            "quantity": 2,
            "unit_price": 99.00
        }
        
        create_response = requests.post(
            f"{BASE_URL}/api/cms/b2b/orders",
            json=order_data,
            headers={"Authorization": f"Bearer {cms_token}"}
        )
        assert create_response.status_code == 200
        order_id = create_response.json()["order_id"]
        
        # Get order detail
        response = requests.get(
            f"{BASE_URL}/api/cms/b2b/orders/{order_id}",
            headers={"Authorization": f"Bearer {cms_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["order_id"] == order_id
        assert data["business_name"] == "TEST_Detail Corp"
        print(f"✓ B2B order detail retrieved for {order_id}")
    
    def test_b2b_generate_invoice(self, cms_token):
        """Test generating invoice for B2B order"""
        # First create an order
        order_data = {
            "business_name": "TEST_Invoice Corp",
            "business_address": "789 Invoice Street",
            "business_email": "invoice@test.com",
            "business_phone": "+31611111111",
            "vat_number": "NL111111111B01",
            "pass_type": "one_time",
            "quantity": 3,
            "unit_price": 28.00
        }
        
        create_response = requests.post(
            f"{BASE_URL}/api/cms/b2b/orders",
            json=order_data,
            headers={"Authorization": f"Bearer {cms_token}"}
        )
        assert create_response.status_code == 200
        order_id = create_response.json()["order_id"]
        
        # Generate invoice
        response = requests.post(
            f"{BASE_URL}/api/cms/b2b/orders/{order_id}/generate-invoice",
            headers={"Authorization": f"Bearer {cms_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "invoice_number" in data
        assert data["invoice_number"].startswith("INV-")
        print(f"✓ Invoice generated: {data['invoice_number']}")


class TestPassPurchase:
    """Pass purchase endpoint tests"""
    
    def test_purchase_pass_one_time(self):
        """Test purchasing a one-time pass"""
        response = requests.post(
            f"{BASE_URL}/api/payments/purchase-pass",
            json={
                "pass_type": "one_time",
                "user_email": "test@example.com"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "url" in data
        # Stripe checkout URL - may use custom domain (checkout.travelar.eu) or stripe.com
        assert "checkout" in data["url"] and ("stripe" in data["url"] or "travelar" in data["url"])
        print(f"✓ One-time pass purchase returns Stripe checkout URL: {data['url'][:50]}...")
    
    def test_purchase_pass_annual(self):
        """Test purchasing an annual pass"""
        response = requests.post(
            f"{BASE_URL}/api/payments/purchase-pass",
            json={
                "pass_type": "annual",
                "user_email": "test@example.com"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "url" in data
        # Stripe checkout URL - may use custom domain (checkout.travelar.eu) or stripe.com
        assert "checkout" in data["url"] and ("stripe" in data["url"] or "travelar" in data["url"])
        print(f"✓ Annual pass purchase returns Stripe checkout URL: {data['url'][:50]}...")
    
    def test_purchase_pass_invalid_type(self):
        """Test purchasing with invalid pass type"""
        response = requests.post(
            f"{BASE_URL}/api/payments/purchase-pass",
            json={
                "pass_type": "invalid_type",
                "user_email": "test@example.com"
            }
        )
        assert response.status_code == 400
        print("✓ Invalid pass type correctly rejected")


class TestCMSNavigation:
    """Test CMS navigation includes B2B link"""
    
    @pytest.fixture(scope="class")
    def cms_token(self):
        """Get CMS admin token"""
        response = requests.post(f"{BASE_URL}/api/cms/auth/login", json={
            "email": CMS_EMAIL,
            "password": CMS_PASSWORD
        })
        assert response.status_code == 200
        return response.json()["token"]
    
    def test_cms_me_endpoint(self, cms_token):
        """Test CMS /me endpoint returns admin info"""
        response = requests.get(
            f"{BASE_URL}/api/cms/auth/me",
            headers={"Authorization": f"Bearer {cms_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "admin_id" in data
        assert "email" in data
        assert "role" in data
        print(f"✓ CMS /me endpoint returns admin info: {data['email']}, role: {data['role']}")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
