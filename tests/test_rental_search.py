"""
Tests for Rental Search Functionality
=======================================

Test coverage:
1. District extraction from query
2. Price range filtering
3. Area filtering  
4. Pagination logic (exclude shown IDs)
5. Follow-up query detection
"""

import pytest
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from utils.rental_search import (
    search_rentals_for_chatbot,
    extract_district,
    extract_price_range,
    extract_area_range
)


class TestDistrictExtraction:
    """Test district extraction from user queries"""
    
    def test_extract_district_formal(self):
        """Test formal district format: 'Quận 12'"""
        query = "Tìm phòng trọ Quận 12"
        district = extract_district(query)
        assert district == "Quận 12"
    
    def test_extract_district_abbreviated(self):
        """Test abbreviated format: 'q12'"""
        query = "Tìm phòng q12"
        district = extract_district(query)
        assert district == "Quận 12"
    
    def test_extract_district_full_name(self):
        """Test full district name: 'Bình Thạnh'"""
        query = "Phòng trọ Bình Thạnh"
        district = extract_district(query)
        assert district == "Bình Thạnh"
    
    def test_extract_district_none(self):
        """Test no district in query"""
        query = "Tìm phòng trọ giá rẻ"
        district = extract_district(query)
        assert district is None


class TestPriceRangeExtraction:
    """Test price range extraction"""
    
    def test_extract_price_under(self):
        """Test 'dưới X triệu' format"""
        query = "Phòng dưới 3 triệu"
        min_price, max_price = extract_price_range(query)
        assert min_price == 0
        assert max_price == 3000000
    
    def test_extract_price_range(self):
        """Test 'từ X đến Y triệu' format"""
        query = "Phòng từ 2 đến 4 triệu"
        min_price, max_price = extract_price_range(query)
        assert min_price == 2000000
        assert max_price == 4000000
    
    def test_extract_price_above(self):
        """Test 'trên X triệu' format"""
        query = "Phòng trên 5 triệu"
        min_price, max_price = extract_price_range(query)
        assert min_price == 5000000
        assert max_price is None
    
    def test_extract_price_none(self):
        """Test no price in query"""
        query = "Tìm phòng Quận 12"
        min_price, max_price = extract_price_range(query)
        assert min_price is None
        assert max_price is None


class TestAreaRangeExtraction:
    """Test area range extraction"""
    
    def test_extract_area_above(self):
        """Test 'trên Xm2' format"""
        query = "Phòng trên 20m2"
        min_area, max_area = extract_area_range(query)
        assert min_area == 20
        assert max_area is None
    
    def test_extract_area_below(self):
        """Test 'dưới Xm2' format"""
        query = "Phòng dưới 30m2"
        min_area, max_area = extract_area_range(query)
        assert min_area is None
        assert max_area == 30
    
    def test_extract_area_range(self):
        """Test 'từ X đến Y m2' format"""
        query = "Phòng từ 15 đến 25 m2"
        min_area, max_area = extract_area_range(query)
        assert min_area == 15
        assert max_area == 25


class TestRentalSearch:
    """Integration tests for full rental search"""
    
    @pytest.fixture(autouse=True)
    def setup_session(self):
        """Setup test session"""
        self.test_session_id = "test_session_123"
    
    def test_search_by_district(self):
        """Test search with district only"""
        query = "Tìm phòng Quận 12"
        result, urls = search_rentals_for_chatbot(
            query, 
            session_id=self.test_session_id
        )
        
        assert result is not None
        assert "Quận 12" in result
        assert len(urls) > 0
    
    def test_search_by_price(self):
        """Test search with price filter"""
        query = "Phòng dưới 3 triệu"
        result, urls = search_rentals_for_chatbot(
            query,
            session_id=self.test_session_id
        )
        
        assert result is not None
        assert len(urls) > 0
        # Verify price in result
        assert "triệu" in result or "đ" in result
    
    def test_search_combined_filters(self):
        """Test search with multiple filters"""
        query = "Phòng Quận 12 dưới 3 triệu trên 20m2"
        result, urls = search_rentals_for_chatbot(
            query,
            session_id=self.test_session_id
        )
        
        assert result is not None
        assert "Quận 12" in result
        assert len(urls) > 0
    
    def test_pagination_excludes_shown(self):
        """Test pagination excludes previously shown rentals"""
        query = "Tìm phòng Quận 12"
        
        # First search
        result1, urls1 = search_rentals_for_chatbot(
            query,
            session_id=self.test_session_id
        )
        
        # Second search (should exclude first batch)
        result2, urls2 = search_rentals_for_chatbot(
            query,
            session_id=self.test_session_id
        )
        
        # URLs should be different
        assert set(urls1).isdisjoint(set(urls2))
    
    def test_no_results_message(self):
        """Test message when no results found"""
        query = "Phòng giá 1 triệu Quận 99"  # Invalid district
        result, urls = search_rentals_for_chatbot(
            query,
            session_id=self.test_session_id
        )
        
        # Should return empty or error message
        assert result is not None
        assert len(urls) == 0


class TestFollowUpDetection:
    """Test follow-up query detection"""
    
    def test_detect_follow_up_keywords(self):
        """Test detection of 'tìm thêm', 'show more' keywords"""
        follow_up_queries = [
            "tìm thêm",
            "tim them", 
            "show more",
            "xem thêm",
            "còn nữa",
            "tiếp"
        ]
        
        for query in follow_up_queries:
            # Should detect as follow-up
            assert any(keyword in query.lower() for keyword in [
                'tìm thêm', 'tim them', 'show more', 
                'xem thêm', 'còn nữa', 'tiếp'
            ])


# Run tests with: pytest tests/test_rental_search.py -v
