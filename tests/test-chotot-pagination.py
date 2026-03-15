#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Test Chotot API pagination - check if different pages return different results
"""

import requests
import time

API_BASE = 'https://gateway.chotot.com/v1/public/ad-listing'

def test_pagination():
    """Test if pagination actually works"""
    
    print("\n" + "=" * 80)
    print("🧪 TEST CHOTOT API PAGINATION")
    print("=" * 80)
    
    # Test first 3 pages
    pages_data = []
    
    for page in [1, 2, 3]:
        print(f"\n📄 Testing page {page}...")
        
        params = {
            'region': '13',
            'q': 'phòng trọ',
            'limit': 20,
            'page': page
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
            pages_data.append(first_ids)
        
        time.sleep(1)  # Be nice to API
    
    # Check if pages return different data
    print("\n" + "=" * 80)
    print("🔍 COMPARISON:")
    print("=" * 80)
    
    if len(pages_data) >= 2:
        page1_ids = set(pages_data[0])
        page2_ids = set(pages_data[1])
        
        overlap = page1_ids.intersection(page2_ids)
        
        print(f"Page 1 first 5 IDs: {pages_data[0]}")
        print(f"Page 2 first 5 IDs: {pages_data[1]}")
        print(f"\nOverlap: {len(overlap)} IDs")
        
        if overlap:
            print("❌ PROBLEM: Pages return same IDs!")
            print("   → Pagination is NOT working")
        else:
            print("✅ GOOD: Pages return different IDs")
            print("   → Pagination is working")
    
    if len(pages_data) >= 3:
        print(f"\nPage 3 first 5 IDs: {pages_data[2]}")

if __name__ == '__main__':
    test_pagination()
