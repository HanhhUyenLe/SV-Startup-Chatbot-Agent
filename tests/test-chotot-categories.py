#!/usr/bin/env python3
"""
Test Chotot API Categories
Find the correct category for "Phòng trọ cho thuê"

Chotot Category Codes Reference:
- 1000: Bất động sản (Real Estate) - Parent
- 1010: Căn hộ/Nhà ở (Apartments/Houses) - MUA/BÁN
- 1020: Cho thuê (For Rent) - Parent
- 2010: Phòng trọ (Rental rooms) - CHO THUÊ
- Others to test: 2020, 1011, 1012, etc.
"""

import requests
import json

def test_category(category_code, category_name):
    """Test a specific category code"""
    print(f"\n{'='*80}")
    print(f"Testing Category: {category_code} - {category_name}")
    print('='*80)
    
    url = "https://gateway.chotot.com/v1/public/ad-listing"
    
    params = {
        'cg': category_code,     # Category to test
        'region': '13',          # TP.HCM
        'limit': 5,              # Just 5 samples
        'page': 1,
        'st': 's,k'
    }
    
    try:
        response = requests.get(url, params=params, timeout=10)
        
        if response.status_code != 200:
            print(f"❌ HTTP Error: {response.status_code}")
            return None
        
        data = response.json()
        ads = data.get('ads', [])
        total = data.get('total', 0)
        
        print(f"\n📊 Results:")
        print(f"  Total ads: {total}")
        print(f"  Returned: {len(ads)}")
        
        if not ads:
            print("  ⚠️ No ads found for this category")
            return None
        
        print(f"\n📋 Sample Listings:")
        for i, ad in enumerate(ads[:5], 1):
            title = ad.get('subject', 'N/A')
            price = ad.get('price', 0)
            area = ad.get('area', 0)
            region = ad.get('region_name', 'N/A')
            category = ad.get('category_name', 'N/A')
            
            print(f"\n  {i}. {title}")
            print(f"     Price: {price:,} VND")
            print(f"     Area: {area} m²")
            print(f"     Region: {region}")
            print(f"     Category: {category}")
            
            # Check if it's rental room
            is_rental = any(keyword in title.lower() for keyword in [
                'cho thuê', 'phòng trọ', 'cho thue', 'phong tro',
                'thuê phòng', 'thue phong', 'rental', 'room'
            ])
            
            is_sale = any(keyword in title.lower() for keyword in [
                'cần bán', 'bán', 'mua', 'sale', 'tỷ', 'ty'
            ])
            
            if is_rental:
                print(f"     ✅ RENTAL ROOM (cho thuê)")
            elif is_sale:
                print(f"     ❌ FOR SALE (mua/bán)")
            else:
                print(f"     ❓ UNCLEAR")
        
        # Overall assessment
        rental_count = sum(1 for ad in ads if any(
            keyword in ad.get('subject', '').lower() 
            for keyword in ['cho thuê', 'phòng trọ', 'cho thue', 'phong tro']
        ))
        
        sale_count = sum(1 for ad in ads if any(
            keyword in ad.get('subject', '').lower() 
            for keyword in ['cần bán', 'bán', 'mua', 'tỷ']
        ))
        
        print(f"\n📈 Category Analysis:")
        print(f"  Rental listings: {rental_count}/{len(ads)}")
        print(f"  Sale listings: {sale_count}/{len(ads)}")
        
        if rental_count >= len(ads) * 0.8:
            print(f"  ✅ This is likely RENTAL category")
            return 'rental'
        elif sale_count >= len(ads) * 0.8:
            print(f"  ❌ This is likely SALE category")
            return 'sale'
        else:
            print(f"  ❓ Mixed or unclear category")
            return 'mixed'
            
    except Exception as e:
        print(f"❌ Error: {e}")
        return None

def main():
    print("=" * 80)
    print("CHOTOT API CATEGORY TESTING")
    print("Goal: Find correct category for 'Phòng trọ cho thuê'")
    print("=" * 80)
    
    # Categories to test
    categories = [
        ('1010', 'Căn hộ/Nhà ở (Current - WRONG)'),
        ('1020', 'Cho thuê - Parent category'),
        ('2010', 'Phòng trọ cho thuê'),
        ('2020', 'Căn hộ cho thuê'),
        ('1000', 'Bất động sản - All'),
        ('1011', 'Unknown category 1011'),
        ('1012', 'Unknown category 1012'),
    ]
    
    results = {}
    
    for code, name in categories:
        result = test_category(code, name)
        results[code] = result
    
    # Summary
    print("\n" + "=" * 80)
    print("SUMMARY")
    print("=" * 80)
    
    print("\n✅ RENTAL Categories (Good for scraping):")
    for code, result in results.items():
        if result == 'rental':
            print(f"  - Category {code}")
    
    print("\n❌ SALE Categories (Wrong - avoid):")
    for code, result in results.items():
        if result == 'sale':
            print(f"  - Category {code}")
    
    print("\n❓ Mixed/Unclear Categories:")
    for code, result in results.items():
        if result == 'mixed':
            print(f"  - Category {code}")
    
    print("\n💡 Recommendation:")
    print("  Use the category marked as '✅ RENTAL' for scraping")
    print("  Update scrape-all-hcm.py with the correct category code")

if __name__ == '__main__':
    main()
