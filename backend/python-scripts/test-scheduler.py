#!/usr/bin/env python
"""Test scheduler functionality"""

import sys
import logging

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s [%(levelname)s] %(name)s: %(message)s',
    handlers=[logging.StreamHandler(sys.stdout)]
)

from src.scrapers.scheduler import RentalScraperScheduler

print("=" * 60)
print("RENTAL SCRAPER SCHEDULER TEST")
print("=" * 60)

# Create scheduler (without database for testing)
scheduler = RentalScraperScheduler(
    interval_hours=6,
    max_pages_per_district=2
)

# Test 1: Manual scrape
print("\nTest 1: Manual scrape of Quan 4")
print("-" * 60)
rentals = scheduler.scrape_district_now('Quận 4', max_pages=1)
print(f"\n[RESULT] {len(rentals)} valid rentals scraped")

if rentals:
    sample = rentals[0]
    print(f"\nSample rental:")
    print(f"  Price: {sample['price']:,.0f} VND")
    print(f"  Area: {sample['area']} m2")
    print(f"  Coords: ({sample.get('latitude')}, {sample.get('longitude')})")
    print(f"  Images: {len(sample.get('images', []))} photos")

# Test 2: Print statistics
print("\n\nTest 2: Scheduler statistics")
print("-" * 60)
scheduler.print_stats()

print("\n[SUCCESS] Scheduler test complete!")
print("=" * 60)
