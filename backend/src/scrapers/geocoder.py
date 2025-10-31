"""
Geocoder Module - Google Maps API Integration
Converts addresses to coordinates and validates locations
"""

import os
import time
import logging
from typing import Dict, Tuple, Optional
import requests
from dotenv import load_dotenv

load_dotenv()


class Geocoder:
    """
    Geocode addresses using Google Maps Geocoding API
    
    Features:
    - Address → Lat/Lng conversion
    - Reverse geocoding (Lat/Lng → Address)
    - Address validation
    - Rate limiting (50 requests/second limit)
    - Caching to reduce API calls
    """
    
    def __init__(self):
        self.api_key = os.getenv('GOOGLE_MAPS_API_KEY')
        self.base_url = 'https://maps.googleapis.com/maps/api/geocode/json'
        self.logger = logging.getLogger(__name__)
        
        # Cache to reduce API calls
        self.cache = {}
        
        # Rate limiting
        self.last_request_time = 0
        self.min_request_interval = 0.02  # 50 req/sec = 0.02s interval
        
        if not self.api_key:
            self.logger.warning("[WARNING] GOOGLE_MAPS_API_KEY not found in .env")
            self.logger.warning("Geocoding will be disabled. Add API key to enable.")
    
    def _rate_limit(self):
        """Enforce rate limiting between API requests"""
        now = time.time()
        elapsed = now - self.last_request_time
        
        if elapsed < self.min_request_interval:
            sleep_time = self.min_request_interval - elapsed
            time.sleep(sleep_time)
        
        self.last_request_time = time.time()
    
    def geocode(self, address: str, district: str = None) -> Optional[Dict]:
        """
        Convert address to coordinates
        
        Args:
            address: Street address or location name
            district: District name for better accuracy (e.g., "Quận 4")
            
        Returns:
            {
                'latitude': float,
                'longitude': float,
                'formatted_address': str,
                'place_id': str,
                'accuracy': str  # 'ROOFTOP', 'RANGE_INTERPOLATED', 'GEOMETRIC_CENTER', 'APPROXIMATE'
            }
            or None if geocoding failed
        """
        if not self.api_key:
            self.logger.debug("Geocoding disabled (no API key)")
            return None
        
        # Build full address
        full_address = address
        if district:
            full_address = f"{address}, {district}, TP. Hồ Chí Minh, Vietnam"
        else:
            full_address = f"{address}, TP. Hồ Chí Minh, Vietnam"
        
        # Check cache
        cache_key = full_address.lower().strip()
        if cache_key in self.cache:
            self.logger.debug(f"✓ Cache hit: {address[:40]}...")
            return self.cache[cache_key]
        
        # Rate limit
        self._rate_limit()
        
        # Make API request
        try:
            params = {
                'address': full_address,
                'key': self.api_key,
                'region': 'vn',  # Prefer Vietnam results
                'language': 'vi'  # Vietnamese language
            }
            
            self.logger.debug(f"Geocoding: {address[:50]}...")
            response = requests.get(self.base_url, params=params, timeout=10)
            response.raise_for_status()
            
            data = response.json()
            
            if data['status'] != 'OK':
                self.logger.warning(f"Geocoding failed: {data['status']} - {address[:40]}")
                return None
            
            if not data.get('results'):
                self.logger.warning(f"No results for: {address[:40]}")
                return None
            
            # Get first result (most relevant)
            result = data['results'][0]
            location = result['geometry']['location']
            
            geocoded = {
                'latitude': location['lat'],
                'longitude': location['lng'],
                'formatted_address': result['formatted_address'],
                'place_id': result.get('place_id'),
                'accuracy': result['geometry'].get('location_type', 'UNKNOWN')
            }
            
            # Cache result
            self.cache[cache_key] = geocoded
            
            self.logger.info(f"✓ Geocoded: {address[:40]} → ({location['lat']:.5f}, {location['lng']:.5f})")
            
            return geocoded
            
        except requests.RequestException as e:
            self.logger.error(f"Geocoding API error: {e}")
            return None
        except Exception as e:
            self.logger.error(f"Geocoding error: {e}")
            return None
    
    def reverse_geocode(self, latitude: float, longitude: float) -> Optional[Dict]:
        """
        Convert coordinates to address
        
        Args:
            latitude: Latitude
            longitude: Longitude
            
        Returns:
            {
                'formatted_address': str,
                'district': str,
                'ward': str,
                'street': str,
                'place_id': str
            }
            or None if failed
        """
        if not self.api_key:
            return None
        
        # Check cache
        cache_key = f"{latitude:.6f},{longitude:.6f}"
        if cache_key in self.cache:
            self.logger.debug(f"✓ Cache hit: ({latitude}, {longitude})")
            return self.cache[cache_key]
        
        # Rate limit
        self._rate_limit()
        
        try:
            params = {
                'latlng': f"{latitude},{longitude}",
                'key': self.api_key,
                'language': 'vi'
            }
            
            response = requests.get(self.base_url, params=params, timeout=10)
            response.raise_for_status()
            
            data = response.json()
            
            if data['status'] != 'OK' or not data.get('results'):
                return None
            
            result = data['results'][0]
            
            # Extract components
            components = result.get('address_components', [])
            district = None
            ward = None
            street = None
            
            for component in components:
                types = component.get('types', [])
                if 'administrative_area_level_2' in types:
                    district = component['long_name']
                elif 'administrative_area_level_3' in types or 'sublocality_level_1' in types:
                    ward = component['long_name']
                elif 'route' in types:
                    street = component['long_name']
            
            reverse_geocoded = {
                'formatted_address': result['formatted_address'],
                'district': district,
                'ward': ward,
                'street': street,
                'place_id': result.get('place_id')
            }
            
            # Cache result
            self.cache[cache_key] = reverse_geocoded
            
            self.logger.info(f"✓ Reverse geocoded: ({latitude}, {longitude}) → {district or 'Unknown'}")
            
            return reverse_geocoded
            
        except Exception as e:
            self.logger.error(f"Reverse geocoding error: {e}")
            return None
    
    def validate_coordinates(self, latitude: float, longitude: float) -> bool:
        """
        Validate if coordinates are within Ho Chi Minh City bounds
        
        Args:
            latitude: Latitude to check
            longitude: Longitude to check
            
        Returns:
            True if within HCM bounds, False otherwise
        """
        # HCM City approximate bounds
        HCM_LAT_MIN = 10.3
        HCM_LAT_MAX = 11.2
        HCM_LNG_MIN = 106.3
        HCM_LNG_MAX = 107.0
        
        if not (HCM_LAT_MIN <= latitude <= HCM_LAT_MAX):
            self.logger.debug(f"Latitude {latitude} outside HCM bounds")
            return False
        
        if not (HCM_LNG_MIN <= longitude <= HCM_LNG_MAX):
            self.logger.debug(f"Longitude {longitude} outside HCM bounds")
            return False
        
        return True
    
    def calculate_distance(self, lat1: float, lng1: float, lat2: float, lng2: float) -> float:
        """
        Calculate distance between two coordinates using Haversine formula
        
        Args:
            lat1, lng1: First coordinate
            lat2, lng2: Second coordinate
            
        Returns:
            Distance in kilometers
        """
        import math
        
        # Earth radius in km
        R = 6371
        
        # Convert to radians
        lat1_rad = math.radians(lat1)
        lat2_rad = math.radians(lat2)
        dlat = math.radians(lat2 - lat1)
        dlng = math.radians(lng2 - lng1)
        
        # Haversine formula
        a = (math.sin(dlat / 2) ** 2 +
             math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(dlng / 2) ** 2)
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        distance = R * c
        
        return distance
    
    def get_cache_stats(self) -> Dict:
        """Get cache statistics"""
        return {
            'cache_size': len(self.cache),
            'cache_keys': list(self.cache.keys())[:5]  # Show first 5 for preview
        }
    
    def clear_cache(self):
        """Clear the geocoding cache"""
        cache_size = len(self.cache)
        self.cache = {}
        self.logger.info(f"✓ Cleared cache ({cache_size} entries)")


# Test function
if __name__ == '__main__':
    import sys
    
    # Setup logging
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s [%(levelname)s] %(name)s: %(message)s',
        datefmt='%Y-%m-%d %H:%M:%S'
    )
    
    geocoder = Geocoder()
    
    print("\n" + "="*60)
    print("GEOCODER TEST")
    print("="*60)
    
    # Test addresses near NTT campuses
    test_addresses = [
        ("300A Nguyễn Tất Thành", "Quận 4"),           # Cơ sở chính
        ("702 Nguyễn Văn Linh", "Quận 7"),             # Cơ sở Q7
        ("Đường số 1, KCN Cao", "Thủ Đức"),            # Cơ sở KCN Cao
        ("Quốc lộ 1A, An Phú Đông", "Quận 12"),        # Cơ sở Q12
        ("Lê Duẩn", "Quận 1"),                         # Central area
    ]
    
    print(f"\n📍 Testing {len(test_addresses)} addresses...\n")
    
    for i, (address, district) in enumerate(test_addresses, 1):
        print(f"--- Test {i}/{len(test_addresses)} ---")
        print(f"Address: {address}, {district}")
        
        result = geocoder.geocode(address, district)
        
        if result:
            print(f"✓ SUCCESS")
            print(f"  Coordinates: ({result['latitude']:.6f}, {result['longitude']:.6f})")
            print(f"  Formatted: {result['formatted_address'][:60]}...")
            print(f"  Accuracy: {result['accuracy']}")
            
            # Validate coordinates
            is_valid = geocoder.validate_coordinates(result['latitude'], result['longitude'])
            print(f"  In HCM bounds: {'✓ YES' if is_valid else '✗ NO'}")
        else:
            print(f"✗ FAILED")
        
        print()
    
    # Test reverse geocoding
    print("\n--- Reverse Geocoding Test ---")
    test_lat, test_lng = 10.7623, 106.6822  # Approximate Q4 location
    print(f"Coordinates: ({test_lat}, {test_lng})")
    
    reverse_result = geocoder.reverse_geocode(test_lat, test_lng)
    if reverse_result:
        print(f"✓ SUCCESS")
        print(f"  District: {reverse_result.get('district', 'N/A')}")
        print(f"  Ward: {reverse_result.get('ward', 'N/A')}")
        print(f"  Street: {reverse_result.get('street', 'N/A')}")
    else:
        print(f"✗ FAILED")
    
    # Cache stats
    print("\n--- Cache Statistics ---")
    stats = geocoder.get_cache_stats()
    print(f"Cache size: {stats['cache_size']} entries")
    
    print("\n" + "="*60)
    print("✅ Geocoder test complete!")
    print("="*60)
