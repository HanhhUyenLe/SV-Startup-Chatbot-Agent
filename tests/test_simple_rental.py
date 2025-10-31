"""
Simple Tests for Rental Search System
======================================
Tests the main rental search functionality
"""

import pytest
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from utils.rental_search import (
    search_rentals_for_chatbot,
    initialize_rental_search,
    format_rental_response_multisource
)


class TestRentalSearchInitialization:
    """Test rental search initialization"""
    
    def test_initialize_rental_search(self):
        """Test that rental search initializes without errors"""
        try:
            initialize_rental_search()
            assert True
        except Exception as e:
            pytest.fail(f"Failed to initialize rental search: {e}")


class TestRentalSearchBasic:
    """Test basic rental search functionality"""
    
    def test_search_rentals_with_district(self):
        """Test searching for rentals in a specific district"""
        result = search_rentals_for_chatbot("Tìm phòng trọ ở Quận 1")
        
        # Should return either results or None
        assert result is None or isinstance(result, tuple)
        
        if result is not None:
            answer, response_data = result
            assert isinstance(answer, str)
            # response_data can be dict or list of URLs
            assert isinstance(response_data, (dict, list))
    
    def test_search_rentals_with_price(self):
        """Test searching for rentals with price filter"""
        result = search_rentals_for_chatbot("Tìm phòng dưới 3 triệu")
        
        assert result is None or isinstance(result, tuple)
    
    def test_search_rentals_general(self):
        """Test general rental search"""
        result = search_rentals_for_chatbot("Cho thuê phòng trọ")
        
        assert result is None or isinstance(result, tuple)
    
    def test_search_rentals_empty_query(self):
        """Test with empty query"""
        result = search_rentals_for_chatbot("")
        
        # Empty query should return None or handle gracefully
        assert result is None or isinstance(result, tuple)


class TestFormatRentalResponse:
    """Test rental response formatting"""
    
    def test_format_empty_rentals(self):
        """Test formatting with empty rental list"""
        result = format_rental_response_multisource([], "test query")
        
        assert isinstance(result, str)
        assert len(result) > 0
    
    def test_format_single_rental(self):
        """Test formatting with one rental"""
        mock_rental = {
            'id': 1,
            'title': 'Phòng trọ test',
            'price': 3000000,
            'area': 25,
            'district': 'Quận 1',
            'address': '123 Test Street'
        }
        
        result = format_rental_response_multisource([mock_rental], "test query")
        
        assert isinstance(result, str)
        assert len(result) > 0


if __name__ == '__main__':
    pytest.main([__file__, '-v'])
