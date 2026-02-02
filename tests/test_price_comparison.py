"""
Test Price Comparison Feature Enhancement
- Price comparison data in hotel search response
- Admin price comparison endpoints
- User price comparison endpoints
- Email capture functionality
"""
import pytest
import requests
import os
import json

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://csv-import-tool-1.preview.emergentagent.com')

# Test credentials
ADMIN_EMAIL = "rob.ozinga@freestays.eu"
ADMIN_PASSWORD = "Barneveld2026!@"
TEST_USER_EMAIL = "freestayseu@gmail.com"
TEST_USER_PASSWORD = "Test123!"


class TestPriceComparisonSearch:
    """Test price comparison data in hotel search response"""
    
    def test_search_returns_comparison_data(self):
        """Search for Rome should return comparison_data with hotel details"""
        response = requests.post(f"{BASE_URL}/api/hotels/search", json={
            "destination": "Rome",
            "destination_id": "6",
            "check_in": "2026-02-01",
            "check_out": "2026-02-04",
            "adults": 2,
            "children": 0,
            "rooms": 1
        })
        
        assert response.status_code == 200, f"Search failed: {response.text}"
        data = response.json()
        
        # Verify hotels are returned
        assert "hotels" in data, "Response should contain hotels"
        assert len(data["hotels"]) > 0, "Should return at least one hotel"
        
        # Verify comparison_data is present
        assert "comparison_data" in data, "Response should contain comparison_data"
        
        if data["comparison_data"]:
            comparison = data["comparison_data"]
            # Verify comparison_data structure
            assert "destination" in comparison, "comparison_data should have destination"
            assert "check_in" in comparison, "comparison_data should have check_in"
            assert "check_out" in comparison, "comparison_data should have check_out"
            assert "hotels_count" in comparison, "comparison_data should have hotels_count"
            assert "hotels_with_savings" in comparison, "comparison_data should have hotels_with_savings"
            assert "total_savings" in comparison, "comparison_data should have total_savings"
            
            # Verify hotels array in comparison_data
            if "hotels" in comparison:
                assert isinstance(comparison["hotels"], list), "hotels should be a list"
                if len(comparison["hotels"]) > 0:
                    hotel = comparison["hotels"][0]
                    # Verify hotel details are included
                    assert "name" in hotel, "Hotel should have name"
                    assert "freestays_price" in hotel, "Hotel should have freestays_price"
                    assert "estimated_ota_price" in hotel, "Hotel should have estimated_ota_price"
                    print(f"✓ Hotel in comparison: {hotel.get('name')} - FreeStays: €{hotel.get('freestays_price')}, OTA: €{hotel.get('estimated_ota_price')}")
        
        print(f"✓ Search returned {len(data['hotels'])} hotels with comparison data")
    
    def test_hotels_have_price_comparison_field(self):
        """Individual hotels should have price_comparison field"""
        response = requests.post(f"{BASE_URL}/api/hotels/search", json={
            "destination": "Rome",
            "destination_id": "6",
            "check_in": "2026-02-01",
            "check_out": "2026-02-04",
            "adults": 2,
            "children": 0,
            "rooms": 1
        })
        
        assert response.status_code == 200
        data = response.json()
        
        hotels_with_comparison = 0
        for hotel in data.get("hotels", []):
            if "price_comparison" in hotel and hotel["price_comparison"]:
                hotels_with_comparison += 1
                pc = hotel["price_comparison"]
                # Verify price_comparison structure
                if pc.get("show_comparison"):
                    assert "freestays_price" in pc, "Should have freestays_price"
                    assert "ota_estimated_price" in pc, "Should have ota_estimated_price"
                    assert "savings_percent" in pc, "Should have savings_percent"
        
        print(f"✓ {hotels_with_comparison} hotels have price_comparison data")


class TestAdminPriceComparisons:
    """Test admin price comparison endpoints"""
    
    @pytest.fixture
    def admin_token(self):
        """Get admin authentication token"""
        response = requests.post(f"{BASE_URL}/api/admin/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip(f"Admin login failed: {response.text}")
    
    def test_admin_get_price_comparisons(self, admin_token):
        """Admin should be able to get price comparisons list"""
        response = requests.get(
            f"{BASE_URL}/api/admin/price-comparisons",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        
        assert response.status_code == 200, f"Failed to get comparisons: {response.text}"
        data = response.json()
        
        assert "comparisons" in data, "Response should have comparisons array"
        assert isinstance(data["comparisons"], list), "comparisons should be a list"
        
        print(f"✓ Admin retrieved {len(data['comparisons'])} price comparisons")
        
        # If there are comparisons, verify structure
        if len(data["comparisons"]) > 0:
            comp = data["comparisons"][0]
            assert "comparison_id" in comp, "Comparison should have comparison_id"
            assert "destination" in comp, "Comparison should have destination"
            print(f"✓ First comparison: {comp.get('destination')} - {comp.get('hotels_count')} hotels")
    
    def test_admin_download_comparison_csv(self, admin_token):
        """Admin should be able to download comparison as CSV"""
        # First get list of comparisons
        list_response = requests.get(
            f"{BASE_URL}/api/admin/price-comparisons",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        
        if list_response.status_code != 200:
            pytest.skip("No comparisons available to download")
        
        comparisons = list_response.json().get("comparisons", [])
        if len(comparisons) == 0:
            pytest.skip("No comparisons available to download")
        
        comparison_id = comparisons[0]["comparison_id"]
        
        # Download CSV
        response = requests.get(
            f"{BASE_URL}/api/admin/price-comparisons/{comparison_id}/download",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        
        assert response.status_code == 200, f"Failed to download CSV: {response.text}"
        assert "text/csv" in response.headers.get("content-type", ""), "Response should be CSV"
        assert "attachment" in response.headers.get("content-disposition", ""), "Should be downloadable"
        
        # Verify CSV content
        csv_content = response.text
        assert "Hotel Name" in csv_content or "hotel" in csv_content.lower(), "CSV should contain hotel data"
        
        print(f"✓ Successfully downloaded CSV for comparison {comparison_id}")
    
    def test_admin_requires_auth(self):
        """Admin endpoints should require authentication"""
        response = requests.get(f"{BASE_URL}/api/admin/price-comparisons")
        assert response.status_code in [401, 403], "Should require authentication"
        print("✓ Admin endpoint requires authentication")


class TestUserPriceComparisons:
    """Test user price comparison endpoints"""
    
    @pytest.fixture
    def user_token(self):
        """Get user authentication token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_USER_EMAIL,
            "password": TEST_USER_PASSWORD
        })
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip(f"User login failed: {response.text}")
    
    def test_user_get_price_comparisons(self, user_token):
        """User should be able to get their price comparisons"""
        response = requests.get(
            f"{BASE_URL}/api/user/price-comparisons",
            headers={"Authorization": f"Bearer {user_token}"}
        )
        
        assert response.status_code == 200, f"Failed to get user comparisons: {response.text}"
        data = response.json()
        
        assert "comparisons" in data, "Response should have comparisons array"
        assert isinstance(data["comparisons"], list), "comparisons should be a list"
        
        print(f"✓ User retrieved {len(data['comparisons'])} price comparisons")
    
    def test_user_comparisons_requires_auth(self):
        """User comparisons endpoint should require authentication"""
        response = requests.get(f"{BASE_URL}/api/user/price-comparisons")
        assert response.status_code in [401, 403], "Should require authentication"
        print("✓ User comparisons endpoint requires authentication")


class TestSavePriceComparison:
    """Test saving price comparison (for email capture)"""
    
    def test_save_comparison_with_visitor_email(self):
        """Should be able to save comparison with visitor email"""
        # First do a search to get comparison data
        search_response = requests.post(f"{BASE_URL}/api/hotels/search", json={
            "destination": "Rome",
            "destination_id": "6",
            "check_in": "2026-02-01",
            "check_out": "2026-02-04",
            "adults": 2,
            "children": 0,
            "rooms": 1
        })
        
        if search_response.status_code != 200:
            pytest.skip("Search failed, cannot test save")
        
        search_data = search_response.json()
        comparison_data = search_data.get("comparison_data")
        
        if not comparison_data:
            pytest.skip("No comparison data in search results")
        
        # Save comparison with visitor email
        save_response = requests.post(
            f"{BASE_URL}/api/price-comparison/save",
            json={
                "comparison_data": comparison_data,
                "visitor_email": "test_visitor@example.com"
            }
        )
        
        assert save_response.status_code == 200, f"Failed to save comparison: {save_response.text}"
        data = save_response.json()
        
        assert "comparison_id" in data, "Response should have comparison_id"
        print(f"✓ Saved comparison with ID: {data['comparison_id']}")


class TestAPIEndpointsExist:
    """Verify all required API endpoints exist"""
    
    def test_search_endpoint_exists(self):
        """Hotel search endpoint should exist (POST)"""
        response = requests.post(f"{BASE_URL}/api/hotels/search", json={
            "destination": "Test",
            "check_in": "2026-02-01",
            "check_out": "2026-02-04"
        })
        # Should not be 404 (might be 200 or 422 for validation)
        assert response.status_code != 404, "Search endpoint should exist"
        print("✓ Search endpoint exists")
    
    def test_admin_comparisons_endpoint_exists(self):
        """Admin price comparisons endpoint should exist"""
        response = requests.get(f"{BASE_URL}/api/admin/price-comparisons")
        # Should be 401/403 (auth required) not 404
        assert response.status_code in [401, 403], f"Endpoint should exist but require auth, got {response.status_code}"
        print("✓ Admin price comparisons endpoint exists")
    
    def test_admin_download_endpoint_exists(self):
        """Admin download endpoint should exist"""
        response = requests.get(f"{BASE_URL}/api/admin/price-comparisons/test-id/download")
        # Should be 401/403 (auth required) not 404
        assert response.status_code in [401, 403], f"Endpoint should exist but require auth, got {response.status_code}"
        print("✓ Admin download endpoint exists")
    
    def test_user_comparisons_endpoint_exists(self):
        """User price comparisons endpoint should exist"""
        response = requests.get(f"{BASE_URL}/api/user/price-comparisons")
        # Should be 401/403 (auth required) not 404
        assert response.status_code in [401, 403], f"Endpoint should exist but require auth, got {response.status_code}"
        print("✓ User price comparisons endpoint exists")
    
    def test_save_comparison_endpoint_exists(self):
        """Save comparison endpoint should exist"""
        response = requests.post(f"{BASE_URL}/api/price-comparison/save", json={})
        # Should not be 404 (might be 422 for validation error)
        assert response.status_code != 404, f"Endpoint should exist, got {response.status_code}"
        print("✓ Save comparison endpoint exists")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
