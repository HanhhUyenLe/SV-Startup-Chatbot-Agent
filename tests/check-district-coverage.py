#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Check district coverage after scraping
Kiểm tra coverage của 24 quận/huyện sau khi scrape
"""

import mysql.connector
from collections import OrderedDict

# Danh sách đầy đủ 24 quận/huyện TP.HCM
ALL_24_DISTRICTS = [
    'Quận 1', 'Quận 2', 'Quận 3', 'Quận 4', 'Quận 5', 'Quận 6', 'Quận 7', 
    'Quận 8', 'Quận 9', 'Quận 10', 'Quận 11', 'Quận 12',
    'Quận Bình Thạnh', 'Quận Gò Vấp', 'Quận Phú Nhuận', 'Quận Tân Bình',
    'Quận Tân Phú', 'Quận Bình Tân',
    'Huyện Bình Chánh', 'Huyện Củ Chi', 'Huyện Hóc Môn', 'Huyện Nhà Bè',
    'Huyện Cần Giờ', 'Thành phố Thủ Đức'
]

def check_coverage():
    """Check district coverage in database"""
    
    # Connect to database
    conn = mysql.connector.connect(
        host='localhost',
        user='root',
        password='',
        database='ntt_student_support'
    )
    cursor = conn.cursor()
    
    # Get district counts
    cursor.execute('''
        SELECT district, COUNT(*) as count 
        FROM rentals 
        GROUP BY district 
        ORDER BY count DESC
    ''')
    
    results = cursor.fetchall()
    
    # Create dictionary of districts with counts
    district_counts = OrderedDict()
    for district, count in results:
        district_counts[district] = count
    
    # Print header
    print("\n" + "=" * 80)
    print("📊 DISTRICT COVERAGE ANALYSIS - TP.HCM".center(80))
    print("=" * 80)
    
    # Statistics
    total_rentals = sum(district_counts.values())
    districts_with_data = len(district_counts)
    
    print(f"\n📈 OVERALL STATISTICS:")
    print(f"   • Total rentals: {total_rentals:,}")
    print(f"   • Districts with data: {districts_with_data}/24 ({districts_with_data/24*100:.1f}%)")
    print(f"   • Average per district: {total_rentals/districts_with_data:.1f} rentals")
    
    # Districts with data
    print(f"\n✅ DISTRICTS WITH DATA ({districts_with_data} districts):")
    print("-" * 80)
    print(f"{'No.':<5} {'District':<35} {'Count':<10} {'Bar Chart'}")
    print("-" * 80)
    
    for i, (district, count) in enumerate(district_counts.items(), 1):
        bar = '█' * min(50, int(count / 10))
        print(f"{i:2d}.  {district:35s} {count:4d}  {bar}")
    
    # Missing districts
    missing_districts = set(ALL_24_DISTRICTS) - set(district_counts.keys())
    
    if missing_districts:
        print(f"\n❌ MISSING DISTRICTS ({len(missing_districts)} districts):")
        print("-" * 80)
        for i, district in enumerate(sorted(missing_districts), 1):
            print(f"   {i}. {district}")
    else:
        print(f"\n🎉 PERFECT! All 24 districts have data!")
    
    # Check variants (Thủ Đức vs Thành phố Thủ Đức)
    print(f"\n⚠️  POTENTIAL DUPLICATES (District name variants):")
    print("-" * 80)
    
    thu_duc_variants = [d for d in district_counts.keys() if 'Thủ Đức' in d]
    if len(thu_duc_variants) > 1:
        print(f"   Found {len(thu_duc_variants)} Thủ Đức variants:")
        for variant in thu_duc_variants:
            print(f"   • {variant}: {district_counts[variant]} phòng")
        print(f"\n   💡 Suggestion: Merge these into 'Thành phố Thủ Đức'")
    else:
        print(f"   ✅ No duplicates found")
    
    # Footer
    print("\n" + "=" * 80)
    
    cursor.close()
    conn.close()
    
    return district_counts, missing_districts

if __name__ == '__main__':
    district_counts, missing = check_coverage()
    
    # Summary
    print("\n📝 SUMMARY:")
    if len(missing) == 0:
        print("   ✅ All 24 quận/huyện have data - COMPLETE COVERAGE!")
    else:
        print(f"   ⚠️  {len(missing)} districts still missing data")
        print(f"   💡 Recommend: Scrape more pages or use different keywords")
    
    print("\n")
