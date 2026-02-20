"""
Check specific rentals that appeared in test results
to verify if they have latitude/longitude
"""
import mysql.connector

config = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'ntt_student_support'
}

# IDs from test results
rental_ids = [127545893, 128607366, 128582240, 127326558, 128467731]

try:
    conn = mysql.connector.connect(**config)
    cursor = conn.cursor(dictionary=True)
    
    print("🔍 Checking latitude/longitude for test rentals:\n")
    
    for rental_id in rental_ids:
        query = """
            SELECT id, title, district, latitude, longitude 
            FROM rentals 
            WHERE id = %s
        """
        cursor.execute(query, (rental_id,))
        rental = cursor.fetchone()
        
        if rental:
            has_coords = rental['latitude'] is not None and rental['longitude'] is not None
            status = "✅ HAS COORDS" if has_coords else "❌ MISSING COORDS"
            
            print(f"ID: {rental_id} - {status}")
            print(f"   Title: {rental['title'][:50]}...")
            print(f"   District: {rental['district']}")
            print(f"   Latitude: {rental['latitude']}")
            print(f"   Longitude: {rental['longitude']}")
            print()
        else:
            print(f"❌ Rental {rental_id} NOT FOUND in database\n")
    
    cursor.close()
    conn.close()
    
except Exception as e:
    print(f"❌ Error: {e}")
