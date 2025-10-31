"""
Quick Backend MySQL Connection Test
Tests direct MySQL connection from backend
"""

import mysql.connector
import sys

print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
print("🔍 BACKEND → MySQL CONNECTION TEST")
print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

# Backend database config (same as backend .env)
config = {
    'host': 'localhost',
    'database': 'ntt_student_support',
    'user': 'root',
    'password': '',
    'charset': 'utf8mb4'
}

print(f"📍 Connection Info:")
print(f"   Host:     {config['host']}")
print(f"   Database: {config['database']}")
print(f"   User:     {config['user']}")
print()

try:
    # Test 1: Basic Connection
    print("⏳ TEST 1: Connecting to MySQL...")
    conn = mysql.connector.connect(**config)
    print("✅ Connection successful!\n")
    
    cursor = conn.cursor(dictionary=True)
    
    # Test 2: Check Tables
    print("⏳ TEST 2: Checking database tables...")
    cursor.execute("""
        SELECT TABLE_NAME, ENGINE, TABLE_ROWS 
        FROM information_schema.TABLES 
        WHERE TABLE_SCHEMA = %s
        AND TABLE_NAME IN ('students', 'users', 'majors', 'rentals', 'news', 'faqs')
    """, (config['database'],))
    
    tables = cursor.fetchall()
    if not tables:
        print("❌ No tables found!")
    else:
        print(f"✅ Found {len(tables)} important tables:")
        for table in tables:
            engine = table['ENGINE'] or 'N/A'
            rows = table['TABLE_ROWS'] or 0
            print(f"   • {table['TABLE_NAME']:20s} (ENGINE={engine:10s}, rows={rows})")
    print()
    
    # Test 3: Query Students
    print("⏳ TEST 3: Querying students table...")
    try:
        cursor.execute("SELECT COUNT(*) as count FROM students")
        result = cursor.fetchone()
        print(f"✅ Students table OK - {result['count']} records\n")
    except mysql.connector.Error as e:
        print(f"❌ Error querying students: {e}\n")
    
    # Test 4: Query Rentals
    print("⏳ TEST 4: Querying rentals table...")
    try:
        cursor.execute("""
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN is_active = TRUE THEN 1 ELSE 0 END) as active,
                SUM(CASE WHEN verified = TRUE THEN 1 ELSE 0 END) as verified,
                SUM(CASE WHEN latitude IS NOT NULL AND longitude IS NOT NULL THEN 1 ELSE 0 END) as with_coords
            FROM rentals
        """)
        result = cursor.fetchone()
        
        print(f"✅ Rentals table OK:")
        print(f"   • Total:       {result['total']}")
        print(f"   • Active:      {result['active']}")
        print(f"   • Verified:    {result['verified']}")
        print(f"   • W/ Coords:   {result['with_coords']}")
        print()
    except mysql.connector.Error as e:
        if "1932" in str(e):
            print(f"❌ ERROR 1932: Rentals table exists but ENGINE=None (InnoDB corruption)")
            print(f"   → Need to rebuild InnoDB or use innodb_force_recovery\n")
        else:
            print(f"❌ Error querying rentals: {e}\n")
    
    # Test 5: Query Majors
    print("⏳ TEST 5: Querying majors table...")
    try:
        cursor.execute("SELECT COUNT(*) as count FROM majors")
        result = cursor.fetchone()
        print(f"✅ Majors table OK - {result['count']} records\n")
    except mysql.connector.Error as e:
        print(f"❌ Error querying majors: {e}\n")
    
    # Test 6: Query News
    print("⏳ TEST 6: Querying news table...")
    try:
        cursor.execute("SELECT COUNT(*) as count FROM news")
        result = cursor.fetchone()
        print(f"✅ News table OK - {result['count']} records\n")
    except mysql.connector.Error as e:
        print(f"❌ Error querying news: {e}\n")
    
    cursor.close()
    conn.close()
    
    print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    print("✅ ALL BACKEND TESTS COMPLETED")
    print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    sys.exit(0)
    
except mysql.connector.Error as e:
    print(f"\n❌ MySQL ERROR: {e}")
    print(f"   Error code: {e.errno if hasattr(e, 'errno') else 'Unknown'}")
    
    if "Can't connect" in str(e) or "2003" in str(e):
        print("\n⚠️  DIAGNOSE:")
        print("   1. MySQL server is NOT running")
        print("   2. Start MySQL via XAMPP Control Panel")
        print("   3. Or run: net start MySQL80 (as admin)")
    elif "1932" in str(e):
        print("\n⚠️  DIAGNOSE:")
        print("   1. InnoDB tables corrupted (ENGINE=None)")
        print("   2. Follow MySQL recovery steps in FIX_MYSQL.md")
        print("   3. Or use: innodb_force_recovery = 1 in my.ini")
    
    print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    sys.exit(1)
    
except Exception as e:
    print(f"\n❌ UNEXPECTED ERROR: {e}")
    sys.exit(1)
