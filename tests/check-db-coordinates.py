import mysql.connector

conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support'
)
cursor = conn.cursor()

# Check schema
cursor.execute("DESCRIBE rentals")
columns = cursor.fetchall()

print("Current rentals table schema:")
print("-" * 80)
for col in columns:
    print(f"{col[0]:20} | {col[1]:20} | Null: {col[2]:5} | Key: {col[3]:5} | Default: {col[4]}")

print("\n" + "=" * 80)

# Check if we have coordinates
cursor.execute("SELECT id, latitude, longitude, address FROM rentals LIMIT 5")
rows = cursor.fetchall()

print("\nSample data:")
for row in rows:
    print(f"ID {row[0]}: lat={row[1]}, lon={row[2]}, address={row[3]}")

cursor.close()
conn.close()
