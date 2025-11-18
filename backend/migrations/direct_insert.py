"""
Directly execute the v2 SQL file
"""
import mysql.connector

# Connect
conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support',
    allow_local_infile=True
)

cursor = conn.cursor()

# Read and execute SQL file
with open('E:/DATT/chatbot_ui/backend/migrations/insert_dashboard_sample_data_v2.sql', 'r', encoding='utf-8') as f:
    sql_content = f.read()

# Split by semicolon and execute
statements = [s.strip() for s in sql_content.split(';') if s.strip() and not s.strip().startswith('--')]

print(f"📝 Found {len(statements)} SQL statements")

success_count = 0
error_count = 0

for i, statement in enumerate(statements, 1):
    if statement.strip():
        try:
            cursor.execute(statement)
            conn.commit()
            affected = cursor.rowcount
            print(f"  ✅ Statement {i}: {affected} rows affected")
            success_count += 1
        except mysql.connector.Error as e:
            print(f"  ❌ Statement {i}: {e.msg}")
            error_count += 1

print(f"\n📊 Summary: {success_count} success, {error_count} errors")

# Verify data
cursor.execute("SELECT COUNT(*) FROM course_schedules")
schedules = cursor.fetchone()[0]

cursor.execute("SELECT COUNT(*) FROM attendance_records")  
attendance = cursor.fetchone()[0]

cursor.execute("SELECT COUNT(*) FROM exams")
exams = cursor.fetchone()[0]

cursor.execute("SELECT COUNT(*) FROM tuition_payments")
tuition = cursor.fetchone()[0]

print(f"\n✅ Verification:")
print(f"   course_schedules: {schedules} rows")
print(f"   attendance_records: {attendance} rows")
print(f"   exams: {exams} rows")
print(f"   tuition_payments: {tuition} rows")

cursor.close()
conn.close()
