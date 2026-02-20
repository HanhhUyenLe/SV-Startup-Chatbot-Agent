"""
Quick Seed: Add 3 verified rentals for immediate testing
Automatically inserts sample data with full addresses and phone numbers
"""

import mysql.connector
from datetime import datetime
import json

def seed_verified_rentals():
    """Add 3 high-quality verified rentals to database"""
    
    # Sample verified rentals with FULL details
    rentals = [
        {
            'title': 'Phòng trọ 30m² full nội thất gần Lotte Mart Quận 7',
            'price': 4500000,
            'area': 30,
            'address': '123 Nguyễn Thị Thập',
            'district': 'Quận 7',
            'ward': 'Phường Tân Hưng',
            'latitude': 10.738486,
            'longitude': 106.714680,
            'description': 'Phòng mới xây, full nội thất cao cấp, gần Lotte Mart, RMIT, TDTU. Giờ giấc tự do, an ninh 24/7. Có thang máy, nhà xe rộng.',
            'amenities': json.dumps(['Wifi', 'Điều hòa', 'Máy giặt', 'Tủ lạnh', 'Giường', 'Tủ quần áo'], ensure_ascii=False),
            'phone': '0909123456',
            'contact_url': 'https://example.com/contact/1',
            'source_site': 'manual_entry',
            'source_url': 'https://example.com/listing/1',
            'verified': True,
            'data_source': 'manual'
        },
        {
            'title': 'Căn hộ studio 25m² sát RMIT, có thang máy',
            'price': 5200000,
            'area': 25,
            'address': '45 Huỳnh Tấn Phát',
            'district': 'Quận 7',
            'ward': 'Phường Tân Thuận Đông',
            'latitude': 10.740652,
            'longitude': 106.732460,
            'description': 'Căn hộ studio hiện đại, view đẹp, sát RMIT. Thang máy, bảo vệ 24/7, gần chợ và siêu thị. Phù hợp sinh viên và người đi làm.',
            'amenities': json.dumps(['Thang máy', 'Bảo vệ 24/7', 'Wifi', 'Điều hòa', 'Ban công'], ensure_ascii=False),
            'phone': '0933888999',
            'contact_url': 'https://example.com/contact/2',
            'source_site': 'manual_entry',
            'source_url': 'https://example.com/listing/2',
            'verified': True,
            'data_source': 'manual'
        },
        {
            'title': 'Phòng trọ sinh viên 20m² gần Đại học NTT',
            'price': 2500000,
            'area': 20,
            'address': '250 Tô Ký',
            'district': 'Quận 12',
            'ward': 'Phường Tân Chánh Hiệp',
            'latitude': 10.852403,
            'longitude': 106.626600,
            'description': 'Phòng trọ giá sinh viên, gần Đại học NTT, có wifi miễn phí, giờ giấc tự do. Môi trường an toàn, sạch sẽ.',
            'amenities': json.dumps(['Wifi', 'Giờ giấc tự do', 'Bảo vệ', 'Gần trường'], ensure_ascii=False),
            'phone': '0987654321',
            'contact_url': 'https://example.com/contact/3',
            'source_site': 'manual_entry',
            'source_url': 'https://example.com/listing/3',
            'verified': True,
            'data_source': 'manual'
        }
    ]
    
    try:
        conn = mysql.connector.connect(
            host='localhost',
            database='ntt_student_support',
            user='root',
            password=''
        )
        
        cursor = conn.cursor()
        
        # Insert query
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
        
        now = datetime.now()
        inserted_ids = []
        
        for rental in rentals:
            values = (
                rental['title'], rental['price'], rental['area'],
                rental['address'], rental['district'], rental['ward'],
                rental['latitude'], rental['longitude'],
                rental['description'], rental['amenities'],
                rental['phone'], rental['contact_url'],
                rental['source_site'], rental['source_url'],
                rental['data_source'], rental['verified'],
                now, now, now,
                True  # is_active
            )
            
            cursor.execute(query, values)
            inserted_ids.append(cursor.lastrowid)
        
        conn.commit()
        
        print("="*80)
        print("✅ ĐÃ THÊM 3 PHÒNG TRỌ ĐÃ XÁC MINH VÀO DATABASE")
        print("="*80)
        
        for i, (rental, rental_id) in enumerate(zip(rentals, inserted_ids), 1):
            print(f"\n{i}. {rental['title']}")
            print(f"   ID: {rental_id}")
            print(f"   Giá: {rental['price']:,} VND/tháng")
            print(f"   Địa chỉ: {rental['address']}, {rental['ward']}, {rental['district']}")
            print(f"   SĐT: {rental['phone']}")
            print(f"   Tọa độ: {rental['latitude']}, {rental['longitude']}")
        
        print("\n" + "="*80)
        print("🎯 TEST NGAY VỚI CÁC QUERIES SAU:")
        print("="*80)
        print("\n1. Tìm theo đường:")
        print("   'Tìm phòng trọ Quận 7 đường Nguyễn Thị Thập'")
        print("   → Kết quả: Phòng 1 (123 Nguyễn Thị Thập)")
        
        print("\n2. Tìm có điện thoại:")
        print("   'Phòng trọ Quận 12 có điện thoại dưới 3 triệu'")
        print("   → Kết quả: Phòng 3 (2.5M, SĐT 0987654321)")
        
        print("\n3. Tìm đã xác minh:")
        print("   'Cho thuê phòng Quận 7 đã xác minh dưới 5 triệu'")
        print("   → Kết quả: Phòng 1 (4.5M, verified)")
        
        print("\n4. Tìm theo phường:")
        print("   'Phòng trọ Phường Tân Hưng Quận 7'")
        print("   → Kết quả: Phòng 1")
        
        print("\n5. Query phức tạp:")
        print("   'Tìm phòng Quận 7 đường Nguyễn Thị Thập có điện thoại từ 4-5 triệu'")
        print("   → Kết quả: Phòng 1 (match all filters)")
        
        print("\n" + "="*80)
        print("✅ SẴN SÀNG TEST TẠI: http://localhost:8501")
        print("="*80)
        
        cursor.close()
        conn.close()
        
        return True
        
    except Exception as e:
        print(f"❌ LỖI: {e}")
        return False

if __name__ == "__main__":
    print("""
╔══════════════════════════════════════════════════════════════════════════════╗
║           SEED VERIFIED RENTALS - THÊM 3 PHÒNG MẪU ĐỂ TEST NGAY             ║
╚══════════════════════════════════════════════════════════════════════════════╝

Script này sẽ tự động thêm 3 phòng trọ đã xác minh với:
  ✅ Địa chỉ đầy đủ (tên đường, phường, quận)
  ✅ Số điện thoại hợp lệ (10 chữ số)
  ✅ Tọa độ Google Maps chính xác
  ✅ Tiện nghi chi tiết (JSON)
  ✅ verified=TRUE

Phòng 1: Quận 7 - Đường Nguyễn Thị Thập (4.5M)
Phòng 2: Quận 7 - Đường Huỳnh Tấn Phát (5.2M)
Phòng 3: Quận 12 - Đường Tô Ký (2.5M)

Nhấn Enter để tiếp tục...
    """)
    
    input()
    
    if seed_verified_rentals():
        print("\n✅ THÀNH CÔNG! Hãy test ngay trong chatbot.")
    else:
        print("\n❌ CÓ LỖI XẢY RA. Vui lòng kiểm tra lại.")
