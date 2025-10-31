#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Fix data_source for all existing Chotot rentals
"""

import mysql.connector

conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support'
)
cursor = conn.cursor()

print("\n🔧 FIXING DATA_SOURCE...")
print("="*50)

# Fix NULL/empty data_source for Chotot rentals
cursor.execute("""
    UPDATE rentals 
    SET data_source = 'scraped'
    WHERE (data_source IS NULL OR data_source = '')
    AND source_url LIKE '%chotot.com%'
""")

fixed = cursor.rowcount
conn.commit()

print(f"✅ Fixed {fixed} Chotot rentals")

# Delete manual/fake entries
cursor.execute("DELETE FROM rentals WHERE data_source = 'manual'")
deleted = cursor.rowcount
conn.commit()

print(f"✅ Deleted {deleted} fake/manual entries")

# Summary
cursor.execute("SELECT data_source, COUNT(*) as count FROM rentals GROUP BY data_source")
summary = cursor.fetchall()

print("\n📊 FINAL SUMMARY:")
print("="*50)
for source, count in summary:
    source_name = source if source else '(empty)'
    print(f"  {source_name}: {count} rentals")

cursor.execute("SELECT COUNT(*) FROM rentals")
total = cursor.fetchone()[0]

print(f"\n✅ Total: {total} REAL rentals from Chotot")
print("🎉 Database cleaned successfully!\n")

cursor.close()
conn.close()
