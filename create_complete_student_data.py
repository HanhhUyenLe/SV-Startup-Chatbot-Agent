#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Tạo TOÀN BỘ data cho students theo ngành học:
1. Enrollments (courses đã đăng ký)
2. Schedules (lịch học theo courses)
3. Exams (lịch thi)
4. Student Grades (bảng điểm)
5. Library Resources (tài liệu theo ngành)
"""

import mysql.connector
from mysql.connector import Error
from datetime import datetime, timedelta
import random

def create_complete_student_data():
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
            print("TẠO TOÀN BỘ DATA CHO STUDENTS THEO NGÀNH HỌC")
            print("=" * 80)
            
            # 1. Lấy tất cả students với major_id
            cursor.execute("""
                SELECT s.id, s.student_code, u.full_name, s.major_id, m.name as major_name
                FROM students s
                INNER JOIN users u ON s.user_id = u.id
                LEFT JOIN majors m ON s.major_id = m.id
                WHERE u.role = 'student'
                ORDER BY s.id
            """)
            
            students = cursor.fetchall()
            print(f"\n📚 Tìm thấy {len(students)} students\n")
            
            total_enrollments = 0
            total_exams = 0
            total_grades = 0
            total_resources = 0
            
            for student_id, student_code, full_name, major_id, major_name in students:
                print(f"\n{'='*80}")
                print(f"👤 {student_code} - {full_name}")
                print(f"   Ngành: {major_name or 'Chưa xác định'} (Major ID: {major_id})")
                
                if not major_id:
                    # Nếu không có major, gán ngẫu nhiên
                    cursor.execute("SELECT id FROM majors WHERE status = 'active' ORDER BY RAND() LIMIT 1")
                    random_major = cursor.fetchone()
                    if random_major:
                        major_id = random_major[0]
                        cursor.execute("UPDATE students SET major_id = %s WHERE id = %s", (major_id, student_id))
                        print(f"   ⚠️  Gán ngành ngẫu nhiên: Major ID {major_id}")
                
                # 2. Lấy courses - ưu tiên courses có schedules
                cursor.execute("""
                    SELECT DISTINCT c.id, c.code, c.name, c.credits, c.semester, c.program_id
                    FROM courses c
                    WHERE c.status = 'active'
                    AND EXISTS (SELECT 1 FROM schedules s WHERE s.course_id = c.id AND s.status = 'scheduled')
                    ORDER BY RAND()
                    LIMIT 12
                """)
                
                courses = cursor.fetchall()
                
                if len(courses) == 0:
                    # Fallback: lấy bất kỳ courses nào
                    cursor.execute("""
                        SELECT id, code, name, credits, semester, program_id
                        FROM courses
                        WHERE status = 'active'
                        ORDER BY RAND()
                        LIMIT 12
                    """)
                    courses = cursor.fetchall()
                
                if len(courses) == 0:
                    print(f"   ❌ Không có courses nào")
                    continue
                
                print(f"   📖 Tìm thấy {len(courses)} courses")
                
                # Lấy program_id từ course đầu tiên
                program_id = courses[0][5] if courses and len(courses[0]) > 5 else None
                
                # Xóa data cũ
                cursor.execute("DELETE FROM enrollments WHERE student_id = %s", (student_id,))
                cursor.execute("DELETE FROM student_grades WHERE student_id = %s", (student_id,))
                
                # 3. TẠO ENROLLMENTS
                semester = 'HK1'
                academic_year = 2024
                enrolled_count = 0
                
                for course_id, code, name, credits, course_semester, _ in courses:
                    cursor.execute("""
                        INSERT INTO enrollments 
                        (student_id, course_id, semester, academic_year, enrollment_date,
                         status, is_retake, attempts, created_at, updated_at)
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                    """, (
                        student_id, course_id, semester, academic_year,
                        datetime.now().date(), 'enrolled', False, 1,
                        datetime.now(), datetime.now()
                    ))
                    enrolled_count += 1
                
                connection.commit()
                total_enrollments += enrolled_count
                print(f"   ✅ Tạo {enrolled_count} enrollments")
                
                # 4. TẠO EXAMS từ schedules
                cursor.execute("""
                    SELECT DISTINCT s.course_id, c.code, c.name
                    FROM schedules s
                    INNER JOIN courses c ON s.course_id = c.id
                    WHERE s.course_id IN (
                        SELECT course_id FROM enrollments WHERE student_id = %s
                    )
                    LIMIT 10
                """, (student_id,))
                
                exam_courses = cursor.fetchall()
                exams_created = 0
                
                for course_id, code, name in exam_courses:
                    # Tạo 2 exams: giữa kỳ và cuối kỳ
                    exam_types = [
                        ('midterm', 'Thi giữa kỳ', 30, datetime.now() + timedelta(days=random.randint(15, 30))),
                        ('final', 'Thi cuối kỳ', 60, datetime.now() + timedelta(days=random.randint(60, 90)))
                    ]
                    
                    for exam_type, exam_name, duration, exam_date in exam_types:
                        try:
                            cursor.execute("""
                                INSERT INTO exams 
                                (course_id, exam_name, exam_type, exam_date, duration, 
                                 room, max_students, semester, academic_year, status, created_at, updated_at)
                                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                            """, (
                                course_id, f"{exam_name} - {code}", exam_type, exam_date,
                                duration, f"P{random.choice(['A', 'B', 'C'])}{random.randint(101, 305)}",
                                40, semester, academic_year, 'scheduled',
                                datetime.now(), datetime.now()
                            ))
                            exams_created += 1
                        except:
                            pass  # Skip nếu đã tồn tại
                
                connection.commit()
                total_exams += exams_created
                print(f"   ✅ Tạo {exams_created} exams")
                
                # 5. TẠO STUDENT GRADES
                grades_created = 0
                grade_values = {
                    'A+': (4.0, 95, 100),
                    'A': (4.0, 90, 94),
                    'B+': (3.5, 85, 89),
                    'B': (3.0, 80, 84),
                    'C+': (2.5, 75, 79),
                    'C': (2.0, 70, 74),
                    'D+': (1.5, 65, 69),
                    'D': (1.0, 60, 64),
                    'F': (0.0, 0, 59)
                }
                
                for course_id, code, name, credits, course_semester, _ in courses[:8]:  # 8 courses đã có điểm
                    # Random grade
                    grade_letter = random.choices(
                        list(grade_values.keys()),
                        weights=[5, 15, 20, 25, 20, 10, 3, 2, 0],  # Phân bố điểm
                        k=1
                    )[0]
                    
                    gpa_score, min_score, max_score = grade_values[grade_letter]
                    total_score = random.uniform(min_score, max_score)
                    midterm_score = total_score * 0.3 + random.uniform(-5, 5)
                    final_score = total_score * 0.7 + random.uniform(-5, 5)
                    attendance_score = random.uniform(8, 10)
                    
                    # Clamp scores
                    midterm_score = max(0, min(100, midterm_score))
                    final_score = max(0, min(100, final_score))
                    total_score = max(0, min(100, total_score))
                    
                    try:
                        cursor.execute("""
                            INSERT INTO student_grades
                            (student_id, course_id, course_code, course_name, semester, credits,
                             attendance_score, midterm_score, final_score, total_score, grade, 
                             gpa_score, status, grade_date, created_at, updated_at)
                            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                        """, (
                            student_id, course_id, code, name, semester, credits,
                            round(attendance_score, 2), round(midterm_score, 2), 
                            round(final_score, 2), round(total_score, 2), grade_letter,
                            gpa_score, 'passed' if gpa_score > 0 else 'failed',
                            datetime.now().date(), datetime.now(), datetime.now()
                        ))
                        grades_created += 1
                    except:
                        pass  # Skip nếu duplicate
                
                connection.commit()
                total_grades += grades_created
                print(f"   ✅ Tạo {grades_created} grades")
                
                # 6. TẠO LIBRARY RESOURCES theo program
                if program_id:
                    resources_created = 0
                    
                    # Tạo resources cho từng course
                    for course_id, code, name, credits, course_semester, _ in courses[:5]:
                        resource_types = [
                            ('book', 'Sách giáo trình', f'Giáo trình {name}'),
                            ('ebook', 'Sách điện tử', f'E-book {name}'),
                            ('video', 'Video bài giảng', f'Video {name}'),
                            ('article', 'Bài báo', f'Tài liệu tham khảo {name}')
                        ]
                        
                        for res_type, res_type_name, res_title in resource_types[:2]:  # 2 resources/course
                            try:
                                cursor.execute("""
                                    INSERT INTO library_resources
                                    (title, type, category, author, publisher, published_year,
                                     isbn, language, pages, format, description, location,
                                     quantity, available_quantity, program_id, status, created_at, updated_at)
                                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                                """, (
                                    res_title, res_type, 'Học tập', 'Tác giả', 'NXB Giáo dục',
                                    2024, f'ISBN-{random.randint(1000000, 9999999)}', 'vi',
                                    random.randint(100, 500), res_type, f'Tài liệu cho môn {name}',
                                    f'Kệ {random.choice(["A", "B", "C"])}.{random.randint(1, 20)}',
                                    random.randint(3, 10), random.randint(1, 5), program_id,
                                    'available', datetime.now(), datetime.now()
                                ))
                                resources_created += 1
                            except:
                                pass
                    
                    connection.commit()
                    total_resources += resources_created
                    print(f"   ✅ Tạo {resources_created} library resources")
            
            print("\n" + "=" * 80)
            print("✨ HOÀN TẤT TẠO DATA CHO TẤT CẢ STUDENTS!")
            print("=" * 80)
            print(f"📊 Tổng kết:")
            print(f"   - Tổng students: {len(students)}")
            print(f"   - Tổng enrollments: {total_enrollments}")
            print(f"   - Tổng exams: {total_exams}")
            print(f"   - Tổng grades: {total_grades}")
            print(f"   - Tổng library resources: {total_resources}")
            print("=" * 80)
            
    except Error as e:
        print(f"❌ Database Error: {e}")
        import traceback
        traceback.print_exc()
        
    finally:
        if connection.is_connected():
            cursor.close()
            connection.close()
            print("\n✅ Đã đóng kết nối database")

if __name__ == "__main__":
    create_complete_student_data()
