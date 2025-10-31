#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Test Chotot API với offset instead of page
"""

import requests
import time

API_BASE = 'https://gateway.chotot.com/v1/public/ad-listing'

def test_offset():
    """Test if offset parameter works"""
    
    print("\n" + "=" * 80)
    print("🧪 TEST CHOTOT API WITH OFFSET")
    print("=" * 80)
    
    # Test different offsets
    offsets_data = []
    
    for offset in [0, 20, 40]:
        print(f"\n📄 Testing offset {offset}...")
        
        params = {
            'region': '13',
            'q': 'phòng trọ',
            'limit': 20,
            'offset': offset
        }
        
        response = requests.get(API_BASE, params=params)
        data = response.json()
        
        total = data.get('total', 0)
        ads = data.get('ads', [])
        
        print(f"   Total available: {total}")
        print(f"   Ads returned: {len(ads)}")
        
        if ads:
            # Get list_id of first 5 ads
            first_ids = [ad.get('list_id', 'N/A') for ad in ads[:5]]
            print(f"   First 5 IDs: {first_ids}")
            offsets_data.append(first_ids)
        
        time.sleep(1)  # Be nice to API
    
    # Check if offsets return different data
    print("\n" + "=" * 80)
    print("🔍 COMPARISON:")
    print("=" * 80)
    
    if len(offsets_data) >= 2:
        offset0_ids = set(offsets_data[0])
        offset20_ids = set(offsets_data[1])
        
        overlap = offset0_ids.intersection(offset20_ids)
        
        print(f"Offset 0 first 5 IDs:  {offsets_data[0]}")
        print(f"Offset 20 first 5 IDs: {offsets_data[1]}")
        print(f"\nOverlap: {len(overlap)} IDs")
        
        if overlap:
            print("❌ PROBLEM: Still returning same IDs!")
            print("   → Offset is NOT working either")
        else:
            print("✅ SUCCESS: Offset returns different IDs!")
            print("   → Use offset instead of page")
    
    if len(offsets_data) >= 3:
        print(f"\nOffset 40 first 5 IDs: {offsets_data[2]}")

if __name__ == '__main__':
    test_offset()
