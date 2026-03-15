#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Check database content and source_url uniqueness
"""

import mysql.connector

conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support'
)
cursor = conn.cursor()

# Check recent records
print("\n📋 LATEST 20 RECORDS (to see if duplicates exist):")
print("=" * 120)
print(f"{'ID':<5} {'Title':<50} {'Source URL':<60}")
print("=" * 120)

cursor.execute('''
    SELECT id, LEFT(title, 50) as title, source_url 
    FROM rentals 
    ORDER BY id DESC 
    LIMIT 20
''')

for row in cursor.fetchall():
    print(f"{row[0]:<5} {row[1]:<50} {row[2]:<60}")

# Check URL duplicates
print("\n\n🔍 CHECK URL DUPLICATES (URLs that appear more than once):")
print("=" * 120)

cursor.execute('''
    SELECT source_url, COUNT(*) as count
    FROM rentals
    GROUP BY source_url
    HAVING count > 1
''')

duplicates = cursor.fetchall()

if duplicates:
    print(f"Found {len(duplicates)} duplicate URLs:")
    for url, count in duplicates[:10]:
        print(f"   • {url}: {count} times")
else:
    print("✅ NO DUPLICATES FOUND - All source_urls are unique")

# Summary
cursor.execute('SELECT COUNT(*) FROM rentals')
total = cursor.fetchone()[0]

cursor.execute('SELECT COUNT(DISTINCT source_url) FROM rentals')
unique_urls = cursor.fetchone()[0]

print("\n\n📊 SUMMARY:")
print(f"   • Total records: {total}")
print(f"   • Unique source_urls: {unique_urls}")
print(f"   • Duplicates: {total - unique_urls}")

cursor.close()
conn.close()
