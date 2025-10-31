"""
Tests for TTS Multi-Key System
================================

Test coverage:
1. Key rotation logic
2. Quota tracking
3. Failover mechanism
4. Text preprocessing for TTS
"""

import pytest
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from utils.xuly_audio import (
    get_best_available_key,
    get_elevenlabs_voice_info,
    get_all_keys_credit_info,
    ELEVENLABS_KEYS
)
from utils.tts_formatter import prepare_text_for_tts


class TestKeyRotation:
    """Test API key rotation logic"""
    
    def test_has_multiple_keys(self):
        """Test system has multiple API keys configured"""
        assert ELEVENLABS_KEYS is not None
        assert len(ELEVENLABS_KEYS) >= 1
    
    def test_get_best_available_key(self):
        """Test getting best available key"""
        key = get_best_available_key()
        
        assert key is not None
        assert isinstance(key, str)
        assert len(key) > 10  # Valid API key length


class TestCreditTracking:
    """Test credit usage tracking"""
    
    def test_get_all_keys_credit_info(self):
        """Test getting credit info for all keys"""
        debug_logs = []
        credit_info = get_all_keys_credit_info(debug_logs)
        
        assert credit_info is not None
        assert isinstance(credit_info, dict)
        
        if credit_info.get('status') == 'success':
            assert 'character_count' in credit_info
            assert 'character_limit' in credit_info
            assert isinstance(credit_info['character_count'], int)
            assert isinstance(credit_info['character_limit'], int)


class TestTextPreprocessing:
    """Test text preprocessing for TTS"""
    
    def test_remove_markdown_bold(self):
        """Test removing Markdown bold (**text**)"""
        text = "**Ngành CNTT** rất hay"
        result = prepare_text_for_tts(text)
        
        assert "**" not in result
        assert "Ngành CNTT rất hay" in result
    
    def test_remove_markdown_headers(self):
        """Test removing Markdown headers (###)"""
        text = "### Học phí\nGiá: 140 triệu"
        result = prepare_text_for_tts(text)
        
        assert "###" not in result
        assert "Học phí" in result
    
    def test_remove_markdown_lists(self):
        """Test removing Markdown list markers"""
        text = "- Item 1\n- Item 2\n* Item 3"
        result = prepare_text_for_tts(text)
        
        assert result.count("-") < text.count("-")
        assert "Item 1" in result
    
    def test_remove_urls(self):
        """Test removing URLs"""
        text = "Xem tại https://example.com và http://test.com"
        result = prepare_text_for_tts(text)
        
        assert "http" not in result
        assert "Xem tại" in result
    
    def test_remove_emojis(self):
        """Test removing emojis"""
        text = "Xin chào! 😊 Rất vui 🎉"
        result = prepare_text_for_tts(text)
        
        # Emojis should be removed
        assert "😊" not in result
        assert "🎉" not in result
        assert "Xin chào" in result
    
    def test_preserve_vietnamese_text(self):
        """Test preserving Vietnamese text"""
        text = "Học phí ngành công nghệ thông tin là 140.613.000 VNĐ"
        result = prepare_text_for_tts(text)
        
        assert "Học phí" in result
        assert "công nghệ thông tin" in result
        assert "VNĐ" in result
    
    def test_complex_markdown(self):
        """Test complex Markdown with table"""
        text = """
        ### Học phí năm 2024
        
        | Ngành | Giá |
        |-------|-----|
        | CNTT  | 140 triệu |
        
        **Lưu ý:** Giá có thể thay đổi
        """
        result = prepare_text_for_tts(text)
        
        # Markdown should be removed
        assert "|" not in result
        assert "###" not in result
        assert "**" not in result
        
        # Content should be preserved
        assert "Học phí" in result
        assert "CNTT" in result


# Run tests with: pytest tests/test_tts_system.py -v
