"""
Test Suite for Post-Stay Feedback, Surveys & Analytics Feature
Tests:
- Survey token validation endpoint
- Survey submission endpoint
- Admin feedback list endpoint
- Admin feedback stats endpoint
- Admin feedback status update
- Public hotel reviews endpoint
"""

import pytest
import requests
import os
import uuid
from datetime import datetime, timezone

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Admin credentials
ADMIN_EMAIL = "rob.ozinga@freestays.eu"
ADMIN_PASSWORD = "Barneveld2026!@"


class TestSurveyTokenValidation:
    """Test survey token validation endpoint"""
    
    def test_validate_invalid_token(self):
        """Test validation with invalid token returns 404"""
        response = requests.get(f"{BASE_URL}/api/survey/validate/invalid_token_12345")
        assert response.status_code == 404
        data = response.json()
        assert "detail" in data
        print(f"✅ Invalid token returns 404: {data['detail']}")
    
    def test_validate_used_token(self):
        """Test validation with already used token returns 404"""
        # The token 9468e74a2ca73a59c25db0632807e631 was already used
        response = requests.get(f"{BASE_URL}/api/survey/validate/9468e74a2ca73a59c25db0632807e631")
        assert response.status_code == 404
        data = response.json()
        assert "detail" in data
        print(f"✅ Used token returns 404: {data['detail']}")
    
    def test_validate_empty_token(self):
        """Test validation with empty token"""
        response = requests.get(f"{BASE_URL}/api/survey/validate/")
        # Should return 404 or 405 (method not allowed for empty path)
        assert response.status_code in [404, 405, 307]
        print(f"✅ Empty token handled correctly: status {response.status_code}")


class TestSurveySubmission:
    """Test survey submission endpoint"""
    
    def test_submit_with_invalid_token(self):
        """Test submission with invalid token returns 400"""
        payload = {
            "booking_id": "test-booking-123",
            "survey_token": "invalid_token_xyz",
            "overall_rating": 5,
            "cleanliness_rating": 5,
            "service_rating": 5,
            "value_rating": 5,
            "title": "Great stay",
            "review_text": "This was an amazing experience at the hotel.",
            "would_recommend": True
        }
        response = requests.post(f"{BASE_URL}/api/survey/submit", json=payload)
        assert response.status_code == 400
        data = response.json()
        assert "detail" in data
        print(f"✅ Invalid token submission returns 400: {data['detail']}")
    
    def test_submit_missing_required_fields(self):
        """Test submission with missing required fields returns 422"""
        payload = {
            "booking_id": "test-booking-123",
            "survey_token": "some_token"
            # Missing required rating fields
        }
        response = requests.post(f"{BASE_URL}/api/survey/submit", json=payload)
        assert response.status_code == 422
        print(f"✅ Missing fields returns 422 validation error")


class TestAdminFeedbackEndpoints:
    """Test admin feedback management endpoints"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get admin token for authenticated requests"""
        login_response = requests.post(
            f"{BASE_URL}/api/admin/login",
            json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}
        )
        if login_response.status_code == 200:
            self.admin_token = login_response.json().get("token")
            self.headers = {"Authorization": f"Bearer {self.admin_token}"}
        else:
            pytest.skip("Admin login failed - skipping admin tests")
    
    def test_get_feedback_list(self):
        """Test GET /api/admin/feedback returns feedback list with counts"""
        response = requests.get(f"{BASE_URL}/api/admin/feedback", headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        
        # Verify response structure
        assert "feedback" in data
        assert "total" in data
        assert "pending_count" in data
        assert "approved_count" in data
        assert "rejected_count" in data
        
        assert isinstance(data["feedback"], list)
        assert isinstance(data["total"], int)
        
        print(f"✅ Feedback list returned: {data['total']} total, {data['pending_count']} pending, {data['approved_count']} approved")
    
    def test_get_feedback_list_filter_by_status(self):
        """Test filtering feedback by status"""
        response = requests.get(f"{BASE_URL}/api/admin/feedback?status=approved", headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        
        # All returned feedback should have approved status
        for fb in data["feedback"]:
            assert fb.get("status") == "approved"
        
        print(f"✅ Filtered feedback by status=approved: {len(data['feedback'])} items")
    
    def test_get_feedback_list_unauthorized(self):
        """Test feedback list without auth returns 401"""
        response = requests.get(f"{BASE_URL}/api/admin/feedback")
        assert response.status_code == 401
        print(f"✅ Unauthorized access returns 401")
    
    def test_get_feedback_stats(self):
        """Test GET /api/admin/feedback/stats returns analytics"""
        response = requests.get(f"{BASE_URL}/api/admin/feedback/stats", headers=self.headers)
        assert response.status_code == 200
        data = response.json()
        
        # Verify response structure
        assert "counts" in data
        assert "average_ratings" in data
        assert "recommend_rate" in data
        assert "rating_distribution" in data
        assert "travel_breakdown" in data
        assert "response_stats" in data
        
        # Verify counts structure
        counts = data["counts"]
        assert "total" in counts
        assert "pending" in counts
        assert "approved" in counts
        assert "rejected" in counts
        assert "public_reviews" in counts
        
        # Verify rating distribution has all 5 ratings
        dist = data["rating_distribution"]
        assert all(str(i) in dist or i in dist for i in [1, 2, 3, 4, 5])
        
        print(f"✅ Feedback stats returned: {counts['total']} total, avg rating: {data['average_ratings'].get('overall', 'N/A')}")
        print(f"   Recommend rate: {data['recommend_rate']}%, Response rate: {data['response_stats']['response_rate']}%")
    
    def test_get_feedback_stats_unauthorized(self):
        """Test feedback stats without auth returns 401"""
        response = requests.get(f"{BASE_URL}/api/admin/feedback/stats")
        assert response.status_code == 401
        print(f"✅ Unauthorized stats access returns 401")


class TestAdminFeedbackStatusUpdate:
    """Test admin feedback status update endpoint"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get admin token for authenticated requests"""
        login_response = requests.post(
            f"{BASE_URL}/api/admin/login",
            json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}
        )
        if login_response.status_code == 200:
            self.admin_token = login_response.json().get("token")
            self.headers = {"Authorization": f"Bearer {self.admin_token}"}
        else:
            pytest.skip("Admin login failed - skipping admin tests")
    
    def test_update_status_invalid_feedback_id(self):
        """Test updating non-existent feedback returns 404"""
        response = requests.put(
            f"{BASE_URL}/api/admin/feedback/nonexistent123/status?status=approved",
            headers=self.headers
        )
        assert response.status_code == 404
        print(f"✅ Non-existent feedback returns 404")
    
    def test_update_status_invalid_status_value(self):
        """Test updating with invalid status value returns 400"""
        response = requests.put(
            f"{BASE_URL}/api/admin/feedback/someid/status?status=invalid_status",
            headers=self.headers
        )
        assert response.status_code in [400, 404]  # 400 for invalid status, 404 if feedback not found first
        print(f"✅ Invalid status value handled: status {response.status_code}")
    
    def test_update_status_unauthorized(self):
        """Test status update without auth returns 401"""
        response = requests.put(
            f"{BASE_URL}/api/admin/feedback/someid/status?status=approved"
        )
        assert response.status_code == 401
        print(f"✅ Unauthorized status update returns 401")
    
    def test_update_existing_feedback_status(self):
        """Test updating existing feedback status works"""
        # First get a feedback item
        list_response = requests.get(f"{BASE_URL}/api/admin/feedback", headers=self.headers)
        if list_response.status_code != 200:
            pytest.skip("Could not get feedback list")
        
        feedback_list = list_response.json().get("feedback", [])
        if not feedback_list:
            pytest.skip("No feedback items to test with")
        
        feedback_id = feedback_list[0].get("feedback_id")
        current_status = feedback_list[0].get("status")
        
        # Update to approved with make_public=true
        response = requests.put(
            f"{BASE_URL}/api/admin/feedback/{feedback_id}/status?status=approved&make_public=true",
            headers=self.headers
        )
        assert response.status_code == 200
        data = response.json()
        assert data.get("success") == True
        
        print(f"✅ Feedback {feedback_id} status updated to approved with make_public=true")


class TestPublicHotelReviews:
    """Test public hotel reviews endpoint"""
    
    def test_get_hotel_reviews(self):
        """Test GET /api/hotels/{id}/reviews returns public reviews"""
        # Use any hotel_id - the endpoint currently returns all public reviews
        response = requests.get(f"{BASE_URL}/api/hotels/12345/reviews")
        assert response.status_code == 200
        data = response.json()
        
        # Verify response structure
        assert "reviews" in data
        assert "count" in data
        assert isinstance(data["reviews"], list)
        
        # If there are reviews, verify structure
        if data["reviews"]:
            review = data["reviews"][0]
            assert "overall_rating" in review
            assert "title" in review
            assert "review_text" in review
            print(f"✅ Hotel reviews returned: {data['count']} public reviews")
            print(f"   First review: '{review.get('title')}' - {review.get('overall_rating')}/5 stars")
        else:
            print(f"✅ Hotel reviews endpoint works, no public reviews yet")
    
    def test_get_hotel_reviews_with_limit(self):
        """Test reviews endpoint respects limit parameter"""
        response = requests.get(f"{BASE_URL}/api/hotels/12345/reviews?limit=5")
        assert response.status_code == 200
        data = response.json()
        assert len(data["reviews"]) <= 5
        print(f"✅ Reviews limit parameter works: returned {len(data['reviews'])} reviews (limit=5)")


class TestSurveyTokenCreation:
    """Test creating survey tokens for testing purposes"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get admin token"""
        login_response = requests.post(
            f"{BASE_URL}/api/admin/login",
            json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}
        )
        if login_response.status_code == 200:
            self.admin_token = login_response.json().get("token")
            self.headers = {"Authorization": f"Bearer {self.admin_token}"}
        else:
            pytest.skip("Admin login failed")
    
    def test_trigger_feedback_job(self):
        """Test admin can trigger feedback request job"""
        response = requests.get(
            f"{BASE_URL}/api/admin/feedback/trigger-test",
            headers=self.headers
        )
        assert response.status_code == 200
        data = response.json()
        assert data.get("success") == True
        print(f"✅ Feedback trigger job executed: {data.get('result', {})}")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
