"""
Test scraper mới và insert vào database

Mục tiêu:
1. Scrape 20 rentals mới từ Quận 7 (có nhiều NTT students)
2. Insert vào database
3. Test search với street filter
"""
import sys
import os
import mysql.connector
from datetime import datetime
import json

# Add paths
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend', 'src'))

from scrapers.chotot_api_scraper import ChototAPIScraper

# Database config
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'ntt_student_support'
}

def connect_db():
    """Connect to database"""
    return mysql.connector.connect(**DB_CONFIG)

def insert_rentals(rentals):
    """Insert rentals vào database"""
    conn = connect_db()
    cursor = conn.cursor()
    
    inserted_count = 0
    skipped_count = 0
    
    insert_query = """
    INSERT INTO rentals (
        title, price, area, address, district, ward,
        description, amenities, images,
        latitude, longitude,
        phone, contact_url,
        source_site, source_url, data_source,
        posted_date, scraped_at, created_at, updated_at
    ) VALUES (
        %s, %s, %s, %s, %s, %s,
        %s, %s, %s,
        %s, %s,
        %s, %s,
        %s, %s, %s,
        NOW(), NOW(), NOW(), NOW()
    )
    """
    
    for rental in rentals:
        try:
            # Check if already exists (by source_url)
            check_query = "SELECT id FROM rentals WHERE source_url = %s"
            cursor.execute(check_query, (rental.get('source_url'),))
            
            if cursor.fetchone():
                print(f"  ⚠ Skipping duplicate: {rental.get('title', '')[:50]}...")
                skipped_count += 1
                continue
            
            # Prepare data
            values = (
                rental.get('title', ''),
                rental.get('price', 0),
                rental.get('area', 0),
                rental.get('address', ''),
                rental.get('district', ''),
                rental.get('ward', ''),
                rental.get('description', ''),
                json.dumps(rental.get('amenities', []), ensure_ascii=False),
                json.dumps(rental.get('images', []), ensure_ascii=False),
                rental.get('latitude'),
                rental.get('longitude'),
                rental.get('phone'),
                rental.get('contact_url', ''),
                rental.get('source_site', 'chotot.com'),
                rental.get('source_url', ''),
                rental.get('data_source', 'scraped')
            )
            
            cursor.execute(insert_query, values)
            inserted_count += 1
            
            print(f"  ✓ Inserted: {rental.get('title', '')[:60]}...")
            print(f"    Address: {rental.get('address', '')}")
            print(f"    District: {rental.get('district', '')}, Ward: {rental.get('ward', '')}")
            
        except Exception as e:
            print(f"  ✗ Error inserting rental: {e}")
    
    conn.commit()
    cursor.close()
    conn.close()
    
    return inserted_count, skipped_count

def main():
    print("\n" + "=" * 80)
    print("SCRAPE & INSERT RENTALS TO DATABASE")
    print("=" * 80 + "\n")
    
    # Step 1: Scrape Quận 7
    print("Step 1: Scraping Quận 7 (max 1 page = 20 rentals)...")
    scraper = ChototAPIScraper()
    rentals = scraper.scrape('Quận 7', max_pages=1)
    
    if not rentals:
        print("\n❌ No rentals found from scraper")
        return
    
    print(f"\n✓ Scraped {len(rentals)} valid rentals")
    
    # Show sample addresses
    print("\nSample addresses extracted:")
    for i, rental in enumerate(rentals[:5], 1):
        address = rental.get('address', '')
        has_street = ',' in address and address != rental.get('district', '')
        status = "✓ HAS STREET" if has_street else "⚠ NO STREET"
        print(f"  {i}. {status}: {address}")
    
    # Step 2: Insert to database
    print(f"\nStep 2: Inserting {len(rentals)} rentals to database...")
    inserted, skipped = insert_rentals(rentals)
    
    print("\n" + "=" * 80)
    print("RESULTS")
    print("=" * 80)
    print(f"Total scraped: {len(rentals)}")
    print(f"Inserted: {inserted}")
    print(f"Skipped (duplicates): {skipped}")
    print("=" * 80 + "\n")
    
    # Step 3: Verify in database
    print("Step 3: Verifying in database...")
    conn = connect_db()
    cursor = conn.cursor(dictionary=True)
    
    # Count total
    cursor.execute("SELECT COUNT(*) as total FROM rentals")
    total = cursor.fetchone()['total']
    
    # Count with street addresses
    cursor.execute("""
        SELECT COUNT(*) as with_street 
        FROM rentals 
        WHERE address LIKE '%,%'
    """)
    with_street = cursor.fetchone()['with_street']
    
    # Count Quận 7
    cursor.execute("""
        SELECT COUNT(*) as q7_total 
        FROM rentals 
        WHERE district = 'Quận 7'
    """)
    q7_total = cursor.fetchone()['q7_total']
    
    cursor.close()
    conn.close()
    
    print(f"\nDatabase stats:")
    print(f"  Total rentals: {total}")
    print(f"  With street addresses: {with_street} ({with_street/total*100:.1f}%)")
    print(f"  Quận 7 rentals: {q7_total}")
    
    print("\n✅ SCRAPE & INSERT COMPLETED!")
    print("\nNow test with: python test-verified-features.py")
    print("=" * 80 + "\n")

if __name__ == '__main__':
    main()
