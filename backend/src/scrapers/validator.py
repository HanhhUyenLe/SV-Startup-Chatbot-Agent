"""
Validator Module - Data Quality Validation
Validates rental data before database insertion
"""

import re
import logging
from typing import Dict, List, Optional, Tuple
from datetime import datetime


class RentalValidator:
    """
    Validate rental data quality
    
    Checks:
    - Price range (1M - 50M VNĐ reasonable for student rentals)
    - Area size (10 - 200 m² reasonable)
    - District validity (must be in HCM)
    - Required fields presence
    - Data format correctness
    - Duplicate detection
    """
    
    # Valid HCM districts
    VALID_DISTRICTS = {
        'Quận 1', 'Quận 2', 'Quận 3', 'Quận 4', 'Quận 5', 'Quận 6',
        'Quận 7', 'Quận 8', 'Quận 9', 'Quận 10', 'Quận 11', 'Quận 12',
        'Quận Bình Tân', 'Quận Bình Thạnh', 'Quận Gò Vấp',
        'Quận Phú Nhuận', 'Quận Tân Bình', 'Quận Tân Phú',
        'Thủ Đức', 'Thành phố Thủ Đức',  # New admin structure
        'Huyện Bình Chánh', 'Huyện Cần Giờ', 'Huyện Củ Chi',
        'Huyện Hóc Môn', 'Huyện Nhà Bè'
    }
    
    # Price limits (VNĐ)
    MIN_PRICE = 500_000       # 500K minimum (very cheap room)
    MAX_PRICE = 50_000_000    # 50M maximum (luxury apartment)
    
    # Area limits (m²)
    MIN_AREA = 8              # 8m² minimum (very small room)
    MAX_AREA = 200            # 200m² maximum (large apartment)
    
    # Coordinate bounds for HCM
    HCM_LAT_MIN = 10.3
    HCM_LAT_MAX = 11.2
    HCM_LNG_MIN = 106.3
    HCM_LNG_MAX = 107.0
    
    def __init__(self):
        self.logger = logging.getLogger(__name__)
        
        # Track seen URLs for duplicate detection
        self.seen_urls = set()
    
    def validate(self, rental: Dict) -> Tuple[bool, List[str]]:
        """
        Validate a rental listing
        
        Args:
            rental: Rental dictionary with all fields
            
        Returns:
            (is_valid: bool, errors: List[str])
        """
        errors = []
        
        # 1. Check required fields
        required_fields = ['title', 'price', 'area', 'district', 'source_url']
        for field in required_fields:
            if field not in rental or rental[field] is None:
                errors.append(f"Missing required field: {field}")
        
        if errors:
            return False, errors
        
        # 2. Validate price
        price_valid, price_errors = self._validate_price(rental['price'])
        errors.extend(price_errors)
        
        # 3. Validate area
        area_valid, area_errors = self._validate_area(rental['area'])
        errors.extend(area_errors)
        
        # 4. Validate district
        district_valid, district_errors = self._validate_district(rental.get('district', ''))
        errors.extend(district_errors)
        
        # 5. Validate title
        title_valid, title_errors = self._validate_title(rental.get('title', ''))
        errors.extend(title_errors)
        
        # 6. Validate coordinates (if present)
        if 'latitude' in rental and 'longitude' in rental:
            coords_valid, coords_errors = self._validate_coordinates(
                rental['latitude'], 
                rental['longitude']
            )
            errors.extend(coords_errors)
        
        # 7. Validate phone (if present)
        if rental.get('phone'):
            phone_valid, phone_errors = self._validate_phone(rental['phone'])
            errors.extend(phone_errors)
        
        # 8. Validate images (if present)
        if 'images' in rental:
            images_valid, images_errors = self._validate_images(rental['images'])
            errors.extend(images_errors)
        
        # 9. Check for duplicates
        if rental['source_url'] in self.seen_urls:
            errors.append(f"Duplicate source_url: {rental['source_url']}")
        
        is_valid = len(errors) == 0
        
        if is_valid:
            # Mark URL as seen
            self.seen_urls.add(rental['source_url'])
            self.logger.debug(f"[VALID] Price: {rental.get('price', 0):,.0f} VND")
        else:
            # Use ASCII only to avoid Windows encoding issues
            error_msg = errors[0] if errors else 'Unknown'
            # Remove Vietnamese characters from error message
            error_msg = error_msg.replace('VNĐ', 'VND').replace('Đ', 'D')
            self.logger.warning(f"[INVALID] {len(errors)} errors: {error_msg}")
        
        return is_valid, errors
    
    def _validate_price(self, price) -> Tuple[bool, List[str]]:
        """Validate price range"""
        errors = []
        
        # Check type
        if not isinstance(price, (int, float)):
            errors.append(f"Price must be numeric, got {type(price)}")
            return False, errors
        
        # Check range
        if price < self.MIN_PRICE:
            errors.append(f"Price too low: {price:,.0f} VNĐ (min: {self.MIN_PRICE:,.0f})")
        
        if price > self.MAX_PRICE:
            errors.append(f"Price too high: {price:,.0f} VNĐ (max: {self.MAX_PRICE:,.0f})")
        
        # Warn if suspiciously cheap
        if price < 1_000_000:
            self.logger.debug(f"⚠️ Low price: {price:,.0f} VNĐ")
        
        return len(errors) == 0, errors
    
    def _validate_area(self, area) -> Tuple[bool, List[str]]:
        """Validate area size"""
        errors = []
        
        # Check type
        if not isinstance(area, (int, float)):
            errors.append(f"Area must be numeric, got {type(area)}")
            return False, errors
        
        # Check range
        if area < self.MIN_AREA:
            errors.append(f"Area too small: {area} m² (min: {self.MIN_AREA})")
        
        if area > self.MAX_AREA:
            errors.append(f"Area too large: {area} m² (max: {self.MAX_AREA})")
        
        # Warn if suspiciously small
        if area < 15:
            self.logger.debug(f"⚠️ Small area: {area} m²")
        
        return len(errors) == 0, errors
    
    def _validate_district(self, district: str) -> Tuple[bool, List[str]]:
        """Validate district name"""
        errors = []
        
        if not district:
            errors.append("District is empty")
            return False, errors
        
        # Normalize district name
        district_normalized = district.strip()
        
        # Check if valid
        if district_normalized not in self.VALID_DISTRICTS:
            # Try fuzzy match
            for valid_district in self.VALID_DISTRICTS:
                if valid_district.lower() in district_normalized.lower():
                    self.logger.debug(f"⚠️ District fuzzy match: '{district}' → '{valid_district}'")
                    return True, []
            
            errors.append(f"Invalid district: '{district}' (not in HCM)")
        
        return len(errors) == 0, errors
    
    def _validate_title(self, title: str) -> Tuple[bool, List[str]]:
        """Validate title"""
        errors = []
        
        if not title or not title.strip():
            errors.append("Title is empty")
            return False, errors
        
        # Check length
        if len(title) < 10:
            errors.append(f"Title too short: {len(title)} chars (min: 10)")
        
        if len(title) > 500:
            errors.append(f"Title too long: {len(title)} chars (max: 500)")
        
        # Check if title is spam-like (all caps, excessive punctuation)
        caps_ratio = sum(1 for c in title if c.isupper()) / max(len(title), 1)
        if caps_ratio > 0.7:
            self.logger.debug(f"⚠️ Mostly caps title: {title[:40]}")
        
        return len(errors) == 0, errors
    
    def _validate_coordinates(self, latitude: float, longitude: float) -> Tuple[bool, List[str]]:
        """Validate coordinates are within HCM bounds"""
        errors = []
        
        # Check types
        if not isinstance(latitude, (int, float)) or not isinstance(longitude, (int, float)):
            errors.append("Coordinates must be numeric")
            return False, errors
        
        # Check bounds
        if not (self.HCM_LAT_MIN <= latitude <= self.HCM_LAT_MAX):
            errors.append(f"Latitude {latitude} outside HCM bounds")
        
        if not (self.HCM_LNG_MIN <= longitude <= self.HCM_LNG_MAX):
            errors.append(f"Longitude {longitude} outside HCM bounds")
        
        return len(errors) == 0, errors
    
    def _validate_phone(self, phone: str) -> Tuple[bool, List[str]]:
        """Validate phone number format"""
        errors = []
        
        if not phone:
            return True, []  # Phone is optional
        
        # Remove spaces and special chars
        phone_clean = re.sub(r'[\s\-\(\)\.]', '', phone)
        
        # Check if only digits (and optionally +)
        if not re.match(r'^\+?\d+$', phone_clean):
            errors.append(f"Invalid phone format: {phone}")
            return False, errors
        
        # Check length (Vietnam phone: 10-11 digits, international: 12-13)
        digits_only = re.sub(r'\D', '', phone_clean)
        if len(digits_only) < 9 or len(digits_only) > 13:
            errors.append(f"Invalid phone length: {len(digits_only)} digits")
        
        # Check Vietnam phone patterns
        if digits_only.startswith('0'):
            # Domestic: 0xxx xxx xxx (10 digits)
            if len(digits_only) != 10:
                self.logger.debug(f"⚠️ Unusual phone length: {phone}")
        elif phone_clean.startswith('+84'):
            # International: +84 xxx xxx xxx (12-13 chars)
            if len(digits_only) != 11:
                self.logger.debug(f"⚠️ Unusual international phone: {phone}")
        
        return len(errors) == 0, errors
    
    def _validate_images(self, images: List[str]) -> Tuple[bool, List[str]]:
        """Validate images list"""
        errors = []
        
        if not isinstance(images, list):
            errors.append(f"Images must be a list, got {type(images)}")
            return False, errors
        
        # Check if empty
        if len(images) == 0:
            self.logger.debug("⚠️ No images")
        
        # Check if too many
        if len(images) > 50:
            self.logger.debug(f"⚠️ Many images: {len(images)}")
        
        # Validate each URL
        for i, img_url in enumerate(images[:10]):  # Check first 10
            if not isinstance(img_url, str):
                errors.append(f"Image URL {i} is not a string")
                continue
            
            if not img_url.startswith(('http://', 'https://')):
                errors.append(f"Image URL {i} invalid: {img_url[:50]}")
        
        return len(errors) == 0, errors
    
    def validate_batch(self, rentals: List[Dict]) -> Tuple[List[Dict], List[Dict]]:
        """
        Validate a batch of rentals
        
        Args:
            rentals: List of rental dicts
            
        Returns:
            (valid_rentals, invalid_rentals_with_errors)
        """
        valid = []
        invalid = []
        
        self.logger.info(f"Validating {len(rentals)} rentals...")
        
        for rental in rentals:
            is_valid, errors = self.validate(rental)
            
            if is_valid:
                valid.append(rental)
            else:
                invalid.append({
                    'rental': rental,
                    'errors': errors
                })
        
        # Use ASCII only for summary
        self.logger.info(f"Validation complete: {len(valid)} valid, {len(invalid)} invalid (from {len(rentals)} total)")
        
        return valid, invalid
    
    def get_stats(self) -> Dict:
        """Get validation statistics"""
        return {
            'seen_urls_count': len(self.seen_urls),
            'valid_districts': len(self.VALID_DISTRICTS),
            'price_range': f"{self.MIN_PRICE:,.0f} - {self.MAX_PRICE:,.0f} VNĐ",
            'area_range': f"{self.MIN_AREA} - {self.MAX_AREA} m²"
        }
    
    def reset(self):
        """Reset duplicate tracking"""
        self.seen_urls.clear()
        self.logger.info("✓ Reset validator state")


# Test function
if __name__ == '__main__':
    import sys
    
    # Setup logging
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s [%(levelname)s] %(name)s: %(message)s',
        datefmt='%Y-%m-%d %H:%M:%S'
    )
    
    validator = RentalValidator()
    
    print("\n" + "="*60)
    print("VALIDATOR TEST")
    print("="*60)
    
    # Test cases
    test_rentals = [
        # Valid rental
        {
            'title': 'Phòng trọ mới xây Quận 4 gần NTT',
            'price': 3_500_000,
            'area': 25,
            'district': 'Quận 4',
            'ward': 'Phường 5',
            'address': '300A Nguyễn Tất Thành',
            'phone': '0901234567',
            'images': ['https://example.com/img1.jpg', 'https://example.com/img2.jpg'],
            'latitude': 10.7623,
            'longitude': 106.6822,
            'source_url': 'https://chotot.com/test1',
            'description': 'Phòng đẹp, mới, giá tốt'
        },
        # Price too low
        {
            'title': 'Phòng rẻ',
            'price': 200_000,
            'area': 20,
            'district': 'Quận 1',
            'source_url': 'https://chotot.com/test2'
        },
        # Area too large
        {
            'title': 'Nhà rộng',
            'price': 10_000_000,
            'area': 250,
            'district': 'Quận 7',
            'source_url': 'https://chotot.com/test3'
        },
        # Invalid district
        {
            'title': 'Phòng Hà Nội',
            'price': 5_000_000,
            'area': 30,
            'district': 'Ba Đình',
            'source_url': 'https://chotot.com/test4'
        },
        # Missing required field
        {
            'title': 'Phòng thiếu thông tin',
            'area': 25,
            'district': 'Quận 12',
            'source_url': 'https://chotot.com/test5'
        },
        # Duplicate URL (same as first)
        {
            'title': 'Phòng trùng',
            'price': 4_000_000,
            'area': 30,
            'district': 'Quận 4',
            'source_url': 'https://chotot.com/test1'  # Duplicate!
        }
    ]
    
    print(f"\n📋 Testing {len(test_rentals)} rentals...\n")
    
    for i, rental in enumerate(test_rentals, 1):
        print(f"--- Test {i}/{len(test_rentals)} ---")
        print(f"Title: {rental.get('title', 'N/A')}")
        
        is_valid, errors = validator.validate(rental)
        
        if is_valid:
            print(f"✓ VALID")
        else:
            print(f"✗ INVALID - {len(errors)} error(s):")
            for error in errors:
                print(f"  - {error}")
        
        print()
    
    # Batch validation
    print("\n--- Batch Validation ---")
    valid, invalid = validator.validate_batch(test_rentals)
    print(f"Valid: {len(valid)}")
    print(f"Invalid: {len(invalid)}")
    
    # Stats
    print("\n--- Validator Statistics ---")
    stats = validator.get_stats()
    for key, value in stats.items():
        print(f"{key}: {value}")
    
    print("\n" + "="*60)
    print("✅ Validator test complete!")
    print("="*60)
