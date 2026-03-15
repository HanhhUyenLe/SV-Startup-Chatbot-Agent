#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TEST CHOTOT API - Kiểm tra xem có filter theo quận được không
"""

import requests
import json

def test_chotot_api_regions():
    """Test Chotot API với các region IDs khác nhau"""
    
    url = "https://gateway.chotot.com/v1/public/ad-listing"
    
    # Test cases với các quận khác nhau
    test_cases = [
        ('TP.HCM (All)', '13'),      # Toàn TP.HCM
        ('Quận 1', '13001'),          # Quận 1
        ('Quận 7', '13007'),          # Quận 7 (đã có data)
        ('Quận 12', '13012'),         # Quận 12 (đã có data)
        ('Quận Bình Thạnh', '13013'), # Bình Thạnh
        ('Huyện Bình Chánh', '13020'), # Bình Chánh
    ]
    
    print("=" * 80)
    print("TEST CHOTOT API - REGION FILTERING")
    print("=" * 80)
    
    for district_name, region_id in test_cases:
        print(f"\n{'='*80}")
        print(f"Testing: {district_name} (Region ID: {region_id})")
        print(f"{'='*80}")
        
        params = {
            'cg': '1010',        # Category: Phòng trọ
            'region_v2': region_id,
            'limit': 5,
            'page': 1,
            'st': 's,k'          # Sort: s=relevance, k=newest
        }
        
        try:
            response = requests.get(url, params=params, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                ads = data.get('ads', [])
                
                print(f"✅ Status: {response.status_code}")
                print(f"✅ Total ads: {data.get('total', 0)}")
                print(f"✅ Returned: {len(ads)} ads")
                
                if len(ads) > 0:
                    print(f"\n📋 Sample ads:")
                    for i, ad in enumerate(ads[:3], 1):
                        title = ad.get('subject', 'N/A')
                        area = ad.get('area_name', 'N/A')
                        ward = ad.get('ward_name', 'N/A')
                        price = ad.get('price', 0)
                        
                        print(f"\n   {i}. {title[:60]}...")
                        print(f"      District: {area}")
                        print(f"      Ward: {ward}")
                        print(f"      Price: {price:,} VND")
                else:
                    print(f"\n⚠️  No ads returned for {district_name}")
            else:
                print(f"❌ Error: HTTP {response.status_code}")
                print(f"Response: {response.text[:200]}")
        
        except Exception as e:
            print(f"❌ Exception: {e}")
    
    print("\n" + "=" * 80)
    print("TEST COMPLETE")
    print("=" * 80)

if __name__ == '__main__':
    test_chotot_api_regions()
