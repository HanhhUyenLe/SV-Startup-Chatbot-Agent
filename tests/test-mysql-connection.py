"""
Test MySQL Connection for Rental Search
Quick diagnostic tool to check if MySQL is running
"""

import mysql.connector
import sys

def test_mysql_connection():
    """Test MySQL connection with detailed error reporting"""
    config = {
        'host': 'localhost',
        'database': 'ntt_student_support',
        'user': 'root',
        'password': '',
        'charset': 'utf8mb4'
    }
    
    print("🔍 Testing MySQL Connection...")
    print(f"   Host: {config['host']}")
    print(f"   Database: {config['database']}")
    print(f"   User: {config['user']}")
    print()
    
    try:
        # Attempt connection
        print("⏳ Connecting to MySQL...")
        conn = mysql.connector.connect(**config)
        
        print("✅ MySQL connection successful!")
        
        # Test query
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT COUNT(*) as count FROM rentals WHERE is_active = TRUE")
        result = cursor.fetchone()
        
        print(f"✅ Database query successful!")
        print(f"   Total active rentals: {result['count']}")
        
        # Test specific query (Quận 12)
        cursor.execute("""
            SELECT COUNT(*) as count 
            FROM rentals 
            WHERE district = 'Quận 12' AND is_active = TRUE
        """)
        result = cursor.fetchone()
        print(f"   Rentals in Quận 12: {result['count']}")
        
        cursor.close()
        conn.close()
        
        print("\n✅ ALL TESTS PASSED - MySQL is working correctly!")
        return True
        
    except mysql.connector.Error as e:
        print(f"\n❌ MySQL ERROR: {e}")
        print(f"   Error code: {e.errno if hasattr(e, 'errno') else 'Unknown'}")
        
        if "Can't connect" in str(e) or "2003" in str(e):
            print("\n⚠️  DIAGNOSE:")
            print("   1. MySQL server is NOT running")
            print("   2. Start MySQL via XAMPP Control Panel")
            print("   3. Or run: net start MySQL80 (as admin)")
        elif "Access denied" in str(e):
            print("\n⚠️  DIAGNOSE:")
            print("   1. Wrong username or password")
            print("   2. Check MySQL credentials")
        elif "Unknown database" in str(e):
            print("\n⚠️  DIAGNOSE:")
            print("   1. Database 'ntt_student_support' does not exist")
            print("   2. Import database schema from database/schema.sql")
        
        return False
        
    except Exception as e:
        print(f"\n❌ UNEXPECTED ERROR: {e}")
        return False

if __name__ == "__main__":
    success = test_mysql_connection()
    sys.exit(0 if success else 1)
