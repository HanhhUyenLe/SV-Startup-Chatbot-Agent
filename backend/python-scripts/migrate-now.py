"""Quick migration script - Execute add_rentals_table.sql"""

import mysql.connector

print("EXECUTING MIGRATION SQL...")

conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password=''
)

# Read SQL file
with open('../database/add_rentals_table.sql', 'r', encoding='utf-8') as f:
    sql = f.read()

# Execute each statement separately
statements = [s.strip() for s in sql.split(';') if s.strip()]

cursor = conn.cursor()

for i, stmt in enumerate(statements, 1):
    try:
        print(f"  Executing statement {i}/{len(statements)}...")
        cursor.execute(stmt)
    except Exception as e:
        print(f"  [WARN] Statement {i} error: {e}")
        continue

conn.commit()

# Verify
cursor.execute("SHOW TABLES FROM ntt_student_support LIKE 'rentals'")
result = cursor.fetchone()

if result:
    print(f"\n[SUCCESS] Table created: {result[0]}")
    
    cursor.execute("SELECT COUNT(*) FROM ntt_student_support.rentals")
    count = cursor.fetchone()[0]
    print(f"Current row count: {count}")
else:
    print("\n[ERROR] Table not found!")

cursor.close()
conn.close()

print("\nMigration complete!")
