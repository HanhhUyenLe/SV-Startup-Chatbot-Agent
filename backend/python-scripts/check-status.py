"""Check scraper daemon and database status"""
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))

from scrapers.database_handler import MySQLRentalHandler

print("=" * 60)
print("SCRAPER DAEMON STATUS")
print("=" * 60)

# Database stats
handler = MySQLRentalHandler()
stats = handler.get_stats()

print(f"\nDatabase Statistics:")
print(f"  Total rentals: {stats.get('total', 0)}")
print(f"  Active rentals: {stats.get('active', 0)}")
print(f"  Verified rentals: {stats.get('verified', 0)}")

print(f"\nBy District:")
for dist in stats.get('by_district', [])[:10]:
    print(f"  {dist['district']}: {dist['count']}")

print(f"\nBy Source:")
for src in stats.get('by_source', []):
    print(f"  {src['data_source']}: {src['count']}")

print("\n" + "=" * 60)
