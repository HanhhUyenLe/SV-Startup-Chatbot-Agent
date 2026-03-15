"""
Migration: Re-parse addresses cho existing rentals

Áp dụng address parser cho tất cả rentals đã có trong database
để extract street từ title và description
"""
import sys
import os
import mysql.connector
import json

# Add path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend', 'src'))

from scrapers.address_parser import AddressParser

# Database config
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'ntt_student_support'
}

def main():
    print("\n" + "=" * 80)
    print("MIGRATION: RE-PARSE ADDRESSES FOR EXISTING RENTALS")
    print("=" * 80 + "\n")
    
    # Connect to database
    conn = mysql.connector.connect(**DB_CONFIG)
    cursor = conn.cursor(dictionary=True)
    
    # Initialize address parser
    parser = AddressParser()
    
    # Get all rentals
    cursor.execute("""
        SELECT id, title, description, address, district, ward
        FROM rentals
    """)
    
    rentals = cursor.fetchall()
    total = len(rentals)
    
    print(f"Found {total} rentals to process\n")
    
    updated_count = 0
    street_found_count = 0
    
    update_query = """
        UPDATE rentals
        SET address = %s, ward = %s
        WHERE id = %s
    """
    
    for i, rental in enumerate(rentals, 1):
        rental_id = rental['id']
        title = rental['title'] or ''
        description = rental['description'] or ''
        current_address = rental['address'] or ''
        api_district = rental['district'] or ''
        api_ward = rental['ward']
        
        # Parse address
        parsed = parser.parse(
            title=title,
            description=description,
            api_district=api_district,
            api_ward=api_ward
        )
        
        new_address = parsed.get('full_address') or api_district
        new_ward = parsed.get('ward') or api_ward
        street = parsed.get('street')
        
        # Only update if new address is different AND has street
        if new_address != current_address and street:
            cursor.execute(update_query, (new_address, new_ward, rental_id))
            updated_count += 1
            street_found_count += 1
            
            print(f"[{i}/{total}] ✓ Updated ID {rental_id}")
            print(f"  Title: {title[:60]}...")
            print(f"  OLD: {current_address}")
            print(f"  NEW: {new_address}")
            print()
        elif street:
            # Has street but address already correct
            street_found_count += 1
            if i % 10 == 0:
                print(f"[{i}/{total}] = Already correct (has street): {current_address}")
        else:
            # No street found
            if i % 10 == 0:
                print(f"[{i}/{total}] ⚠ No street: {current_address}")
    
    conn.commit()
    
    # Get updated stats
    cursor.execute("""
        SELECT COUNT(*) as with_street 
        FROM rentals 
        WHERE address LIKE '%,%'
    """)
    with_street = cursor.fetchone()['with_street']
    
    cursor.close()
    conn.close()
    
    print("\n" + "=" * 80)
    print("MIGRATION RESULTS")
    print("=" * 80)
    print(f"Total rentals processed: {total}")
    print(f"Updated: {updated_count}")
    print(f"Streets found (total): {street_found_count}")
    print(f"With street addresses in DB: {with_street} ({with_street/total*100:.1f}%)")
    print("=" * 80 + "\n")
    
    print("✅ MIGRATION COMPLETED!")
    print("Now test with: python test-verified-features.py")

if __name__ == '__main__':
    main()
