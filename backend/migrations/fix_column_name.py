"""
Fix column name in SQL file
Replace 'course_code' with 'code' to match actual database schema
"""

sql_file = 'E:/DATT/chatbot_ui/backend/migrations/insert_dashboard_sample_data.sql'

# Read file
with open(sql_file, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace course_code with code
content = content.replace('course_code', 'code')

# Write back
with open(sql_file, 'w', encoding='utf-8') as f:
    f.write(content)

print("✅ Fixed: Replaced 'course_code' with 'code'")
print(f"📝 File: {sql_file}")
