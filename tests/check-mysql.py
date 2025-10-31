"""
MySQL Connection Checker & Fixer
Kiểm tra và hướng dẫn fix MySQL connection
"""

import mysql.connector
import subprocess
import sys

print("🔧 MYSQL CONNECTION DIAGNOSTIC TOOL")
print("=" * 60)

# Test connection
print("\n1️⃣ Testing MySQL connection...")

config = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'ntt_student_support'
}

try:
    conn = mysql.connector.connect(**config)
    cursor = conn.cursor()
    
    # Test query
    cursor.execute("SELECT COUNT(*) FROM rentals")
    count = cursor.fetchone()[0]
    
    cursor.close()
    conn.close()
    
    print(f"   ✅ MySQL is RUNNING!")
    print(f"   ✅ Database connected successfully")
    print(f"   ✅ Found {count} rentals in database")
    print("\n🎉 EVERYTHING IS WORKING!")
    print("   Your chatbot should work now. Try refreshing the browser.")
    
except mysql.connector.errors.InterfaceError as e:
    if "2003" in str(e) or "10061" in str(e):
        print("   ❌ MySQL Server is NOT RUNNING!")
        print("\n" + "=" * 60)
        print("🔧 HOW TO FIX:")
        print("=" * 60)
        print("\n📌 OPTION 1: XAMPP Control Panel (RECOMMENDED)")
        print("   1. Open XAMPP Control Panel")
        print("   2. Find 'MySQL' in the list")
        print("   3. Click 'Start' button")
        print("   4. Wait for status to show 'Running'")
        print("   5. Run this script again to verify")
        
        print("\n📌 OPTION 2: Windows Services")
        print("   1. Press Win + R")
        print("   2. Type: services.msc")
        print("   3. Find 'MySQL' or 'MySQL80'")
        print("   4. Right-click → Start")
        
        print("\n📌 OPTION 3: Command Line (Administrator)")
        print("   Run one of these commands:")
        print("   • net start MySQL")
        print("   • net start MySQL80")
        
        print("\n" + "=" * 60)
        print("⚠️  AFTER STARTING MySQL:")
        print("   1. Run this script again: python check-mysql.py")
        print("   2. Refresh your browser")
        print("   3. Try chatbot query again")
        print("=" * 60)
        
        sys.exit(1)
    else:
        print(f"   ❌ Connection error: {e}")
        sys.exit(1)
        
except mysql.connector.errors.ProgrammingError as e:
    if "1049" in str(e):
        print("   ❌ Database 'ntt_student_support' does NOT exist!")
        print("   💡 You may need to run database setup scripts")
    else:
        print(f"   ❌ Database error: {e}")
    sys.exit(1)
    
except Exception as e:
    print(f"   ❌ Unexpected error: {e}")
    sys.exit(1)
