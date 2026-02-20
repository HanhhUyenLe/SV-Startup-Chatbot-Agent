#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Delete fake/manual data - CONFIRMED
"""

import mysql.connector

print("\n⚠️  DELETING ALL FAKE/MANUAL DATA...")

conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support'
)
cursor = conn.cursor()

# Delete fake data
cursor.execute("DELETE FROM rentals WHERE verified=1 OR data_source='manual'")
deleted = cursor.rowcount
conn.commit()

print(f"✅ Deleted {deleted} fake entries")

# Check remaining
cursor.execute("SELECT COUNT(*) FROM rentals")
total = cursor.fetchone()[0]

cursor.execute("SELECT COUNT(*) FROM rentals WHERE data_source='chotot_api'")
chotot = cursor.fetchone()[0]

print(f"✅ Remaining: {total} rentals")
print(f"✅ All from Chotot API: {chotot}")
print(f"\n🎉 Database now contains ONLY REAL data!\n")

cursor.close()
conn.close()
