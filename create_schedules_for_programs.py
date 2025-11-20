"""
Script tạo thời khóa biểu cho các ngành trong database
Tạo schedules cho các courses thuộc từng program
"""

import mysql.connector
from datetime import datetime, time
import random

# Database configuration
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'ntt_student_support'
}

# Danh sách phòng học
ROOMS = [
    'A101', 'A102', 'A103', 'A104', 'A105',
    'A201', 'A202', 'A203', 'A204', 'A205',
    'B101', 'B102', 'B103', 'B104', 'B105',
    'B201', 'B202', 'B203', 'B204', 'B205',
    'C101', 'C102', 'C103', 'C201', 'C202',
    'Lab1', 'Lab2', 'Lab3', 'Lab4', 'Lab5'
]

# Danh sách ngày trong tuần
DAYS_OF_WEEK = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']

# Danh sách khung giờ học (start_time, end_time, duration_hours)
TIME_SLOTS = [
    ('07:00:00', '09:00:00', 2),  # Sáng sớm
    ('07:30:00', '09:30:00', 2),  # Sáng sớm
    ('08:00:00', '10:00:00', 2),  # Sáng
    ('09:00:00', '11:00:00', 2),  # Sáng
    ('10:00:00', '12:00:00', 2),  # Sáng muộn
    ('13:00:00', '15:00:00', 2),  # Chiều
    ('14:00:00', '16:00:00', 2),  # Chiều
    ('15:00:00', '17:00:00', 2),  # Chiều muộn
    ('07:00:00', '11:00:00', 4),  # Buổi sáng dài (môn 4 tín)
    ('13:00:00', '17:00:00', 4),  # Buổi chiều dài (môn 4 tín)
]

def get_db_connection():
    """Kết nối database"""
    return mysql.connector.connect(**DB_CONFIG)

def get_programs():
    """Lấy danh sách các program"""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    query = """
        SELECT p.id, p.name, p.faculty_id, f.name as faculty_name
        FROM programs p
        LEFT JOIN faculties f ON p.faculty_id = f.id
        WHERE p.id IS NOT NULL
        ORDER BY p.id
        LIMIT 20
    """
    cursor.execute(query)
    programs = cursor.fetchall()
    
    cursor.close()
    conn.close()
    
    return programs

def get_courses_by_program(program_id):
    """Lấy danh sách courses theo program"""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    query = """
        SELECT id, code, name, credits, semester
        FROM courses
        WHERE program_id = %s AND status = 'active'
        ORDER BY semester, id
    """
    cursor.execute(query, (program_id,))
    courses = cursor.fetchall()
    
    cursor.close()
    conn.close()
    
    return courses

def get_all_active_courses():
    """Lấy tất cả các courses đang active (cho các program chưa có courses)"""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    query = """
        SELECT id, code, name, credits, semester, program_id
        FROM courses
        WHERE status = 'active'
        ORDER BY id
        LIMIT 50
    """
    cursor.execute(query)
    courses = cursor.fetchall()
    
    cursor.close()
    conn.close()
    
    return courses

def clear_existing_schedules():
    """Xóa các schedules hiện có (tùy chọn - cẩn thận!)"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    print("\n⚠️  Bạn có muốn xóa tất cả schedules hiện có không?")
    choice = input("Nhập 'YES' để xóa, nhấn Enter để bỏ qua: ")
    
    if choice.strip().upper() == 'YES':
        cursor.execute("DELETE FROM schedules")
        conn.commit()
        print(f"✅ Đã xóa {cursor.rowcount} schedules")
    else:
        print("⏭️  Giữ nguyên schedules hiện có")
    
    cursor.close()
    conn.close()

def create_schedule(course_id, room, day, start_time, end_time, semester, academic_year=2024):
    """Tạo một schedule mới"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    now = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    
    query = """
        INSERT INTO schedules 
        (course_id, instructor_id, room, day_of_week, start_time, end_time, 
         semester, academic_year, max_students, enrolled_count, status, 
         created_at, updated_at)
        VALUES 
        (%s, NULL, %s, %s, %s, %s, %s, %s, %s, 0, 'scheduled', %s, %s)
    """
    
    # Random max students: 30-50
    max_students = random.randint(30, 50)
    
    try:
        cursor.execute(query, (
            course_id, room, day, start_time, end_time,
            semester, academic_year, max_students, now, now
        ))
        conn.commit()
        schedule_id = cursor.lastrowid
        cursor.close()
        conn.close()
        return schedule_id
    except Exception as e:
        print(f"❌ Lỗi tạo schedule: {e}")
        cursor.close()
        conn.close()
        return None

def generate_schedules_for_course(course):
    """Tạo schedules cho một course (2-3 buổi/tuần)"""
    schedules_created = []
    
    # Số buổi học mỗi tuần (dựa trên số tín chỉ)
    credits = course['credits'] or 3
    sessions_per_week = 2 if credits <= 3 else 3
    
    # Lấy ngẫu nhiên các ngày trong tuần (không trùng)
    selected_days = random.sample(DAYS_OF_WEEK, min(sessions_per_week, len(DAYS_OF_WEEK)))
    
    for day in selected_days:
        # Chọn ngẫu nhiên khung giờ phù hợp với số tín chỉ
        suitable_slots = [slot for slot in TIME_SLOTS if slot[2] <= credits]
        if not suitable_slots:
            suitable_slots = TIME_SLOTS[:5]  # Fallback to 2-hour slots
        
        time_slot = random.choice(suitable_slots)
        room = random.choice(ROOMS)
        semester = course['semester'] or 1
        
        schedule_id = create_schedule(
            course['id'],
            room,
            day,
            time_slot[0],
            time_slot[1],
            semester
        )
        
        if schedule_id:
            schedules_created.append({
                'id': schedule_id,
                'course': course['name'],
                'day': day,
                'time': f"{time_slot[0]}-{time_slot[1]}",
                'room': room
            })
    
    return schedules_created

def main():
    """Hàm chính"""
    print("=" * 80)
    print("🎓 SCRIPT TẠO THỜI KHÓA BIỂU CHO CÁC NGÀNH")
    print("=" * 80)
    
    # Tùy chọn xóa schedules cũ
    clear_existing_schedules()
    
    # Lấy danh sách programs
    print("\n📚 Đang lấy danh sách programs...")
    programs = get_programs()
    print(f"✅ Tìm thấy {len(programs)} programs")
    
    # Lấy tất cả courses
    all_courses = get_all_active_courses()
    print(f"✅ Tìm thấy {len(all_courses)} courses")
    
    total_schedules_created = 0
    
    # Tạo schedules cho từng program
    for i, program in enumerate(programs, 1):
        print(f"\n{'='*80}")
        print(f"📖 [{i}/{len(programs)}] Program: {program['name']}")
        print(f"   Faculty: {program['faculty_name'] or 'N/A'}")
        print(f"{'='*80}")
        
        # Lấy courses của program này
        courses = get_courses_by_program(program['id'])
        
        # Nếu không có courses, lấy một số courses ngẫu nhiên từ danh sách chung
        if not courses:
            print(f"⚠️  Program này chưa có courses, sử dụng courses mẫu...")
            courses = random.sample(all_courses, min(5, len(all_courses)))
        
        print(f"   📚 Courses: {len(courses)}")
        
        program_schedules = 0
        
        for course in courses:
            print(f"\n   📘 Course: {course['code']} - {course['name']} ({course['credits']} tín chỉ)")
            
            schedules = generate_schedules_for_course(course)
            program_schedules += len(schedules)
            total_schedules_created += len(schedules)
            
            for schedule in schedules:
                print(f"      ✅ {schedule['day']:10s} {schedule['time']:15s} Phòng: {schedule['room']}")
        
        print(f"\n   📊 Tổng schedules cho program: {program_schedules}")
    
    # Tổng kết
    print(f"\n{'='*80}")
    print(f"🎉 HOÀN THÀNH!")
    print(f"{'='*80}")
    print(f"✅ Tổng số schedules đã tạo: {total_schedules_created}")
    print(f"✅ Cho {len(programs)} programs")
    print("\n💡 Bạn có thể kiểm tra schedules bằng câu lệnh SQL:")
    print("   SELECT s.*, c.code, c.name FROM schedules s")
    print("   LEFT JOIN courses c ON s.course_id = c.id")
    print("   ORDER BY s.day_of_week, s.start_time")
    print("="*80)

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n⚠️  Script bị hủy bởi người dùng")
    except Exception as e:
        print(f"\n❌ Lỗi: {e}")
        import traceback
        traceback.print_exc()
