"""
Rental Search Module - Simplified AgentTro-based version
Loại bỏ hoàn toàn database code - chỉ sử dụng web scraping

Author: Han Hu
Date: 2025-12-13
"""

import re
import asyncio
from typing import List, Dict, Tuple, Optional
from datetime import datetime
from agents.agent_tro import AgentTro


def extract_district(text: str) -> Optional[str]:
    """
    Extract district from user query - Lightweight version
    
    Args:
        text: User input query
        
    Returns:
        District name (e.g., "Quận 12", "Huyện Bình Chánh") or None
    """
    # Common district list (sorted by length - longest first)
    districts = [
        'Quận Bình Thạnh', 'Quận Tân Bình',
        'Quận Tân Phú', 'Quận Phú Nhuận', 'Quận Gò Vấp',
        'Quận Bình Tân', 'Huyện Bình Chánh',
        'Huyện Hóc Môn', 'Huyện Củ Chi', 'Huyện Nhà Bè',
        'Quận 10', 'Quận 11', 'Quận 12',  # TWO DIGITS FIRST!
        'Thủ Đức',
        'Quận 1', 'Quận 2', 'Quận 3', 'Quận 4', 'Quận 5', 
        'Quận 6', 'Quận 7', 'Quận 8', 'Quận 9'
    ]
    
    text_lower = text.lower()
    
    # Huyện mappings (common user mistakes: "quận bình chánh" → "Huyện Bình Chánh")
    huyen_mappings = {
        'bình chánh': 'Huyện Bình Chánh',
        'binh chanh': 'Huyện Bình Chánh',
        'hóc môn': 'Huyện Hóc Môn',
        'hoc mon': 'Huyện Hóc Môn',
        'củ chi': 'Huyện Củ Chi',
        'cu chi': 'Huyện Củ Chi',
        'nhà bè': 'Huyện Nhà Bè',
        'nha be': 'Huyện Nhà Bè',
        'cần giờ': 'Huyện Cần Giờ',
        'can gio': 'Huyện Cần Giờ'
    }
    
    # Quận mappings (user forgets "quận" prefix)
    quan_mappings = {
        'bình thạnh': 'Quận Bình Thạnh',
        'binh thanh': 'Quận Bình Thạnh',
        'tân bình': 'Quận Tân Bình',
        'tan binh': 'Quận Tân Bình',
        'tân phú': 'Quận Tân Phú',
        'tan phu': 'Quận Tân Phú',
        'phú nhuận': 'Quận Phú Nhuận',
        'phu nhuan': 'Quận Phú Nhuận',
        'gò vấp': 'Quận Gò Vấp',
        'go vap': 'Quận Gò Vấp',
        'bình tân': 'Quận Bình Tân',
        'binh tan': 'Quận Bình Tán',
        'thủ đức': 'Thủ Đức',
        'thu duc': 'Thủ Đức'
    }
    
    # Check Huyện mappings first (more specific)
    for key, huyen in huyen_mappings.items():
        if key in text_lower:
            return huyen
    
    # Check Quận mappings
    for key, quan in quan_mappings.items():
        if key in text_lower:
            return quan
    
    # Try exact match with word boundary
    for district in districts:
        district_pattern = r'\b' + re.escape(district.lower()) + r'\b'
        if re.search(district_pattern, text_lower):
            return district
    
    # Check for number patterns: "quận 12", "q12", "q.12", "quan 12"
    # FIXED: Use \d{1,2} to match 1-2 digits (Quận 10, 11, 12)
    patterns = [
        r'qu[aậ]n\s*(\d{1,2})',
        r'q\.?\s*(\d{1,2})',
        r'district\s*(\d{1,2})'
    ]
    
    for pattern in patterns:
        match = re.search(pattern, text_lower)
        if match:
            num = match.group(1)
            return f'Quận {num}'
    
    return None


def extract_price_range(text: str) -> Tuple[Optional[float], Optional[float]]:
    """
    Extract price range from user query
    
    Args:
        text: User input query
        
    Returns:
        (min_price, max_price) in VND
    """
    text_lower = text.lower()
    
    # Patterns: "2-4 triệu", "dưới 5 triệu", "từ 3tr", "3-5tr"
    # Range pattern: "2-4 triệu", "2 đến 4 triệu"
    range_patterns = [
        r'(\d+\.?\d*)\s*[-đến]+\s*(\d+\.?\d*)\s*(triệu|tr|trieu|củ|cu)',
        r'từ\s*(\d+\.?\d*)\s*(đến|tới|-)\s*(\d+\.?\d*)\s*(triệu|tr|trieu|củ|cu)'
    ]
    
    for pattern in range_patterns:
        match = re.search(pattern, text_lower)
        if match:
            groups = match.groups()
            min_val = float(groups[0])
            max_val = float(groups[1]) if len(groups) > 2 else float(groups[2])
            return (min_val * 1_000_000, max_val * 1_000_000)
    
    # Max only: "dưới 5 triệu", "tối đa 5tr"
    max_patterns = [
        r'(dưới|duoi|tối đa|toi da|max|<=)\s*(\d+\.?\d*)\s*(triệu|tr|trieu|củ|cu)'
    ]
    
    for pattern in max_patterns:
        match = re.search(pattern, text_lower)
        if match:
            max_val = float(match.group(2))
            return (None, max_val * 1_000_000)
    
    # Min only: "trên 3 triệu", "từ 3tr"
    min_patterns = [
        r'(trên|tren|từ|tu|ít nhất|it nhat|min|>=)\s*(\d+\.?\d*)\s*(triệu|tr|trieu|củ|cu)'
    ]
    
    for pattern in min_patterns:
        match = re.search(pattern, text_lower)
        if match:
            min_val = float(match.group(2))
            return (min_val * 1_000_000, None)
    
    return (None, None)


def extract_area_range(text: str) -> Tuple[Optional[float], Optional[float]]:
    """
    Extract area range from user query
    
    Args:
        text: User input query
        
    Returns:
        (min_area, max_area) in m²
    """
    text_lower = text.lower()
    
    # Patterns: "20-30m2", "từ 25m²", "dưới 40m2"
    # Range pattern
    range_patterns = [
        r'(\d+\.?\d*)\s*[-đến]+\s*(\d+\.?\d*)\s*(m2|m²|mét)',
        r'từ\s*(\d+\.?\d*)\s*(đến|tới|-)\s*(\d+\.?\d*)\s*(m2|m²|mét)'
    ]
    
    for pattern in range_patterns:
        match = re.search(pattern, text_lower)
        if match:
            groups = match.groups()
            min_val = float(groups[0])
            max_val = float(groups[1]) if len(groups) > 2 else float(groups[2])
            return (min_val, max_val)
    
    # Max only: "dưới 40m2"
    max_patterns = [
        r'(dưới|duoi|tối đa|toi da|max|<=)\s*(\d+\.?\d*)\s*(m2|m²|mét)'
    ]
    
    for pattern in max_patterns:
        match = re.search(pattern, text_lower)
        if match:
            max_val = float(match.group(2))
            return (None, max_val)
    
    # Min only: "trên 25m2"
    min_patterns = [
        r'(trên|tren|từ|tu|ít nhất|it nhat|min|>=)\s*(\d+\.?\d*)\s*(m2|m²|mét)'
    ]
    
    for pattern in min_patterns:
        match = re.search(pattern, text_lower)
        if match:
            min_val = float(match.group(2))
            return (min_val, None)
    
    return (None, None)


def detect_rental_intent(text: str) -> Tuple[bool, Dict]:
    """
    Detect if user wants to search for rentals and extract parameters
    
    Args:
        text: User input query
        
    Returns:
        (is_rental_query, params_dict)
    """
    text_lower = text.lower()
    
    # Rental keywords
    rental_keywords = [
        'tìm phòng', 'tim phong', 'phòng trọ', 'phong tro',
        'cho thuê', 'cho thue', 'nhà trọ', 'nha tro',
        'tìm kiếm phòng', 'tim kiem phong', 'tìm trọ', 'tim tro'
    ]
    
    is_rental = any(kw in text_lower for kw in rental_keywords)
    
    if not is_rental:
        return (False, {})
    
    # Extract parameters
    district = extract_district(text)
    min_price, max_price = extract_price_range(text)
    min_area, max_area = extract_area_range(text)
    
    params = {
        'district': district,
        'min_price': min_price,
        'max_price': max_price,
        'min_area': min_area,
        'max_area': max_area
    }
    
    return (True, params)


def format_rental_response(rentals: List[Dict], user_query: str) -> str:
    """
    Format multi-source rental results for chatbot display
    
    Args:
        rentals: List of rental dicts from AgentTro
        user_query: Original user search query
    
    Returns:
        Formatted markdown string
    """
    if not rentals:
        return "❌ **Không tìm thấy phòng trọ phù hợp**\n\n" \
               "💡 **Gợi ý:**\n" \
               "• Thử mở rộng khu vực tìm kiếm (thêm quận lân cận)\n" \
               "• Tăng khoảng giá (ví dụ: từ 2-7 triệu thay vì 2-4 triệu)\n" \
               "• Tìm kiếm theo phường/đường cụ thể\n" \
               "• Gõ 'tìm thêm' để xem thêm kết quả\n\n" \
               "🔄 **Dữ liệu LIVE** được cập nhật từ Alonhadat.com.vn, Phongtro123.com, và Thuephongtro.com"
    
    # Count sources
    source_counts = {}
    for r in rentals:
        source = r.get('source', 'unknown')
        source_counts[source] = source_counts.get(source, 0) + 1
    
    # Header
    response = f"🏠 **KẾT QUẢ TÌM KIẾM PHÒNG TRỌ TP.HCM** 🔄 LIVE\n\n"
    response += f"✅ Tìm thấy **{len(rentals)} phòng trọ** từ "
    
    # Display sources
    sources_str = ", ".join([f"{src.upper()}: {cnt}" for src, cnt in source_counts.items()])
    response += f"({sources_str})\n\n"
    response += "---\n\n"
    
    # Display each rental
    for i, rental in enumerate(rentals, 1):
        # Format price
        price = rental.get('price', 0) or 0
        if price >= 1_000_000_000:
            price_str = f"{price/1_000_000_000:.1f} tỷ"
        elif price >= 1_000_000:
            price_str = f"{price/1_000_000:.1f} triệu"
        else:
            price_str = f"{price:,.0f}đ"
        
        # Source emoji
        source_emoji = {
            'alonhadat': '🏘️',
            'phongtro123': '🏠',
            'thuephongtro': '🏡',
            'chotot': '🛒',
            'muaban': '🏪'
        }.get(rental.get('source', '').lower(), '📍')
        
        # Build card
        response += f"### {source_emoji} {i}. {rental.get('title', 'Phòng trọ')}\n\n"
        
        # Price (highlight)
        response += f"💰 **Giá:** {price_str}/tháng\n"
        
        # Address
        address = rental.get('address', 'N/A')
        response += f"📍 **Địa chỉ:** {address}\n"
        
        # Area (if available)
        area = rental.get('area', 0) or 0
        if area > 0:
            response += f"📐 **Diện tích:** {area:.0f}m²\n"
        
        # Phone (if available)
        if rental.get('contact_phone'):
            response += f"📞 **Liên hệ:** {rental['contact_phone']}\n"
        
        # Source link (CRITICAL FIX - add listing_url)
        listing_url = rental.get('listing_url')
        if listing_url:
            source_name = rental.get('source', 'nguồn').upper()
            response += f"🔗 [**Xem chi tiết trên {source_name}**]({listing_url})\n"
        
        # Google Maps link
        if rental.get('latitude') and rental.get('longitude'):
            maps_url = f"https://www.google.com/maps?q={rental['latitude']},{rental['longitude']}"
            response += f"🗺️ [**Xem bản đồ**]({maps_url})\n"
        else:
            # Fallback: search by address
            import urllib.parse
            address_encoded = urllib.parse.quote(f"{address}, TP.HCM")
            maps_url = f"https://www.google.com/maps/search/?api=1&query={address_encoded}"
            response += f"🗺️ [**Tìm trên bản đồ**]({maps_url})\n"
        
        response += "\n---\n\n"
    
    # Footer statistics
    response += "📊 **THỐNG KÊ:**\n"
    
    # Price range
    prices = [r.get('price', 0) or 0 for r in rentals if (r.get('price') or 0) > 0]
    if prices:
        min_p = min(prices)
        max_p = max(prices)
        min_str = f"{min_p/1_000_000:.1f} triệu" if min_p >= 1_000_000 else f"{min_p:,.0f}đ"
        max_str = f"{max_p/1_000_000:.1f} triệu" if max_p >= 1_000_000 else f"{max_p:,.0f}đ"
        response += f"• Giá từ {min_str} đến {max_str}\n"
    
    # Area range
    areas = [r.get('area', 0) or 0 for r in rentals if (r.get('area') or 0) > 0]
    if areas:
        response += f"• Diện tích từ {min(areas):.0f}m² đến {max(areas):.0f}m²\n"
    
    # Phone availability
    phone_count = sum(1 for r in rentals if r.get('contact_phone'))
    response += f"• {phone_count}/{len(rentals)} kết quả có số điện thoại\n"
    
    # Source breakdown
    response += f"• Nguồn: {sources_str}\n"
    
    response += "\n💡 **Hướng dẫn:**\n"
    response += "• Click **Xem chi tiết** để xem tin đầy đủ trên website nguồn\n"
    response += "• Click **Xem bản đồ** để kiểm tra vị trí chính xác\n"
    response += "• Liên hệ trực tiếp qua số điện thoại\n"
    response += "• Luôn xác minh thông tin và xem phòng trực tiếp!\n\n"
    
    # Pagination hint
    response += "🔄 **Muốn xem thêm?** Gõ '**tìm thêm**' để tải thêm kết quả\n\n"
    
    # Live data indicator
    now = datetime.now().strftime("%H:%M %d/%m/%Y")
    response += f"⏰ Dữ liệu cập nhật lúc: {now}\n"
    response += "📡 Nguồn: Alonhadat.com.vn + Phongtro123.com + Thuephongtro.com (cào dữ liệu LIVE)\n"
    
    return response


def search_rentals_for_chatbot(
    user_input: str,
    exclude_ids: List[str] = None,
    session_id: str = None
) -> Tuple[str, List[str]]:
    """
    Main entry point for rental search from chatbot
    
    Args:
        user_input: User's search query
        exclude_ids: List of rental IDs to exclude (for pagination)
        session_id: Session ID for context tracking
    
    Returns:
        (formatted_response, rental_urls_list)
    """
    exclude_ids = exclude_ids or []
    
    # Check if this is rental query
    is_rental, params = detect_rental_intent(user_input)
    
    if not is_rental:
        return ("", [])
    
    # Extract parameters
    district = params.get('district')
    min_price = params.get('min_price')
    max_price = params.get('max_price')
    min_area = params.get('min_area')
    max_area = params.get('max_area')
    
    # Initialize AgentTro
    agent = AgentTro(use_llm=False)
    
    # Call AgentTro scraper
    search_results = asyncio.run(
        agent.search_rentals(
            district=district,
            min_price=min_price,
            max_price=max_price,
            min_area=min_area,
            max_area=max_area,
            limit=20
        )
    )
    
    # Check results
    if not search_results.get('success'):
        error_msg = search_results.get('message', 'Unknown error')
        return (f"❌ Lỗi khi tìm kiếm: {error_msg}", [])
    
    # Extract rentals
    data = search_results.get('data', {})
    rentals_raw = data.get('rentals', [])
    
    if not rentals_raw:
        return (format_rental_response([], user_input), [])
    
    # Convert to dicts and deduplicate
    seen_ids = set(exclude_ids)
    rentals_unique = []
    new_urls_shown = []
    
    for rental in rentals_raw:
        # Get rental ID (use title+address as fallback ID)
        rental_id = rental.get('id') or f"{rental.get('title', '')}_{rental.get('address', '')}"
        
        if rental_id in seen_ids:
            continue
        
        seen_ids.add(rental_id)
        
        # Build rental dict
        rental_dict = {
            'id': rental_id,
            'title': rental.get('title', 'Phòng trọ'),
            'price': rental.get('price', 0) or 0,
            'address': rental.get('address', 'N/A'),
            'area': rental.get('area', 0) or 0,
            'contact_phone': rental.get('contact_phone'),
            'source': rental.get('source', 'unknown'),
            'listing_url': rental.get('listing_url'),  # CRITICAL FIX
            'latitude': rental.get('latitude'),
            'longitude': rental.get('longitude')
        }
        
        rentals_unique.append(rental_dict)
        
        # Add URL to list
        listing_url = rental.get('listing_url')
        if listing_url:
            new_urls_shown.append(listing_url)
    
    # Limit to 20 rentals
    rentals_to_show = rentals_unique[:20]
    rental_urls = new_urls_shown[:20]
    
    # Format response
    formatted_response = format_rental_response(rentals_to_show, user_input)
    
    return (formatted_response, rental_urls)


# Initialize function (for compatibility)
def initialize_rental_search():
    """Initialize rental searcher - no-op for this version"""
    return True
