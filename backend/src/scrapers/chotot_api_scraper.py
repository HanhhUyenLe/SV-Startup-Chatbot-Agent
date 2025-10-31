"""
Chotot API Scraper - Sử dụng Public API thay vì web scraping

API Endpoint: https://gateway.chotot.com/v1/public/ad-listing
Category: 1010 (Phòng trọ)
Region: 13 (TP.HCM)

Ưu điểm:
- Hợp pháp 100% (API công khai)
- Có phone number trong response
- JSON format, dễ parse
- Nhanh và ổn định
"""

import time
import logging
from typing import List, Dict, Optional
from .base_scraper import BaseScraper
from .config import PRIORITY_DISTRICTS
from .address_parser import AddressParser  # NEW - Import address parser
try:
    from .geocoder import Geocoder
    from .validator import RentalValidator
    HAS_ADVANCED_FEATURES = True
except ImportError:
    HAS_ADVANCED_FEATURES = False
    logging.warning("Geocoder/Validator not available (import error)")

class ChototAPIScraper(BaseScraper):
    """
    Scraper sử dụng Chotot Public API
    
    API Documentation (Reverse-engineered):
    - Base URL: https://gateway.chotot.com/v1/public/ad-listing
    - Parameters:
        * cg: Category (1010 = Phòng trọ)
        * region_v2: Region code (13 = TP.HCM)
        * area_v2: District code (VD: 13004 = Quận 4)
        * st: Status (s = selling/available)
        * limit: Results per page (max 20)
        * page: Page number (starts from 1)
    """
    
    def __init__(self):
        super().__init__('chotot_api')
        self.base_url = 'https://gateway.chotot.com/v1/public/ad-listing'
        
        # Initialize address parser (NEW)
        self.address_parser = AddressParser()
        self.logger.info("[INIT] Address Parser enabled")
        
        # Initialize geocoder and validator (if available)
        if HAS_ADVANCED_FEATURES:
            self.geocoder = Geocoder()
            self.validator = RentalValidator()
            self.logger.info("[INIT] Geocoder & Validator enabled")
        else:
            self.geocoder = None
            self.validator = None
            self.logger.warning("[INIT] Geocoder & Validator disabled")
        
        # Area codes cho TP.HCM districts (discovered from API)
        # Sử dụng 'area' parameter trong API, không phải 'area_v2'
        self.area_codes = {
            # Priority districts (6 quận gần NTT)
            'Quận 1': 96,               # Gần cơ sở chính
            'Quận 4': 99,               # Cơ sở chính - 300A Nguyễn Tất Thành (estimated)
            'Quận 7': 102,              # Cơ sở Nguyễn Hữu Thọ
            'Quận 8': 103,              
            'Quận 10': 105,
            'Quận 12': 107,             # Cơ sở An Phú Đông
            'Quận Bình Tân': 108,
            'Quận Bình Thạnh': 109,     # Gần nhiều cơ sở
            'Quận Gò Vấp': 110,
            'Quận Phú Nhuận': 111,
            'Quận Tân Bình': 112,
            'Quận Tân Phú': 113,
            'Thủ Đức': 119,             # Cơ sở KCN Cao (new admin structure)
            'Huyện Nhà Bè': 118,
        }
        
        self.logger.info(f"Initialized Chotot API scraper with {len(self.area_codes)} districts")
    
    def scrape(self, district: str, max_pages: int = 3) -> List[Dict]:
        """
        Fetch dữ liệu từ Chotot API
        
        Args:
            district: Tên quận (VD: "Quận 4")
            max_pages: Số trang tối đa (mặc định 3)
            
        Returns:
            List các phòng trọ (dạng dict)
        """
        area_code = self.area_codes.get(district)
        
        if not area_code:
            self.logger.warning(f"No area code for {district}. Available: {list(self.area_codes.keys())}")
            return []
        
        self.logger.info(f"Scraping {district} (area code: {area_code})")
        
        results = []
        
        for page in range(1, max_pages + 1):
            params = {
                'cg': '1010',           # Category: Phòng trọ  
                'region': '13',         # TP.HCM (region code)
                'area': area_code,      # District-specific area code
                'limit': 20,            # Items per page
                'page': page,
            }
            
            try:
                self.logger.info(f"Fetching page {page}/{max_pages}")
                
                # Delay để tránh rate limit
                if page > 1:
                    time.sleep(2)
                
                response = self.session.get(self.base_url, params=params, timeout=30)
                response.raise_for_status()
                
                data = response.json()
                
                # Parse response
                ads = data.get('ads', [])
                total = data.get('total', 0)
                
                if not ads:
                    self.logger.info(f"No more ads on page {page}")
                    break
                
                self.logger.info(f"Found {len(ads)} ads on page {page} (total: {total})")
                
                # Parse từng ad
                for ad in ads:
                    try:
                        rental = self.parse_ad(ad)
                        if rental:
                            results.append(rental)
                    except Exception as e:
                        self.logger.error(f"Error parsing ad: {e}")
                        continue
                
                # Stop nếu đã hết
                if len(ads) < params['limit']:
                    self.logger.info(f"Reached end of results")
                    break
                
            except Exception as e:
                self.logger.error(f"Error fetching page {page}: {e}")
                break
        
        # Validate rentals if validator available
        if self.validator and results:
            valid_rentals, invalid_rentals = self.validator.validate_batch(results)
            
            self.logger.info(
                f"Validation: {len(valid_rentals)} valid, "
                f"{len(invalid_rentals)} invalid from {len(results)} total"
            )
            
            # Log sample errors - invalid_rentals is list of (rental, errors) tuples
            for rental, errors in invalid_rentals[:3]:  # Max 3 examples
                title = rental.get('title', 'No title')[:40] if isinstance(rental, dict) else 'Unknown'
                self.logger.debug(f"Invalid: {title} - {len(errors)} errors: {errors[:2]}")
            
            results = valid_rentals
        
        self.logger.info(f"[SUCCESS] Scraped {len(results)} valid rentals from district")
        return results
    
    def parse_ad(self, ad: Dict) -> Optional[Dict]:
        """
        Parse 1 ad từ API response thành rental dict
        
        Args:
            ad: Ad object từ API
            
        Returns:
            Rental dict hoặc None nếu invalid
        """
        try:
            # Extract basic info
            list_id = ad.get('list_id', '')
            subject = ad.get('subject', '')
            
            if not list_id or not subject:
                self.logger.warning("Ad missing list_id or subject")
                return None
            
            # Price
            price = ad.get('price', 0)
            if isinstance(price, str):
                price = self.parse_price(price)
            
            # Area (size)
            area = ad.get('size', 0)
            if isinstance(area, str):
                area = self.parse_area(area)
            
            # Description - GET EARLY để dùng trong address parser
            body = ad.get('body', '')
            
            # Address - ENHANCED với Address Parser
            # API Chotot structure:
            # - area_name: District (VD: "Quận 4")
            # - region_name: City (VD: "Tp Hồ Chí Minh")  
            # - ward_name: Ward (VD: "Phường 13")
            area_name = ad.get('area_name', '')  # This is the district!
            region_name = ad.get('region_name', '')  # This is the city
            ward_name = ad.get('ward_name', '')
            
            # Parse full address từ title + description (NEW!)
            parsed_address = self.address_parser.parse(
                title=subject,
                description=body,
                api_district=area_name,
                api_ward=ward_name
            )
            
            # Use parsed data với fallback to API data
            street = parsed_address.get('street')
            ward = parsed_address.get('ward') or ward_name  # Fallback to API ward
            district = parsed_address.get('district') or area_name  # Fallback to API district
            full_address = parsed_address.get('full_address') or area_name  # Fallback to district only
            
            # Log nếu extract được street
            if street:
                self.logger.debug(f"✓ Extracted street: {street}")
            else:
                self.logger.debug(f"⚠ No street found in title/description")
            
            # Amenities (extract từ description)
            amenities = self.extract_amenities(body)
            
            # Images
            images = ad.get('images', [])
            image_urls = []
            if isinstance(images, list):
                for img in images[:5]:  # Max 5 images
                    if isinstance(img, dict):
                        image_urls.append(img.get('url', ''))
                    elif isinstance(img, str):
                        image_urls.append(img)
            
            # Contact info - QUAN TRỌNG!
            # Chotot API có thể trả về phone hoặc account_phone
            phone = ad.get('phone', '') or ad.get('account_phone', '') or ad.get('contact_phone', '')
            
            # URLs
            source_url = f"https://www.chotot.com/{list_id}.htm"
            
            # Posted date
            posted_date = ad.get('date', '') or ad.get('list_time', '')
            
            # Coordinates từ API (priority)
            latitude = ad.get('latitude')
            longitude = ad.get('longitude')
            
            # Nếu không có coords từ API, thử geocode (nếu có geocoder)
            if (not latitude or not longitude) and self.geocoder and area_name and region_name:
                self.logger.debug(f"No coords from API, trying geocode: {area_name}")
                geocode_result = self.geocoder.geocode(area_name, region_name)
                
                if geocode_result and geocode_result.get('latitude'):
                    latitude = geocode_result['latitude']
                    longitude = geocode_result['longitude']
                    self.logger.debug(f"✓ Geocoded: ({latitude}, {longitude})")
            
            # Build rental dict
            rental = {
                'title': subject,
                'price': price,
                'area': area,
                'address': full_address,  # UPDATED - Full address từ parser
                'district': district,
                'ward': ward,  # UPDATED - Ward từ parser hoặc API
                'description': body[:500] if body else '',  # Limit 500 chars
                'amenities': amenities,
                'images': image_urls,
                
                # Coordinates
                'latitude': latitude,
                'longitude': longitude,
                
                # Contact - CHỈ lưu nếu API trả về
                'phone': phone if phone else None,
                'contact_url': source_url,
                
                # Source
                'source_site': 'chotot.com',
                'source_url': source_url,
                'data_source': 'scraped',  # từ API
                
                # Metadata
                'posted_date': posted_date,
                'scraped_at': 'NOW()',
            }
            
            # Log nếu có phone
            if phone:
                self.logger.debug(f"✓ Ad {list_id} has phone: {phone[:4]}****")
            else:
                self.logger.debug(f"⚠ Ad {list_id} no phone (will use contact_url)")
            
            return rental
            
        except Exception as e:
            self.logger.error(f"Error parsing ad: {e}")
            return None
    
    def get_available_districts(self) -> List[str]:
        """
        Lấy danh sách các quận có region code
        
        Returns:
            List tên quận
        """
        return list(self.region_codes.keys())
    
    def test_api(self, district: str = 'Quận 4', max_ads: int = 5) -> bool:
        """
        Test API với 1 quận
        
        Args:
            district: Tên quận (mặc định Quận 4)
            max_ads: Số ads tối đa để test (mặc định 5)
            
        Returns:
            True nếu API hoạt động
        """
        self.logger.info(f"Testing Chotot API with {district}")
        
        try:
            rentals = self.scrape(district, max_pages=1)
            
            if not rentals:
                self.logger.error("✗ No rentals found - API may have changed")
                return False
            
            # Print first few for inspection
            for i, rental in enumerate(rentals[:max_ads], 1):
                self.logger.info(f"\n--- Rental {i}/{len(rentals)} ---")
                self.logger.info(f"Title: {rental['title'][:60]}...")
                self.logger.info(f"Price: {rental['price']:,.0f} VNĐ")
                self.logger.info(f"Area: {rental['area']} m²")
                self.logger.info(f"Address: {rental['address']}")
                self.logger.info(f"District: {rental['district']}")
                self.logger.info(f"Ward: {rental['ward']}")
                self.logger.info(f"Phone: {'✓ YES' if rental.get('phone') else '✗ NO'}")
                self.logger.info(f"Images: {len(rental.get('images', []))}")
                self.logger.info(f"Amenities: {', '.join(rental.get('amenities', [])[:3])}...")
                self.logger.info(f"URL: {rental['source_url']}")
            
            self.logger.info(f"\n✓ API test successful! Found {len(rentals)} rentals")
            return True
            
        except Exception as e:
            self.logger.error(f"✗ API test failed: {e}")
            return False
