"""
Check actual database schema
"""

import mysql.connector

conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support'
)

cursor = conn.cursor()

tables = ['admission_methods', 'admission_timeline', 'admission_scores', 'majors']

for table in tables:
    print(f"\n=== {table} ===")
    cursor.execute(f"DESCRIBE {table}")
    for row in cursor.fetchall():
        print(f"  {row[0]} - {row[1]}")

cursor.close()
conn.close()
