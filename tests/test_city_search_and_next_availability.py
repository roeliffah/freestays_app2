"""
Test Suite for City Search and Find Next Availability Features
Tests:
1. City Search - Autocomplete returns cities with proper destination IDs
2. City Search - Search hotels by city destination ID
3. Find Next Availability - API endpoint returns proper response
"""

import pytest
import requests
import os
from datetime import datetime, timedelta

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestDestinationAutocomplete:
    """Test destination autocomplete/search functionality"""
    
    def test_autocomplete_returns_cities(self):
        """Test that autocomplete returns city results for 'Barcelona'"""
        response = requests.get(f"{BASE_URL}/api/destinations/search", params={"q": "Barcelona"})
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert "destinations" in data, "Response should have 'destinations' key"
        
        destinations = data["destinations"]
        assert len(destinations) > 0, "Should return at least one destination"
        
        # Find city type results
        cities = [d for d in destinations if d.get("type") == "city"]
        assert len(cities) > 0, "Should return at least one city result"
        
        # Check Barcelona city is in results
        barcelona_city = next((c for c in cities if "Barcelona" in c.get("name", "") and c.get("country") == "Spain"), None)
        assert barcelona_city is not None, "Barcelona, Spain should be in city results"
        
        print(f"✓ Found Barcelona city: {barcelona_city}")
    
    def test_city_has_destination_id(self):
        """Test that city results have proper destination_id"""
        response = requests.get(f"{BASE_URL}/api/destinations/search", params={"q": "Barcelona"})
        assert response.status_code == 200
        
        data = response.json()
        cities = [d for d in data["destinations"] if d.get("type") == "city"]
        
        for city in cities:
            assert "id" in city, f"City {city.get('name')} should have 'id' field"
            assert city["id"], f"City {city.get('name')} should have non-empty destination ID"
            print(f"✓ City '{city.get('name')}' has destination_id: {city.get('id')}")
    
    def test_autocomplete_returns_hotels(self):
        """Test that autocomplete also returns hotel results"""
        response = requests.get(f"{BASE_URL}/api/destinations/search", params={"q": "Barcelona"})
        assert response.status_code == 200
        
        data = response.json()
        hotels = [d for d in data["destinations"] if d.get("type") == "hotel"]
        
        # Hotels are optional but if present, should have hotel_id
        if len(hotels) > 0:
            for hotel in hotels:
                assert "hotel_id" in hotel, f"Hotel {hotel.get('name')} should have 'hotel_id'"
                print(f"✓ Hotel '{hotel.get('name')}' has hotel_id: {hotel.get('hotel_id')}")
        else:
            print("ℹ No hotel results returned (this is acceptable)")
    
    def test_autocomplete_city_structure(self):
        """Test that city results have all required fields"""
        response = requests.get(f"{BASE_URL}/api/destinations/search", params={"q": "Barcelona"})
        assert response.status_code == 200
        
        data = response.json()
        cities = [d for d in data["destinations"] if d.get("type") == "city"]
        
        required_fields = ["id", "name", "country", "type", "display"]
        
        for city in cities:
            for field in required_fields:
                assert field in city, f"City should have '{field}' field"
            
            assert city["type"] == "city", f"Type should be 'city', got {city['type']}"
            print(f"✓ City '{city.get('name')}' has all required fields")


class TestHotelSearchByCity:
    """Test hotel search using city destination ID"""
    
    def test_search_hotels_by_destination_id(self):
        """Test searching hotels using Barcelona's destination ID"""
        # First get Barcelona's destination ID
        autocomplete_response = requests.get(f"{BASE_URL}/api/destinations/search", params={"q": "Barcelona"})
        assert autocomplete_response.status_code == 200
        
        data = autocomplete_response.json()
        barcelona = next((d for d in data["destinations"] if d.get("type") == "city" and d.get("name") == "Barcelona" and d.get("country") == "Spain"), None)
        
        assert barcelona is not None, "Barcelona city should be found"
        destination_id = barcelona.get("id")
        assert destination_id, "Barcelona should have a destination ID"
        
        print(f"✓ Barcelona destination_id: {destination_id}")
        
        # Now search hotels using this destination ID
        check_in = (datetime.now() + timedelta(days=30)).strftime("%Y-%m-%d")
        check_out = (datetime.now() + timedelta(days=32)).strftime("%Y-%m-%d")
        
        search_params = {
            "destination": "Barcelona",
            "destination_id": destination_id,
            "check_in": check_in,
            "check_out": check_out,
            "adults": 2,
            "children": 0,
            "rooms": 1,
            "currency": "EUR"
        }
        
        search_response = requests.post(f"{BASE_URL}/api/hotels/search", json=search_params)
        assert search_response.status_code == 200, f"Hotel search failed: {search_response.text}"
        
        response_data = search_response.json()
        # Response is a dict with "hotels" key
        assert "hotels" in response_data, "Response should have 'hotels' key"
        hotels = response_data.get("hotels", [])
        
        # Note: Hotels may be empty if no availability, but API should work
        print(f"✓ Hotel search returned {len(hotels)} hotels for Barcelona (destination_id: {destination_id})")
        
        if len(hotels) > 0:
            # Verify hotel structure
            first_hotel = hotels[0]
            assert "hotel_id" in first_hotel, "Hotel should have hotel_id"
            assert "name" in first_hotel, "Hotel should have name"
            print(f"✓ First hotel: {first_hotel.get('name')} (ID: {first_hotel.get('hotel_id')})")


class TestFindNextAvailability:
    """Test the Find Next Availability feature"""
    
    def test_next_availability_endpoint_exists(self):
        """Test that the next-availability endpoint exists and responds"""
        # Use a sample hotel ID
        hotel_id = "5658"  # Alexandra Barcelona hotel from autocomplete
        
        response = requests.get(f"{BASE_URL}/api/hotels/{hotel_id}/next-availability", params={
            "adults": 2,
            "children": 0,
            "max_days": 30
        })
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        print(f"✓ Next availability endpoint responds with 200")
    
    def test_next_availability_response_structure(self):
        """Test that next-availability returns proper response structure"""
        hotel_id = "5658"
        
        response = requests.get(f"{BASE_URL}/api/hotels/{hotel_id}/next-availability", params={
            "adults": 2,
            "children": 0,
            "max_days": 30
        })
        
        assert response.status_code == 200
        data = response.json()
        
        # Required fields in response
        assert "hotel_id" in data, "Response should have 'hotel_id'"
        assert "found" in data, "Response should have 'found' boolean"
        assert "message" in data, "Response should have 'message'"
        
        print(f"✓ Response structure valid: found={data.get('found')}, message={data.get('message')}")
        
        if data.get("found"):
            # If availability found, should have dates
            assert "check_in" in data, "Should have check_in when found"
            assert "check_out" in data, "Should have check_out when found"
            assert "rooms_available" in data, "Should have rooms_available when found"
            print(f"✓ Availability found: {data.get('check_in')} to {data.get('check_out')}, {data.get('rooms_available')} rooms")
        else:
            # If not found, check_in/check_out should be null
            assert data.get("check_in") is None, "check_in should be null when not found"
            assert data.get("check_out") is None, "check_out should be null when not found"
            print(f"✓ No availability found (expected for some hotels)")
    
    def test_next_availability_with_different_params(self):
        """Test next-availability with different guest configurations"""
        hotel_id = "5658"
        
        # Test with children
        response = requests.get(f"{BASE_URL}/api/hotels/{hotel_id}/next-availability", params={
            "adults": 2,
            "children": 1,
            "max_days": 30
        })
        
        assert response.status_code == 200, f"Should handle children param: {response.text}"
        print(f"✓ Handles children parameter correctly")
        
        # Test with different max_days
        response = requests.get(f"{BASE_URL}/api/hotels/{hotel_id}/next-availability", params={
            "adults": 2,
            "children": 0,
            "max_days": 60
        })
        
        assert response.status_code == 200, f"Should handle max_days param: {response.text}"
        print(f"✓ Handles max_days parameter correctly")
    
    def test_next_availability_invalid_hotel(self):
        """Test next-availability with non-existent hotel ID"""
        hotel_id = "99999999"  # Non-existent hotel
        
        response = requests.get(f"{BASE_URL}/api/hotels/{hotel_id}/next-availability", params={
            "adults": 2,
            "children": 0,
            "max_days": 10
        })
        
        # Should still return 200 with found=false
        assert response.status_code == 200, f"Should return 200 even for invalid hotel: {response.text}"
        data = response.json()
        assert data.get("found") == False, "Should return found=false for invalid hotel"
        print(f"✓ Handles invalid hotel ID gracefully")


class TestSearchIntegration:
    """Integration tests for the full search flow"""
    
    def test_full_city_search_flow(self):
        """Test the complete flow: autocomplete -> select city -> search hotels"""
        # Step 1: Autocomplete search for Vienna, Austria
        autocomplete_response = requests.get(f"{BASE_URL}/api/destinations/search", params={"q": "Vienna"})
        assert autocomplete_response.status_code == 200
        
        data = autocomplete_response.json()
        # Look for Vienna, Austria specifically
        vienna = next((d for d in data["destinations"] if d.get("type") == "city" and "Vienna" in d.get("name", "") and d.get("country") == "Austria"), None)
        
        if not vienna:
            # Fallback to any Vienna city
            vienna = next((d for d in data["destinations"] if d.get("type") == "city" and "Vienna" in d.get("name", "")), None)
        
        if vienna:
            print(f"✓ Step 1: Found Vienna in autocomplete: {vienna}")
            
            # Step 2: Use destination ID for hotel search
            destination_id = vienna.get("id")
            check_in = (datetime.now() + timedelta(days=45)).strftime("%Y-%m-%d")
            check_out = (datetime.now() + timedelta(days=47)).strftime("%Y-%m-%d")
            
            search_params = {
                "destination": "Vienna",
                "destination_id": destination_id,
                "check_in": check_in,
                "check_out": check_out,
                "adults": 2,
                "children": 0,
                "rooms": 1,
                "currency": "EUR"
            }
            
            search_response = requests.post(f"{BASE_URL}/api/hotels/search", json=search_params)
            assert search_response.status_code == 200
            
            response_data = search_response.json()
            hotels = response_data.get("hotels", [])
            print(f"✓ Step 2: Hotel search returned {len(hotels)} hotels")
            
            # Step 3: If hotels found, test next-availability on first hotel
            if len(hotels) > 0:
                first_hotel_id = hotels[0].get("hotel_id")
                availability_response = requests.get(f"{BASE_URL}/api/hotels/{first_hotel_id}/next-availability", params={
                    "adults": 2,
                    "children": 0,
                    "max_days": 30
                })
                assert availability_response.status_code == 200
                print(f"✓ Step 3: Next availability check completed for hotel {first_hotel_id}")
        else:
            print("ℹ Vienna not found in autocomplete (may be DB issue)")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
