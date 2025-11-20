#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Tạo enrollments cho TẤT CẢ students trong database
"""

import mysql.connector
from mysql.connector import Error
from datetime import datetime

def create_enrollments_for_all():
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
            
            # Lấy tất cả students
            cursor.execute("""
                SELECT s.id, s.student_code, u.email, u.full_name
                FROM students s
                INNER JOIN users u ON s.user_id = u.id
                WHERE u.role = 'student'
                ORDER BY s.id
            """)
            
            students = cursor.fetchall()
            print(f"📚 Tìm thấy {len(students)} students")
            print("=" * 80)
            
            if len(students) == 0:
                print("❌ Không có students nào!")
                return
            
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
            print(f"📖 Tìm thấy {len(courses)} courses có schedules")
            print()
            
            if len(courses) == 0:
                print("❌ Không có courses nào có schedules!")
                return
            
            # Loop qua từng student
            current_year = 2024
            semester = 'HK1'
            total_created = 0
            
            for student_id, student_code, email, full_name in students:
                print(f"\n👤 Student: {student_code} - {full_name}")
                print(f"   Email: {email}")
                
                # Xóa enrollments cũ nếu có
                cursor.execute("DELETE FROM enrollments WHERE student_id = %s", (student_id,))
                deleted = cursor.rowcount
                if deleted > 0:
                    print(f"   🗑️  Xóa {deleted} enrollments cũ")
                
                # Tạo enrollments mới
                student_created = 0
                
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
                        datetime.now().date(),
                        'enrolled',
                        False,
                        1,
                        datetime.now(),
                        datetime.now()
                    )
                    
                    cursor.execute(insert_query, values)
                    student_created += 1
                
                connection.commit()
                total_created += student_created
                print(f"   ✅ Tạo {student_created} enrollments")
                
                # Kiểm tra schedules
                cursor.execute("""
                    SELECT COUNT(DISTINCT s.id)
                    FROM schedules s
                    INNER JOIN enrollments e ON s.course_id = e.course_id
                    WHERE e.student_id = %s AND e.status = 'enrolled'
                """, (student_id,))
                
                schedule_count = cursor.fetchone()[0]
                print(f"   📅 Có {schedule_count} schedules")
            
            print("\n" + "=" * 80)
            print(f"✨ HOÀN TẤT!")
            print(f"   Tổng số students: {len(students)}")
            print(f"   Tổng enrollments đã tạo: {total_created}")
            print(f"   Trung bình: {total_created // len(students)} enrollments/student")
            print("=" * 80)
            
    except Error as e:
        print(f"❌ Database Error: {e}")
        
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()
            print("\n✅ Đã đóng kết nối database")

if __name__ == "__main__":
    print("=" * 80)
    print("TẠO ENROLLMENTS CHO TẤT CẢ STUDENTS")
    print("=" * 80)
    print()
    
    response = input("⚠️  Xác nhận tạo enrollments cho tất cả students? (yes/no): ")
    
    if response.lower() in ['yes', 'y']:
        create_enrollments_for_all()
    else:
        print("\n❌ Đã hủy!")
