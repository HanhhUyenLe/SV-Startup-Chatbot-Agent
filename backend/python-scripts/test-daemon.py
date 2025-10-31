"""Quick test of scraper daemon before PM2 deployment"""

import sys
import os
import time

sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))

from scrapers.scheduler import RentalScraperScheduler
from scrapers.database_handler import MySQLRentalHandler

print("=" * 70)
print("DAEMON TEST - Verify before PM2 deployment")
print("=" * 70)

print("\n[1/5] Testing database connection...")
try:
    db_handler = MySQLRentalHandler(
        host='localhost',
        database='ntt_student_support',
        user='root',
        password=''
    )
    stats = db_handler.get_stats()
    print(f"[SUCCESS] Database connected: {stats.get('total', 0)} rentals")
except Exception as e:
    print(f"[ERROR] Database connection failed: {e}")
    sys.exit(1)

print("\n[2/5] Testing scheduler creation...")
try:
    scheduler = RentalScraperScheduler(
        interval_hours=6,
        max_pages_per_district=1,  # Quick test
        database_handler=db_handler
    )
    print(f"[SUCCESS] Scheduler created with {len(scheduler.priority_districts)} districts")
except Exception as e:
    print(f"[ERROR] Scheduler creation failed: {e}")
    sys.exit(1)

print("\n[3/5] Testing manual scrape...")
try:
    test_district = 'Quận 12'
    print(f"  Scraping district 12 (1 page)...")
    rentals = scheduler.scrape_district_now(test_district, max_pages=1)
    print(f"[SUCCESS] Scraped {len(rentals)} valid rentals")
except Exception as e:
    print(f"[ERROR] Manual scrape failed: {e}")
    sys.exit(1)

print("\n[4/5] Testing scheduler start/stop...")
try:
    print("  Starting scheduler...")
    scheduler.start()
    time.sleep(2)
    
    sched_stats = scheduler.get_stats()
    print(f"[SUCCESS] Scheduler running: {sched_stats.get('running', False)}")
    
    print("  Stopping scheduler...")
    scheduler.stop()
    time.sleep(1)
    print("[SUCCESS] Scheduler stopped gracefully")
except Exception as e:
    print(f"[ERROR] Scheduler start/stop failed: {e}")
    sys.exit(1)

print("\n[5/5] Final database check...")
try:
    final_stats = db_handler.get_stats()
    print(f"[SUCCESS] Database stats:")
    print(f"  Total: {final_stats.get('total', 0)}")
    print(f"  Active: {final_stats.get('active', 0)}")
    print(f"  Districts: {len(final_stats.get('by_district', []))}")
except Exception as e:
    print(f"[ERROR] Database check failed: {e}")
    sys.exit(1)

print("\n" + "=" * 70)
print("[SUCCESS] All tests passed! Ready for PM2 deployment")
print("=" * 70)
print("\nNext steps:")
print("  1. pm2 start ecosystem.config.js")
print("  2. pm2 logs ntt-rental-scraper")
print("  3. pm2 monit")
print("\nSee PM2_DEPLOYMENT_GUIDE.md for details")
