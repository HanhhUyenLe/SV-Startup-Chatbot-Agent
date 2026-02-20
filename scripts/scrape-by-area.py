#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Scrape rentals by area_id to bypass pagination issue
Scrape từng quận riêng lẻ để lấy tất cả data
"""

import requests
import json
import mysql.connector
import time
from datetime import datetime

API_BASE = 'https://gateway.chotot.com/v1/public/ad-listing'

# Load area IDs
with open('hcm_area_ids.json', 'r', encoding='utf-8') as f:
    AREA_IDS = json.load(f)

def scrape_by_area():
    """Scrape 20 ads for each area_id"""
    
    print("\n" + "=" * 80)
    print("🎯 SCRAPE BY AREA - BYPASS PAGINATION ISSUE")
    print("=" * 80)
    print(f"   Strategy: Scrape 20 ads × {len(AREA_IDS)} areas = {20*len(AREA_IDS)} ads max")
    print(f"   Areas: {len(AREA_IDS)}/24 quận/huyện")
    print("=" * 80)
    
    all_rentals = []
    district_counts = {}
    
    for area_id, area_name in sorted(AREA_IDS.items(), key=lambda x: int(x[0])):
        print(f"\n📍 Scraping {area_name} (area_id={area_id})...")
        
        params = {
            'region': '13',
            'q': 'phòng trọ',
            'area': area_id,
            'limit': 20
        }
        
        try:
            response = requests.get(API_BASE, params=params, timeout=10)
            data = response.json()
            
            ads = data.get('ads', [])
            total_available = data.get('total', 0)
            
            print(f"   Total available: {total_available}")
            print(f"   Fetched: {len(ads)} ads")
            
            # Parse each ad
            for ad in ads:
                try:
                    # Extract data
                    ad_id = ad.get('ad_id', ad.get('list_id'))
                    title = ad.get('subject', '')
                    
                    # Price
                    price = ad.get('price', 0)
                    if isinstance(price, str):
                        price = float(price.replace(',', ''))
                    
                    # Area
                    area = ad.get('size', 0)
                    if isinstance(area, str):
                        area = float(area.replace(',', ''))
                    
                    # Address
                    ward_name = ad.get('ward_name', '')
                    area_name_ad = ad.get('area_name', area_name)
                    full_address = f"{ward_name}, {area_name_ad}" if ward_name else area_name_ad
                    
                    # Location
                    latitude = ad.get('lat')
                    longitude = ad.get('lon')
                    
                    # Phone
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
                    
                    # Listing URL
                    list_id = ad.get('list_id', ad_id)
                    source_url = f"https://www.chotot.com/{list_id}.htm"
                    
                    # Create rental object
                    rental = {
                        'title': title,
                        'price': price,
                        'area': area,
                        'address': full_address,
                        'district': area_name,  # Use confirmed area_name
                        'ward': ward_name,
                        'phone': phone,
                        'latitude': latitude,
                        'longitude': longitude,
                        'images': json.dumps(images, ensure_ascii=False) if images else None,
                        'source_url': source_url,
                        'data_source': 'scraped',  # Changed from 'chotot_api' to match ENUM
                        'scraped_at': datetime.now()
                    }
                    
                    all_rentals.append(rental)
                    district_counts[area_name] = district_counts.get(area_name, 0) + 1
                    
                except Exception as e:
                    print(f"   ❌ Error parsing ad: {e}")
                    continue
            
            print(f"   ✅ Parsed {len(ads)} ads")
            
            # Be nice to API
            time.sleep(2)
            
        except Exception as e:
            print(f"   ❌ Error fetching {area_name}: {e}")
            continue
    
    # Summary
    print("\n" + "=" * 80)
    print("📊 SCRAPING SUMMARY")
    print("=" * 80)
    print(f"✅ Total rentals scraped: {len(all_rentals)}")
    print(f"✅ Districts covered: {len(district_counts)}/{len(AREA_IDS)}")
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
                    rental['source_url'],
                    rental['data_source'],
                    rental['scraped_at']
                ))
                
                # rowcount: 1=insert, 2=update, 0=no change
                if cursor.rowcount == 1:
                    saved += 1
                else:
                    skipped += 1
                
                # Show progress every 50 records
                if i % 50 == 0:
                    print(f"   Progress: {i}/{len(rentals)} (New: {saved}, Duplicates: {skipped})")
                
            except Exception as e:
                error_msg = f"Row {i}: {str(e)[:100]}"
                errors.append(error_msg)
                if len(errors) <= 5:
                    print(f"❌ {error_msg}")
                skipped += 1
        
        conn.commit()
        cursor.close()
        conn.close()
        
        print(f"\n✅ Saved: {saved} NEW rentals")
        print(f"⚠️  Skipped: {skipped} duplicates/updates")
        print(f"📊 Total processed: {len(rentals)}")
        
        if errors:
            print(f"\n❌ Errors: {len(errors)} total")
    
    except Exception as e:
        print(f"❌ Database error: {e}")

if __name__ == '__main__':
    rentals = scrape_by_area()
    
    print(f"\n✅ DONE! Scraped {len(rentals)} unique rentals")
