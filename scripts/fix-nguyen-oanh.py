"""
Fix sai địa chỉ trong database

Issue: Rental có street "Nguyễn Oanh" nhưng district "Thủ Đức" (sai)
Fact: Nguyễn Oanh thuộc Quận Gò Vấp
"""
import mysql.connector

conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support'
)

cursor = conn.cursor(dictionary=True)

# Tìm rental có Nguyễn Oanh + Thủ Đức (sai)
cursor.execute("""
    SELECT id, title, address, district, ward
    FROM rentals
    WHERE address LIKE '%Nguyễn Oanh%'
""")

rentals = cursor.fetchall()

print("\n" + "=" * 80)
print("FIX SAI ĐỊA CHỈ - NGUYỄN OANH")
print("=" * 80 + "\n")

if not rentals:
    print("Không tìm thấy rental với Nguyễn Oanh")
else:
    for rental in rentals:
        print(f"ID: {rental['id']}")
        print(f"Title: {rental['title'][:80]}...")
        print(f"OLD Address: {rental['address']}")
        print(f"OLD District: {rental['district']}")
        
        # Check nếu district sai (không phải Gò Vấp)
        if rental['district'] != 'Quận Gò Vấp':
            print(f"\n❌ SAI! Nguyễn Oanh thuộc Quận Gò Vấp, không phải {rental['district']}")
            
            # Revert về district only (remove sai street)
            cursor.execute("""
                UPDATE rentals
                SET address = 'Quận Gò Vấp',
                    district = 'Quận Gò Vấp',
                    ward = NULL
                WHERE id = %s
            """, (rental['id'],))
            
            print(f"✓ FIXED: Reverted to 'Quận Gò Vấp' (removed invalid street)")
            print(f"  → Parser extracted street from wrong district")
            print(f"  → Need to validate district BEFORE accepting street\n")
        else:
            print(f"✓ Correct: Already in Quận Gò Vấp\n")

conn.commit()

# Re-check
cursor.execute("""
    SELECT id, address, district 
    FROM rentals 
    WHERE address LIKE '%Nguyễn Oanh%'
""")

updated = cursor.fetchall()

if updated:
    print("After fix:")
    for r in updated:
        print(f"  ID {r['id']}: {r['address']} ({r['district']})")

cursor.close()
conn.close()

print("\n✅ Fix completed!")
