"""
Insert all dashboard sample data using Python
"""
import mysql.connector
from datetime import datetime, timedelta

# Connect
conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support'
)

cursor = conn.cursor()

# Clear existing data
print("🗑️  Clearing existing test data...")
# Disable foreign key checks temporarily
cursor.execute("SET FOREIGN_KEY_CHECKS=0")
cursor.execute("DELETE FROM attendance_records WHERE student_id IN (1, 2, 8, 9)")
cursor.execute("DELETE FROM course_schedules WHERE student_id IN (1, 2, 8, 9)")
cursor.execute("DELETE FROM tuition WHERE student_id IN (1, 2, 8, 9)")
cursor.execute("DELETE FROM exams WHERE course_id <= 10")
cursor.execute("SET FOREIGN_KEY_CHECKS=1")
conn.commit()

# 1. INSERT COURSE SCHEDULES
print("\n📚 Inserting course schedules...")

schedules = [
    # Student 1 (ID: 7) - 5 courses
    (1, 1, 'monday', '07:30', '09:15', 'A101', 'Nhà A', 1, 2024, 'active'),
    (1, 2, 'monday', '09:30', '11:15', 'B202', 'Nhà B', 1, 2024, 'active'),
    (1, 3, 'tuesday', '13:30', '15:15', 'C303', 'Nhà C', 1, 2024, 'active'),
    (1, 4, 'wednesday', '07:30', '09:15', 'D104', 'Nhà D', 1, 2024, 'active'),
    (1, 5, 'thursday', '09:30', '11:15', 'E205', 'Nhà E', 1, 2024, 'active'),
    
    # Student 2 (ID: 8) - 5 courses
    (2, 1, 'monday', '07:30', '09:15', 'F101', 'Nhà F', 1, 2024, 'active'),
    (2, 2, 'monday', '13:30', '15:15', 'A102', 'Nhà A', 1, 2024, 'active'),
    (2, 9, 'tuesday', '07:30', '09:15', 'B201', 'Nhà B', 1, 2024, 'active'),
    (2, 3, 'wednesday', '09:30', '11:15', 'C302', 'Nhà C', 1, 2024, 'active'),
    (2, 10, 'friday', '13:30', '15:15', 'D103', 'Nhà D', 1, 2024, 'active'),
    
    # Student 8 (ID: 9) - 4 courses
    (9, 1, 'monday', '09:30', '11:15', 'E201', 'Nhà E', 1, 2024, 'active'),
    (9, 2, 'tuesday', '07:30', '09:15', 'F102', 'Nhà F', 1, 2024, 'active'),
    (9, 3, 'wednesday', '13:30', '15:15', 'A103', 'Nhà A', 1, 2024, 'active'),
    (9, 4, 'thursday', '07:30', '09:15', 'B203', 'Nhà B', 1, 2024, 'active'),
    
    # Student 9 (ID: 10) - 5 courses
    (10, 5, 'monday', '13:30', '15:15', 'C301', 'Nhà C', 1, 2024, 'active'),
    (10, 6, 'tuesday', '09:30', '11:15', 'D102', 'Nhà D', 1, 2024, 'active'),
    (10, 9, 'tuesday', '13:30', '15:15', 'E202', 'Nhà E', 1, 2024, 'active'),
    (10, 7, 'wednesday', '07:30', '09:15', 'F103', 'Nhà F', 1, 2024, 'active'),
    (10, 10, 'friday', '09:30', '11:15', 'A104', 'Nhà A', 1, 2024, 'active'),
]

cursor.executemany(
    """INSERT INTO course_schedules 
    (student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status)
    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
    schedules
)
conn.commit()
print(f"  ✅ Inserted {cursor.rowcount} course schedules")

# 2. INSERT ATTENDANCE RECORDS
print("\n📊 Generating attendance records...")

# Get all schedules with their IDs
cursor.execute("SELECT id, student_id, course_id FROM course_schedules WHERE student_id IN (1, 2, 8, 9)")
all_schedules = cursor.fetchall()

attendance_data = []
today = datetime.now().date()

# Attendance rates per student
attendance_rates = {
    1: 0.80,  # Student 1: 80%
    2: 0.95,  # Student 2: 95%
    8: 0.70,  # Student 8: 70% (critical)
    9: 0.90   # Student 9: 90%
}

import random

for schedule_id, student_id, course_id in all_schedules:
    rate = attendance_rates[student_id]
    
    # Generate 8 weeks of attendance
    for week in range(8):
        attendance_date = today - timedelta(weeks=8-week)
        
        # Randomly mark absent based on rate
        if random.random() < rate:
            status = 'present'
            note = None
        else:
            status = 'absent'
            note = 'Vắng không phép' if rate < 0.85 else 'Vắng có phép'
        
        attendance_data.append((
            student_id,
            course_id,
            schedule_id,  # Reference to course_schedules.id
            attendance_date,
            status,
            note,
            1,  # semester
            2024  # year
        ))

cursor.executemany(
    """INSERT INTO attendance_records 
    (student_id, course_id, schedule_id, attendance_date, status, notes, semester, year)
    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)""",
    attendance_data
)
conn.commit()
print(f"  ✅ Inserted {cursor.rowcount} attendance records")

# 3. INSERT EXAMS (using existing exams table schema)
print("\n📝 Inserting upcoming exams...")

# Structure: course_id, exam_type, exam_date, exam_time, duration, room, building, notes, status, semester, academic_year
exams = [
    (1, 'final', today + timedelta(days=7), '07:30', 90, 'A101', 'Nhà A', 'Thi cuối kỳ Lập trình căn bản', 'scheduled', '1', 2024),
    (2, 'final', today + timedelta(days=14), '09:30', 120, 'B201', 'Nhà B', 'Thi cuối kỳ Cấu trúc dữ liệu', 'scheduled', '1', 2024),
    (3, 'final', today + timedelta(days=15), '13:30', 90, 'C301', 'Nhà C', 'Thi cuối kỳ Lập trình hướng đối tượng', 'scheduled', '1', 2024),
    (4, 'final', today + timedelta(days=21), '07:30', 120, 'D101', 'Nhà D', 'Thi cuối kỳ Cơ sở dữ liệu', 'scheduled', '1', 2024),
    (5, 'final', today + timedelta(days=22), '09:30', 120, 'E201', 'Nhà E', 'Thi cuối kỳ Lập trình Web', 'scheduled', '1', 2024),
    (9, 'final', today + timedelta(days=28), '13:30', 90, 'A102', 'Nhà A', 'Thi cuối kỳ Kinh tế vi mô', 'scheduled', '1', 2024),
    (10, 'final', today + timedelta(days=29), '07:30', 120, 'F101', 'Nhà F', 'Thi cuối kỳ Quản trị học', 'scheduled', '1', 2024),
]

cursor.executemany(
    """INSERT INTO exams 
    (course_id, exam_type, exam_date, exam_time, duration, room, building, notes, status, semester, academic_year)
    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
    exams
)
conn.commit()
print(f"  ✅ Inserted {cursor.rowcount} exams")

# 4. INSERT TUITION (using existing tuition table)
print("\n💰 Inserting tuition records...")

# Structure: student_id, semester, academic_year, total_amount, paid_amount, due_date, status, notes
tuition = [
    (1, '1', 2024, 15000000, 15000000, today - timedelta(days=14), 'paid', 'Đã đóng đầy đủ học phí HK1/2024'),
    (2, '1', 2024, 15000000, 10000000, today + timedelta(days=15), 'partial', 'Đã nộp đợt 1, còn nợ 5 triệu'),
    (9, '1', 2024, 15000000, 0, today - timedelta(days=7), 'overdue', 'Chưa đóng học phí HK1/2024 - Quá hạn'),
    (10, '1', 2024, 15000000, 15000000, today - timedelta(days=20), 'paid', 'Đã đóng đầy đủ học phí HK1/2024'),
]

cursor.executemany(
    """INSERT INTO tuition 
    (student_id, semester, academic_year, total_amount, paid_amount, due_date, status, notes)
    VALUES (%s, %s, %s, %s, %s, %s, %s, %s)""",
    tuition
)
conn.commit()
print(f"  ✅ Inserted {cursor.rowcount} tuition records")

# VERIFICATION
print("\n" + "="*60)
print("FINAL VERIFICATION")
print("="*60)

cursor.execute("SELECT COUNT(*) FROM course_schedules WHERE student_id IN (1,8,9,10)")
print(f"  course_schedules: {cursor.fetchone()[0]} rows")

cursor.execute("SELECT COUNT(*) FROM attendance_records WHERE student_id IN (1,8,9,10)")
print(f"  attendance_records: {cursor.fetchone()[0]} rows")

cursor.execute("SELECT COUNT(*) FROM exams WHERE course_id <= 10")
print(f"  exams: {cursor.fetchone()[0]} rows")

cursor.execute("SELECT COUNT(*) FROM tuition WHERE student_id IN (1,8,9,10)")
print(f"  tuition: {cursor.fetchone()[0]} rows")

# Show sample schedule
cursor.execute("""
    SELECT s.full_name, c.name, cs.day_of_week, cs.start_time, cs.room
    FROM course_schedules cs
    JOIN students s ON cs.student_id = s.id
    JOIN courses c ON cs.course_id = c.id
    WHERE cs.student_id = 7
    LIMIT 3
""")
print("\n📚 Sample schedules for Student 1:")
for row in cursor.fetchall():
    print(f"  • {row[0]}: {row[1]} ({row[2]}, {row[3]}, {row[4]})")

cursor.close()
conn.close()

print("\n✅ ALL DATA INSERTED SUCCESSFULLY!")
