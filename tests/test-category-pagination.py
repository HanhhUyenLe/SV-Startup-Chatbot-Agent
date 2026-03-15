#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Test Chotot API with category instead of keyword search
Thử với category code để xem pagination có hoạt động không
"""

import requests
import time

API_BASE = 'https://gateway.chotot.com/v1/public/ad-listing'

def test_category_pagination():
    """Test pagination with category search"""
    
    print("\n" + "=" * 80)
    print("🧪 TEST CATEGORY-BASED SEARCH WITH PAGINATION")
    print("=" * 80)
    
    # Try different categories
    test_cases = [
        {'cg': '1010', 'region': '13', 'name': 'Căn hộ cho thuê'},
        {'cg': '13000', 'region': '13', 'name': 'Cho thuê (all)'},
        {'st': 'u_cho', 'region': '13', 'name': 'Subject: cho thuê'},
    ]
    
    for case in test_cases:
        print(f"\n{'='*80}")
        print(f"📂 Testing: {case['name']}")
        print(f"   Params: {case}")
        print(f"{'='*80}")
        
        pages_data = []
        
        for page in [1, 2]:
            params = case.copy()
            params['limit'] = 20
            params['page'] = page
            
            response = requests.get(API_BASE, params=params)
            data = response.json()
            
            total = data.get('total', 0)
            ads = data.get('ads', [])
            
            print(f"\nPage {page}:")
            print(f"   Total available: {total}")
            print(f"   Ads returned: {len(ads)}")
            
            if ads:
                first_ids = [ad.get('list_id') for ad in ads[:3]]
                print(f"   First 3 IDs: {first_ids}")
                
                # Show first ad title
                print(f"   First ad: {ads[0].get('subject', 'N/A')[:60]}...")
                
                pages_data.append(first_ids)
            
            time.sleep(1)
        
        # Check if different
        if len(pages_data) == 2:
            overlap = len(set(pages_data[0]).intersection(set(pages_data[1])))
            if overlap == 0:
                print(f"\n✅ PAGINATION WORKS! Different ads on each page")
                return True
            else:
                print(f"\n❌ Same ads on both pages ({overlap} overlaps)")
    
    print("\n" + "="*80)
    print("❌ NO WORKING PAGINATION FOUND")
    print("="*80)
    return False

if __name__ == '__main__':
    test_category_pagination()
