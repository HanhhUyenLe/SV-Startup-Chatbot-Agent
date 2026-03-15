#!/usr/bin/env python
"""Run database migration - Create rentals table"""

import mysql.connector
from mysql.connector import Error
import os
from dotenv import load_dotenv

load_dotenv()

print("=" * 60)
print("DATABASE MIGRATION - CREATE RENTALS TABLE")
print("=" * 60)

# Get DB config
config = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'database': os.getenv('DB_NAME', 'ntt_student_support'),
    'user': os.getenv('DB_USER', 'root'),
    'password': os.getenv('DB_PASSWORD', ''),
    'charset': 'utf8mb4'
}

print(f"\nConnecting to {config['database']}...")

try:
    connection = mysql.connector.connect(**config)
    cursor = connection.cursor()
    
    print("[CONNECTED] Running migration...")
    
    # Read migration SQL (go up one level to find database folder)
    migration_file = os.path.join(os.path.dirname(__file__), '..', 'database', 'add_rentals_table.sql')
    
    if not os.path.exists(migration_file):
        print(f"[ERROR] Migration file not found: {migration_file}")
        exit(1)
    
    with open(migration_file, 'r', encoding='utf-8') as f:
        sql_script = f.read()
    
    # Split and execute statements
    statements = [s.strip() for s in sql_script.split(';') if s.strip()]
    
    for i, statement in enumerate(statements, 1):
        if statement.upper().startswith(('CREATE', 'ALTER', 'USE')):
            print(f"\nExecuting statement {i}/{len(statements)}...")
            cursor.execute(statement)
            print(f"  [SUCCESS] {statement[:60]}...")
    
    connection.commit()
    
    # Verify table created
    cursor.execute("SHOW TABLES LIKE 'rentals'")
    result = cursor.fetchone()
    
    if result:
        print("\n[SUCCESS] Table 'rentals' created!")
        
        # Show table structure
        cursor.execute("DESCRIBE rentals")
        columns = cursor.fetchall()
        
        print("\nTable structure:")
        print(f"  Total columns: {len(columns)}")
        for col in columns[:10]:  # Show first 10
            print(f"    - {col[0]} ({col[1]})")
        if len(columns) > 10:
            print(f"    ... and {len(columns) - 10} more columns")
    else:
        print("\n[ERROR] Table not created!")
    
    cursor.close()
    connection.close()
    
    print("\n[SUCCESS] Migration complete!")
    print("=" * 60)

except Error as e:
    print(f"\n[ERROR] Migration failed: {e}")
    import traceback
    traceback.print_exc()

except FileNotFoundError:
    print("\n[ERROR] Migration file not found: database/add_rentals_table.sql")
