"""
Check database data quality
"""

import mysql.connector
import json

conn = mysql.connector.connect(
    host='localhost',
    database='ntt_student_support',
    user='root',
    password=''
)

cursor = conn.cursor(dictionary=True)

# Check Quận 7 data
print("="*80)
print("QUẬN 7 DATA QUALITY CHECK")
print("="*80)

cursor.execute("""
    SELECT id, title, address, ward, phone, verified, latitude, longitude
    FROM rentals 
    WHERE district = 'Quận 7'
    LIMIT 10
""")

rows = cursor.fetchall()

for row in rows:
    print(f"\nID: {row['id']}")
    print(f"Title: {row['title'][:50]}...")
    print(f"Address: {row['address']}")
    print(f"Ward: {row['ward']}")
    print(f"Phone: {row['phone']}")
    print(f"Verified: {row['verified']}")
    print(f"Coordinates: {row['latitude']}, {row['longitude']}")
    print("-"*80)

print("\n" + "="*80)
print("SUMMARY")
print("="*80)

# Count stats
cursor.execute("SELECT COUNT(*) as total FROM rentals WHERE district = 'Quận 7'")
total = cursor.fetchone()['total']

cursor.execute("SELECT COUNT(*) as with_ward FROM rentals WHERE district = 'Quận 7' AND ward IS NOT NULL")
with_ward = cursor.fetchone()['with_ward']

cursor.execute("SELECT COUNT(*) as with_phone FROM rentals WHERE district = 'Quận 7' AND phone IS NOT NULL AND phone != ''")
with_phone = cursor.fetchone()['with_phone']

cursor.execute("SELECT COUNT(*) as verified_count FROM rentals WHERE district = 'Quận 7' AND verified = TRUE")
verified_count = cursor.fetchone()['verified_count']

cursor.execute("SELECT COUNT(*) as with_coords FROM rentals WHERE district = 'Quận 7' AND latitude IS NOT NULL AND longitude IS NOT NULL")
with_coords = cursor.fetchone()['with_coords']

print(f"Total Quận 7 rentals: {total}")
print(f"With Ward info: {with_ward} ({with_ward*100//total}%)")
print(f"With Phone: {with_phone} ({with_phone*100//total if total > 0 else 0}%)")
print(f"Verified: {verified_count} ({verified_count*100//total if total > 0 else 0}%)")
print(f"With Coordinates: {with_coords} ({with_coords*100//total}%)")

# Check for "Nguyễn Thị Thập" in addresses
cursor.execute("SELECT COUNT(*) as street_count FROM rentals WHERE address LIKE '%Nguyễn Thị Thập%'")
street_count = cursor.fetchone()['street_count']
print(f"\nAddresses with 'Nguyễn Thị Thập': {street_count}")

cursor.close()
conn.close()
