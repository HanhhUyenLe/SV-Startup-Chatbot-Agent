#!/usr/bin/env python
"""Debug validation issues"""

import requests
from src.scrapers.chotot_api_scraper import ChototAPIScraper
from src.scrapers.validator import RentalValidator

print("=" * 60)
print("VALIDATION DEBUG")
print("=" * 60)

# Get sample data from API
scraper = ChototAPIScraper()
print(f"\n1. Fetching sample data from API...")
rentals = scraper.scrape("Quận 4", max_pages=1)

print(f"\nFound {len(rentals)} rentals before validation")

# Test one rental
if rentals:
    print(f"\n2. Testing first rental:")
    rental = rentals[0]
    print(f"   Title: {rental['title'][:60]}... (len={len(rental['title'])})")
    print(f"   Price: {rental['price']:,.0f} VNĐ")
    print(f"   Area: {rental['area']} m²")
    print(f"   District: '{rental['district']}'")
    print(f"   Address: {rental.get('address', 'N/A')}")
    print(f"   Latitude: {rental.get('latitude')}")
    print(f"   Longitude: {rental.get('longitude')}")
    
    # Validate
    validator = RentalValidator()
    is_valid, errors = validator.validate(rental)
    
    print(f"\n3. Validation result:")
    print(f"   Valid: {is_valid}")
    if not is_valid:
        print(f"   Errors ({len(errors)}):")
        for err in errors:
            print(f"     - {err}")
    
    # Check each field
    print(f"\n4. Field validation:")
    print(f"   Price range: {validator.MIN_PRICE:,.0f} - {validator.MAX_PRICE:,.0f} VNĐ")
    print(f"   Price valid: {validator.MIN_PRICE <= rental['price'] <= validator.MAX_PRICE}")
    
    print(f"   Area range: {validator.MIN_AREA} - {validator.MAX_AREA} m²")
    print(f"   Area valid: {validator.MIN_AREA <= rental['area'] <= validator.MAX_AREA}")
    
    print(f"   District valid: {rental['district'] in validator.VALID_DISTRICTS}")
    print(f"   Title len: {len(rental['title'])} >= 10? {len(rental['title']) >= 10}")

print("\n" + "=" * 60)
