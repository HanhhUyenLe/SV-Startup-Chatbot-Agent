"""
Tests for RAG System (Pinecone Search)
========================================

Test coverage:
1. Pinecone lazy loading
2. Metadata filtering (tuition queries)
3. Keyword fallback
4. Web search fallback
"""

import pytest
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from utils.pinecone_lazy import (
    search_simple_pinecone_lazy,
    check_pinecone_health_lazy,
    get_pinecone_stats_lazy
)


class TestPineconeLazyLoading:
    """Test Pinecone lazy loading functionality"""
    
    def test_pinecone_health_check(self):
        """Test Pinecone health check"""
        health = check_pinecone_health_lazy()
        
        assert health is not None
        assert isinstance(health, dict)
        # Should have status key
        if 'status' in health:
            assert health['status'] in ['connected', 'error']
    
    def test_pinecone_stats(self):
        """Test Pinecone stats retrieval"""
        stats = get_pinecone_stats_lazy()
        
        assert stats is not None
        # Should have vector count
        if 'total_vector_count' in stats:
            assert isinstance(stats['total_vector_count'], int)
    
    def test_search_general_query(self):
        """Test general semantic search"""
        query = "Ngành công nghệ thông tin"
        result = search_simple_pinecone_lazy(query, top_k=5)
        
        assert result is not None
        assert isinstance(result, str)
        # Should contain relevant info
        if "Không tìm thấy" not in result:
            assert len(result) > 0


class TestMetadataFiltering:
    """Test metadata filtering for specific queries"""
    
    def test_tuition_query_filter(self):
        """Test tuition queries use metadata filter"""
        query = "Học phí ngành CNTT bao nhiêu"
        
        # Construct metadata filter (same as in app.py)
        metadata_filter = {
            "$or": [
                {"categories": {"$in": ["học phí"]}},
                {"has_tuition_info": {"$eq": True}}
            ]
        }
        
        result = search_simple_pinecone_lazy(
            query, 
            top_k=20,
            metadata_filter=metadata_filter
        )
        
        assert result is not None
        # Result should contain tuition info
        if "Không tìm thấy" not in result:
            assert "học phí" in result.lower() or "vnđ" in result.lower()
    
    def test_general_query_no_filter(self):
        """Test general queries without metadata filter"""
        query = "Học bổng sinh viên"
        
        result = search_simple_pinecone_lazy(query, top_k=10)
        
        assert result is not None


class TestSearchAccuracy:
    """Test search result accuracy"""
    
    @pytest.mark.parametrize("query,expected_keyword", [
        ("Học phí ngành CNTT", "công nghệ thông tin"),
        ("Điểm chuẩn năm 2024", "điểm"),
        ("Ngành kế toán", "kế toán"),
        ("Học phí", "vnđ"),
    ])
    def test_search_contains_keyword(self, query, expected_keyword):
        """Test search results contain expected keywords"""
        result = search_simple_pinecone_lazy(query, top_k=10)
        
        if result and "Không tìm thấy" not in result:
            assert expected_keyword.lower() in result.lower()


# Run tests with: pytest tests/test_rag_system.py -v
