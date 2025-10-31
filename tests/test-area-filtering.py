#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Test Chotot API with area_id filter to get data for specific districts
Scrape từng quận/huyện riêng để bypass pagination issue
"""

import requests
import time

API_BASE = 'https://gateway.chotot.com/v1/public/ad-listing'

# Danh sách area_id cho các quận/huyện TP.HCM (cần tìm từ API)
# Thử một vài ID phổ biến
DISTRICT_AREA_IDS = {
    'Quận 1': None,  # Cần tìm
    'Quận 7': None,
    'Quận 12': None,
    'Bình Thạnh': None,
    'Thủ Đức': None,
}

def test_area_filter():
    """Test if we can filter by area_id to get specific districts"""
    
    print("\n" + "=" * 80)
    print("🧪 TEST AREA_ID FILTERING")
    print("=" * 80)
    
    # First, try without area filter to see what we get
    print("\n📍 Test 1: No area filter (baseline)")
    params = {
        'region': '13',
        'q': 'phòng trọ',
        'limit': 20
    }
    
    response = requests.get(API_BASE, params=params)
    data = response.json()
    ads = data.get('ads', [])
    
    print(f"   Ads returned: {len(ads)}")
    if ads:
        # Show district distribution
        districts = {}
        for ad in ads:
            area_name = ad.get('area_name', 'Unknown')
            districts[area_name] = districts.get(area_name, 0) + 1
        
        print("\n   District distribution:")
        for dist, count in sorted(districts.items(), key=lambda x: x[1], reverse=True)[:5]:
            print(f"     • {dist}: {count} ads")
        
        # Show area_id structure if available
        print("\n   Sample area_id values:")
        for ad in ads[:3]:
            print(f"     • {ad.get('area_name')}: area_id={ad.get('area')}, area_v2={ad.get('area_v2')}")
    
    # Try to filter by a specific area_id if we can find one
    time.sleep(1)
    
    print("\n📍 Test 2: Try filtering by specific area")
    # Get area_id from first ad
    if ads:
        sample_area_id = ads[0].get('area')
        sample_area_name = ads[0].get('area_name')
        
        print(f"   Testing with area_id={sample_area_id} ({sample_area_name})")
        
        params_filtered = {
            'region': '13',
            'q': 'phòng trọ',
            'area': sample_area_id,
            'limit': 20
        }
        
        response2 = requests.get(API_BASE, params=params_filtered)
        data2 = response2.json()
        ads2 = data2.get('ads', [])
        
        print(f"   Ads returned: {len(ads2)}")
        
        if ads2:
            # Check if all ads are from the filtered area
            districts2 = {}
            for ad in ads2:
                area_name = ad.get('area_name', 'Unknown')
                districts2[area_name] = districts2.get(area_name, 0) + 1
            
            print("\n   District distribution:")
            for dist, count in districts2.items():
                print(f"     • {dist}: {count} ads")
            
            if len(districts2) == 1 and sample_area_name in districts2:
                print(f"\n✅ SUCCESS! Area filter works - all ads from {sample_area_name}")
                return True
            else:
                print(f"\n⚠️  Area filter didn't work as expected")
                return False

if __name__ == '__main__':
    test_area_filter()
