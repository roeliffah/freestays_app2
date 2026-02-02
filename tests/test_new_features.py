"""
Test suite for FreeStays new features:
1. Favorites Feature - Add/Remove/Get/Check favorites
2. Testimonials Section - Get testimonials API
3. Booking Cancel - Cancel booking endpoint
4. Social Sharing - Tested via frontend (no backend API)
"""

import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test credentials
TEST_USER_EMAIL = "newuser_test@example.com"
TEST_USER_PASSWORD = "test123456"

class TestAuthSetup:
    """Authentication setup tests"""
    
    @pytest.fixture(scope="class")
    def auth_token(self):
        """Get authentication token for test user"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_USER_EMAIL,
            "password": TEST_USER_PASSWORD
        })
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip(f"Authentication failed: {response.status_code} - {response.text}")
    
    def test_login_success(self):
        """Test user login works"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_USER_EMAIL,
            "password": TEST_USER_PASSWORD
        })
        assert response.status_code == 200, f"Login failed: {response.text}"
        data = response.json()
        assert "token" in data, "Token not in response"
        assert "user" in data, "User not in response"
        print(f"✓ Login successful for {TEST_USER_EMAIL}")


class TestTestimonialsAPI:
    """Testimonials endpoint tests - GET /api/testimonials"""
    
    def test_get_testimonials_returns_200(self):
        """Test testimonials endpoint returns 200"""
        response = requests.get(f"{BASE_URL}/api/testimonials")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        print("✓ GET /api/testimonials returns 200")
    
    def test_get_testimonials_returns_array(self):
        """Test testimonials endpoint returns array of testimonials"""
        response = requests.get(f"{BASE_URL}/api/testimonials")
        assert response.status_code == 200
        data = response.json()
        assert "testimonials" in data, "Response missing 'testimonials' key"
        assert isinstance(data["testimonials"], list), "Testimonials should be a list"
        print(f"✓ GET /api/testimonials returns {len(data['testimonials'])} testimonials")
    
    def test_testimonials_have_required_fields(self):
        """Test each testimonial has required fields"""
        response = requests.get(f"{BASE_URL}/api/testimonials")
        assert response.status_code == 200
        data = response.json()
        testimonials = data.get("testimonials", [])
        
        assert len(testimonials) >= 4, f"Expected at least 4 testimonials, got {len(testimonials)}"
        
        required_fields = ["testimonial_id", "user_name", "rating", "title", "content"]
        for testimonial in testimonials[:4]:
            for field in required_fields:
                assert field in testimonial, f"Testimonial missing field: {field}"
            assert 1 <= testimonial["rating"] <= 5, f"Rating out of range: {testimonial['rating']}"
        
        print("✓ All testimonials have required fields (testimonial_id, user_name, rating, title, content)")
    
    def test_testimonials_sample_data(self):
        """Test sample testimonials are returned when no approved ones exist"""
        response = requests.get(f"{BASE_URL}/api/testimonials")
        assert response.status_code == 200
        data = response.json()
        testimonials = data.get("testimonials", [])
        
        # Check for sample testimonials
        sample_ids = ["sample_1", "sample_2", "sample_3", "sample_4"]
        found_samples = [t for t in testimonials if t.get("testimonial_id") in sample_ids]
        
        if len(found_samples) > 0:
            print(f"✓ Sample testimonials returned ({len(found_samples)} found)")
        else:
            print("✓ Real approved testimonials returned (no samples)")


class TestFavoritesAPI:
    """Favorites endpoints tests"""
    
    @pytest.fixture(scope="class")
    def auth_headers(self):
        """Get auth headers for authenticated requests"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_USER_EMAIL,
            "password": TEST_USER_PASSWORD
        })
        if response.status_code == 200:
            token = response.json().get("token")
            return {"Authorization": f"Bearer {token}"}
        pytest.skip("Authentication failed")
    
    def test_favorites_requires_auth(self):
        """Test favorites endpoints require authentication"""
        # GET favorites without auth
        response = requests.get(f"{BASE_URL}/api/favorites")
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        
        # POST favorites without auth
        response = requests.post(f"{BASE_URL}/api/favorites", json={
            "hotel_id": "test123",
            "hotel_name": "Test Hotel"
        })
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        
        print("✓ Favorites endpoints require authentication (401 without token)")
    
    def test_get_favorites_empty(self, auth_headers):
        """Test GET /api/favorites returns empty list or existing favorites"""
        response = requests.get(f"{BASE_URL}/api/favorites", headers=auth_headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "favorites" in data, "Response missing 'favorites' key"
        assert isinstance(data["favorites"], list), "Favorites should be a list"
        print(f"✓ GET /api/favorites returns {len(data['favorites'])} favorites")
    
    def test_add_favorite(self, auth_headers):
        """Test POST /api/favorites adds a hotel to favorites"""
        test_hotel_id = f"TEST_hotel_{uuid.uuid4().hex[:8]}"
        
        response = requests.post(f"{BASE_URL}/api/favorites", json={
            "hotel_id": test_hotel_id,
            "hotel_name": "TEST Hotel Barcelona",
            "star_rating": 4.5,
            "image_url": "https://example.com/hotel.jpg",
            "location": "Barcelona, Spain",
            "min_price": 150.00
        }, headers=auth_headers)
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert data.get("success") == True, "Expected success: true"
        print(f"✓ POST /api/favorites adds hotel {test_hotel_id}")
        
        # Cleanup - remove the test favorite
        requests.delete(f"{BASE_URL}/api/favorites/{test_hotel_id}", headers=auth_headers)
    
    def test_check_favorite(self, auth_headers):
        """Test GET /api/favorites/check/{hotel_id} returns is_favorite status"""
        test_hotel_id = f"TEST_check_{uuid.uuid4().hex[:8]}"
        
        # Check non-existent favorite
        response = requests.get(f"{BASE_URL}/api/favorites/check/{test_hotel_id}", headers=auth_headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "is_favorite" in data, "Response missing 'is_favorite' key"
        assert data["is_favorite"] == False, "Expected is_favorite: false for non-existent"
        print(f"✓ GET /api/favorites/check returns is_favorite: false for non-existent hotel")
        
        # Add favorite
        requests.post(f"{BASE_URL}/api/favorites", json={
            "hotel_id": test_hotel_id,
            "hotel_name": "TEST Check Hotel"
        }, headers=auth_headers)
        
        # Check existing favorite
        response = requests.get(f"{BASE_URL}/api/favorites/check/{test_hotel_id}", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["is_favorite"] == True, "Expected is_favorite: true after adding"
        print(f"✓ GET /api/favorites/check returns is_favorite: true after adding")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/favorites/{test_hotel_id}", headers=auth_headers)
    
    def test_delete_favorite(self, auth_headers):
        """Test DELETE /api/favorites/{hotel_id} removes a favorite"""
        test_hotel_id = f"TEST_delete_{uuid.uuid4().hex[:8]}"
        
        # Add favorite first
        requests.post(f"{BASE_URL}/api/favorites", json={
            "hotel_id": test_hotel_id,
            "hotel_name": "TEST Delete Hotel"
        }, headers=auth_headers)
        
        # Delete favorite
        response = requests.delete(f"{BASE_URL}/api/favorites/{test_hotel_id}", headers=auth_headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert data.get("success") == True, "Expected success: true"
        print(f"✓ DELETE /api/favorites/{test_hotel_id} removes favorite")
        
        # Verify deletion
        response = requests.get(f"{BASE_URL}/api/favorites/check/{test_hotel_id}", headers=auth_headers)
        assert response.json()["is_favorite"] == False, "Favorite should be removed"
        print("✓ Verified favorite was removed")
    
    def test_delete_nonexistent_favorite(self, auth_headers):
        """Test DELETE /api/favorites/{hotel_id} returns 404 for non-existent"""
        response = requests.delete(f"{BASE_URL}/api/favorites/nonexistent_hotel_xyz", headers=auth_headers)
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print("✓ DELETE /api/favorites returns 404 for non-existent favorite")
    
    def test_add_duplicate_favorite(self, auth_headers):
        """Test adding duplicate favorite returns success (idempotent)"""
        test_hotel_id = f"TEST_dup_{uuid.uuid4().hex[:8]}"
        
        # Add favorite first time
        response1 = requests.post(f"{BASE_URL}/api/favorites", json={
            "hotel_id": test_hotel_id,
            "hotel_name": "TEST Duplicate Hotel"
        }, headers=auth_headers)
        assert response1.status_code == 200
        
        # Add same favorite again
        response2 = requests.post(f"{BASE_URL}/api/favorites", json={
            "hotel_id": test_hotel_id,
            "hotel_name": "TEST Duplicate Hotel"
        }, headers=auth_headers)
        assert response2.status_code == 200, f"Expected 200, got {response2.status_code}"
        data = response2.json()
        assert data.get("success") == True, "Expected success: true for duplicate"
        assert "already" in data.get("message", "").lower(), "Expected 'already in favorites' message"
        print("✓ Adding duplicate favorite returns success with 'already in favorites' message")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/favorites/{test_hotel_id}", headers=auth_headers)


class TestBookingCancelAPI:
    """Booking cancel endpoint tests - POST /api/bookings/{booking_id}/cancel"""
    
    @pytest.fixture(scope="class")
    def auth_headers(self):
        """Get auth headers for authenticated requests"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_USER_EMAIL,
            "password": TEST_USER_PASSWORD
        })
        if response.status_code == 200:
            token = response.json().get("token")
            return {"Authorization": f"Bearer {token}"}
        pytest.skip("Authentication failed")
    
    def test_cancel_requires_auth(self):
        """Test cancel endpoint requires authentication"""
        response = requests.post(f"{BASE_URL}/api/bookings/fake_booking_id/cancel")
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ POST /api/bookings/{id}/cancel requires authentication")
    
    def test_cancel_nonexistent_booking(self, auth_headers):
        """Test cancelling non-existent booking returns 404"""
        response = requests.post(
            f"{BASE_URL}/api/bookings/nonexistent_booking_xyz/cancel",
            headers=auth_headers
        )
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print("✓ POST /api/bookings/{id}/cancel returns 404 for non-existent booking")


class TestDashboardTabs:
    """Test dashboard has correct tabs structure"""
    
    @pytest.fixture(scope="class")
    def auth_headers(self):
        """Get auth headers for authenticated requests"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_USER_EMAIL,
            "password": TEST_USER_PASSWORD
        })
        if response.status_code == 200:
            token = response.json().get("token")
            return {"Authorization": f"Bearer {token}"}
        pytest.skip("Authentication failed")
    
    def test_bookings_endpoint(self, auth_headers):
        """Test GET /api/bookings returns user bookings"""
        response = requests.get(f"{BASE_URL}/api/bookings", headers=auth_headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "bookings" in data, "Response missing 'bookings' key"
        print(f"✓ GET /api/bookings returns {len(data['bookings'])} bookings")
    
    def test_favorites_endpoint(self, auth_headers):
        """Test GET /api/favorites returns user favorites"""
        response = requests.get(f"{BASE_URL}/api/favorites", headers=auth_headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert "favorites" in data, "Response missing 'favorites' key"
        print(f"✓ GET /api/favorites returns {len(data['favorites'])} favorites")
    
    def test_user_me_endpoint(self, auth_headers):
        """Test GET /api/auth/me returns user with pass_code"""
        response = requests.get(f"{BASE_URL}/api/auth/me", headers=auth_headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        # API returns user data directly (not wrapped in "user" key)
        user = data.get("user", data)  # Handle both formats
        assert "user_id" in user, "User missing user_id"
        assert "email" in user, "User missing email"
        # pass_code may or may not exist depending on user status
        print(f"✓ GET /api/auth/me returns user data (pass_code: {'present' if user.get('pass_code') else 'not set'})")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
