"""
Kiểm tra tình trạng database hiện tại
"""
import mysql.connector

conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support'
)

cursor = conn.cursor(dictionary=True)

print("\n" + "=" * 100)
print("📊 DATABASE STATUS - NTT STUDENT SUPPORT PLATFORM")
print("=" * 100 + "\n")

# 1. Tổng số phòng trọ
cursor.execute("SELECT COUNT(*) as total FROM rentals")
total = cursor.fetchone()['total']
print(f"📌 TỔNG SỐ PHÒNG TRỌ: {total}")

# 2. Phòng có địa chỉ đầy đủ (có street)
cursor.execute("SELECT COUNT(*) as with_street FROM rentals WHERE address LIKE '%,%'")
with_street = cursor.fetchone()['with_street']
print(f"🏘️  CÓ ĐỊA CHỈ ĐẦY ĐỦ (street, ward, district): {with_street}/{total} ({with_street/total*100:.1f}%)")

# 3. Phòng có số điện thoại
cursor.execute("SELECT COUNT(*) as with_phone FROM rentals WHERE phone IS NOT NULL AND phone != ''")
with_phone = cursor.fetchone()['with_phone']
print(f"📞 CÓ SỐ ĐIỆN THOẠI: {with_phone}/{total} ({with_phone/total*100:.1f}%)")

# 4. Phòng đã xác minh
cursor.execute("SELECT COUNT(*) as verified FROM rentals WHERE verified = 1")
verified = cursor.fetchone()['verified']
print(f"✅ ĐÃ XÁC MINH: {verified}/{total} ({verified/total*100:.1f}%)")

# 5. Phòng có tọa độ Google Maps
cursor.execute("SELECT COUNT(*) as with_coords FROM rentals WHERE latitude IS NOT NULL AND longitude IS NOT NULL")
with_coords = cursor.fetchone()['with_coords']
print(f"🗺️  CÓ TỌA ĐỘ GOOGLE MAPS: {with_coords}/{total} ({with_coords/total*100:.1f}%)")

# 6. Phân bố theo quận
print(f"\n{'='*100}")
print("📍 PHÂN BỐ THEO QUẬN/HUYỆN:")
print(f"{'='*100}")

cursor.execute("""
    SELECT 
        district,
        COUNT(*) as count,
        SUM(CASE WHEN address LIKE '%,%' THEN 1 ELSE 0 END) as with_street,
        SUM(CASE WHEN phone IS NOT NULL AND phone != '' THEN 1 ELSE 0 END) as with_phone,
        SUM(CASE WHEN verified = 1 THEN 1 ELSE 0 END) as verified_count
    FROM rentals
    GROUP BY district
    ORDER BY count DESC
""")

districts = cursor.fetchall()

print(f"\n{'Quận/Huyện':<25} {'Tổng':<8} {'Có street':<12} {'Có phone':<12} {'Verified':<12}")
print("-" * 100)

for d in districts:
    district = d['district'] or 'N/A'
    count = d['count']
    street = d['with_street']
    phone = d['with_phone']
    verified = d['verified_count']
    
    print(f"{district:<25} {count:<8} {street:<12} {phone:<12} {verified:<12}")

# 7. Mẫu phòng có địa chỉ đầy đủ
print(f"\n{'='*100}")
print("🏘️  MẪU PHÒNG CÓ ĐỊA CHỈ ĐẦY ĐỦ (Top 5):")
print(f"{'='*100}\n")

cursor.execute("""
    SELECT id, title, address, district, ward, phone, verified, price
    FROM rentals
    WHERE address LIKE '%,%'
    ORDER BY verified DESC, id ASC
    LIMIT 5
""")

samples = cursor.fetchall()

for i, rental in enumerate(samples, 1):
    print(f"{i}. ID: {rental['id']}")
    print(f"   Tiêu đề: {rental['title'][:70]}...")
    print(f"   Địa chỉ: {rental['address']}")
    print(f"   Quận: {rental['district']}")
    print(f"   Phường: {rental['ward'] or 'N/A'}")
    print(f"   Giá: {rental['price']:,.0f} VND/tháng")
    print(f"   Phone: {rental['phone'] or 'N/A'}")
    print(f"   Verified: {'✅ Có' if rental['verified'] else '❌ Không'}")
    print()

# 8. Khoảng giá
print(f"{'='*100}")
print("💰 KHOẢNG GIÁ:")
print(f"{'='*100}\n")

cursor.execute("""
    SELECT 
        MIN(price) as min_price,
        MAX(price) as max_price,
        AVG(price) as avg_price,
        COUNT(CASE WHEN price < 3000000 THEN 1 END) as under_3m,
        COUNT(CASE WHEN price BETWEEN 3000000 AND 5000000 THEN 1 END) as from_3_to_5m,
        COUNT(CASE WHEN price > 5000000 THEN 1 END) as over_5m
    FROM rentals
""")

price_stats = cursor.fetchone()

print(f"Giá thấp nhất: {price_stats['min_price']:,.0f} VND")
print(f"Giá cao nhất: {price_stats['max_price']:,.0f} VND")
print(f"Giá trung bình: {price_stats['avg_price']:,.0f} VND")
print(f"\nPhân bố:")
print(f"  < 3 triệu: {price_stats['under_3m']} phòng")
print(f"  3-5 triệu: {price_stats['from_3_to_5m']} phòng")
print(f"  > 5 triệu: {price_stats['over_5m']} phòng")

cursor.close()
conn.close()

print(f"\n{'='*100}")
print("✅ KIỂM TRA HOÀN TẤT")
print(f"{'='*100}\n")
