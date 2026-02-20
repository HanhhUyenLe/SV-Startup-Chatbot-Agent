#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Backup existing rentals and clean database for fresh scraping
"""

import mysql.connector
import json
from datetime import datetime

def backup_rentals():
    """Backup current rentals to JSON file"""
    
    conn = mysql.connector.connect(
        host='localhost',
        user='root',
        password='',
        database='ntt_student_support'
    )
    cursor = conn.cursor(dictionary=True)
    
    # Get all rentals
    cursor.execute('SELECT * FROM rentals')
    rows = cursor.fetchall()
    
    # Convert to JSON-serializable format
    backup_data = []
    for row in rows:
        rental = {}
        for key, value in row.items():
            rental[key] = str(value) if value is not None else None
        backup_data.append(rental)
    
    # Save to file
    backup_file = f'rentals_backup_{datetime.now().strftime("%Y%m%d_%H%M%S")}.json'
    with open(backup_file, 'w', encoding='utf-8') as f:
        json.dump(backup_data, f, ensure_ascii=False, indent=2)
    
    print(f"✅ Backed up {len(backup_data)} rentals to {backup_file}")
    
    cursor.close()
    conn.close()
    
    return len(backup_data)

def clean_rentals():
    """Delete all rentals from database"""
    
    conn = mysql.connector.connect(
        host='localhost',
        user='root',
        password='',
        database='ntt_student_support'
    )
    cursor = conn.cursor()
    
    # Delete all
    cursor.execute('DELETE FROM rentals')
    deleted_count = cursor.rowcount
    
    # Reset auto-increment
    cursor.execute('ALTER TABLE rentals AUTO_INCREMENT = 1')
    
    conn.commit()
    cursor.close()
    conn.close()
    
    print(f"✅ Deleted {deleted_count} rentals from database")
    print(f"✅ Reset auto-increment to 1")

if __name__ == '__main__':
    print("\n" + "=" * 80)
    print("🗑️  BACKUP AND CLEAN RENTALS DATABASE")
    print("=" * 80)
    
    # Backup
    print("\n📦 Step 1: Backup current data...")
    backup_count = backup_rentals()
    
    # Confirm
    print(f"\n⚠️  WARNING: About to delete {backup_count} rentals from database!")
    confirm = input("   Continue? (type 'DELETE' to confirm): ").strip()
    
    if confirm == 'DELETE':
        print("\n🗑️  Step 2: Cleaning database...")
        clean_rentals()
        print("\n✅ DONE! Database is now clean and ready for fresh scraping.")
    else:
        print("\n❌ Cancelled. No data was deleted.")
    
    print("\n" + "=" * 80)
