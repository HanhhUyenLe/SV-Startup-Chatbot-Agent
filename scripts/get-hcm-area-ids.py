#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Get area_id mapping for all 24 districts in HCMC
Lấy danh sách area_id cho tất cả 24 quận/huyện
"""

import requests
import json

API_BASE = 'https://gateway.chotot.com/v1/public/ad-listing'

def get_all_area_ids():
    """Get unique area_ids from multiple searches"""
    
    print("\n" + "=" * 80)
    print("📋 GET AREA_ID MAPPING FOR ALL HCMC DISTRICTS")
    print("=" * 80)
    
    # Make a broad search to get samples from many districts
    params = {
        'region': '13',
        'q': 'phòng',  # Broader search
        'limit': 100  # Get more results
    }
    
    response = requests.get(API_BASE, params=params)
    data = response.json()
    ads = data.get('ads', [])
    
    print(f"\n✅ Fetched {len(ads)} ads")
    
    # Extract unique area_id -> area_name mappings
    area_mapping = {}
    
    for ad in ads:
        area_id = ad.get('area')
        area_name = ad.get('area_name')
        
        if area_id and area_name:
            if area_id not in area_mapping:
                area_mapping[area_id] = area_name
    
    # Sort by area_id
    sorted_areas = sorted(area_mapping.items(), key=lambda x: x[0])
    
    print(f"\n📍 Found {len(sorted_areas)} unique areas:")
    print("=" * 80)
    print(f"{'Area ID':<10} {'District Name':<40} {'Filter Param'}")
    print("=" * 80)
    
    for area_id, area_name in sorted_areas:
        print(f"{area_id:<10} {area_name:<40} area={area_id}")
    
    # Save to JSON
    output_file = 'hcm_area_ids.json'
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(dict(sorted_areas), f, ensure_ascii=False, indent=2)
    
    print(f"\n✅ Saved mapping to {output_file}")
    print(f"\n💡 Use these area_ids to scrape each district separately")
    print(f"   Example: params={{'region': '13', 'q': 'phòng trọ', 'area': 100}}")
    
    return dict(sorted_areas)

if __name__ == '__main__':
    mapping = get_all_area_ids()
    
    print(f"\n📊 SUMMARY:")
    print(f"   • Total unique areas: {len(mapping)}")
    print(f"   • Target: 24 quận/huyện")
    print(f"   • Coverage: {len(mapping)/24*100:.1f}%")
