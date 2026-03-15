#!/usr/bin/env python
"""Kiểm tra chi tiết validation"""

import requests

print("=" * 60)
print("CHI TIẾT VALIDATION 1 RENTAL")
print("=" * 60)

# Lấy 1 rental từ API
resp = requests.get('https://gateway.chotot.com/v1/public/ad-listing?cg=1010&region=13&area=99&limit=1&page=1')
ad = resp.json()['ads'][0]

print("\n1. DỮ LIỆU TỪ API:")
print(f"   subject: {ad['subject']}")
print(f"   price: {ad['price']}")
print(f"   size: {ad['size']}")
print(f"   region_name: {ad.get('region_name', 'N/A')}")
print(f"   area_name: {ad.get('area_name', 'N/A')}")
print(f"   list_id: {ad['list_id']}")

# Parse như scraper
from src.scrapers.chotot_api_scraper import ChototAPIScraper

scraper = ChototAPIScraper()
rental = scraper.parse_ad(ad)

print("\n2. SAU KHI PARSE:")
if rental:
    print(f"   title: {rental['title']} (len={len(rental['title'])})")
    print(f"   price: {rental['price']:,.0f} VNĐ")
    print(f"   area: {rental['area']} m²")
    print(f"   district: '{rental['district']}'")
    print(f"   latitude: {rental.get('latitude')}")
    print(f"   longitude: {rental.get('longitude')}")
    print(f"   source_url: {rental['source_url']}")
else:
    print("   ERROR: parse_ad returned None!")

# Validate
if rental:
    from src.scrapers.validator import RentalValidator
    validator = RentalValidator()
    is_valid, errors = validator.validate(rental)
    
    print("\n3. KẾT QUẢ VALIDATION:")
    print(f"   Valid: {is_valid}")
    if not is_valid:
        print(f"   Errors ({len(errors)}):")
        for err in errors:
            print(f"     - {err}")
    
    # Kiểm tra từng rule
    print("\n4. CHI TIẾT CÁC RULE:")
    
    # Required fields
    required = ['title', 'price', 'area', 'district', 'source_url']
    for field in required:
        has_field = field in rental and rental[field]
        print(f"   {field}: {'✓' if has_field else '✗'} = {rental.get(field, 'MISSING')}")
    
    # Price
    price_ok = validator.MIN_PRICE <= rental['price'] <= validator.MAX_PRICE
    print(f"   Price range: {price_ok} ({validator.MIN_PRICE:,.0f} <= {rental['price']:,.0f} <= {validator.MAX_PRICE:,.0f})")
    
    # Area
    area_ok = validator.MIN_AREA <= rental['area'] <= validator.MAX_AREA
    print(f"   Area range: {area_ok} ({validator.MIN_AREA} <= {rental['area']} <= {validator.MAX_AREA})")
    
    # District
    district_ok = rental['district'] in validator.VALID_DISTRICTS
    print(f"   District: {district_ok} ('{rental['district']}' in {len(validator.VALID_DISTRICTS)} districts)")
    
    # Title
    title_len = len(rental['title'])
    title_ok = title_len >= 10
    print(f"   Title length: {title_ok} ({title_len} >= 10)")
    
    # Coordinates
    has_coords = rental.get('latitude') and rental.get('longitude')
    print(f"   Coordinates: {has_coords} ({rental.get('latitude')}, {rental.get('longitude')})")

print("\n" + "=" * 60)
