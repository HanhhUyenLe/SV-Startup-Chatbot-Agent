"""
Rebuild MySQL Database - Drop & Recreate from Schema
CAUTION: This will DELETE all data and recreate fresh database!
"""

import mysql.connector
import sys
import os

print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
print("⚠️  DATABASE REBUILD SCRIPT")
print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")
print("⚠️  WARNING: This will DELETE the entire database!")
print("⚠️  All data will be lost!")
print("")

# Confirm
confirm = input("Type 'YES' to continue, or anything else to cancel: ")
if confirm != 'YES':
    print("\n❌ Cancelled by user.")
    sys.exit(0)

print("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
print("🔄 STARTING DATABASE REBUILD...")
print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

# Database config
DB_NAME = 'ntt_student_support'
config = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'charset': 'utf8mb4'
}

# Schema file path
SCHEMA_FILE = '../database/schema.sql'
if not os.path.exists(SCHEMA_FILE):
    print(f"❌ Schema file not found: {SCHEMA_FILE}")
    print(f"   Looking in: {os.path.abspath(SCHEMA_FILE)}")
    sys.exit(1)

try:
    # Step 1: Connect to MySQL (without database)
    print("⏳ STEP 1: Connecting to MySQL server...")
    conn = mysql.connector.connect(**config)
    cursor = conn.cursor()
    print("✅ Connected to MySQL\n")
    
    # Step 2: Drop existing database
    print(f"⏳ STEP 2: Dropping database '{DB_NAME}'...")
    try:
        cursor.execute(f"DROP DATABASE IF EXISTS {DB_NAME}")
        print(f"✅ Dropped database '{DB_NAME}'\n")
    except mysql.connector.Error as e:
        print(f"⚠️  Warning: {e}\n")
    
    # Step 3: Create new database
    print(f"⏳ STEP 3: Creating database '{DB_NAME}'...")
    cursor.execute(f"""
        CREATE DATABASE {DB_NAME}
        CHARACTER SET utf8mb4
        COLLATE utf8mb4_unicode_ci
    """)
    print(f"✅ Created database '{DB_NAME}'\n")
    
    # Step 4: Switch to new database
    print(f"⏳ STEP 4: Switching to database '{DB_NAME}'...")
    cursor.execute(f"USE {DB_NAME}")
    print(f"✅ Using database '{DB_NAME}'\n")
    
    # Step 5: Read schema file
    print(f"⏳ STEP 5: Reading schema file...")
    with open(SCHEMA_FILE, 'r', encoding='utf-8') as f:
        schema_sql = f.read()
    
    # Count statements
    statements = [s.strip() for s in schema_sql.split(';') if s.strip()]
    print(f"✅ Read schema file: {len(statements)} SQL statements\n")
    
    # Step 6: Execute schema
    print(f"⏳ STEP 6: Executing schema statements...")
    executed = 0
    for i, statement in enumerate(statements):
        if not statement.strip():
            continue
        try:
            cursor.execute(statement)
            executed += 1
            # Show progress every 5 statements
            if (i + 1) % 5 == 0:
                print(f"   Executed {executed} statements...")
        except mysql.connector.Error as e:
            # Skip if table already exists or minor errors
            if "already exists" not in str(e).lower():
                print(f"⚠️  Warning on statement {i+1}: {e}")
    
    conn.commit()
    print(f"✅ Executed {executed} statements successfully\n")
    
    # Step 7: Verify tables
    print(f"⏳ STEP 7: Verifying tables...")
    cursor.execute("""
        SELECT TABLE_NAME, ENGINE, TABLE_ROWS
        FROM information_schema.TABLES
        WHERE TABLE_SCHEMA = %s
        ORDER BY TABLE_NAME
    """, (DB_NAME,))
    
    tables = cursor.fetchall()
    if not tables:
        print("❌ No tables found!")
    else:
        print(f"✅ Found {len(tables)} tables:\n")
        for table_name, engine, rows in tables:
            engine_str = engine or 'N/A'
            print(f"   • {table_name:25s} (ENGINE={engine_str:10s}, rows={rows or 0})")
    
    cursor.close()
    conn.close()
    
    print("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    print("✅ DATABASE REBUILD COMPLETE!")
    print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")
    
    print("📝 NEXT STEPS:")
    print("")
    print("  1. Test connection:")
    print("     python test-backend-mysql.py")
    print("")
    print("  2. Import data (if needed):")
    print("     - Rentals: python ../scripts/scrape-all-hcm.py")
    print("     - Students: Import via backend API or phpMyAdmin")
    print("")
    print("  3. Test chatbot:")
    print("     cd ..")
    print("     python app.py")
    print("")
    
    sys.exit(0)
    
except mysql.connector.Error as e:
    print(f"\n❌ MySQL ERROR: {e}")
    print(f"   Error code: {e.errno if hasattr(e, 'errno') else 'Unknown'}")
    
    if "Can't connect" in str(e) or "2003" in str(e):
        print("\n⚠️  MySQL server is not running!")
        print("   Start MySQL via XAMPP Control Panel")
    elif "Access denied" in str(e):
        print("\n⚠️  Access denied!")
        print("   Check MySQL username/password")
    
    sys.exit(1)
    
except FileNotFoundError as e:
    print(f"\n❌ FILE ERROR: {e}")
    print(f"   Schema file not found: {SCHEMA_FILE}")
    sys.exit(1)
    
except Exception as e:
    print(f"\n❌ UNEXPECTED ERROR: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
