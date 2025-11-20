"""
Script kiểm tra và hiển thị thời khóa biểu đã tạo
"""

import mysql.connector
from datetime import datetime

# Database configuration
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '',
    'database': 'ntt_student_support'
}

def get_db_connection():
    """Kết nối database"""
    return mysql.connector.connect(**DB_CONFIG)

def check_schedules_statistics():
    """Kiểm tra thống kê schedules"""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    print("=" * 80)
    print("📊 THỐNG KÊ THỜI KHÓA BIỂU")
    print("=" * 80)
    
    # Tổng số schedules
    cursor.execute("SELECT COUNT(*) as total FROM schedules")
    total = cursor.fetchone()['total']
    print(f"\n✅ Tổng số schedules: {total}")
    
    # Schedules theo ngày trong tuần
    print("\n📅 Schedules theo ngày trong tuần:")
    print("-" * 80)
    query = """
        SELECT 
            day_of_week,
            COUNT(*) as count
        FROM schedules
        GROUP BY day_of_week
        ORDER BY FIELD(day_of_week, 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')
    """
    cursor.execute(query)
    for row in cursor.fetchall():
        print(f"  {row['day_of_week']:12s}: {row['count']:3d} buổi học")
    
    # Schedules theo semester
    print("\n📚 Schedules theo học kỳ:")
    print("-" * 80)
    query = """
        SELECT 
            semester,
            COUNT(*) as count
        FROM schedules
        GROUP BY semester
        ORDER BY semester
    """
    cursor.execute(query)
    for row in cursor.fetchall():
        semester = row['semester'] or 'N/A'
        print(f"  Học kỳ {semester:5s}: {row['count']:3d} schedules")
    
    # Schedules theo phòng học (top 10)
    print("\n🏫 Top 10 phòng học sử dụng nhiều nhất:")
    print("-" * 80)
    query = """
        SELECT 
            room,
            COUNT(*) as count
        FROM schedules
        GROUP BY room
        ORDER BY count DESC
        LIMIT 10
    """
    cursor.execute(query)
    for i, row in enumerate(cursor.fetchall(), 1):
        print(f"  {i:2d}. Phòng {row['room']:10s}: {row['count']:3d} buổi")
    
    cursor.close()
    conn.close()

def view_schedules_by_program():
    """Xem schedules theo program"""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    print("\n" + "=" * 80)
    print("📖 THỜI KHÓA BIỂU THEO CHƯƠNG TRÌNH ĐÀO TẠO")
    print("=" * 80)
    
    # Lấy danh sách programs có schedules
    query = """
        SELECT DISTINCT
            p.id,
            p.name,
            f.name as faculty_name,
            COUNT(DISTINCT s.id) as schedule_count
        FROM programs p
        LEFT JOIN faculties f ON p.faculty_id = f.id
        LEFT JOIN courses c ON c.program_id = p.id
        LEFT JOIN schedules s ON s.course_id = c.id
        WHERE s.id IS NOT NULL
        GROUP BY p.id, p.name, f.name
        ORDER BY schedule_count DESC
        LIMIT 5
    """
    cursor.execute(query)
    programs = cursor.fetchall()
    
    for program in programs:
        print(f"\n{'=' * 80}")
        print(f"Program: {program['name']}")
        print(f"Khoa: {program['faculty_name'] or 'N/A'}")
        print(f"Số schedules: {program['schedule_count']}")
        print(f"{'=' * 80}")
        
        # Lấy schedules của program
        query = """
            SELECT 
                c.code,
                c.name as course_name,
                c.credits,
                s.day_of_week,
                s.start_time,
                s.end_time,
                s.room,
                s.semester
            FROM schedules s
            JOIN courses c ON s.course_id = c.id
            WHERE c.program_id = %s
            ORDER BY s.day_of_week, s.start_time
            LIMIT 10
        """
        cursor.execute(query, (program['id'],))
        schedules = cursor.fetchall()
        
        if schedules:
            print(f"\n{'Mã MH':<12} {'Tên môn học':<35} {'TC':<4} {'Thứ':<12} {'Giờ':<15} {'Phòng':<8}")
            print("-" * 95)
            
            for sch in schedules:
                print(f"{sch['code']:<12} {sch['course_name'][:33]:<35} {sch['credits']:<4} "
                      f"{sch['day_of_week']:<12} {str(sch['start_time'])[:5]}-{str(sch['end_time'])[:5]:<9} {sch['room']:<8}")
    
    cursor.close()
    conn.close()

def view_timetable_by_day():
    """Xem thời khóa biểu theo ngày (mẫu)"""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    print("\n" + "=" * 80)
    print("📅 THỜI KHÓA BIỂU THEO NGÀY (Mẫu - Thứ 2)")
    print("=" * 80)
    
    query = """
        SELECT 
            s.start_time,
            s.end_time,
            s.room,
            c.code,
            c.name as course_name,
            c.credits,
            s.max_students,
            s.enrolled_count
        FROM schedules s
        JOIN courses c ON s.course_id = c.id
        WHERE s.day_of_week = 'monday'
        ORDER BY s.start_time, s.room
        LIMIT 20
    """
    cursor.execute(query)
    schedules = cursor.fetchall()
    
    if schedules:
        print(f"\n{'Giờ học':<15} {'Phòng':<10} {'Mã MH':<12} {'Tên môn học':<35} {'Sĩ số':<10}")
        print("-" * 90)
        
        for sch in schedules:
            time_slot = f"{str(sch['start_time'])[:5]}-{str(sch['end_time'])[:5]}"
            capacity = f"{sch['enrolled_count']}/{sch['max_students']}"
            print(f"{time_slot:<15} {sch['room']:<10} {sch['code']:<12} "
                  f"{sch['course_name'][:33]:<35} {capacity:<10}")
    
    cursor.close()
    conn.close()

def export_schedules_summary():
    """Xuất tổng kết schedules"""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    print("\n" + "=" * 80)
    print("💾 XUẤT TỔNG KẾT DỮ LIỆU")
    print("=" * 80)
    
    # Schedules overview
    query = """
        SELECT 
            COUNT(DISTINCT s.id) as total_schedules,
            COUNT(DISTINCT c.id) as total_courses,
            COUNT(DISTINCT c.program_id) as total_programs,
            COUNT(DISTINCT s.room) as total_rooms,
            AVG(s.max_students) as avg_capacity
        FROM schedules s
        JOIN courses c ON s.course_id = c.id
    """
    cursor.execute(query)
    summary = cursor.fetchone()
    
    print(f"\n📊 Tổng quan:")
    print(f"  • Tổng schedules: {summary['total_schedules']}")
    print(f"  • Tổng courses có lịch: {summary['total_courses']}")
    print(f"  • Tổng programs có lịch: {summary['total_programs']}")
    print(f"  • Tổng phòng học: {summary['total_rooms']}")
    print(f"  • Sĩ số trung bình: {summary['avg_capacity']:.1f}")
    
    # Time slots usage
    print(f"\n⏰ Phân bố giờ học:")
    query = """
        SELECT 
            HOUR(start_time) as hour,
            COUNT(*) as count
        FROM schedules
        GROUP BY HOUR(start_time)
        ORDER BY hour
    """
    cursor.execute(query)
    for row in cursor.fetchall():
        bar = '█' * (row['count'] // 5)
        print(f"  {row['hour']:02d}:00 | {bar} ({row['count']})")
    
    cursor.close()
    conn.close()

def main():
    """Hàm chính"""
    print("=" * 80)
    print("🔍 KIỂM TRA THỜI KHÓA BIỂU")
    print("=" * 80)
    
    try:
        # 1. Thống kê
        check_schedules_statistics()
        
        # 2. Xem theo program
        view_schedules_by_program()
        
        # 3. Xem theo ngày
        view_timetable_by_day()
        
        # 4. Tổng kết
        export_schedules_summary()
        
        print("\n" + "=" * 80)
        print("✅ HOÀN THÀNH KIỂM TRA!")
        print("=" * 80)
        
    except Exception as e:
        print(f"\n❌ Lỗi: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()
