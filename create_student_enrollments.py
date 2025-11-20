#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Tạo enrollments cho student1 để có thời khóa biểu
"""

import mysql.connector
from mysql.connector import Error
import random
from datetime import datetime

def create_enrollments():
    try:
        # Kết nối database
        connection = mysql.connector.connect(
            host='localhost',
            user='root',
            password='',
            database='ntt_student_support'
        )
        
        if connection.is_connected():
            cursor = connection.cursor()
            
            # Lấy student ID 2 (student_code = 2024001235 - đang login)
            cursor.execute("SELECT id, student_code FROM students WHERE student_code = '2024001235' LIMIT 1")
            student_row = cursor.fetchone()
            
            if not student_row:
                print("❌ Không tìm thấy student 2024001235")
                return
            
            student_id = student_row[0]
            student_code = student_row[1]
            print(f"✅ Tìm thấy {student_code} với ID: {student_id}")
            
            # Xóa enrollments cũ nếu có
            cursor.execute("DELETE FROM enrollments WHERE student_id = %s", (student_id,))
            print(f"🗑️  Đã xóa {cursor.rowcount} enrollments cũ")
            
            # Lấy danh sách courses có schedules
            cursor.execute("""
                SELECT DISTINCT c.id, c.code, c.name, c.credits, c.semester
                FROM courses c
                INNER JOIN schedules s ON c.id = s.course_id
                WHERE s.status = 'scheduled'
                ORDER BY c.semester, c.code
                LIMIT 10
            """)
            
            courses = cursor.fetchall()
            print(f"\n📚 Tìm thấy {len(courses)} courses có schedules")
            
            if len(courses) == 0:
                print("❌ Không có courses nào có schedules!")
                return
            
            # Tạo enrollments
            current_year = 2024
            semester = 'HK1'
            created_count = 0
            
            for course in courses:
                course_id, code, name, credits, course_semester = course
                
                insert_query = """
                    INSERT INTO enrollments 
                    (student_id, course_id, semester, academic_year, enrollment_date,
                     status, is_retake, attempts, created_at, updated_at)
                    VALUES 
                    (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """
                
                values = (
                    student_id,
                    course_id,
                    semester,
                    current_year,
                    datetime.now().date(),  # enrollment_date
                    'enrolled',
                    False,  # is_retake
                    1,      # attempts
                    datetime.now(),
                    datetime.now()
                )
                
                cursor.execute(insert_query, values)
                created_count += 1
                print(f"  ✅ Đăng ký: {code} - {name} ({credits} tín chỉ)")
            
            connection.commit()
            
            print(f"\n✨ Tạo thành công {created_count} enrollments cho {student_code}")
            
            # Kiểm tra lại
            cursor.execute("""
                SELECT COUNT(*) 
                FROM enrollments 
                WHERE student_id = %s AND status = 'enrolled'
            """, (student_id,))
            
            total = cursor.fetchone()[0]
            print(f"📊 Tổng số enrollments: {total}")
            
            # Kiểm tra schedules
            cursor.execute("""
                SELECT COUNT(DISTINCT s.id)
                FROM schedules s
                INNER JOIN enrollments e ON s.course_id = e.course_id
                WHERE e.student_id = %s AND e.status = 'enrolled'
            """, (student_id,))
            
            schedule_count = cursor.fetchone()[0]
            print(f"📅 Tổng số schedules: {schedule_count}")
            
    except Error as e:
        print(f"❌ Database Error: {e}")
        
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()
            print("\n✅ Đã đóng kết nối database")

if __name__ == "__main__":
    print("=" * 60)
    print("TẠO ENROLLMENTS CHO STUDENT")
    print("=" * 60)
    create_enrollments()
