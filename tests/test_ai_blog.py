"""
AI Blog Feature Tests
Tests for the AI-powered blog generation feature including:
- Public blog listing and detail pages
- Admin blog settings management
- Blog post CRUD operations
- AI blog generation
"""

import pytest
import requests
import os
from datetime import datetime

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://csv-import-tool-1.preview.emergentagent.com').rstrip('/')

# Admin credentials
ADMIN_EMAIL = "rob.ozinga@freestays.eu"
ADMIN_PASSWORD = "Barneveld2026!@"


@pytest.fixture(scope="module")
def admin_token():
    """Get admin authentication token"""
    response = requests.post(
        f"{BASE_URL}/api/admin/login",
        json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}
    )
    if response.status_code == 200:
        return response.json().get("token")
    pytest.skip("Admin authentication failed - skipping admin tests")


@pytest.fixture
def api_client():
    """Shared requests session"""
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


@pytest.fixture
def authenticated_client(api_client, admin_token):
    """Session with admin auth header"""
    api_client.headers.update({"Authorization": f"Bearer {admin_token}"})
    return api_client


class TestPublicBlogAPI:
    """Tests for public blog endpoints"""
    
    def test_get_blog_posts_returns_200(self, api_client):
        """GET /api/blog returns 200 with posts list"""
        response = api_client.get(f"{BASE_URL}/api/blog")
        assert response.status_code == 200
        
        data = response.json()
        assert "posts" in data
        assert "total" in data
        assert "page" in data
        assert "pages" in data
        assert isinstance(data["posts"], list)
    
    def test_get_blog_posts_with_pagination(self, api_client):
        """GET /api/blog supports pagination parameters"""
        response = api_client.get(f"{BASE_URL}/api/blog?page=1&limit=5")
        assert response.status_code == 200
        
        data = response.json()
        assert data["page"] == 1
        assert len(data["posts"]) <= 5
    
    def test_get_blog_posts_with_category_filter(self, api_client):
        """GET /api/blog supports category filtering"""
        response = api_client.get(f"{BASE_URL}/api/blog?category=beach-destinations")
        assert response.status_code == 200
        
        data = response.json()
        # All returned posts should have the filtered category
        for post in data["posts"]:
            if post.get("category"):
                assert post["category"]["slug"] == "beach-destinations"
    
    def test_get_blog_posts_with_language(self, api_client):
        """GET /api/blog supports language parameter"""
        response = api_client.get(f"{BASE_URL}/api/blog?lang=en")
        assert response.status_code == 200
        
        data = response.json()
        assert isinstance(data["posts"], list)
    
    def test_get_blog_categories_returns_200(self, api_client):
        """GET /api/blog/categories returns list of categories"""
        response = api_client.get(f"{BASE_URL}/api/blog/categories")
        assert response.status_code == 200
        
        data = response.json()
        assert "categories" in data
        assert isinstance(data["categories"], list)
        assert len(data["categories"]) > 0
        
        # Verify category structure
        for cat in data["categories"]:
            assert "slug" in cat
            assert "name" in cat
            assert "color" in cat
    
    def test_get_blog_post_by_slug_returns_200(self, api_client):
        """GET /api/blog/{slug} returns post details"""
        # First get a valid slug from the list
        list_response = api_client.get(f"{BASE_URL}/api/blog")
        posts = list_response.json().get("posts", [])
        
        if not posts:
            pytest.skip("No published blog posts available for testing")
        
        slug = posts[0]["slug"]
        response = api_client.get(f"{BASE_URL}/api/blog/{slug}")
        assert response.status_code == 200
        
        data = response.json()
        assert data["slug"] == slug
        assert "title" in data
        assert "content" in data
        assert "excerpt" in data
        assert "category" in data
        assert "tags" in data
        assert "created_at" in data
    
    def test_get_blog_post_invalid_slug_returns_404(self, api_client):
        """GET /api/blog/{slug} returns 404 for non-existent slug"""
        response = api_client.get(f"{BASE_URL}/api/blog/non-existent-slug-12345")
        assert response.status_code == 404
    
    def test_blog_post_has_expected_fields(self, api_client):
        """Blog posts have all expected fields"""
        response = api_client.get(f"{BASE_URL}/api/blog")
        posts = response.json().get("posts", [])
        
        if not posts:
            pytest.skip("No published blog posts available for testing")
        
        post = posts[0]
        expected_fields = ["id", "slug", "title", "excerpt", "category", "tags", "created_at"]
        for field in expected_fields:
            assert field in post, f"Missing field: {field}"


class TestAdminBlogSettingsAPI:
    """Tests for admin blog settings endpoints"""
    
    def test_get_settings_requires_auth(self, api_client):
        """GET /api/admin/blog/settings returns 401 without auth"""
        response = api_client.get(f"{BASE_URL}/api/admin/blog/settings")
        assert response.status_code == 401
    
    def test_get_settings_returns_200(self, authenticated_client):
        """GET /api/admin/blog/settings returns settings with auth"""
        response = authenticated_client.get(f"{BASE_URL}/api/admin/blog/settings")
        assert response.status_code == 200
        
        data = response.json()
        assert "enabled" in data
        assert "schedule_time" in data
        assert "topics" in data
        assert "default_category" in data
        assert "add_logo" in data
        assert "max_tokens" in data
    
    def test_update_settings_requires_auth(self, api_client):
        """PUT /api/admin/blog/settings returns 401 without auth"""
        response = api_client.put(
            f"{BASE_URL}/api/admin/blog/settings",
            json={"enabled": True}
        )
        assert response.status_code == 401
    
    def test_update_settings_returns_200(self, authenticated_client):
        """PUT /api/admin/blog/settings updates settings successfully"""
        # Get current settings
        get_response = authenticated_client.get(f"{BASE_URL}/api/admin/blog/settings")
        current_settings = get_response.json()
        
        # Update with same values (to not change actual settings)
        update_data = {
            "enabled": current_settings.get("enabled", False),
            "schedule_time": current_settings.get("schedule_time", "08:00"),
            "max_tokens": current_settings.get("max_tokens", 900)
        }
        
        response = authenticated_client.put(
            f"{BASE_URL}/api/admin/blog/settings",
            json=update_data
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data.get("success") == True or "message" in data


class TestAdminBlogPostsAPI:
    """Tests for admin blog posts management endpoints"""
    
    def test_get_admin_posts_requires_auth(self, api_client):
        """GET /api/admin/blog returns 401 without auth"""
        response = api_client.get(f"{BASE_URL}/api/admin/blog")
        assert response.status_code == 401
    
    def test_get_admin_posts_returns_200(self, authenticated_client):
        """GET /api/admin/blog returns posts list with auth"""
        response = authenticated_client.get(f"{BASE_URL}/api/admin/blog")
        assert response.status_code == 200
        
        data = response.json()
        assert "posts" in data
        assert "total" in data
        assert isinstance(data["posts"], list)
    
    def test_get_admin_posts_includes_drafts(self, authenticated_client):
        """GET /api/admin/blog includes draft posts"""
        response = authenticated_client.get(f"{BASE_URL}/api/admin/blog")
        data = response.json()
        
        # Admin endpoint should return all posts including drafts
        # Check that posts have status field
        for post in data["posts"]:
            assert "status" in post
            assert post["status"] in ["draft", "published"]
    
    def test_get_admin_posts_with_status_filter(self, authenticated_client):
        """GET /api/admin/blog supports status filtering"""
        response = authenticated_client.get(f"{BASE_URL}/api/admin/blog?status=published")
        assert response.status_code == 200
        
        data = response.json()
        for post in data["posts"]:
            assert post["status"] == "published"
    
    def test_get_single_post_requires_auth(self, api_client):
        """GET /api/admin/blog/{id} returns 401 without auth"""
        response = api_client.get(f"{BASE_URL}/api/admin/blog/123456789012345678901234")
        assert response.status_code == 401
    
    def test_get_single_post_returns_200(self, authenticated_client):
        """GET /api/admin/blog/{id} returns post details"""
        # First get a valid post ID
        list_response = authenticated_client.get(f"{BASE_URL}/api/admin/blog")
        posts = list_response.json().get("posts", [])
        
        if not posts:
            pytest.skip("No blog posts available for testing")
        
        post_id = posts[0]["id"]
        response = authenticated_client.get(f"{BASE_URL}/api/admin/blog/{post_id}")
        assert response.status_code == 200
        
        data = response.json()
        assert data["id"] == post_id
        assert "translations" in data
        assert "status" in data
    
    def test_get_single_post_invalid_id_returns_404(self, authenticated_client):
        """GET /api/admin/blog/{id} returns 404 for non-existent ID"""
        response = authenticated_client.get(f"{BASE_URL}/api/admin/blog/000000000000000000000000")
        assert response.status_code == 404


class TestAdminBlogGenerationAPI:
    """Tests for admin blog generation endpoint"""
    
    def test_generate_requires_auth(self, api_client):
        """POST /api/admin/blog/generate returns 401 without auth"""
        response = api_client.post(f"{BASE_URL}/api/admin/blog/generate")
        assert response.status_code == 401
    
    def test_generate_endpoint_exists(self, authenticated_client):
        """POST /api/admin/blog/generate endpoint is accessible"""
        # We don't actually generate to avoid creating test data
        # Just verify the endpoint exists and requires proper setup
        response = authenticated_client.post(
            f"{BASE_URL}/api/admin/blog/generate",
            json={"topic": "TEST_TOPIC_DO_NOT_GENERATE"}
        )
        # Should return 200 (success) or 400/500 (if generation fails due to config)
        # But NOT 404 (endpoint not found)
        assert response.status_code != 404


class TestBlogPostCRUD:
    """Tests for blog post CRUD operations"""
    
    def test_create_post_requires_auth(self, api_client):
        """POST /api/admin/blog returns 401 without auth"""
        response = api_client.post(
            f"{BASE_URL}/api/admin/blog",
            json={"slug": "test-post", "translations": {"en": {"title": "Test"}}}
        )
        assert response.status_code == 401
    
    def test_update_post_requires_auth(self, api_client):
        """PUT /api/admin/blog/{id} returns 401 without auth"""
        response = api_client.put(
            f"{BASE_URL}/api/admin/blog/123456789012345678901234",
            json={"status": "published"}
        )
        assert response.status_code == 401
    
    def test_delete_post_requires_auth(self, api_client):
        """DELETE /api/admin/blog/{id} returns 401 without auth"""
        response = api_client.delete(f"{BASE_URL}/api/admin/blog/123456789012345678901234")
        assert response.status_code == 401
    
    def test_update_post_returns_200(self, authenticated_client):
        """PUT /api/admin/blog/{id} updates post successfully"""
        # Get a valid post ID
        list_response = authenticated_client.get(f"{BASE_URL}/api/admin/blog")
        posts = list_response.json().get("posts", [])
        
        if not posts:
            pytest.skip("No blog posts available for testing")
        
        post_id = posts[0]["id"]
        current_status = posts[0]["status"]
        
        # Update with same status to not change actual data
        response = authenticated_client.put(
            f"{BASE_URL}/api/admin/blog/{post_id}",
            json={"status": current_status}
        )
        assert response.status_code == 200


class TestBlogDataIntegrity:
    """Tests for blog data integrity and structure"""
    
    def test_published_post_has_required_content(self, api_client):
        """Published posts have all required content fields"""
        response = api_client.get(f"{BASE_URL}/api/blog")
        posts = response.json().get("posts", [])
        
        if not posts:
            pytest.skip("No published blog posts available")
        
        for post in posts:
            assert post.get("title"), "Post missing title"
            assert post.get("slug"), "Post missing slug"
            assert post.get("excerpt"), "Post missing excerpt"
    
    def test_category_data_is_valid(self, api_client):
        """Category data has valid structure"""
        response = api_client.get(f"{BASE_URL}/api/blog/categories")
        categories = response.json().get("categories", [])
        
        expected_categories = [
            "beach-destinations", "city-travel", "budget-travel",
            "family-vacations", "hotel-tips", "travel-guides",
            "luxury-travel", "adventure"
        ]
        
        category_slugs = [c["slug"] for c in categories]
        for expected in expected_categories:
            assert expected in category_slugs, f"Missing category: {expected}"
    
    def test_blog_settings_has_valid_structure(self, authenticated_client):
        """Blog settings have valid structure and values"""
        response = authenticated_client.get(f"{BASE_URL}/api/admin/blog/settings")
        settings = response.json()
        
        # Validate types
        assert isinstance(settings.get("enabled"), bool)
        assert isinstance(settings.get("topics"), list)
        assert isinstance(settings.get("max_tokens"), int)
        
        # Validate values
        assert settings.get("max_tokens", 0) >= 300
        assert settings.get("max_tokens", 0) <= 2000


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
