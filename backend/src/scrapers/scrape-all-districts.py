#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
SCRAPE TẤT CẢ 24 QUẬN/HUYỆN TP.HCM
Nâng cấp để có data cho tất cả các quận/huyện
"""

import sys
import os
import time

# Add parent directories to path
current_dir = os.path.dirname(os.path.abspath(__file__))
backend_dir = os.path.dirname(os.path.dirname(current_dir))
root_dir = os.path.dirname(backend_dir)
sys.path.insert(0, root_dir)
sys.path.insert(0, backend_dir)

from backend.src.scrapers.chotot_api_scraper import ChototAPIScraper
import mysql.connector

def get_district_mapping():
    """
    Mapping từ tên quận/huyện sang Chotot region ID
    
    Chotot API regions:
    - 13000: TP.HCM (toàn thành phố)
    - 13xxx: Các quận/huyện cụ thể
    """
    return {
        # 12 Quận nội thành (đã có mapping)
        'Quận 1': 13001,
        'Quận 2': 13002,
        'Quận 3': 13003,
        'Quận 4': 13004,
        'Quận 5': 13005,
        'Quận 6': 13006,
        'Quận 7': 13007,
        'Quận 8': 13008,
        'Quận 9': 13009,
        'Quận 10': 13010,
        'Quận 11': 13011,
        'Quận 12': 13012,
        
        # 6 Quận mở rộng
        'Quận Bình Thạnh': 13013,
        'Quận Gò Vấp': 13014,
        'Quận Phú Nhuận': 13015,
        'Quận Tân Bình': 13016,
        'Quận Tân Phú': 13017,
        'Quận Bình Tân': 13018,
        
        # 1 Thành phố
        'Thủ Đức': 13019,
        
        # 5 Huyện ngoại thành
        'Huyện Bình Chánh': 13020,
        'Huyện Hóc Môn': 13021,
        'Huyện Củ Chi': 13022,
        'Huyện Nhà Bè': 13023,
        'Huyện Cần Giờ': 13024,
    }

def get_current_coverage():
    """Kiểm tra coverage hiện tại trong database"""
    try:
        conn = mysql.connector.connect(
            host='localhost',
            user='root',
            password='',
            database='ntt_student_support'
        )
        cursor = conn.cursor(dictionary=True)
        
        # Count by district
        cursor.execute("""
            SELECT district, COUNT(*) as count 
            FROM rentals 
            WHERE is_active = TRUE
            GROUP BY district
            ORDER BY count DESC
        """)
        
        results = cursor.fetchall()
        cursor.close()
        conn.close()
        
        coverage = {row['district']: row['count'] for row in results}
        return coverage
        
    except Exception as e:
        print(f"Error checking coverage: {e}")
        return {}

def scrape_district(scraper, district_name, region_id, limit=20):
    """
    Scrape phòng trọ cho 1 quận/huyện cụ thể
    
    Args:
        scraper: Instance của ChototAPIScraper
        district_name: Tên quận/huyện (e.g., "Quận 1", "Huyện Bình Chánh")
        region_id: Chotot region ID
        limit: Số lượng phòng tối đa cần scrape
    """
    print(f"\n{'='*80}")
    print(f"🔍 SCRAPING: {district_name} (Region ID: {region_id})")
    print(f"{'='*80}")
    
    try:
        # Scrape từ Chotot API
        rentals = scraper.scrape_rentals(
            category='1010',  # Phòng trọ
            region=str(region_id),
            limit=limit
        )
        
        print(f"✅ Fetched {len(rentals)} ads from API")
        
        if len(rentals) == 0:
            print(f"⚠️  No data for {district_name}")
            return 0
        
        # Save to database
        saved = scraper.save_to_database(rentals)
        print(f"✅ Saved {saved}/{len(rentals)} rentals to database")
        
        return saved
        
    except Exception as e:
        print(f"❌ Error scraping {district_name}: {e}")
        return 0

def main():
    """Main scraping function"""
    
    print("=" * 80)
    print("🚀 SCRAPE TẤT CẢ 24 QUẬN/HUYỆN TP.HCM")
    print("=" * 80)
    
    # Step 1: Check current coverage
    print("\n📊 CHECKING CURRENT COVERAGE...")
    current_coverage = get_current_coverage()
    
    print(f"\n✅ Found {len(current_coverage)} districts with data:")
    for district, count in current_coverage.items():
        print(f"   - {district}: {count} phòng")
    
    # Step 2: Get district mapping
    district_mapping = get_district_mapping()
    
    # Step 3: Identify districts needing data
    print(f"\n📋 DISTRICTS TO SCRAPE:")
    districts_to_scrape = []
    
    for district_name, region_id in district_mapping.items():
        current_count = current_coverage.get(district_name, 0)
        
        if current_count == 0:
            districts_to_scrape.append((district_name, region_id))
            print(f"   ❌ {district_name}: 0 phòng (NEEDS DATA)")
        elif current_count < 10:
            districts_to_scrape.append((district_name, region_id))
            print(f"   ⚠️  {district_name}: {current_count} phòng (NEEDS MORE)")
        else:
            print(f"   ✅ {district_name}: {current_count} phòng (OK)")
    
    print(f"\n📌 Total districts to scrape: {len(districts_to_scrape)}")
    
    if len(districts_to_scrape) == 0:
        print("\n🎉 All districts already have sufficient data!")
        return
    
    # Step 4: Confirm with user
    print(f"\n⚠️  WARNING:")
    print(f"   - This will scrape ~20 rentals per district")
    print(f"   - Estimated total: {len(districts_to_scrape) * 20} rentals")
    print(f"   - Estimated time: {len(districts_to_scrape) * 2} minutes")
    print(f"   - API calls: {len(districts_to_scrape)} requests")
    
    response = input(f"\n❓ Continue? (y/n): ").strip().lower()
    
    if response != 'y':
        print("❌ Cancelled by user")
        return
    
    # Step 5: Initialize scraper
    print("\n🔧 Initializing scraper...")
    scraper = ChototAPIScraper()
    
    # Step 6: Scrape each district
    total_scraped = 0
    success_count = 0
    
    for i, (district_name, region_id) in enumerate(districts_to_scrape, 1):
        print(f"\n[{i}/{len(districts_to_scrape)}] Scraping {district_name}...")
        
        saved = scrape_district(scraper, district_name, region_id, limit=20)
        
        if saved > 0:
            total_scraped += saved
            success_count += 1
        
        # Rate limiting: wait 2 seconds between requests
        if i < len(districts_to_scrape):
            print(f"⏳ Waiting 2 seconds before next request...")
            time.sleep(2)
    
    # Step 7: Final summary
    print("\n" + "=" * 80)
    print("📊 SCRAPING COMPLETE!")
    print("=" * 80)
    print(f"✅ Successfully scraped: {success_count}/{len(districts_to_scrape)} districts")
    print(f"✅ Total rentals saved: {total_scraped}")
    
    # Check final coverage
    print("\n📊 FINAL COVERAGE:")
    final_coverage = get_current_coverage()
    
    for district_name in sorted(district_mapping.keys()):
        count = final_coverage.get(district_name, 0)
        status = "✅" if count >= 10 else ("⚠️ " if count > 0 else "❌")
        print(f"   {status} {district_name}: {count} phòng")
    
    total_rentals = sum(final_coverage.values())
    coverage_pct = (len(final_coverage) / len(district_mapping)) * 100
    
    print(f"\n📈 STATISTICS:")
    print(f"   - Total districts with data: {len(final_coverage)}/{len(district_mapping)} ({coverage_pct:.1f}%)")
    print(f"   - Total rentals in database: {total_rentals}")
    print(f"   - Average per district: {total_rentals / len(final_coverage):.1f}")
    
    print("\n🎉 SCRAPING SESSION COMPLETE!")

if __name__ == '__main__':
    main()
