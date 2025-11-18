"""
Quick script to check admin users in database
"""
import mysql.connector
import sys

try:
    # Connect to database
    conn = mysql.connector.connect(
        host='localhost',
        user='root',
        password='',  # XAMPP default no password
        database='ntt_student_support'
    )
    
    cursor = conn.cursor(dictionary=True)
    
    # Check admin users
    print("=" * 60)
    print("ADMIN USERS IN DATABASE")
    print("=" * 60)
    
    cursor.execute("""
        SELECT id, email, role, full_name, created_at 
        FROM users 
        WHERE role = 'admin'
        ORDER BY id
        LIMIT 10
    """)
    
    admins = cursor.fetchall()
    
    if not admins:
        print("\n⚠️  NO ADMIN USERS FOUND!")
        print("\nCreating default admin account...")
        
        # Hash password 'admin123' using bcrypt
        import bcrypt
        password_hash = bcrypt.hashpw('admin123'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        
        cursor.execute("""
            INSERT INTO users (email, password, role, full_name, created_at, updated_at)
            VALUES (%s, %s, %s, %s, NOW(), NOW())
        """, ('admin@ntt.edu.vn', password_hash, 'admin', 'Admin User'))
        
        conn.commit()
        
        print("✅ Created admin account:")
        print("   Email: admin@ntt.edu.vn")
        print("   Password: admin123")
        print("   Role: admin")
    else:
        print(f"\n✅ Found {len(admins)} admin user(s):\n")
        for admin in admins:
            print(f"ID: {admin['id']}")
            print(f"Email: {admin['email']}")
            print(f"Name: {admin['full_name'] or 'N/A'}")
            print(f"Role: {admin['role']}")
            print(f"Created: {admin['created_at']}")
            print("-" * 60)
    
    # Count total users
    cursor.execute("SELECT COUNT(*) as total FROM users")
    total = cursor.fetchone()['total']
    print(f"\n📊 Total users in database: {total}")
    
    # Count by role
    cursor.execute("""
        SELECT role, COUNT(*) as count 
        FROM users 
        GROUP BY role
    """)
    roles = cursor.fetchall()
    print("\n📈 Users by role:")
    for role_data in roles:
        print(f"   {role_data['role']}: {role_data['count']}")
    
    cursor.close()
    conn.close()
    
    print("\n" + "=" * 60)
    print("✅ Database check complete!")
    print("=" * 60)
    
except mysql.connector.Error as e:
    print(f"❌ Database error: {e}")
    sys.exit(1)
except ImportError:
    print("❌ Missing mysql-connector-python. Install with:")
    print("   pip install mysql-connector-python bcrypt")
    sys.exit(1)
except Exception as e:
    print(f"❌ Unexpected error: {e}")
    sys.exit(1)
