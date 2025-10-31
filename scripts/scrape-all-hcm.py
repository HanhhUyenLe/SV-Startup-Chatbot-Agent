#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
SCRAPE TOÀN TP.HCM - Không filter quận
Sau đó phân loại theo district từ API response
"""

import sys
import os

# Add paths
current_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, current_dir)

import requests
import time
import mysql.connector
from datetime import datetime
import json

# Import address parser
backend_dir = os.path.join(current_dir, 'backend')
sys.path.insert(0, backend_dir)

try:
    from backend.src.scrapers.address_parser import AddressParser
    HAS_PARSER = True
except ImportError:
    HAS_PARSER = False
    print("⚠️  Address Parser not available")

def scrape_all_hcm(max_pages=10):
    """
    Scrape TẤT CẢ phòng trọ TP.HCM (không filter quận)
    
    Args:
        max_pages: Số trang tối đa (1 trang = 20 ads)
    """
    
    url = "https://gateway.chotot.com/v1/public/ad-listing"
    
    # Initialize parser if available
    parser = AddressParser() if HAS_PARSER else None
    
    print("=" * 80)
    print("🚀 SCRAPE TOÀN TP.HCM - TẤT CẢ CÁC QUẬN")
    print("=" * 80)
    print(f"Target: {max_pages} pages x 20 ads = {max_pages * 20} ads maximum")
    print()
    
    all_rentals = []
    district_counts = {}
    
    for page in range(1, max_pages + 1):
        print(f"\n{'='*80}")
        print(f"📄 PAGE {page}/{max_pages}")
        print(f"{'='*80}")
        
        params = {
            'region': '13',      # ✅ TP.HCM (must use 'region' not 'region_v2')
            'q': 'phòng trọ',    # ✅ Keyword search (5309 ads available)
            'limit': 20,
            'page': page,
            'st': 's,k'          # Sort: available, newest
        }
        
        try:
            if page > 1:
                print(f"⏳ Waiting 2 seconds...")
                time.sleep(2)
            
            response = requests.get(url, params=params, timeout=30)
            
            if response.status_code != 200:
                print(f"❌ HTTP {response.status_code}")
                break
            
            data = response.json()
            ads = data.get('ads', [])
            total = data.get('total', 0)
            
            print(f"✅ Fetched {len(ads)} ads (Total in DB: {total})")
            
            if len(ads) == 0:
                print(f"⚠️  No more ads")
                break
            
            # Parse each ad
            for i, ad in enumerate(ads, 1):
                try:
                    # Extract basic info
                    ad_id = ad.get('ad_id', f'unknown_{page}_{i}')
                    title = ad.get('subject', '')
                    price = ad.get('price', 0)
                    area = ad.get('area', 0)
                    
                    # Extract location
                    area_name = ad.get('area_name', '')  # This is district
                    ward_name = ad.get('ward_name', '')
                    
                    # Get description (body)
                    body = ad.get('body', '')
                    
                    # Parse address with AddressParser if available
                    if parser and HAS_PARSER:
                        parsed_address = parser.parse(
                            title=title,
                            description=body,
                            api_district=area_name,
                            api_ward=ward_name
                        )
                        
                        street = parsed_address.get('street')
                        ward = parsed_address.get('ward') or ward_name
                        district = parsed_address.get('district') or area_name
                        full_address = parsed_address.get('full_address') or area_name
                    else:
                        street = None
                        ward = ward_name
                        district = area_name
                        full_address = area_name
                    
                    # Phone number
                    phone = ad.get('phone', '')
                    
                    # Images
                    images_data = ad.get('images', [])
                    images = []
                    if isinstance(images_data, list):
                        for img in images_data:
                            if isinstance(img, dict):
                                img_url = img.get('url', '')
                                if img_url:
                                    images.append(img_url)
                    
                    # Coordinates
                    latitude = ad.get('lat')
                    longitude = ad.get('lon')
                    
                    # Listing URL
                    list_id = ad.get('list_id', ad_id)
                    listing_url = f"https://www.chotot.com/{list_id}.htm"
                    
                    # Create rental object
                    rental = {
                        'title': title,
                        'price': price,
                        'area': area,
                        'address': full_address,
                        'district': district,
                        'ward': ward,
                        'street': street,
                        'phone': phone,
                        'latitude': latitude,
                        'longitude': longitude,
                        'images': json.dumps(images) if images else None,
                        'source_url': listing_url,  # Changed from 'listing_url' to 'source_url'
                        'data_source': 'chotot_api',
                        'scraped_at': datetime.now()
                    }
                    
                    all_rentals.append(rental)
                    
                    # Count by district
                    district_counts[district] = district_counts.get(district, 0) + 1
                    
                    # Progress
                    if i % 5 == 0:
                        print(f"   [{i}/{len(ads)}] {district}: {title[:40]}...")
                
                except Exception as e:
                    print(f"❌ Error parsing ad {i}: {e}")
                    continue
            
            print(f"\n✅ Parsed {len(ads)} ads from page {page}")
            print(f"📊 Running total: {len(all_rentals)} rentals")
            
        except Exception as e:
            print(f"❌ Error on page {page}: {e}")
            break
    
    # Summary
    print("\n" + "=" * 80)
    print("📊 SCRAPING SUMMARY")
    print("=" * 80)
    print(f"✅ Total rentals scraped: {len(all_rentals)}")
    print(f"✅ Districts found: {len(district_counts)}")
    print()
    
    print("📍 DISTRICT BREAKDOWN:")
    for district, count in sorted(district_counts.items(), key=lambda x: x[1], reverse=True):
        print(f"   - {district}: {count} phòng")
    
    # Save to database
    if len(all_rentals) > 0:
        response = input(f"\n❓ Save {len(all_rentals)} rentals to database? (y/n): ").strip().lower()
        
        if response == 'y':
            save_to_database(all_rentals)
    
    return all_rentals

def save_to_database(rentals):
    """Save rentals to database"""
    
    print("\n" + "=" * 80)
    print("💾 SAVING TO DATABASE")
    print("=" * 80)
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            user='root',
            password='',
            database='ntt_student_support'
        )
        cursor = conn.cursor()
        
        insert_query = """
            INSERT INTO rentals (
                title, price, area, address, district, ward, 
                phone, latitude, longitude, images, source_url,
                data_source, scraped_at, is_active
            ) VALUES (
                %s, %s, %s, %s, %s, %s,
                %s, %s, %s, %s, %s,
                %s, %s, TRUE
            )
            ON DUPLICATE KEY UPDATE
                price = VALUES(price),
                address = VALUES(address),
                phone = VALUES(phone),
                scraped_at = VALUES(scraped_at)
        """
        
        saved = 0
        skipped = 0
        errors = []
        
        for i, rental in enumerate(rentals, 1):
            try:
                cursor.execute(insert_query, (
                    rental['title'],
                    rental['price'],
                    rental['area'],
                    rental['address'],
                    rental['district'],
                    rental['ward'],
                    rental['phone'],
                    rental['latitude'],
                    rental['longitude'],
                    rental['images'],
                    rental['source_url'],  # Changed from listing_url
                    rental['data_source'],
                    rental['scraped_at']
                ))
                
                # rowcount: 1=insert, 2=update, 0=no change
                if cursor.rowcount == 1:
                    saved += 1
                elif cursor.rowcount == 2:
                    skipped += 1  # Updated existing
                else:
                    skipped += 1  # No change
                
                # Show progress every 50 records
                if i % 50 == 0:
                    print(f"   Progress: {i}/{len(rentals)} (Saved: {saved}, Skipped: {skipped})")
                
            except Exception as e:
                error_msg = f"Row {i}: {str(e)[:100]}"
                errors.append(error_msg)
                if len(errors) <= 5:  # Show first 5 errors only
                    print(f"❌ {error_msg}")
                skipped += 1
        
        conn.commit()
        cursor.close()
        conn.close()
        
        print(f"✅ Saved: {saved} rentals (NEW inserts)")
        print(f"⚠️  Skipped: {skipped} rentals (duplicates or no-change updates)")
        print(f"📊 Total processed: {len(rentals)}")
        
        if errors:
            print(f"\n❌ Errors: {len(errors)} total")
            if len(errors) > 5:
                print(f"   (First 5 errors shown above, {len(errors)-5} more errors occurred)")
    
    except Exception as e:
        print(f"❌ Database error: {e}")

if __name__ == '__main__':
    # Test with 10 pages first to verify fix
    print("\n🧪 TEST MODE: Scrape 10 pages to verify database fix")
    print("   Expected: Should save ~200 NEW rentals (not duplicates)")
    print("   Current database: 39 rentals\n")
    
    confirm = input("Start test scraping (10 pages)? (y/n): ").strip().lower()
    
    if confirm == 'y':
        scrape_all_hcm(max_pages=10)  # Test with 10 pages first
    else:
        print("Cancelled.")
