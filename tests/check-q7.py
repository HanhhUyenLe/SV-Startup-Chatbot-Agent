"""
Quick check if Quận 7 rentals exist and have coordinates
"""
import mysql.connector

config = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'ntt_student_support'
}

conn = mysql.connector.connect(**config)
cursor = conn.cursor(dictionary=True)

# Count Q7 rentals
cursor.execute("""
    SELECT COUNT(*) as total 
    FROM rentals 
    WHERE district = 'Quận 7' AND is_active = TRUE AND price < 5000000
""")
total = cursor.fetchone()['total']

print(f"📊 Quận 7 rentals under 5 triệu: {total}")

# Sample 5
cursor.execute("""
    SELECT id, title, price, latitude, longitude 
    FROM rentals 
    WHERE district = 'Quận 7' AND is_active = TRUE AND price < 5000000
    LIMIT 5
""")

print(f"\n📝 Sample rentals:\n")
for r in cursor.fetchall():
    has_coords = r['latitude'] and r['longitude']
    status = "✅" if has_coords else "❌"
    print(f"{status} ID {r['id']}: {r['price']:,.0f} VND - Coords: {r['latitude']}, {r['longitude']}")

cursor.close()
conn.close()
