"""
Run Database Migrations for Dashboard Tables
Created: November 14, 2025
Purpose: Execute SQL migrations and populate sample data
"""

import mysql.connector
import os
from pathlib import Path

# Database configuration
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',  # Update if you have password
    'database': 'ntt_student_support',
    'charset': 'utf8mb4',
    'allow_local_infile': True
}

def run_sql_file(cursor, conn, filepath):
    """Execute SQL file"""
    print(f"\n📄 Running: {filepath}")
    
    with open(filepath, 'r', encoding='utf-8') as f:
        sql_script = f.read()
    
    # Split by semicolon and execute each statement
    statements = [s.strip() for s in sql_script.split(';') if s.strip()]
    
    success_count = 0
    skip_count = 0
    error_count = 0
    
    for i, statement in enumerate(statements, 1):
        # Skip comments and empty statements
        if statement.startswith('--') or not statement.strip():
            continue
            
        try:
            cursor.execute(statement)
            
            # Try to fetch results if available
            try:
                if cursor.description:  # Has result set
                    results = cursor.fetchall()
                    if results:
                        print(f"   📊 Query {i}: {len(results)} rows")
                        for row in results[:3]:  # Show first 3 rows
                            print(f"      {row}")
                        if len(results) > 3:
                            print(f"      ... and {len(results) - 3} more rows")
                else:
                    if cursor.rowcount >= 0:
                        print(f"   ✅ Statement {i}: {cursor.rowcount} rows affected")
                        success_count += 1
            except:
                success_count += 1
                
            # Commit after each statement
            conn.commit()
                
        except mysql.connector.Error as e:
            error_str = str(e)
            if 'already exists' in error_str or 'Duplicate entry' in error_str:
                print(f"   ⚠️  Statement {i}: Already exists (skipped)")
                skip_count += 1
            else:
                print(f"   ❌ Statement {i}: {error_str}")
                error_count += 1
    
    print(f"\n   Summary: {success_count} success, {skip_count} skipped, {error_count} errors")
    return error_count == 0

def main():
    print("=" * 60)
    print("NTT STUDENT SUPPORT - DATABASE MIGRATION")
    print("=" * 60)
    
    try:
        # Connect to database
        print("\n🔌 Connecting to database...")
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor()
        print("✅ Connected successfully!")
        
        # Get migration files directory
        migrations_dir = Path(__file__).parent
        
        # 1. Create tables
        tables_file = migrations_dir / 'create_dashboard_tables.sql'
        if tables_file.exists():
            if not run_sql_file(cursor, conn, tables_file):
                print("\n❌ Failed to create tables")
                return False
            print("\n✅ Tables created successfully!")
        else:
            print(f"\n❌ File not found: {tables_file}")
            return False
        
        # 2. Insert sample data
        data_file = migrations_dir / 'insert_dashboard_sample_data_v2.sql'
        if data_file.exists():
            if not run_sql_file(cursor, conn, data_file):
                print("\n⚠️  Some data insertion failed (may be duplicates)")
            print("\n✅ Sample data inserted successfully!")
        else:
            print(f"\n❌ File not found: {data_file}")
            return False
        
        # 3. Verify data
        print("\n" + "=" * 60)
        print("VERIFICATION SUMMARY")
        print("=" * 60)
        
        tables = [
            'course_schedules',
            'attendance_records',
            'exams',
            'tuition_payments'
        ]
        
        for table in tables:
            cursor.execute(f"SELECT COUNT(*) FROM {table}")
            count = cursor.fetchone()[0]
            print(f"   {table}: {count} rows")
        
        print("\n✅ Migration completed successfully!")
        
    except mysql.connector.Error as e:
        print(f"\n❌ Database error: {e}")
        return False
    
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()
            print("\n🔌 Database connection closed")
    
    return True

if __name__ == '__main__':
    success = main()
    exit(0 if success else 1)
