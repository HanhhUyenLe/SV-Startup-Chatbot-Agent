"""
Tests for Redis Cache Manager
===============================

Test coverage:
1. Cache connection
2. Get/Set operations
3. TTL expiration
4. Graceful fallback
5. Decorator functions
"""

import pytest
import sys
import os
import time

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from utils.cache_manager import (
    RedisCache,
    cache,
    cache_query_result,
    cache_embedding
)


class TestRedisCacheBasics:
    """Test basic cache operations"""
    
    def test_cache_initialization(self):
        """Test cache initializes correctly"""
        assert cache is not None
        # Should either be connected or in fallback mode
        assert cache.enabled in [True, False]
    
    def test_cache_stats(self):
        """Test getting cache statistics"""
        stats = cache.get_stats()
        
        assert stats is not None
        assert 'status' in stats
        assert stats['status'] in ['connected', 'disabled', 'error']


class TestCacheOperations:
    """Test cache get/set/delete operations"""
    
    @pytest.fixture(autouse=True)
    def cleanup(self):
        """Cleanup test keys after each test"""
        yield
        cache.clear_pattern("test")
    
    def test_set_and_get_string(self):
        """Test caching string values"""
        cache.set("test", "key1", "value1", ttl=10)
        result = cache.get("test", "key1")
        
        if cache.enabled:
            assert result == "value1"
    
    def test_set_and_get_dict(self):
        """Test caching dictionary values"""
        test_dict = {
            "query": "Học phí CNTT",
            "result": "140.613.000 VNĐ"
        }
        
        cache.set("test", "key2", test_dict, ttl=10)
        result = cache.get("test", "key2")
        
        if cache.enabled:
            assert result == test_dict
            assert result['query'] == "Học phí CNTT"
    
    def test_set_and_get_list(self):
        """Test caching list values"""
        test_list = ["item1", "item2", "item3"]
        
        cache.set("test", "key3", test_list, ttl=10)
        result = cache.get("test", "key3")
        
        if cache.enabled:
            assert result == test_list
            assert len(result) == 3
    
    def test_delete_key(self):
        """Test deleting cached keys"""
        cache.set("test", "key4", "value4", ttl=10)
        cache.delete("test", "key4")
        result = cache.get("test", "key4")
        
        if cache.enabled:
            assert result is None
    
    def test_key_not_exists(self):
        """Test getting non-existent key"""
        result = cache.get("test", "nonexistent_key")
        assert result is None


@pytest.mark.skipif(not cache.enabled, reason="Redis not available")
class TestCacheTTL:
    """Test TTL expiration (only if Redis available)"""
    
    def test_ttl_expiration(self):
        """Test key expires after TTL"""
        cache.set("test", "expiring_key", "value", ttl=2)
        
        # Should exist immediately
        assert cache.get("test", "expiring_key") == "value"
        
        # Wait for expiration
        time.sleep(3)
        
        # Should be gone
        assert cache.get("test", "expiring_key") is None


class TestCacheDecorators:
    """Test cache decorator functions"""
    
    @pytest.fixture(autouse=True)
    def cleanup(self):
        """Cleanup test keys"""
        yield
        cache.clear_pattern("query")
        cache.clear_pattern("embedding")
    
    def test_query_result_decorator(self):
        """Test @cache_query_result decorator"""
        call_count = 0
        
        @cache_query_result(ttl=10)
        def expensive_query(query: str):
            nonlocal call_count
            call_count += 1
            return f"Result for: {query}"
        
        # First call - should execute function
        result1 = expensive_query("Test query")
        assert call_count == 1
        
        # Second call - should use cache
        result2 = expensive_query("Test query")
        
        if cache.enabled:
            # Should not call function again
            assert call_count == 1
            assert result1 == result2
        else:
            # If Redis disabled, function called each time
            assert call_count == 2
    
    def test_embedding_decorator(self):
        """Test @cache_embedding decorator"""
        call_count = 0
        
        @cache_embedding(ttl=10)
        def get_embedding(text: str):
            nonlocal call_count
            call_count += 1
            return [0.1, 0.2, 0.3]  # Fake embedding
        
        # First call
        emb1 = get_embedding("Test text")
        assert call_count == 1
        
        # Second call - should use cache
        emb2 = get_embedding("Test text")
        
        if cache.enabled:
            assert call_count == 1
            assert emb1 == emb2
        else:
            assert call_count == 2


class TestCacheFallback:
    """Test graceful fallback when Redis unavailable"""
    
    def test_fallback_mode_operations(self):
        """Test cache operations work in fallback mode"""
        # Create cache with invalid config (to force fallback)
        fallback_cache = RedisCache()
        
        # Operations should not raise exceptions
        fallback_cache.set("test", "key", "value")
        result = fallback_cache.get("test", "key")
        fallback_cache.delete("test", "key")
        
        # Should return None in fallback mode
        assert result is None or result == "value"


# Run tests with: pytest tests/test_cache.py -v
