"""
Check rentals table schema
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
    
    cursor.execute("DESCRIBE rentals")
    columns = cursor.fetchall()
    
    print("📋 Rentals table schema:\n")
    for col in columns:
        print(f"   • {col[0]:20} | {col[1]:20} | Null: {col[2]:3} | Key: {col[3]:3} | Default: {col[4]}")
    
    # Check if chotot_id exists
    has_chotot_id = any('chotot' in str(col[0]).lower() for col in columns)
    
    if has_chotot_id:
        print("\n✅ Found 'chotot_id' or similar column!")
        
        # Sample data
        cursor.execute("SELECT id, title FROM rentals WHERE chotot_id = 127545893 LIMIT 1")
        sample = cursor.fetchone()
        if sample:
            print(f"   Database ID: {sample[0]}")
            print(f"   Title: {sample[1]}")
    else:
        print("\n❌ No 'chotot_id' column found")
        print("💡 API might be returning wrong ID field")
    
    cursor.close()
    conn.close()
    
except Exception as e:
    print(f"❌ Error: {e}")
