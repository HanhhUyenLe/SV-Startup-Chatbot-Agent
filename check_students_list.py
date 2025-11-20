#!/usr/bin/env python3
import mysql.connector

conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support'
)

cursor = conn.cursor()
cursor.execute("""
    SELECT s.id, s.student_code, u.email, u.full_name 
    FROM students s 
    INNER JOIN users u ON s.user_id = u.id 
    WHERE u.role = 'student' 
    LIMIT 10
""")

print("DANH SÁCH STUDENTS:")
print("=" * 80)
for row in cursor.fetchall():
    print(f"ID: {row[0]:3d} | Code: {row[1]:15s} | Email: {row[2]:30s} | Name: {row[3]}")

conn.close()
