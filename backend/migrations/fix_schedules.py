"""
Check courses and fix course_schedules insertion
"""
import mysql.connector

conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support'
)

cursor = conn.cursor()

print("=" * 60)
print("CHECKING COURSES")
print("=" * 60)

# Check existing courses
cursor.execute("SELECT id, course_code, course_name FROM courses LIMIT 10")
courses = cursor.fetchall()
for cid, code, name in courses:
    print(f"ID {cid:3}: {code:10} - {name}")

print("\n" + "=" * 60)
print("INSERTING COURSE SCHEDULES MANUALLY")
print("=" * 60)

# Get actual course IDs for the codes we need
course_map = {}
for code in ['CS101', 'MATH101', 'ENG101', 'GDTC101', 'PHY101', 'CHEM101', 'CS102', 'DB101']:
    cursor.execute(f"SELECT id FROM courses WHERE course_code = '{code}' LIMIT 1")
    result = cursor.fetchone()
    if result:
        course_map[code] = result[0]
        print(f"   {code}: ID = {result[0]}")
    else:
        print(f"   ❌ {code}: NOT FOUND")

# If courses don't exist with these codes, use existing course IDs
if not course_map:
    print("\n⚠️  Using existing course IDs instead...")
    cursor.execute("SELECT id FROM courses LIMIT 8")
    existing_ids = [row[0] for row in cursor.fetchall()]
    course_map = {
        'CS101': existing_ids[0] if len(existing_ids) > 0 else 1,
        'MATH101': existing_ids[1] if len(existing_ids) > 1 else 2,
        'ENG101': existing_ids[2] if len(existing_ids) > 2 else 3,
        'GDTC101': existing_ids[3] if len(existing_ids) > 3 else 4,
        'PHY101': existing_ids[4] if len(existing_ids) > 4 else 5,
        'CHEM101': existing_ids[5] if len(existing_ids) > 5 else 6,
        'CS102': existing_ids[6] if len(existing_ids) > 6 else 7,
        'DB101': existing_ids[7] if len(existing_ids) > 7 else 8,
    }
    for code, cid in course_map.items():
        print(f"   {code}: ID = {cid}")

# Insert schedules for student 1 (ID: 7)
schedules = [
    (7, course_map['CS101'], 'monday', '07:30', '09:15', 'A101', 'Nhà A'),
    (7, course_map['MATH101'], 'monday', '09:30', '11:15', 'B202', 'Nhà B'),
    (7, course_map['ENG101'], 'tuesday', '13:30', '15:15', 'C301', 'Nhà C'),
    (7, course_map['PHY101'], 'wednesday', '07:30', '09:15', 'D101', 'Nhà D'),
    (7, course_map['GDTC101'], 'friday', '15:15', '17:00', 'SÂN VẬN ĐỘNG', 'Khu thể thao'),
]

print("\nInserting schedules...")
for student_id, course_id, day, start, end, room, building in schedules:
    try:
        cursor.execute("""
            INSERT INTO course_schedules 
            (student_id, course_id, day_of_week, start_time, end_time, room, building, semester, year, status)
            VALUES (%s, %s, %s, %s, %s, %s, %s, 1, 2024, 'active')
        """, (student_id, course_id, day, start, end, room, building))
        print(f"   ✅ Student {student_id}, Course {course_id}, {day}")
    except Exception as e:
        print(f"   ❌ Error: {e}")

conn.commit()

# Verify
cursor.execute("SELECT COUNT(*) FROM course_schedules WHERE student_id = 7")
count = cursor.fetchone()[0]
print(f"\n✅ Student 7 now has {count} course schedules")

cursor.close()
conn.close()
