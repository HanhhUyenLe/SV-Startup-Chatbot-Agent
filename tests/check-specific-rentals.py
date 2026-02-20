"""
Check specific rentals 2779, 2780, 2781
"""
import mysql.connector

config = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'ntt_student_support'
}

rental_ids = [2779, 2780, 2781]

try:
    conn = mysql.connector.connect(**config)
    cursor = conn.cursor(dictionary=True)
    
    for rental_id in rental_ids:
        cursor.execute("""
            SELECT id, title, latitude, longitude, district, price 
            FROM rentals 
            WHERE id = %s
        """, (rental_id,))
        
        rental = cursor.fetchone()
        
        if rental:
            print(f"ID: {rental['id']}")
            print(f"   Title: {rental['title'][:50]}")
            print(f"   District: {rental['district']}")
            print(f"   Price: {rental['price']}")
            print(f"   Latitude: {rental['latitude']} (type: {type(rental['latitude'])})")
            print(f"   Longitude: {rental['longitude']} (type: {type(rental['longitude'])})")
            print()
        else:
            print(f"❌ Rental {rental_id} not found\n")
    
    cursor.close()
    conn.close()
    
except Exception as e:
    print(f"❌ Error: {e}")
