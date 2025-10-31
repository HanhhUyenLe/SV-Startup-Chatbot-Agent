#!/usr/bin/env python
"""Simple validation test - plain text only"""

import sys
sys.stdout.reconfigure(encoding='utf-8', errors='replace')

from src.scrapers.chotot_api_scraper import ChototAPIScraper

scraper = ChototAPIScraper()
rentals = scraper.scrape("Quận 4", max_pages=1)

print(f"\nRESULT: {len(rentals)} valid rentals after validation")

if rentals:
    r = rentals[0]
    print(f"\nSample rental:")
    print(f"  Price: {r['price']:,.0f} VND")
    print(f"  Area: {r['area']} m2")
    print(f"  District: {r['district']}")
    print(f"  Coords: ({r.get('latitude')}, {r.get('longitude')})")
