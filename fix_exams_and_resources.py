#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Fix exams và library resources cho students
"""

import mysql.connector
from datetime import datetime, timedelta
import random

def fix_exams_and_resources():
    try:
        connection = mysql.connector.connect(
            host='localhost',
            user='root',
            password='',
            database='ntt_student_support'
        )
        
        if connection.is_connected():
            cursor = connection.cursor()
            
            print("=" * 80)
            print("FIX EXAMS VÀ LIBRARY RESOURCES")
            print("=" * 80)
            
            # 1. TẠO EXAMS CHO TẤT CẢ STUDENTS
            print("\n📝 Tạo exams...")
            
            # Lấy tất cả enrollments
            cursor.execute("""
                SELECT DISTINCT e.course_id, c.code, c.name, e.semester, e.academic_year
                FROM enrollments e
                INNER JOIN courses c ON e.course_id = c.id
                WHERE e.status = 'enrolled'
            """)
            
            enrolled_courses = cursor.fetchall()
            print(f"   Tìm thấy {len(enrolled_courses)} courses cần tạo exams")
            
            exams_created = 0
            
            for course_id, code, name, semester, academic_year in enrolled_courses:
                # Tạo 2 exams cho mỗi course: midterm và final
                exam_types = [
                    ('midterm', f'Thi giữa kỳ - {name}', 60, datetime.now() + timedelta(days=random.randint(20, 35))),
                    ('final', f'Thi cuối kỳ - {name}', 90, datetime.now() + timedelta(days=random.randint(65, 85)))
                ]
                
                for exam_type, exam_name, duration, exam_date in exam_types:
                    # Kiểm tra xem đã có exam chưa
                    cursor.execute("""
                        SELECT COUNT(*) FROM exams 
                        WHERE course_id = %s AND exam_type = %s AND semester = %s
                    """, (course_id, exam_type, semester))
                    
                    if cursor.fetchone()[0] == 0:
                        try:
                            cursor.execute("""
                                INSERT INTO exams 
                                (course_id, exam_name, exam_type, exam_date, duration, 
                                 room, max_students, semester, academic_year, status, created_at, updated_at)
                                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                            """, (
                                course_id, exam_name, exam_type, exam_date.strftime('%Y-%m-%d %H:%M:%S'),
                                duration, f"P{random.choice(['A', 'B', 'C'])}{random.randint(101, 305)}",
                                50, semester, academic_year, 'scheduled',
                                datetime.now(), datetime.now()
                            ))
                            exams_created += 1
                        except Exception as e:
                            pass  # Skip nếu lỗi
            
            connection.commit()
            print(f"   ✅ Tạo {exams_created} exams mới")
            
            # 2. TẠO LIBRARY RESOURCES THEO COURSES
            print("\n📚 Tạo library resources...")
            
            # Lấy tất cả courses đang được học
            cursor.execute("""
                SELECT DISTINCT c.id, c.code, c.name, e.semester
                FROM courses c
                INNER JOIN enrollments e ON c.id = e.course_id
                WHERE c.status = 'active'
            """)
            
            active_courses = cursor.fetchall()
            print(f"   Tìm thấy {len(active_courses)} courses cần tạo resources")
            
            resources_created = 0
            
            # category: course_material, exam, video, ebook, lab_manual
            resource_configs = [
                ('course_material', 'pdf', 'Giáo trình'),
                ('ebook', 'pdf', 'Sách điện tử'),
                ('video', 'mp4', 'Video bài giảng'),
                ('exam', 'pdf', 'Đề thi mẫu'),
                ('lab_manual', 'pdf', 'Hướng dẫn thực hành')
            ]
            
            for course_id, code, name, semester in active_courses:
                # Tạo 2-3 resources cho mỗi course
                num_resources = random.randint(2, 3)
                
                for i in range(num_resources):
                    category, file_type, prefix = random.choice(resource_configs)
                    
                    title = f"{prefix} - {name}"
                    description = f"Tài liệu {prefix.lower()} cho môn {name} ({code})"
                    
                    # Kiểm tra xem đã có resource chưa
                    cursor.execute("""
                        SELECT COUNT(*) FROM library_resources 
                        WHERE title = %s AND course_code = %s
                    """, (title, code))
                    
                    if cursor.fetchone()[0] == 0:
                        try:
                            cursor.execute("""
                                INSERT INTO library_resources
                                (title, description, category, file_type, file_url, file_size,
                                 course_code, course_name, semester, upload_date, download_count,
                                 tags, uploaded_by, is_active, created_at, updated_at)
                                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                            """, (
                                title,
                                description,
                                category,
                                file_type,
                                f'/uploads/library/{code}_{category}_{i+1}.{file_type}',
                                random.randint(500000, 5000000),  # 500KB - 5MB
                                code,
                                name,
                                semester,
                                datetime.now(),
                                random.randint(0, 50),
                                f'{{"tags": ["{category}", "{code}", "học tập"]}}',
                                1,  # admin user
                                1,  # active
                                datetime.now(),
                                datetime.now()
                            ))
                            resources_created += 1
                        except Exception as e:
                            print(f"      ⚠️  Lỗi tạo resource: {str(e)[:80]}")
            
            connection.commit()
            print(f"   ✅ Tạo {resources_created} library resources mới")
            
            # 3. THỐNG KÊ CUỐI CÙNG
            print("\n" + "=" * 80)
            print("📊 THỐNG KÊ SAU KHI FIX:")
            print("=" * 80)
            
            cursor.execute("SELECT COUNT(*) FROM exams")
            total_exams = cursor.fetchone()[0]
            print(f"   📝 Tổng exams: {total_exams}")
            
            cursor.execute("SELECT COUNT(*) FROM library_resources")
            total_resources = cursor.fetchone()[0]
            print(f"   📚 Tổng library resources: {total_resources}")
            
            cursor.execute("SELECT COUNT(*) FROM enrollments")
            total_enrollments = cursor.fetchone()[0]
            print(f"   📖 Tổng enrollments: {total_enrollments}")
            
            cursor.execute("SELECT COUNT(*) FROM student_grades")
            total_grades = cursor.fetchone()[0]
            print(f"   📊 Tổng student grades: {total_grades}")
            
            print("=" * 80)
            print("✨ HOÀN TẤT!")
            print("=" * 80)
            
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()
            print("\n✅ Đã đóng kết nối database")

if __name__ == "__main__":
    fix_exams_and_resources()
