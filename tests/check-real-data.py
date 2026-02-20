#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Check database schema and real data
"""

import mysql.connector

conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support'
)
cursor = conn.cursor(dictionary=True)

# Check columns
cursor.execute("SHOW COLUMNS FROM rentals")
columns = cursor.fetchall()

print("\n📋 COLUMNS IN RENTALS TABLE:")
print("="*50)
for col in columns:
    print(f"  - {col['Field']} ({col['Type']})")

# Check data sources
print("\n📊 DATA SOURCE BREAKDOWN:")
print("="*50)

cursor.execute("SELECT data_source, COUNT(*) as count FROM rentals GROUP BY data_source")
sources = cursor.fetchall()

for source in sources:
    print(f"  {source['data_source']}: {source['count']} rentals")

# Check if any real Chotot data
cursor.execute("SELECT id, title, source_url FROM rentals WHERE source_url LIKE '%chotot.com%' LIMIT 5")
chotot_samples = cursor.fetchall()

if chotot_samples:
    print("\n✅ SAMPLE REAL CHOTOT DATA:")
    print("="*50)
    for r in chotot_samples:
        print(f"  ID {r['id']}: {r['title'][:50]}")
        print(f"    URL: {r['source_url']}")
else:
    print("\n❌ NO REAL CHOTOT DATA FOUND!")
    print("   All data might be fake/manual")

cursor.close()
conn.close()
