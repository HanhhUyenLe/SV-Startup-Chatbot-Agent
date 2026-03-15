"""
Count how many rentals have coordinates
"""
import mysql.connector

config = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'ntt_student_support'
}

try:
    conn = mysql.connector.connect(**config)
    cursor = conn.cursor(dictionary=True)
    
    # Total rentals
    cursor.execute("SELECT COUNT(*) as total FROM rentals")
    total = cursor.fetchone()['total']
    
    # Rentals with coordinates
    cursor.execute("""
        SELECT COUNT(*) as with_coords 
        FROM rentals 
        WHERE latitude IS NOT NULL AND longitude IS NOT NULL
    """)
    with_coords = cursor.fetchone()['with_coords']
    
    # Rentals without coordinates
    without_coords = total - with_coords
    
    print("📊 Coordinate Statistics:\n")
    print(f"   Total rentals: {total}")
    print(f"   ✅ WITH coordinates: {with_coords} ({with_coords/total*100:.1f}%)")
    print(f"   ❌ WITHOUT coordinates: {without_coords} ({without_coords/total*100:.1f}%)")
    
    # Sample with coordinates
    print(f"\n📝 Sample 5 rentals WITH coordinates:\n")
    cursor.execute("""
        SELECT id, title, district, latitude, longitude 
        FROM rentals 
        WHERE latitude IS NOT NULL AND longitude IS NOT NULL 
        LIMIT 5
    """)
    for r in cursor.fetchall():
        print(f"   ID {r['id']}: {r['district']} - {r['latitude']}, {r['longitude']}")
    
    # Sample without coordinates
    print(f"\n❌ Sample 5 rentals WITHOUT coordinates:\n")
    cursor.execute("""
        SELECT id, title, district, latitude, longitude 
        FROM rentals 
        WHERE latitude IS NULL OR longitude IS NULL 
        LIMIT 5
    """)
    for r in cursor.fetchall():
        print(f"   ID {r['id']}: {r['district']} - {r['latitude']}, {r['longitude']}")
    
    cursor.close()
    conn.close()
    
except Exception as e:
    print(f"❌ Error: {e}")
