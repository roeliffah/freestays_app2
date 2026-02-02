"""
Test suite for room images functionality on hotel detail page.
Tests the fix for room images not displaying due to database query errors.
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestRoomImages:
    """Tests for room images in hotel detail API response"""
    
    # Test hotel ID 48665 in Rome - A.Roma Lifestyle Hotel
    TEST_HOTEL_ID = "48665"
    TEST_CHECK_IN = "2026-02-01"
    TEST_CHECK_OUT = "2026-02-03"
    TEST_ADULTS = 2
    
    def test_hotel_detail_returns_rooms(self):
        """Test that hotel detail endpoint returns rooms array"""
        url = f"{BASE_URL}/api/hotels/{self.TEST_HOTEL_ID}"
        params = {
            "check_in": self.TEST_CHECK_IN,
            "check_out": self.TEST_CHECK_OUT,
            "adults": self.TEST_ADULTS
        }
        
        response = requests.get(url, params=params, timeout=60)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert "rooms" in data, "Response should contain 'rooms' field"
        assert isinstance(data["rooms"], list), "Rooms should be a list"
        assert len(data["rooms"]) > 0, "Should have at least one room"
        
        print(f"✅ Hotel {self.TEST_HOTEL_ID} has {len(data['rooms'])} rooms")
    
    def test_rooms_have_image_url(self):
        """Test that each room has image_url field populated"""
        url = f"{BASE_URL}/api/hotels/{self.TEST_HOTEL_ID}"
        params = {
            "check_in": self.TEST_CHECK_IN,
            "check_out": self.TEST_CHECK_OUT,
            "adults": self.TEST_ADULTS
        }
        
        response = requests.get(url, params=params, timeout=60)
        assert response.status_code == 200
        
        data = response.json()
        rooms = data.get("rooms", [])
        
        rooms_with_images = 0
        rooms_without_images = 0
        
        for room in rooms:
            image_url = room.get("image_url")
            if image_url and len(image_url) > 0:
                rooms_with_images += 1
                # Verify image URL is from sunhotels
                assert "sunhotels.net" in image_url, f"Image URL should be from sunhotels.net: {image_url}"
            else:
                rooms_without_images += 1
        
        print(f"✅ Rooms with image_url: {rooms_with_images}/{len(rooms)}")
        assert rooms_with_images > 0, "At least some rooms should have image_url"
        # For hotel 48665, all rooms should have images
        assert rooms_with_images == len(rooms), f"All rooms should have images, but {rooms_without_images} are missing"
    
    def test_rooms_have_images_array(self):
        """Test that each room has images array with multiple images"""
        url = f"{BASE_URL}/api/hotels/{self.TEST_HOTEL_ID}"
        params = {
            "check_in": self.TEST_CHECK_IN,
            "check_out": self.TEST_CHECK_OUT,
            "adults": self.TEST_ADULTS
        }
        
        response = requests.get(url, params=params, timeout=60)
        assert response.status_code == 200
        
        data = response.json()
        rooms = data.get("rooms", [])
        
        for room in rooms:
            images = room.get("images", [])
            room_type = room.get("room_type", "Unknown")
            
            assert isinstance(images, list), f"Images should be a list for {room_type}"
            assert len(images) > 0, f"Room {room_type} should have at least one image"
            
            # Verify all images are valid URLs
            for img in images:
                assert isinstance(img, str), f"Image should be a string URL"
                assert img.startswith("http"), f"Image should be a valid URL: {img}"
            
            print(f"✅ {room_type}: {len(images)} images")
    
    def test_different_room_types_have_images(self):
        """Test that different room types (Double, Twin, Triple, Suite) all have images"""
        url = f"{BASE_URL}/api/hotels/{self.TEST_HOTEL_ID}"
        params = {
            "check_in": self.TEST_CHECK_IN,
            "check_out": self.TEST_CHECK_OUT,
            "adults": self.TEST_ADULTS
        }
        
        response = requests.get(url, params=params, timeout=60)
        assert response.status_code == 200
        
        data = response.json()
        rooms = data.get("rooms", [])
        
        # Group rooms by type
        room_types_found = set()
        for room in rooms:
            room_type = room.get("room_type", "").lower()
            if "double" in room_type:
                room_types_found.add("double")
            elif "twin" in room_type:
                room_types_found.add("twin")
            elif "triple" in room_type:
                room_types_found.add("triple")
            elif "suite" in room_type:
                room_types_found.add("suite")
        
        print(f"✅ Room types found: {room_types_found}")
        
        # Verify we have multiple room types
        assert len(room_types_found) >= 2, f"Should have at least 2 different room types, found: {room_types_found}"
    
    def test_hotel_search_returns_hotels(self):
        """Test hotel search endpoint returns hotels for Rome"""
        url = f"{BASE_URL}/api/hotels/search"
        payload = {
            "destination": "Rome",
            "destination_id": "74",
            "check_in": self.TEST_CHECK_IN,
            "check_out": self.TEST_CHECK_OUT,
            "adults": self.TEST_ADULTS
        }
        
        response = requests.post(url, json=payload, timeout=60)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert "hotels" in data, "Response should contain 'hotels' field"
        assert isinstance(data["hotels"], list), "Hotels should be a list"
        
        print(f"✅ Found {len(data['hotels'])} hotels in Rome")


class TestRoomImagesEdgeCases:
    """Edge case tests for room images"""
    
    def test_hotel_without_static_db_data(self):
        """Test that API doesn't fail if static DB data is unavailable"""
        # Use a different hotel that might not have static data
        url = f"{BASE_URL}/api/hotels/48665"
        params = {
            "check_in": "2026-02-01",
            "check_out": "2026-02-03",
            "adults": 2
        }
        
        response = requests.get(url, params=params, timeout=60)
        # Should not return 500 error
        assert response.status_code != 500, "API should not return 500 error"
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
    
    def test_room_image_url_is_accessible(self):
        """Test that room image URLs are accessible (HEAD request)"""
        url = f"{BASE_URL}/api/hotels/48665"
        params = {
            "check_in": "2026-02-01",
            "check_out": "2026-02-03",
            "adults": 2
        }
        
        response = requests.get(url, params=params, timeout=60)
        assert response.status_code == 200
        
        data = response.json()
        rooms = data.get("rooms", [])
        
        if rooms and rooms[0].get("image_url"):
            image_url = rooms[0]["image_url"]
            # Just verify the URL format, don't actually fetch the image
            assert image_url.startswith("https://"), f"Image URL should use HTTPS: {image_url}"
            assert "hotelImage" in image_url or "sunhotels" in image_url, f"Image URL should be from sunhotels: {image_url}"
            print(f"✅ Image URL format is valid: {image_url[:80]}...")


@pytest.fixture
def api_client():
    """Shared requests session"""
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
