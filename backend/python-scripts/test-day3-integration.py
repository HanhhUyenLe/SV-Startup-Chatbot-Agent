#!/usr/bin/env python
"""Test DAY 3 - Geocoder + Validator integrated"""

import sys
sys.stdout.reconfigure(encoding='utf-8', errors='replace')

from src.scrapers.chotot_api_scraper import ChototAPIScraper

print("=" * 60)
print("DAY 3 INTEGRATION TEST")
print("=" * 60)

scraper = ChototAPIScraper()

# Test 3 districts
test_districts = ["Quận 1", "Quận 4", "Quận 7"]

for district in test_districts:
    print(f"\n\n### Testing: {district}")
    print("-" * 60)
    
    rentals = scraper.scrape(district, max_pages=1)
    
    print(f"\nRESULT: {len(rentals)} valid rentals")
    
    if rentals:
        # Show first rental
        r = rentals[0]
        print(f"\nSample rental #1:")
        print(f"  Price: {r['price']:,.0f} VND")
        print(f"  Area: {r['area']} m2")
        print(f"  District: {r['district']}")
        print(f"  Ward: {r.get('ward', 'N/A')}")
        print(f"  Coordinates: ({r.get('latitude')}, {r.get('longitude')})")
        print(f"  Images: {len(r.get('images', []))} photos")
        print(f"  Phone: {'YES' if r.get('phone') else 'NO'}")

print("\n" + "=" * 60)
print("DAY 3 INTEGRATION TEST COMPLETE")
print("=" * 60)
