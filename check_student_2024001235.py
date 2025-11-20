#!/usr/bin/env python3
import mysql.connector

conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support'
)

cursor = conn.cursor()
cursor.execute("SELECT id FROM students WHERE student_code = '2024001235'")
result = cursor.fetchone()

if result:
    student_id = result[0]
    print(f"✅ Student 2024001235 ID: {student_id}")
    
    # Kiểm tra enrollments hiện tại
    cursor.execute("SELECT COUNT(*) FROM enrollments WHERE student_id = %s", (student_id,))
    count = cursor.fetchone()[0]
    print(f"📊 Số enrollments hiện tại: {count}")
else:
    print("❌ Không tìm thấy student 2024001235")

conn.close()
