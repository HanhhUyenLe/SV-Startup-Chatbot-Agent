#!/usr/bin/env python3
"""
Test Chotot API with Keyword Search
Alternative approach: Search by keyword instead of category
"""

import requests
import json

def test_keyword_search(keyword, description):
    """Test search with keyword"""
    print(f"\n{'='*80}")
    print(f"Testing Keyword: '{keyword}' - {description}")
    print('='*80)
    
    url = "https://gateway.chotot.com/v1/public/ad-listing"
    
    params = {
        'region_v2': '13',       # TP.HCM
        'q': keyword,            # Search keyword
        'limit': 5,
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
            print("  ⚠️ No ads found")
            return None
        
        print(f"\n📋 Sample Listings:")
        rental_count = 0
        sale_count = 0
        
        for i, ad in enumerate(ads[:5], 1):
            title = ad.get('subject', 'N/A')
            price = ad.get('price', 0)
            area = ad.get('area', 0)
            region = ad.get('region_name', 'N/A')
            category = ad.get('category_name', 'N/A')
            ad_id = ad.get('ad_id', 'N/A')
            
            print(f"\n  {i}. {title}")
            print(f"     Price: {price:,} VND")
            print(f"     Area: {area} m²")
            print(f"     Region: {region}")
            print(f"     Category: {category}")
            print(f"     Ad ID: {ad_id}")
            
            # Check type
            is_rental = any(keyword in title.lower() for keyword in [
                'cho thuê', 'phòng trọ', 'cho thue', 'phong tro',
                'thuê phòng', 'thue phong'
            ])
            
            is_sale = any(keyword in title.lower() for keyword in [
                'cần bán', 'bán', 'mua', 'sale', 'tỷ', 'ty'
            ])
            
            if is_rental:
                print(f"     ✅ RENTAL (cho thuê)")
                rental_count += 1
            elif is_sale:
                print(f"     ❌ SALE (mua/bán)")
                sale_count += 1
            else:
                print(f"     ❓ UNCLEAR")
        
        # Assessment
        print(f"\n📈 Analysis:")
        print(f"  Rental listings: {rental_count}/{len(ads)}")
        print(f"  Sale listings: {sale_count}/{len(ads)}")
        
        if rental_count >= 3:
            print(f"  ✅ Good keyword for rental search")
            return 'good'
        else:
            print(f"  ❌ Not suitable for rental search")
            return 'bad'
            
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        return None

def test_advanced_params():
    """Test với nhiều params khác nhau"""
    print(f"\n{'='*80}")
    print(f"Testing Advanced Params - Rental Rooms Only")
    print('='*80)
    
    url = "https://gateway.chotot.com/v1/public/ad-listing"
    
    # Try different parameter combinations
    test_configs = [
        {
            'name': 'Config 1: region_v2 + cg=1020',
            'params': {
                'region_v2': '13',
                'cg': '1020',
                'limit': 5
            }
        },
        {
            'name': 'Config 2: region + keyword "phòng trọ"',
            'params': {
                'region': '13',
                'q': 'phòng trọ',
                'limit': 5
            }
        },
        {
            'name': 'Config 3: region_v2 + keyword "cho thuê phòng"',
            'params': {
                'region_v2': '13',
                'q': 'cho thuê phòng',
                'limit': 5
            }
        },
        {
            'name': 'Config 4: No category, just region',
            'params': {
                'region': '13',
                'limit': 5
            }
        }
    ]
    
    for config in test_configs:
        print(f"\n{'='*60}")
        print(f"{config['name']}")
        print('='*60)
        
        try:
            response = requests.get(url, params=config['params'], timeout=10)
            
            if response.status_code != 200:
                print(f"❌ HTTP {response.status_code}")
                continue
            
            data = response.json()
            ads = data.get('ads', [])
            total = data.get('total', 0)
            
            print(f"Total: {total}, Returned: {len(ads)}")
            
            if ads:
                first_ad = ads[0]
                print(f"First ad: {first_ad.get('subject', 'N/A')[:60]}")
                print(f"Category: {first_ad.get('category_name', 'N/A')}")
                
        except Exception as e:
            print(f"❌ Error: {e}")

def main():
    print("=" * 80)
    print("CHOTOT API KEYWORD SEARCH TESTING")
    print("Goal: Find working keyword/params for rental rooms")
    print("=" * 80)
    
    # Test keywords
    keywords = [
        ('phòng trọ', 'Rental rooms'),
        ('cho thuê phòng', 'For rent rooms'),
        ('phòng trọ Hồ Chí Minh', 'Rental rooms HCMC'),
        ('thuê phòng trọ', 'Rent room'),
        ('cho thuê nhà trọ', 'For rent boarding house'),
    ]
    
    results = {}
    
    for keyword, desc in keywords:
        result = test_keyword_search(keyword, desc)
        results[keyword] = result
    
    # Test advanced params
    test_advanced_params()
    
    # Summary
    print("\n" + "=" * 80)
    print("RECOMMENDATION")
    print("=" * 80)
    
    good_keywords = [k for k, v in results.items() if v == 'good']
    
    if good_keywords:
        print(f"\n✅ Use keyword search with:")
        for keyword in good_keywords:
            print(f"  - '{keyword}'")
        print(f"\n💡 Update scrape-all-hcm.py:")
        print(f"   params = {{")
        print(f"       'region': '13',")
        print(f"       'q': '{good_keywords[0]}',  # Search keyword")
        print(f"       'limit': 20,")
        print(f"       'page': page")
        print(f"   }}")
    else:
        print("\n⚠️ No good keywords found - may need different approach")

if __name__ == '__main__':
    main()
