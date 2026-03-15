"""
API Key Manager - Quản lý rotation của nhiều Groq API keys
Tránh rate limit bằng cách tự động chuyển sang key khác khi bị 429
"""
import os
import random
from typing import List
from dotenv import load_dotenv

# Load .env file
load_dotenv()

class APIKeyManager:
    def __init__(self):
        """Khởi tạo manager với danh sách keys từ .env"""
        # Lấy danh sách keys từ GROQ_API_KEYS (phân cách bằng dấu phẩy)
        keys_str = os.getenv('GROQ_API_KEYS', '')
        
        if keys_str:
            # Parse keys từ string
            self.keys = [k.strip() for k in keys_str.split(',') if k.strip()]
        else:
            # Fallback về API_KEY đơn lẻ
            single_key = os.getenv('API_KEY', '')
            self.keys = [single_key] if single_key else []
        
        self.current_index = 0
        self.failed_keys = set()  # Track các keys bị fail
        
        print(f"🔑 API Key Manager initialized with {len(self.keys)} keys")
    
    def get_current_key(self) -> str:
        """Lấy key hiện tại"""
        if not self.keys:
            raise ValueError("No API keys available!")
        
        return self.keys[self.current_index]
    
    def rotate_to_next_key(self, mark_failed: bool = False) -> str:
        """
        Chuyển sang key tiếp theo
        
        Args:
            mark_failed: Đánh dấu key hiện tại là failed (bị rate limit)
        
        Returns:
            Key mới
        """
        if not self.keys:
            raise ValueError("No API keys available!")
        
        # Mark current key as failed nếu cần
        if mark_failed and self.current_index < len(self.keys):
            current_key = self.keys[self.current_index]
            self.failed_keys.add(current_key)
            print(f"⚠️ Marked key {self.current_index + 1} as failed (rate limited)")
        
        # Chuyển sang key tiếp theo
        self.current_index = (self.current_index + 1) % len(self.keys)
        
        # Nếu tất cả keys đều failed, reset và thử lại
        if len(self.failed_keys) >= len(self.keys):
            print("⚠️ All keys failed! Resetting and retrying...")
            self.failed_keys.clear()
        
        new_key = self.keys[self.current_index]
        print(f"🔄 Rotated to key {self.current_index + 1}/{len(self.keys)}")
        
        return new_key
    
    def get_random_key(self) -> str:
        """Lấy 1 key ngẫu nhiên (dùng khi khởi động)"""
        if not self.keys:
            raise ValueError("No API keys available!")
        
        return random.choice(self.keys)
    
    def get_all_keys(self) -> List[str]:
        """Lấy tất cả keys"""
        return self.keys.copy()
    
    def get_stats(self) -> dict:
        """Thống kê trạng thái keys"""
        return {
            'total_keys': len(self.keys),
            'current_index': self.current_index,
            'failed_keys': len(self.failed_keys),
            'available_keys': len(self.keys) - len(self.failed_keys)
        }

# Global instance
_key_manager = None

def get_key_manager() -> APIKeyManager:
    """Get singleton instance của APIKeyManager"""
    global _key_manager
    if _key_manager is None:
        _key_manager = APIKeyManager()
    return _key_manager
