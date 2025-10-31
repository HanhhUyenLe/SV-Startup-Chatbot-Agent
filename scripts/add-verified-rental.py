"""
Quick Tool: Insert Verified Rental Manually
For immediate testing of all search features
"""

import mysql.connector
from datetime import datetime

def insert_verified_rental():
    """Interactive tool to insert one verified rental"""
    
    print("\n" + "="*80)
    print("📝 THÊM PHÒNG TRỌ ĐÃ XÁC MINH")
    print("="*80)
    print("\nNhập thông tin phòng trọ (Enter để bỏ qua trường optional):\n")
    
    # Collect data
    data = {}
    
    data['title'] = input("Tiêu đề (*): ")
    data['price'] = float(input("Giá thuê/tháng (VND) (*): "))
    data['area'] = float(input("Diện tích (m²) (*): "))
    
    print("\n📍 ĐỊA CHỈ CHI TIẾT:")
    data['address'] = input("  Địa chỉ đầy đủ (VD: 123 Nguyễn Thị Thập) (*): ")
    data['district'] = input("  Quận/Huyện (*): ")
    data['ward'] = input("  Phường/Xã (*): ")
    
    print("\n🗺️ TỌA ĐỘ (Dùng Google Maps để lấy):")
    lat_str = input("  Latitude (VD: 10.738486): ")
    lng_str = input("  Longitude (VD: 106.714680): ")
    data['latitude'] = float(lat_str) if lat_str else None
    data['longitude'] = float(lng_str) if lng_str else None
    
    print("\n📞 LIÊN HỆ:")
    data['phone'] = input("  Số điện thoại (*): ")
    data['contact_url'] = input("  Link liên hệ (optional): ") or None
    
    print("\n📝 MÔ TẢ:")
    data['description'] = input("  Mô tả ngắn: ") or None
    
    print("\n✨ TIỆN NGHI (nhập từng item, Enter 2 lần để kết thúc):")
    amenities = []
    while True:
        item = input("  - ")
        if not item:
            break
        amenities.append(item)
    
    if amenities:
        import json
        data['amenities'] = json.dumps(amenities, ensure_ascii=False)
    else:
        data['amenities'] = None
    
    # Optional fields
    data['source_url'] = input("\nLink nguồn (optional): ") or None
    data['images'] = None  # Can be added later
    
    # Fixed fields for verified manual entry
    data['verified'] = True
    data['data_source'] = 'manual'
    data['source_site'] = 'manual_entry'
    data['is_active'] = True
    data['posted_date'] = datetime.now()
    data['scraped_at'] = datetime.now()
    data['updated_at'] = datetime.now()
    
    # Confirm
    print("\n" + "="*80)
    print("XÁC NHẬN THÔNG TIN:")
    print("="*80)
    print(f"Tiêu đề: {data['title']}")
    print(f"Giá: {data['price']:,.0f} VND/tháng")
    print(f"Diện tích: {data['area']} m²")
    print(f"Địa chỉ: {data['address']}, {data['ward']}, {data['district']}")
    if data['latitude'] and data['longitude']:
        print(f"Tọa độ: {data['latitude']}, {data['longitude']}")
    print(f"Điện thoại: {data['phone']}")
    if amenities:
        print(f"Tiện nghi: {', '.join(amenities)}")
    print(f"Đã xác minh: ✅ CÓ")
    
    confirm = input("\nLưu vào database? (y/n): ")
    
    if confirm.lower() != 'y':
        print("❌ Đã hủy")
        return
    
    # Insert to database
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='ntt_student_support',
            user='root',
            password=''
        )
        
        cursor = conn.cursor()
        
        query = """
            INSERT INTO rentals (
                title, price, area,
                address, district, ward,
                latitude, longitude,
                description, amenities,
                phone, contact_url,
                source_site, source_url,
                data_source, verified,
                posted_date, scraped_at, updated_at,
                is_active
            ) VALUES (
                %s, %s, %s,
                %s, %s, %s,
                %s, %s,
                %s, %s,
                %s, %s,
                %s, %s,
                %s, %s,
                %s, %s, %s,
                %s
            )
        """
        
        values = (
            data['title'], data['price'], data['area'],
            data['address'], data['district'], data['ward'],
            data['latitude'], data['longitude'],
            data['description'], data['amenities'],
            data['phone'], data['contact_url'],
            data['source_site'], data['source_url'],
            data['data_source'], data['verified'],
            data['posted_date'], data['scraped_at'], data['updated_at'],
            data['is_active']
        )
        
        cursor.execute(query, values)
        conn.commit()
        
        rental_id = cursor.lastrowid
        
        print(f"\n✅ ĐÃ LƯU! ID: {rental_id}")
        print("\nTest ngay bằng lệnh:")
        print(f"  'Tìm phòng trọ {data['district']} có điện thoại'")
        if data['ward']:
            print(f"  'Phòng trọ {data['ward']} đã xác minh'")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"\n❌ LỖI: {e}")

if __name__ == "__main__":
    print("""
╔══════════════════════════════════════════════════════════════════════════════╗
║                    THÊM PHÒNG TRỌ ĐÃ XÁC MINH VÀO DATABASE                  ║
╚══════════════════════════════════════════════════════════════════════════════╝

Công cụ này giúp bạn thêm phòng trọ ĐÃ XÁC MINH với:
  ✅ Địa chỉ đầy đủ (tên đường, phường, quận)
  ✅ Số điện thoại đã verify
  ✅ Tọa độ Google Maps chính xác
  ✅ Tiện nghi chi tiết

Sau khi thêm, bạn có thể test:
  🔍 "Tìm phòng trọ Quận 7 đường Nguyễn Thị Thập có điện thoại"
  🔍 "Phòng trọ Phường Tân Hưng đã xác minh dưới 5 triệu"

Nhấn Ctrl+C để thoát bất kỳ lúc nào.
    """)
    
    try:
        while True:
            insert_verified_rental()
            
            again = input("\nThêm phòng khác? (y/n): ")
            if again.lower() != 'y':
                break
        
        print("\n" + "="*80)
        print("✅ HOÀN THÀNH!")
        print("="*80)
        print("\nBạn có thể test ngay trong chatbot:")
        print("  http://localhost:8501")
        
    except KeyboardInterrupt:
        print("\n\n❌ Đã hủy")
    except Exception as e:
        print(f"\n❌ Lỗi: {e}")
