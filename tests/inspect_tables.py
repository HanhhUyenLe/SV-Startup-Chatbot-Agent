"""
Inspect tables and engines in the ntt_student_support database
"""
import mysql.connector

config = {
    'host': 'localhost',
    'database': 'ntt_student_support',
    'user': 'root',
    'password': '',
    'charset': 'utf8mb4'
}

try:
    conn = mysql.connector.connect(**config)
    cursor = conn.cursor()
    cursor.execute("SELECT TABLE_NAME, ENGINE, TABLE_ROWS, DATA_LENGTH, INDEX_LENGTH FROM information_schema.TABLES WHERE TABLE_SCHEMA = %s", (config['database'],))
    rows = cursor.fetchall()
    if not rows:
        print(f"No tables found in database {config['database']}")
    else:
        print(f"Tables in database {config['database']}:\n")
        for r in rows:
            print(f"- {r[0]} (ENGINE={r[1]}, rows={r[2]}, data={r[3]}, idx={r[4]})")

    # Try SHOW CREATE TABLE rentals
    try:
        cursor.execute("SHOW CREATE TABLE rentals")
        create = cursor.fetchone()
        if create:
            print("\nSHOW CREATE TABLE rentals:\n")
            print(create[1])
    except mysql.connector.Error as e:
        print(f"\nError running SHOW CREATE TABLE rentals: {e}")

    cursor.close()
    conn.close()
except mysql.connector.Error as e:
    print(f"MySQL error: {e}")
except Exception as e:
    print(f"Unexpected error: {e}")
