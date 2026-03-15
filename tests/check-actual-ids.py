"""
Check actual rental IDs in database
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
    
    # Get ID range
    cursor.execute("SELECT MIN(id) as min_id, MAX(id) as max_id, COUNT(*) as total FROM rentals")
    stats = cursor.fetchone()
    
    print("📊 Rental IDs in database:\n")
    print(f"   Min ID: {stats['min_id']}")
    print(f"   Max ID: {stats['max_id']}")
    print(f"   Total: {stats['total']}")
    
    # Sample 10 IDs
    cursor.execute("SELECT id, title, latitude, longitude FROM rentals ORDER BY id LIMIT 10")
    rentals = cursor.fetchall()
    
    print(f"\n📝 First 10 rentals:\n")
    for r in rentals:
        has_coords = r['latitude'] is not None and r['longitude'] is not None
        coord_status = "✅" if has_coords else "❌"
        print(f"{coord_status} ID: {r['id']} - {r['title'][:40]}... - Coords: {r['latitude']}, {r['longitude']}")
    
    cursor.close()
    conn.close()
    
except Exception as e:
    print(f"❌ Error: {e}")
