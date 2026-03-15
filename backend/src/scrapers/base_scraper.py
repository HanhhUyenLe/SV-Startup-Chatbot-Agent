"""
Base Scraper Class - Lớp cha cho tất cả scrapers
"""
import requests
from bs4 import BeautifulSoup
import time
import logging
import re
from abc import ABC, abstractmethod
from typing import List, Dict, Optional

from .config import SCRAPER_DELAY_SECONDS, USER_AGENT


class BaseScraper(ABC):
    """
    Base class cho tất cả scrapers
    
    Chức năng:
    - Retry logic với exponential backoff
    - Rate limiting (delay giữa requests)
    - Parsing utilities (price, area, address)
    """
    
    def __init__(self, site_name: str):
        """
        Args:
            site_name: Tên website (VD: 'phongtro123')
        """
        self.site_name = site_name
        self.logger = logging.getLogger(f'scraper.{site_name}')
        
        # HTTP headers
        self.headers = {
            'User-Agent': USER_AGENT,
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'vi-VN,vi;q=0.9,en;q=0.8',
            'Accept-Encoding': 'gzip, deflate',
            'Connection': 'keep-alive',
        }
        
        # Session để giữ cookies
        self.session = requests.Session()
        self.session.headers.update(self.headers)
        
        self.logger.info(f"Initialized {site_name} scraper")
    
    @abstractmethod
    def scrape(self, district: str, max_pages: int = 3) -> List[Dict]:
        """
        Scrape dữ liệu từ website (phải override trong subclass)
        
        Args:
            district: Quận cần tìm (VD: "Quận 4")
            max_pages: Số trang tối đa (mặc định 3)
            
        Returns:
            List các phòng trọ (dạng dict)
        """
        pass
    
    def get_page(self, url: str, retry: int = 3) -> Optional[BeautifulSoup]:
        """
        Lấy nội dung trang web với retry logic
        
        Args:
            url: URL cần fetch
            retry: Số lần retry (mặc định 3)
            
        Returns:
            BeautifulSoup object hoặc None nếu fail
        """
        for attempt in range(retry):
            try:
                self.logger.info(f"Fetching {url} (attempt {attempt + 1}/{retry})")
                
                # Delay để tránh bị ban IP
                if attempt > 0 or hasattr(self, '_last_request_time'):
                    time.sleep(SCRAPER_DELAY_SECONDS)
                
                self._last_request_time = time.time()
                
                # Fetch page
                response = self.session.get(url, timeout=30)
                response.raise_for_status()
                
                # Parse HTML
                soup = BeautifulSoup(response.content, 'html.parser')
                
                self.logger.info(f"✓ Successfully fetched {url}")
                return soup
                
            except requests.exceptions.HTTPError as e:
                self.logger.error(f"HTTP Error {e.response.status_code}: {url}")
                
                # Don't retry on 404, 403
                if e.response.status_code in [404, 403]:
                    self.logger.warning("Not retrying (404/403)")
                    return None
                
            except requests.exceptions.Timeout:
                self.logger.error(f"Timeout fetching {url}")
                
            except requests.exceptions.RequestException as e:
                self.logger.error(f"Request error: {e}")
            
            # Retry with exponential backoff
            if attempt < retry - 1:
                wait_time = 2 ** (attempt + 1)  # 2, 4, 8 seconds
                self.logger.info(f"Retrying in {wait_time} seconds...")
                time.sleep(wait_time)
        
        self.logger.error(f"✗ Failed to fetch {url} after {retry} attempts")
        return None
    
    def parse_price(self, price_text: str) -> float:
        """
        Convert giá từ text sang số (VNĐ)
        
        Examples:
            "2.5 triệu/tháng" → 2500000
            "3tr" → 3000000
            "1,5 triệu" → 1500000
            "800 nghìn" → 800000
            
        Args:
            price_text: Text chứa giá
            
        Returns:
            Giá dạng float (VNĐ)
        """
        if not price_text:
            return 0.0
        
        price_text = price_text.lower().strip()
        
        # Patterns với multiplier
        patterns = [
            (r'(\d+(?:[.,]\d+)?)\s*(?:triệu|tr|trieu)', 1000000),
            (r'(\d+(?:[.,]\d+)?)\s*(?:nghìn|nghin|k)', 1000),
        ]
        
        for pattern, multiplier in patterns:
            match = re.search(pattern, price_text)
            if match:
                value_str = match.group(1).replace(',', '.')
                value = float(value_str)
                result = value * multiplier
                self.logger.debug(f"Parsed price: '{price_text}' → {result}")
                return result
        
        # Fallback: extract pure number
        numbers = re.findall(r'\d+', price_text)
        if numbers:
            result = float(numbers[0])
            self.logger.debug(f"Fallback price: '{price_text}' → {result}")
            return result
        
        self.logger.warning(f"Could not parse price: '{price_text}'")
        return 0.0
    
    def parse_area(self, area_text: str) -> float:
        """
        Convert diện tích từ text sang số (m²)
        
        Examples:
            "20 m²" → 20.0
            "15.5m2" → 15.5
            "25" → 25.0
            
        Args:
            area_text: Text chứa diện tích
            
        Returns:
            Diện tích dạng float (m²)
        """
        if not area_text:
            return 0.0
        
        area_text = area_text.strip()
        
        # Pattern: number (integer or decimal)
        match = re.search(r'(\d+(?:\.\d+)?)', area_text)
        if match:
            result = float(match.group(1))
            self.logger.debug(f"Parsed area: '{area_text}' → {result}")
            return result
        
        self.logger.warning(f"Could not parse area: '{area_text}'")
        return 0.0
    
    def clean_address(self, address: str) -> Dict[str, str]:
        """
        Tách địa chỉ thành district, ward
        
        Examples:
            "123 Nguyễn Tất Thành, P.13, Q.4"
            → {"district": "Quận 4", "ward": "Phường 13"}
            
            "Đường ABC, Phường An Phú Đông, Quận 12"
            → {"district": "Quận 12", "ward": "Phường An Phú Đông"}
            
        Args:
            address: Địa chỉ đầy đủ
            
        Returns:
            Dict với keys: district, ward
        """
        result = {}
        
        if not address:
            return result
        
        address = address.strip()
        
        # Extract district
        # Pattern 1: Q.4, Q4, Quận 4
        district_match = re.search(
            r'(?:Q\.?\s*|Quận\s+)(\d+|Thủ Đức|Bình Thạnh|Tân Bình|Tân Phú|Phú Nhuận|Gò Vấp|Bình Tân)',
            address,
            re.IGNORECASE
        )
        if district_match:
            district_value = district_match.group(1).strip()
            
            if district_value.isdigit():
                result['district'] = f'Quận {district_value}'
            elif district_value.lower() == 'thủ đức':
                result['district'] = 'Thành Phố Thủ Đức'
            else:
                result['district'] = f'Quận {district_value}'
        
        # Extract ward
        # Pattern 1: P.13, P13, Phường 13
        ward_match = re.search(
            r'(?:P\.?\s*|Phường\s+)([^,]+)',
            address,
            re.IGNORECASE
        )
        if ward_match:
            ward_value = ward_match.group(1).strip()
            
            if ward_value.isdigit():
                result['ward'] = f'Phường {ward_value}'
            else:
                result['ward'] = ward_value
        
        self.logger.debug(f"Parsed address: '{address}' → {result}")
        return result
    
    def extract_amenities(self, description: str) -> List[str]:
        """
        Extract tiện ích từ mô tả
        
        Examples:
            "Có wifi, điều hòa, WC riêng" → ["Wifi", "Điều hòa", "WC riêng"]
            
        Args:
            description: Mô tả phòng trọ
            
        Returns:
            List các tiện ích
        """
        amenities = []
        
        if not description:
            return amenities
        
        description_lower = description.lower()
        
        # Từ khóa tiện ích
        keywords = {
            'wifi': 'Wifi',
            'wi-fi': 'Wifi',
            'internet': 'Wifi',
            'điều hòa': 'Điều hòa',
            'điều hoà': 'Điều hòa',
            'máy lạnh': 'Điều hòa',
            'wc riêng': 'WC riêng',
            'toilet riêng': 'WC riêng',
            'vệ sinh riêng': 'WC riêng',
            'nhà vệ sinh riêng': 'WC riêng',
            'máy giặt': 'Máy giặt',
            'bếp': 'Bếp',
            'chỗ nấu ăn': 'Bếp',
            'tủ lạnh': 'Tủ lạnh',
            'giường': 'Giường',
            'tủ quần áo': 'Tủ quần áo',
            'tủ đồ': 'Tủ quần áo',
            'ban công': 'Ban công',
            'cửa sổ': 'Cửa sổ',
            'gác lửng': 'Gác lửng',
            'bảo vệ': 'Bảo vệ',
            'camera': 'Camera an ninh',
            'thang máy': 'Thang máy',
            'chỗ để xe': 'Chỗ để xe',
            'bãi xe': 'Chỗ để xe',
        }
        
        for keyword, amenity in keywords.items():
            if keyword in description_lower:
                if amenity not in amenities:
                    amenities.append(amenity)
        
        self.logger.debug(f"Extracted {len(amenities)} amenities from description")
        return amenities
