#!/usr/bin/env python3
"""
Fix Database Schema - Add listing_url Column
Executes SQL migration to add missing column
"""

import pymysql
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def add_listing_url_column():
    """Add listing_url column to rentals table"""
    try:
        # Connect to database
        connection = pymysql.connect(
            host=os.getenv('DB_HOST', 'localhost'),
            user=os.getenv('DB_USER', 'root'),
            password=os.getenv('DB_PASSWORD', ''),
            database=os.getenv('DB_NAME', 'ntt_student_support'),
            charset='utf8mb4',
            cursorclass=pymysql.cursors.DictCursor
        )
        
        print("✅ Connected to database")
        
        with connection.cursor() as cursor:
            # Check if column exists
            cursor.execute("""
                SELECT COUNT(*) as count
                FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = 'ntt_student_support'
                AND TABLE_NAME = 'rentals'
                AND COLUMN_NAME = 'listing_url'
            """)
            result = cursor.fetchone()
            
            if result['count'] > 0:
                print("⚠️ Column 'listing_url' already exists")
                return
            
            # Add column
            print("🔧 Adding column 'listing_url'...")
            cursor.execute("""
                ALTER TABLE rentals 
                ADD COLUMN listing_url VARCHAR(255) NULL 
                AFTER images
            """)
            connection.commit()
            
            print("✅ Column 'listing_url' added successfully!")
            
            # Verify
            cursor.execute("DESCRIBE rentals")
            columns = cursor.fetchall()
            
            print("\n📋 Updated Table Schema:")
            print("-" * 80)
            for col in columns:
                print(f"{col['Field']:20s} {col['Type']:20s} {col['Null']:8s} {col['Key']:8s}")
            
    except Exception as e:
        print(f"❌ Error: {e}")
        return False
    finally:
        if connection:
            connection.close()
            print("\n✅ Database connection closed")
    
    return True

if __name__ == '__main__':
    print("=" * 80)
    print("DATABASE SCHEMA FIX - Add listing_url Column")
    print("=" * 80)
    
    success = add_listing_url_column()
    
    if success:
        print("\n✅ Migration completed successfully!")
    else:
        print("\n❌ Migration failed!")
