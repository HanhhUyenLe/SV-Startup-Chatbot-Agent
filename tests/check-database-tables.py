"""
Check if rentals table exists in ntt_student_support database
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
    cursor = conn.cursor()
    
    # Check if rentals table exists
    cursor.execute("SHOW TABLES")
    tables = cursor.fetchall()
    
    print("📊 Tables in 'ntt_student_support' database:\n")
    for table in tables:
        print(f"   • {table[0]}")
    
    print()
    
    # Check if rentals table exists
    has_rentals = any('rentals' in str(table[0]).lower() for table in tables)
    
    if has_rentals:
        print("✅ 'rentals' table EXISTS")
        
        # Count records
        cursor.execute("SELECT COUNT(*) FROM rentals")
        count = cursor.fetchone()[0]
        print(f"📈 Total rentals: {count}")
        
        # Sample one record
        cursor.execute("SELECT id, title, latitude, longitude FROM rentals LIMIT 1")
        sample = cursor.fetchone()
        if sample:
            print(f"\n📝 Sample rental:")
            print(f"   ID: {sample[0]}")
            print(f"   Title: {sample[1]}")
            print(f"   Latitude: {sample[2]}")
            print(f"   Longitude: {sample[3]}")
    else:
        print("❌ 'rentals' table does NOT exist in this database!")
        print("\n💡 This might be a student management database, not rental data")
    
    cursor.close()
    conn.close()
    
except Exception as e:
    print(f"❌ Error: {e}")
