#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
COMPLETE RENTAL SCRAPER - Chotot API
Scrape phòng trọ TP.HCM và lưu vào MySQL
"""

import requests
import time
import mysql.connector
from datetime import datetime
import json
import re
from typing import Dict, List, Optional, Tuple

class RentalScraper:
    """Scraper phòng trọ từ Chotot API"""
    
    def __init__(self, db_config: Dict[str, str]):
        """
        Initialize scraper
        
        Args:
            db_config: MySQL connection config
                {
                    'host': 'localhost',
                    'database': 'ntt_student_support',
                    'user': 'root',
                    'password': ''
                }
        """
        self.db_config = db_config
        self.api_url = "https://gateway.chotot.com/v1/public/ad-listing"
        
        # District mapping (Chotot → Standard)
        self.district_mapping = {
            'Quận 1': 'Quận 1',
            'Quận 2': 'Quận 2', 
            'Quận 3': 'Quận 3',
            'Quận 4': 'Quận 4',
            'Quận 5': 'Quận 5',
            'Quận 6': 'Quận 6',
            'Quận 7': 'Quận 7',
            'Quận 8': 'Quận 8',
            'Quận 9': 'Quận 9',
            'Quận 10': 'Quận 10',
            'Quận 11': 'Quận 11',
            'Quận 12': 'Quận 12',
            'Bình Tân': 'Bình Tân',
            'Bình Thạnh': 'Bình Thạnh',
            'Gò Vấp': 'Gò Vấp',
            'Phú Nhuận': 'Phú Nhuận',
            'Tân Bình': 'Tân Bình',
            'Tân Phú': 'Tân Phú',
            'Thủ Đức': 'Thủ Đức',
        }
    
    def scrape_hcm_rentals(self, max_pages: int = 10, delay: float = 2.0) -> List[Dict]:
        """
        Scrape phòng trọ toàn TP.HCM
        
        Args:
            max_pages: Số trang tối đa (1 page = 20 ads)
            delay: Delay giữa các request (seconds)
            
        Returns:
            List of rental dicts
        """
        print("=" * 80)
        print("🚀 SCRAPING CHOTOT - TP.HCM RENTALS")
        print("=" * 80)
        print(f"Max pages: {max_pages} (up to {max_pages * 20} ads)")
        print()
        
        all_rentals = []
        district_counts = {}
        
        for page in range(1, max_pages + 1):
            print(f"\n{'='*60}")
            print(f"📄 PAGE {page}/{max_pages}")
            print(f"{'='*60}")
            
            # Request params
            params = {
                'region': '13',      # TP.HCM
                'q': 'phòng trọ',
                'limit': 20,
                'page': page,
                'st': 's,k'          # Sort: available, newest
            }
            
            try:
                # Delay before request (except first page)
                if page > 1:
                    print(f"⏳ Waiting {delay}s...")
                    time.sleep(delay)
                
                # Make request
                response = requests.get(self.api_url, params=params, timeout=30)
                
                if response.status_code != 200:
                    print(f"❌ HTTP {response.status_code}")
                    break
                
                data = response.json()
                ads = data.get('ads', [])
                total = data.get('total', 0)
                
                print(f"✅ Fetched {len(ads)} ads (Total available: {total})")
                
                if not ads:
                    print("⚠️  No more ads")
                    break
                
                # Parse each ad
                for i, ad in enumerate(ads, 1):
                    rental = self._parse_ad(ad, page, i)
                    
                    if rental:
                        all_rentals.append(rental)
                        
                        # Count by district
                        district = rental['district']
                        district_counts[district] = district_counts.get(district, 0) + 1
                        
                        print(f"  [{i:2d}] {rental['title'][:50]:<50} | {rental['price']:>8,.0f}đ | {rental['district']:<15} | {rental['area']:>4}m²")
                
                print(f"\n📊 Page {page} Summary: {len(ads)} ads parsed")
                
            except requests.exceptions.RequestException as e:
                print(f"❌ Request error: {e}")
                break
            except Exception as e:
                print(f"❌ Parse error: {e}")
                continue
        
        # Final summary
        print("\n" + "=" * 80)
        print("📊 SCRAPING SUMMARY")
        print("=" * 80)
        print(f"Total rentals: {len(all_rentals)}")
        print(f"\nBy district:")
        for district, count in sorted(district_counts.items(), key=lambda x: x[1], reverse=True):
            print(f"  {district:<20}: {count:>3} ads")
        
        return all_rentals
    
    def _parse_ad(self, ad: Dict, page: int, index: int) -> Optional[Dict]:
        """Parse single ad to rental dict"""
        try:
            # Basic info
            ad_id = ad.get('ad_id', f'unknown_{page}_{index}')
            title = ad.get('subject', 'Untitled')
            price = ad.get('price', 0)
            area = ad.get('area', 0)
            
            # Location
            district_raw = ad.get('area_name', '')  # e.g., "Quận 12"
            ward = ad.get('ward_name', '')
            
            # Standardize district
            district = self._standardize_district(district_raw)
            if not district:
                district = 'Khác'
            
            # Address
            address_parts = []
            if ward:
                address_parts.append(ward)
            if district:
                address_parts.append(district)
            address_parts.append('TP.HCM')
            address = ', '.join(address_parts)
            
            # Contact
            phone = ad.get('phone', '')
            
            # Coordinates (if available)
            latitude = None
            longitude = None
            if 'lat' in ad and 'lng' in ad:
                latitude = ad.get('lat')
                longitude = ad.get('lng')
            
            # Images
            image_url = None
            images = ad.get('images', [])
            if images:
                image_url = images[0]
            
            # URL
            list_id = ad.get('list_id', ad_id)
            url = f"https://www.chotot.com/tp-ho-chi-minh/mua-ban-nha-dat/{list_id}"
            
            # Build rental dict
            rental = {
                'ad_id': str(ad_id),
                'title': title.strip(),
                'price': float(price),
                'area': float(area) if area else None,
                'district': district,
                'ward': ward.strip() if ward else None,
                'address': address,
                'street': None,  # Not available from API
                'latitude': latitude,
                'longitude': longitude,
                'phone': phone.strip() if phone else None,
                'description': None,  # Would need to scrape detail page
                'image_url': image_url,
                'url': url,
                'verified': False,  # Default
                'is_active': True,
                'scraped_at': datetime.now()
            }
            
            return rental
            
        except Exception as e:
            print(f"    ⚠️  Parse error for ad {index}: {e}")
            return None
    
    def _standardize_district(self, district_raw: str) -> Optional[str]:
        """Standardize district name"""
        if not district_raw:
            return None
        
        district_raw = district_raw.strip()
        
        # Direct mapping
        if district_raw in self.district_mapping:
            return self.district_mapping[district_raw]
        
        # Try fuzzy match
        for key, value in self.district_mapping.items():
            if key.lower() in district_raw.lower() or district_raw.lower() in key.lower():
                return value
        
        return district_raw  # Return as-is if no match
    
    def save_to_database(self, rentals: List[Dict]) -> Tuple[int, int]:
        """
        Save rentals to MySQL database
        
        Args:
            rentals: List of rental dicts
            
        Returns:
            (inserted_count, skipped_count)
        """
        if not rentals:
            print("⚠️  No rentals to save")
            return 0, 0
        
        print("\n" + "=" * 80)
        print("💾 SAVING TO DATABASE")
        print("=" * 80)
        
        conn = None
        inserted = 0
        skipped = 0
        
        try:
            # Connect to MySQL
            conn = mysql.connector.connect(**self.db_config)
            cursor = conn.cursor()
            
            print(f"✅ Connected to MySQL: {self.db_config['database']}")
            
            # Insert query - FIX: Use listing_id instead of ad_id, contact_phone instead of phone
            insert_query = """
                INSERT INTO rentals (
                    listing_id, title, price, area, district, address,
                    latitude, longitude, contact_phone, description, image_url, 
                    google_maps_url, status, source, scraped_at
                ) VALUES (
                    %s, %s, %s, %s, %s, %s,
                    %s, %s, %s, %s, %s,
                    %s, %s, %s, %s
                )
                ON DUPLICATE KEY UPDATE
                    title = VALUES(title),
                    price = VALUES(price),
                    area = VALUES(area),
                    district = VALUES(district),
                    address = VALUES(address),
                    latitude = VALUES(latitude),
                    longitude = VALUES(longitude),
                    contact_phone = VALUES(contact_phone),
                    image_url = VALUES(image_url),
                    google_maps_url = VALUES(google_maps_url),
                    status = VALUES(status),
                    scraped_at = VALUES(scraped_at),
                    updated_at = NOW()
            """
            
            # Insert each rental
            for rental in rentals:
                try:
                    # Build Google Maps URL if coordinates available
                    google_maps_url = None
                    if rental['latitude'] and rental['longitude']:
                        google_maps_url = f"https://www.google.com/maps?q={rental['latitude']},{rental['longitude']}"
                    
                    values = (
                        rental['ad_id'],           # listing_id
                        rental['title'],
                        rental['price'],
                        rental['area'],
                        rental['district'],
                        rental['address'],
                        rental['latitude'],
                        rental['longitude'],
                        rental['phone'],           # contact_phone
                        rental['description'],
                        rental['image_url'],
                        google_maps_url,
                        'available',               # status (default)
                        'chotot.vn',              # source
                        rental['scraped_at']
                    )
                    
                    cursor.execute(insert_query, values)
                    
                    if cursor.rowcount == 1:
                        inserted += 1
                        print(f"  ✅ Inserted: {rental['title'][:60]}")
                    else:
                        skipped += 1
                        print(f"  ⏭️  Updated: {rental['title'][:60]}")
                    
                except mysql.connector.Error as e:
                    print(f"  ❌ Error: {rental['title'][:60]} - {e}")
                    skipped += 1
            
            # Commit changes
            conn.commit()
            
            print(f"\n📊 Database Summary:")
            print(f"  Inserted: {inserted}")
            print(f"  Updated/Skipped: {skipped}")
            print(f"  Total: {len(rentals)}")
            
            return inserted, skipped
            
        except mysql.connector.Error as e:
            print(f"❌ Database error: {e}")
            if conn:
                conn.rollback()
            return 0, len(rentals)
            
        finally:
            if conn and conn.is_connected():
                cursor.close()
                conn.close()
                print("✅ MySQL connection closed")

def main():
    """Main scraper function"""
    
    # MySQL config
    db_config = {
        'host': 'localhost',
        'database': 'ntt_student_support',
        'user': 'root',
        'password': '',
        'charset': 'utf8mb4'
    }
    
    # Create scraper
    scraper = RentalScraper(db_config)
    
    # Scrape rentals
    print("🎯 Starting rental scraper...")
    print()
    
    try:
        # Scrape nhiều hơn để có đủ dữ liệu (20 pages = 400 ads)
        rentals = scraper.scrape_hcm_rentals(max_pages=20, delay=2.0)
        
        if not rentals:
            print("\n⚠️  No rentals scraped!")
            return
        
        # Save to database
        inserted, skipped = scraper.save_to_database(rentals)
        
        print("\n" + "=" * 80)
        print("✅ SCRAPING COMPLETED!")
        print("=" * 80)
        print(f"Total scraped: {len(rentals)}")
        print(f"Inserted: {inserted}")
        print(f"Updated/Skipped: {skipped}")
        
    except KeyboardInterrupt:
        print("\n\n⚠️  Scraping interrupted by user")
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == '__main__':
    main()
