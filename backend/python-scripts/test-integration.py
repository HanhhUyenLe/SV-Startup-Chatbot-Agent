"""Test integration: Scheduler + Database Handler"""

import sys
import os

# Add src to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src', 'scrapers'))

from scrapers.scheduler import RentalScraperScheduler
from scrapers.database_handler import MySQLRentalHandler

print("=" * 70)
print("INTEGRATION TEST: Scheduler + Database")
print("=" * 70)

# Initialize database handler
print("\n[STEP 1] Creating database handler...")
db_handler = MySQLRentalHandler(
    host='localhost',
    database='ntt_student_support',
    user='root',
    password=''
)
print("[SUCCESS] Database handler ready")

# Initialize scheduler with database
print("\n[STEP 2] Creating scheduler with database integration...")
scheduler = RentalScraperScheduler(
    interval_hours=6,
    max_pages_per_district=1,  # 1 page = ~20 ads
    database_handler=db_handler
)
print("[SUCCESS] Scheduler created")

# Test scraping and saving to database
test_district = 'Quận 7'  # Must use Vietnamese for Chotot API
print(f"\n[STEP 3] Testing scrape + save for district 7...")
print("  (This will scrape 1 page and save to database)")

rentals = scheduler.scrape_district_now(test_district, max_pages=1)

print(f"\n[RESULT] Scraped {len(rentals)} valid rentals")

if rentals:
    print("\nSample rental:")
    sample = rentals[0]
    # Safe print function
    def safe_print(text):
        try:
            print(text)
        except UnicodeEncodeError:
            print(text.encode('ascii', 'ignore').decode())
    
    title = sample.get('title', 'N/A')[:60]
    safe_print(f"  Title: {title}...")
    safe_print(f"  Price: {sample.get('price', 0):,.0f} VND")
    safe_print(f"  Area: {sample.get('area', 0)} m2")
    safe_print(f"  District: {sample.get('district', 'N/A')}")
    safe_print(f"  Address: {sample.get('address', 'N/A')[:50]}...")
    print(f"  Coords: ({sample.get('latitude', 0)}, {sample.get('longitude', 0)})")
    print(f"  Images: {len(sample.get('images', []))} photos")

# Check database stats
print("\n[STEP 4] Checking database statistics...")
stats = db_handler.get_stats()
print(f"\nDatabase stats:")
print(f"  Total rentals: {stats.get('total', 0)}")
print(f"  Active rentals: {stats.get('active', 0)}")
print(f"  By district: {stats.get('by_district', {})}")
print(f"  By source: {stats.get('by_source', {})}")

# Get scheduler stats
print("\n[STEP 5] Scheduler statistics...")
sched_stats = scheduler.get_stats()
print(f"\nScheduler stats:")
print(f"  Running: {sched_stats.get('running', False)}")
print(f"  Total runs: {sched_stats.get('total_runs', 0)}")
print(f"  Successful: {sched_stats.get('successful_runs', 0)}")
print(f"  Failed: {sched_stats.get('failed_runs', 0)}")
print(f"  Districts scraped: {len(sched_stats.get('districts_scraped', []))}")

print("\n" + "=" * 70)
print("[SUCCESS] Integration test complete!")
print("=" * 70)

# Test duplicate detection
print("\n[BONUS] Testing duplicate detection...")
print("  (Re-scraping same district should update, not duplicate)")

rentals2 = scheduler.scrape_district_now(test_district, max_pages=1)
print(f"  Second scrape: {len(rentals2)} rentals")

stats2 = db_handler.get_stats()
print(f"  Database total: {stats2.get('total', 0)} (should be same as before)")

if stats2.get('total', 0) == stats.get('total', 0):
    print("  [SUCCESS] Duplicate detection working!")
else:
    print(f"  [INFO] Total changed: {stats.get('total', 0)} -> {stats2.get('total', 0)}")
