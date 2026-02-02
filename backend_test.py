import requests
import sys
import json
from datetime import datetime, timedelta

class FreeStaysAPITester:
    def __init__(self, base_url="https://csv-import-tool-1.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.user_data = None
        self.tests_run = 0
        self.tests_passed = 0
        self.session = requests.Session()

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = self.session.get(url, headers=test_headers)
            elif method == 'POST':
                response = self.session.post(url, json=data, headers=test_headers)
            elif method == 'PUT':
                response = self.session.put(url, json=data, headers=test_headers)
            elif method == 'DELETE':
                response = self.session.delete(url, headers=test_headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                except:
                    print(f"   Response: {response.text[:100]}...")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")

            return success, response.json() if response.text and response.status_code < 500 else {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test health check endpoint"""
        success, response = self.run_test(
            "Health Check",
            "GET",
            "health",
            200
        )
        return success

    def test_register_user(self):
        """Test user registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        test_user = {
            "email": f"test_user_{timestamp}@example.com",
            "password": "TestPass123!",
            "name": f"Test User {timestamp}"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=test_user
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_data = response['user']
            print(f"   User ID: {self.user_data.get('user_id')}")
            print(f"   Pass Code: {self.user_data.get('pass_code')}")
            return True
        return False

    def test_login_user(self):
        """Test user login with existing user"""
        if not self.user_data:
            print("❌ No user data available for login test")
            return False
            
        login_data = {
            "email": self.user_data['email'],
            "password": "TestPass123!"
        }
        
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'token' in response:
            self.token = response['token']
            return True
        return False

    def test_get_user_profile(self):
        """Test getting user profile"""
        success, response = self.run_test(
            "Get User Profile",
            "GET",
            "auth/me",
            200
        )
        return success

    def test_search_destinations(self):
        """Test destination search"""
        success, response = self.run_test(
            "Search Destinations",
            "GET",
            "destinations?q=Vienna",
            200
        )
        
        if success and 'destinations' in response:
            print(f"   Found {len(response['destinations'])} destinations")
            return True
        return False

    def test_hotel_search(self):
        """Test hotel search"""
        search_params = {
            "destination": "Vienna",
            "check_in": (datetime.now() + timedelta(days=7)).strftime('%Y-%m-%d'),
            "check_out": (datetime.now() + timedelta(days=10)).strftime('%Y-%m-%d'),
            "adults": 2,
            "children": 0,
            "rooms": 1,
            "currency": "EUR"
        }
        
        success, response = self.run_test(
            "Hotel Search",
            "POST",
            "hotels/search",
            200,
            data=search_params
        )
        
        if success and 'hotels' in response:
            hotels = response['hotels']
            print(f"   Found {len(hotels)} hotels")
            if hotels:
                self.sample_hotel_id = hotels[0]['hotel_id']
                print(f"   Sample hotel: {hotels[0]['name']}")
            return True
        return False

    def test_get_hotel_details(self):
        """Test getting hotel details"""
        if not hasattr(self, 'sample_hotel_id'):
            print("❌ No sample hotel ID available")
            return False
            
        success, response = self.run_test(
            "Get Hotel Details",
            "GET",
            f"hotels/{self.sample_hotel_id}",
            200
        )
        
        if success and 'name' in response:
            print(f"   Hotel: {response['name']}")
            return True
        return False

    def test_validate_pass_code(self):
        """Test pass code validation"""
        if not self.user_data or not self.user_data.get('pass_code'):
            print("❌ No pass code available for testing")
            return False
            
        pass_code_data = {
            "pass_code": self.user_data['pass_code']
        }
        
        success, response = self.run_test(
            "Validate Pass Code",
            "POST",
            "pass-code/validate",
            200,
            data=pass_code_data
        )
        
        if success and response.get('valid'):
            print(f"   Discount rate: {response.get('discount_rate', 0) * 100}%")
            return True
        return False

    def test_get_my_pass_code(self):
        """Test getting user's pass code"""
        success, response = self.run_test(
            "Get My Pass Code",
            "GET",
            "pass-code/mine",
            200
        )
        
        if success and 'pass_code' in response:
            print(f"   Pass Code: {response['pass_code']}")
            return True
        return False

    def test_create_booking(self):
        """Test creating a booking"""
        if not hasattr(self, 'sample_hotel_id'):
            print("❌ No sample hotel ID available for booking")
            return False
            
        booking_data = {
            "hotel_id": self.sample_hotel_id,
            "room_id": "r1",
            "hotel_name": "Test Hotel",
            "room_type": "Deluxe Double",
            "check_in": (datetime.now() + timedelta(days=7)).strftime('%Y-%m-%d'),
            "check_out": (datetime.now() + timedelta(days=10)).strftime('%Y-%m-%d'),
            "adults": 2,
            "children": 0,
            "guest_first_name": "John",
            "guest_last_name": "Doe",
            "guest_email": "john.doe@test.com",
            "guest_phone": "+1234567890",
            "special_requests": "Late check-in",
            "total_price": 300.00,
            "currency": "EUR",
            "pass_code": self.user_data.get('pass_code') if self.user_data else None
        }
        
        success, response = self.run_test(
            "Create Booking",
            "POST",
            "bookings",
            200,
            data=booking_data
        )
        
        if success and 'booking_id' in response:
            self.booking_id = response['booking_id']
            print(f"   Booking ID: {self.booking_id}")
            print(f"   Final Price: €{response.get('final_price', 0)}")
            return True
        return False

    def test_get_user_bookings(self):
        """Test getting user bookings"""
        success, response = self.run_test(
            "Get User Bookings",
            "GET",
            "bookings",
            200
        )
        
        if success and 'bookings' in response:
            bookings = response['bookings']
            print(f"   Found {len(bookings)} bookings")
            return True
        return False

    def test_logout(self):
        """Test user logout"""
        success, response = self.run_test(
            "User Logout",
            "POST",
            "auth/logout",
            200
        )
        
        if success:
            self.token = None
            return True
        return False

def main():
    print("🚀 Starting FreeStays API Tests")
    print("=" * 50)
    
    tester = FreeStaysAPITester()
    
    # Test sequence
    tests = [
        ("Health Check", tester.test_health_check),
        ("User Registration", tester.test_register_user),
        ("User Login", tester.test_login_user),
        ("Get User Profile", tester.test_get_user_profile),
        ("Search Destinations", tester.test_search_destinations),
        ("Hotel Search", tester.test_hotel_search),
        ("Get Hotel Details", tester.test_get_hotel_details),
        ("Validate Pass Code", tester.test_validate_pass_code),
        ("Get My Pass Code", tester.test_get_my_pass_code),
        ("Create Booking", tester.test_create_booking),
        ("Get User Bookings", tester.test_get_user_bookings),
        ("User Logout", tester.test_logout)
    ]
    
    failed_tests = []
    
    for test_name, test_func in tests:
        try:
            if not test_func():
                failed_tests.append(test_name)
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {str(e)}")
            failed_tests.append(test_name)
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    
    if failed_tests:
        print(f"\n❌ Failed tests:")
        for test in failed_tests:
            print(f"   - {test}")
    else:
        print("\n✅ All tests passed!")
    
    return 0 if len(failed_tests) == 0 else 1

if __name__ == "__main__":
    sys.exit(main())