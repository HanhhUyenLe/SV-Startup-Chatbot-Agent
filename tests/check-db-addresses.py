"""Quick check database addresses"""
import mysql.connector

conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support'
)

cursor = conn.cursor(dictionary=True)

# Get sample addresses
cursor.execute("""
    SELECT id, title, address, district, ward 
    FROM rentals 
    WHERE district = 'Quận 7'
    LIMIT 10
""")

rentals = cursor.fetchall()

print("\n" + "=" * 100)
print("DATABASE ADDRESS CHECK - Quận 7")
print("=" * 100 + "\n")

for rental in rentals:
    print(f"ID: {rental['id']}")
    print(f"  Title: {rental['title'][:70]}...")
    print(f"  Address: {rental['address']}")
    print(f"  District: {rental['district']}")
    print(f"  Ward: {rental['ward'] or 'NULL'}")
    
    # Check if has street
    has_comma = ',' in (rental['address'] or '')
    print(f"  Has comma (street): {'✓ YES' if has_comma else '✗ NO'}")
    print()

cursor.close()
conn.close()
