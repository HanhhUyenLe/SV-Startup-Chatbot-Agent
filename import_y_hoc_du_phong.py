#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Import Y học dự phòng (ID 103) into program_details table
"""

import mysql.connector
import json
from datetime import datetime

# Database connection
conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='ntt_student_support',
    charset='utf8mb4'
)
cursor = conn.cursor()

# Data for Y học dự phòng (major_id = 103)
program_data = {
    'major_id': 103,
    'major_code': '7720110',
    'major_name': 'Y học dự phòng',
    'faculty_name': 'Khoa Y',
    'faculty_phone': '0906469010',
    'faculty_website': 'https://ky.ntt.edu.vn',
    'degree_type': 'Bác sĩ Y học dự phòng',
    'duration': '6 năm',
    'campus_location': 'Q4',
    'tuition_fee': '53.4 triệu/năm',
    
    'introduction': '''Được sự cho phép và tín nhiệm của Bộ Giáo dục và Đào tạo, Bộ Y tế năm học 2016- 2017, Trường ĐH Nguyễn Tất Thành mở thêm ngành mới đó là Y học Dự phòng trình độ đại học, đáp ứng tối đa cho ngành y tế và nhu cầu theo học ngành này của học sinh khu vực TP.HCM và các tỉnh lân cận.

Y học dự phòng là cầu nối giữa y học và y tế công cộng. Trong khi y học quan tâm đến chẩn đoán và điều trị bệnh cho một bệnh nhân thì y tế công cộng quan tâm nhiều hơn đến phòng bệnh và nâng cao sức khỏe cho cộng đồng.

Theo tống kê của Sở Y tế TP.HCM, tính đến ngày 31-12-2013, số cán bộ y tế công tác trong lĩnh vực dự phòng chỉ chiếm 12,2% tổng số nhân lực toàn ngành (theo chỉ tiêu ít nhất phải chiếm 30%). Số cán bộ y tế trình độ chuyên khoa cấp 2, thạc sĩ, tiến sĩ của cả hệ thống dự phòng thành phố chỉ có 47 người. Cục Y tế dự phòng cho biết, hiện các cơ sở dự phòng ở tuyến huyện thiếu 17.500 cán bộ ở tuyến tỉnh cần 5.300 cán bộ thuộc lĩnh vực y học dự phòng.''',
    
    'program_description': '''Chương trình đào tạo của ngành Y học Dự phòng tại Trường Đại học Nguyễn Tất Thành được xây dựng theo chuẩn mực của các trường đại học lớn, kết hợp với sự cố vấn sâu sát của các chuyên gia, giáo sư, tiến sĩ, bác sĩ đầu ngành đến từ Trường Đại học Y Dược Thành phố Hồ Chí Minh. Nhà trường cũng tham khảo nhiều chương trình uy tín trong nước lẫn quốc tế và được đánh giá theo Bộ tiêu chuẩn AUN-QA của mạng lưới các trường đại học Đông Nam Á.

Chương trình mang tính thực tiễn cao, là sự kết hợp của 3 chuyên ngành y tế công cộng, y tế dự phòng và y học gia đình.

Là trường nằm trong doanh nghiệp nên Trường ĐH Nguyễn Tất Thành đặc biệt chú trọng việc tạo ra các liên minh chiến lược với các bệnh viện, nhà thuốc, viện nghiên cứu nhằm thúc đẩy hợp tác đào tạo, nghiên cứu khoa học đồng thời tạo môi trường làm việc và thực tập cho sinh viên ngay trong quá trình học.

Bác sĩ y học dự phòng là người làm việc trong ngành y tế, có kiến thức và kỹ năng về y học và dự phòng, làm nhiệm vụ phát hiện các vấn đề sức khỏe của cộng đồng nhằm đưa ra kế hoạch can thiệp, phòng ngừa hiệu quả nhất.''',
    
    'specializations': json.dumps([
        'Y tế công cộng',
        'Y tế dự phòng',
        'Y học gia đình'
    ], ensure_ascii=False),
    
    'career_opportunities': '''Các cơ sở y tế - dự phòng về phòng chống dịch, an toàn vệ sinh thực phẩm, HIV/AIDS, kế hoạch hóa gia đình… từ Trung ương đến địa phương

Các viện, trung tâm nghiên cứu về giáo dục sức khỏe, y học gia đình

Các nhà máy, công ty nghiên cứu, thử nghiệm lâm sàng, đảm bảo về vệ sinh - an toàn lao động

Tham gia công tác khám chữa bệnh thuộc lĩnh vực y học gia đình, các đơn vị chăm sóc sức khỏe

Các tổ chức phi chính phủ liên quan tới y tế công cộng''',
    
    'learning_environment': '''Nhà trường đã đầu tư hàng ngàn tỷ đồng để xây dựng phòng học, phòng thí nghiêm, phòng thực hành khang trang, những trang thiết bị, máy móc tân tiến nhất để đáp ứng tối đa nhu cầu học tập của sinh viên.

Trường đã ký kết hợp tác chiến lược với BV Quận 8, BV Thành Phố Thủ Đức, BV Quân Y 175, BV Chỉnh hình và Phục hồi chức năng TP. HCM, BV Thống Nhất,... Việc hợp tác này thực sự đã tạo cơ hội cho sinh viên khối ngành sức khỏe có cơ hội rèn luyện kỹ năng tay nghề, đáp ứng trình độ khám chữa bệnh và chăm sóc tốt hơn.''',
    
    'images': json.dumps([
        'https://tuyensinh.ntt.edu.vn/upload/y-hoc-du-phong/4.jpg',
        'https://tuyensinh.ntt.edu.vn/upload/y-hoc-du-phong/6.jpg',
        'https://tuyensinh.ntt.edu.vn/upload/y-hoc-du-phong/5.jpg',
        'https://tuyensinh.ntt.edu.vn/upload/y-hoc-du-phong/28268601233-c879c3e4c7-k.jpg'
    ], ensure_ascii=False),
    
    'videos': json.dumps([], ensure_ascii=False),
    
    'admission_methods': '''⇒ Xét tuyển kết quả thi tốt nghiệp THPT 2025 theo tổ hợp môn

Tham khảo điểm sàn xét tuyển năm 2024:
- Y học dự phòng, Xét nghiệm, Điều dưỡng, Kỹ thuật Phục hồi chức năng: 19 điểm

⇒ Đối với ngưỡng đảm bảo xét học bạ, ĐGNL, Tuyển thẳng:
- Ngành Y học dự phòng, Xét nghiệm y học, Điều dưỡng, Kỹ thuật PHCN: học lực lớp 12 xếp loại từ Khá; hoặc điểm xét tốt nghiệp THPT từ 6,5 trở lên.

Phương thức:
- 200 - Xét tuyển Học Bạ THPT
- 100 - Xét tuyển kết quả thi tốt nghiệp THPT
- 402 - Xét tuyển kết quả thi ĐGNL
- Xét Ưu tiên/Tuyển thẳng''',
    
    'admission_criteria': 'Các ngành thuộc khối khoa học sức khỏe (Y khoa, Dược học, Y học cổ truyền, Y học dự phòng, Điều dưỡng, Kỹ thuật xét nghiệm y học, Kỹ thuật phục hồi chức năng) xét theo quy định về ngưỡng đảm bảo chất lượng đầu vào của Bộ GD&ĐT.',
    
    'views_count': 0,
    'status': 'active'
}

# Check if exists
cursor.execute('SELECT id FROM program_details WHERE major_id = %s', (103,))
existing = cursor.fetchone()

if existing:
    print(f'❌ Y học dự phòng (ID 103) đã tồn tại trong database')
else:
    # Insert
    insert_query = '''
    INSERT INTO program_details (
        major_id, major_code, major_name, faculty_name, faculty_phone, faculty_website,
        degree_type, duration, campus_location, tuition_fee,
        introduction, program_description, specializations, career_opportunities,
        learning_environment, images, videos, admission_methods, admission_criteria,
        views_count, status
    ) VALUES (
        %(major_id)s, %(major_code)s, %(major_name)s, %(faculty_name)s, %(faculty_phone)s, %(faculty_website)s,
        %(degree_type)s, %(duration)s, %(campus_location)s, %(tuition_fee)s,
        %(introduction)s, %(program_description)s, %(specializations)s, %(career_opportunities)s,
        %(learning_environment)s, %(images)s, %(videos)s, %(admission_methods)s, %(admission_criteria)s,
        %(views_count)s, %(status)s
    )
    '''
    
    cursor.execute(insert_query, program_data)
    conn.commit()
    
    print(f'✅ Đã import Y học dự phòng (ID 103) thành công!')
    print(f'   Major Code: {program_data["major_code"]}')
    print(f'   Faculty: {program_data["faculty_name"]}')
    print(f'   Duration: {program_data["duration"]}')

cursor.close()
conn.close()

print('\n=== IMPORT COMPLETED ===')
