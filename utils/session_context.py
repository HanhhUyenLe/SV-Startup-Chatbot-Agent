"""
SESSION CONTEXT MANAGER
Manages search context for rental pagination ("tìm thêm" feature)
"""

from typing import Dict, List, Optional
from dataclasses import dataclass, asdict
import json

@dataclass
class RentalSearchContext:
    """
    Context for a rental search session
    Stores parameters so we can "tìm thêm" with same filters
    """
    district: Optional[str] = None
    min_price: Optional[int] = None
    max_price: Optional[int] = None
    min_area: Optional[float] = None
    max_area: Optional[float] = None
    ward: Optional[str] = None
    street: Optional[str] = None
    shown_urls: List[str] = None  # Track shown rental URLs (dedupe)
    last_query: str = ""  # Original user query
    
    def __post_init__(self):
        if self.shown_urls is None:
            self.shown_urls = []
    
    def to_dict(self) -> Dict:
        """Convert to dict for JSON serialization"""
        return asdict(self)
    
    @classmethod
    def from_dict(cls, data: Dict) -> 'RentalSearchContext':
        """Create from dict"""
        return cls(**data)
    
    def has_search_params(self) -> bool:
        """Check if context has valid search parameters"""
        return bool(
            self.district or 
            self.min_price or 
            self.max_price or 
            self.min_area or 
            self.max_area or
            self.ward or
            self.street
        )


class SessionContextManager:
    """
    Manages rental search contexts across sessions
    Singleton pattern for global access
    """
    
    _instance = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._contexts = {}  # {session_id: RentalSearchContext}
        return cls._instance
    
    def get_context(self, session_id: str) -> Optional[RentalSearchContext]:
        """Get search context for session"""
        return self._contexts.get(session_id)
    
    def set_context(self, session_id: str, context: RentalSearchContext):
        """Save search context for session"""
        self._contexts[session_id] = context
    
    def clear_context(self, session_id: str):
        """Clear search context for session"""
        if session_id in self._contexts:
            del self._contexts[session_id]
    
    def update_shown_urls(self, session_id: str, new_urls: List[str]):
        """Add newly shown rental URLs to context"""
        context = self.get_context(session_id)
        if context:
            context.shown_urls.extend(new_urls)
        else:
            # Create new context with just URLs
            self._contexts[session_id] = RentalSearchContext(shown_urls=new_urls)
    
    def get_shown_urls(self, session_id: str) -> List[str]:
        """Get list of already-shown rental URLs"""
        context = self.get_context(session_id)
        return context.shown_urls if context else []
    
    def export_to_file(self, filepath: str):
        """Export all contexts to JSON file"""
        data = {
            sid: ctx.to_dict() 
            for sid, ctx in self._contexts.items()
        }
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
    
    def import_from_file(self, filepath: str):
        """Import contexts from JSON file"""
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                data = json.load(f)
            
            self._contexts = {
                sid: RentalSearchContext.from_dict(ctx_data)
                for sid, ctx_data in data.items()
            }
        except FileNotFoundError:
            pass  # No file exists yet


def detect_load_more_intent(user_input: str) -> bool:
    """
    Detect if user wants to load more results ("tìm thêm", "xem thêm")
    
    IMPORTANT: Must NOT match new search queries like "Tìm phòng quận 3"
    
    Returns:
        True if user wants more results, False otherwise
    """
    user_input_lower = user_input.lower().strip()
    
    # ❌ EXCLUDE if query contains NEW search context (district, location)
    # These indicate a NEW search, not "load more"
    new_search_indicators = [
        'quận', 'quan',  # District mention
        'q.', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9', 'q10', 'q11', 'q12',
        'gò vấp', 'go vap', 'bình thạnh', 'binh thanh',
        'tân bình', 'tan binh', 'tân phú', 'tan phu',
        'phú nhuận', 'phu nhuan', 'thủ đức', 'thu duc',
        'giá', 'gia',  # Price mention
        'triệu', 'trieu', 'tr', 'million',
        'diện tích', 'dien tich', 'm2', 'mét', 'met'
    ]
    
    # If query mentions district/price/area → it's a NEW search, not "load more"
    if any(indicator in user_input_lower for indicator in new_search_indicators):
        return False
    
    # ✅ ONLY match if query is purely "load more" intent
    # Use SPECIFIC keywords, avoid generic ones like "thêm" alone
    load_more_keywords = [
        # Specific Vietnamese phrases (HIGH PRIORITY)
        'tìm thêm', 'tim them',
        'xem thêm', 'xem them',
        'cho xem thêm', 'cho xem them',
        'hiển thị thêm', 'hien thi them',
        'còn phòng nào không', 'con phong nao khong',
        'có phòng khác không', 'co phong khac khong',
        'phòng nào khác', 'phong nao khac',
        'thêm phòng nữa', 'them phong nua',
        'thêm nữa', 'them nua',
        'xem tiếp', 'xem tiep',
        'tìm tiếp', 'tim tiep',
        
        # English
        'more', 'next', 'load more', 'show more',
        'continue', 'more results', 'other rooms'
    ]
    
    # Only match if purely load more keywords (no new search context)
    return any(keyword in user_input_lower for keyword in load_more_keywords)


# Global instance
session_manager = SessionContextManager()


if __name__ == "__main__":
    # Test
    print("🧪 Testing SessionContextManager")
    
    # Create context
    ctx = RentalSearchContext(
        district="Quận 1",
        min_price=2000000,
        max_price=5000000,
        shown_urls=["url1", "url2"]
    )
    
    # Save to session
    session_manager.set_context("test-session-123", ctx)
    
    # Retrieve
    retrieved = session_manager.get_context("test-session-123")
    print(f"✅ Retrieved context: district={retrieved.district}, shown_urls={retrieved.shown_urls}")
    
    # Update shown URLs
    session_manager.update_shown_urls("test-session-123", ["url3", "url4"])
    print(f"✅ Updated URLs: {session_manager.get_shown_urls('test-session-123')}")
    
    # Test load more detection
    test_queries = [
        ("tìm thêm phòng", True),
        ("xem thêm", True),
        ("có phòng khác không", True),
        ("phòng trọ quận 1", False),
        ("thêm", True),
        ("cho tôi xem thêm kết quả", True),
    ]
    
    print("\n🧪 Testing load more detection:")
    for query, expected in test_queries:
        result = detect_load_more_intent(query)
        status = "✅" if result == expected else "❌"
        print(f"{status} '{query}' → {result} (expected {expected})")
