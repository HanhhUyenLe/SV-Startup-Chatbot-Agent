"""
Add tuition fee data to book_rag.json
"""

import json
from datetime import datetime

# Load existing JSON
with open('documents/book_rag.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

print(f"Current chunks: {len(data)}")

# Find index to insert (before campus_locations chunks)
insert_index = None
for i, chunk in enumerate(data):
    if 'campus_locations' in chunk.get('id', ''):
        insert_index = i
        break

if insert_index is None:
    insert_index = len(data)  # Add at end

print(f"Will insert at index: {insert_index}")

# Tuition fee chunks to add
tuition_chunks = [
    {
        "id": "book::tuition_fees::p999_chunk0000",
        "source": "tuition_2025.txt",
        "section": "Học phí các ngành 2025",
        "page": 999,
        "chunk_index": 0,
        "text": "HỌC PHÍ CÁC NGÀNH NĂM 2025 - TRƯỜNG ĐẠI HỌC NGUYỄN TẤT THÀNH. Học phí được tính theo tín chỉ và thời gian đào tạo. Dưới đây là bảng học phí đầy đủ cho 77 ngành đào tạo tại trường, bao gồm cả chương trình cử nhân và kỹ sư. LƯU Ý: Học phí có thể thay đổi theo từng năm học. Sinh viên nên liên hệ Phòng Đào tạo hoặc truy cập website chính thức để cập nhật thông tin mới nhất. Hotline: 1900 2039. Email: daotao@ntt.edu.vn",
        "text_with_context": "[Học phí các ngành 2025] HỌC PHÍ CÁC NGÀNH NĂM 2025 - TRƯỜNG ĐẠI HỌC NGUYỄN TẤT THÀNH. Học phí được tính theo tín chỉ và thời gian đào tạo. Dưới đây là bảng học phí đầy đủ cho 77 ngành đào tạo tại trường, bao gồm cả chương trình cử nhân và kỹ sư. LƯU Ý: Học phí có thể thay đổi theo từng năm học. Sinh viên nên liên hệ Phòng Đào tạo hoặc truy cập website chính thức để cập nhật thông tin mới nhất. Hotline: 1900 2039. Email: daotao@ntt.edu.vn",
        "summary": "Học phí 77 ngành năm 2025 tại ĐH Nguyễn Tất Thành, tính theo tín chỉ. Liên hệ: 1900 2039",
        "word_count": 85,
        "tags": ["học phí", "nhập học", "sinh viên", "đào tạo"],
        "key_info": {
            "has_contact": True,
            "has_address": False,
            "has_time": False,
            "has_requirement": False,
            "has_procedure": False
        },
        "question_hints": ["Bao nhiêu tiền?", "Học phí là gì?"],
        "created_at": datetime.now().isoformat(),
        "embedding": None
    },
    {
        "id": "book::tuition_fees::p999_chunk0001",
        "source": "tuition_2025.txt",
        "section": "Học phí các ngành 2025",
        "page": 999,
        "chunk_index": 1,
        "text": "KHỐI NGÀNH CÔNG NGHỆ THÔNG TIN VÀ CÔNG NGHỆ: Công nghệ sinh học (4 năm): 37 triệu đồng/năm. Mạng máy tính và truyền thông dữ liệu cử nhân (3 năm): 35 triệu đồng/năm, kỹ sư (3.5 năm): 34 triệu đồng/năm. Kỹ thuật phần mềm cử nhân (3 năm): 44 triệu đồng/năm, kỹ sư (3.5 năm): 43 triệu đồng/năm. Công nghệ thông tin cử nhân (3 năm): 44 triệu đồng/năm, kỹ sư (3.5 năm): 43 triệu đồng/năm. Công nghệ thông tin kỹ sư chuẩn quốc tế (4 năm): 53 triệu đồng/năm. Hệ thống thông tin cử nhân (3 năm): 40 triệu đồng/năm, kỹ sư (3.5 năm): 39 triệu đồng/năm. Trí tuệ nhân tạo cử nhân (3 năm): 48 triệu đồng/năm, kỹ sư (3.5 năm): 47 triệu đồng/năm. An toàn thông tin cử nhân (3 năm): 46 triệu đồng/năm, kỹ sư (3.5 năm): 45 triệu đồng/năm.",
        "text_with_context": "[Học phí các ngành 2025] KHỐI NGÀNH CÔNG NGHỆ THÔNG TIN VÀ CÔNG NGHỆ: Công nghệ sinh học (4 năm): 37 triệu đồng/năm. Mạng máy tính và truyền thông dữ liệu cử nhân (3 năm): 35 triệu đồng/năm, kỹ sư (3.5 năm): 34 triệu đồng/năm. Kỹ thuật phần mềm cử nhân (3 năm): 44 triệu đồng/năm, kỹ sư (3.5 năm): 43 triệu đồng/năm. Công nghệ thông tin cử nhân (3 năm): 44 triệu đồng/năm, kỹ sư (3.5 năm): 43 triệu đồng/năm. Công nghệ thông tin kỹ sư chuẩn quốc tế (4 năm): 53 triệu đồng/năm. Hệ thống thông tin cử nhân (3 năm): 40 triệu đồng/năm, kỹ sư (3.5 năm): 39 triệu đồng/năm. Trí tuệ nhân tạo cử nhân (3 năm): 48 triệu đồng/năm, kỹ sư (3.5 năm): 47 triệu đồng/năm. An toàn thông tin cử nhân (3 năm): 46 triệu đồng/năm, kỹ sư (3.5 năm): 45 triệu đồng/năm.",
        "summary": "Học phí ngành Công nghệ thông tin: cử nhân 44 triệu/năm (3 năm), kỹ sư 43 triệu/năm (3.5 năm)",
        "word_count": 155,
        "tags": ["học phí", "nhập học", "sinh viên", "đào tạo", "công nghệ thông tin"],
        "key_info": {
            "has_contact": False,
            "has_address": False,
            "has_time": True,
            "has_requirement": False,
            "has_procedure": False
        },
        "question_hints": ["Bao nhiêu tiền?", "CNTT học phí?", "Công nghệ thông tin bao nhiêu?"],
        "created_at": datetime.now().isoformat(),
        "embedding": None
    },
    {
        "id": "book::tuition_fees::p999_chunk0002",
        "source": "tuition_2025.txt",
        "section": "Học phí các ngành 2025",
        "page": 999,
        "chunk_index": 2,
        "text": "KHỐI NGÀNH KINH TẾ VÀ QUẢN TRỊ: Quản trị kinh doanh (3.5 năm): 33 triệu đồng/năm. Kế toán (3.5 năm): 31 triệu đồng/năm. Tài chính ngân hàng (3.5 năm): 32 triệu đồng/năm. Marketing (3.5 năm): 34 triệu đồng/năm. Kinh tế đầu tư (3.5 năm): 30 triệu đồng/năm. Thương mại quốc tế (3.5 năm): 35 triệu đồng/năm. Logistics và quản lý chuỗi cung ứng (3.5 năm): 36 triệu đồng/năm. Quản trị khách sạn (3.5 năm): 32 triệu đồng/năm. Quản trị nhà hàng ăn uống (3.5 năm): 30 triệu đồng/năm. Du lịch (3.5 năm): 29 triệu đồng/năm.",
        "text_with_context": "[Học phí các ngành 2025] KHỐI NGÀNH KINH TẾ VÀ QUẢN TRỊ: Quản trị kinh doanh (3.5 năm): 33 triệu đồng/năm. Kế toán (3.5 năm): 31 triệu đồng/năm. Tài chính ngân hàng (3.5 năm): 32 triệu đồng/năm. Marketing (3.5 năm): 34 triệu đồng/năm. Kinh tế đầu tư (3.5 năm): 30 triệu đồng/năm. Thương mại quốc tế (3.5 năm): 35 triệu đồng/năm. Logistics và quản lý chuỗi cung ứng (3.5 năm): 36 triệu đồng/năm. Quản trị khách sạn (3.5 năm): 32 triệu đồng/năm. Quản trị nhà hàng ăn uống (3.5 năm): 30 triệu đồng/năm. Du lịch (3.5 năm): 29 triệu đồng/năm.",
        "summary": "Học phí khối Kinh tế: 29-36 triệu/năm, thời gian 3.5 năm. Quản trị kinh doanh 33 triệu/năm",
        "word_count": 110,
        "tags": ["học phí", "nhập học", "sinh viên", "đào tạo", "kinh tế"],
        "key_info": {
            "has_contact": False,
            "has_address": False,
            "has_time": True,
            "has_requirement": False,
            "has_procedure": False
        },
        "question_hints": ["Bao nhiêu tiền?", "Kinh tế học phí?", "Quản trị bao nhiêu?"],
        "created_at": datetime.now().isoformat(),
        "embedding": None
    },
    {
        "id": "book::tuition_fees::p999_chunk0003",
        "source": "tuition_2025.txt",
        "section": "Học phí các ngành 2025",
        "page": 999,
        "chunk_index": 3,
        "text": "KHỐI NGÀNH Y DƯỢC VÀ SỨC KHỎE: Y khoa (6 năm): 95 triệu đồng/năm. Răng Hàm Mặt (6 năm): 183 triệu đồng/năm - NGÀNH HỌC PHÍ CAO NHẤT. Dược học (5 năm): 62 triệu đồng/năm. Điều dưỡng (4 năm): 38 triệu đồng/năm. Kỹ thuật xét nghiệm y học (4 năm): 42 triệu đồng/năm. Y học cổ truyền (5 năm): 58 triệu đồng/năm. Dinh dưỡng (4 năm): 35 triệu đồng/năm. Vật lý trị liệu (4 năm): 39 triệu đồng/năm.",
        "text_with_context": "[Học phí các ngành 2025] KHỐI NGÀNH Y DƯỢC VÀ SỨC KHỎE: Y khoa (6 năm): 95 triệu đồng/năm. Răng Hàm Mặt (6 năm): 183 triệu đồng/năm - NGÀNH HỌC PHÍ CAO NHẤT. Dược học (5 năm): 62 triệu đồng/năm. Điều dưỡng (4 năm): 38 triệu đồng/năm. Kỹ thuật xét nghiệm y học (4 năm): 42 triệu đồng/năm. Y học cổ truyền (5 năm): 58 triệu đồng/năm. Dinh dưỡng (4 năm): 35 triệu đồng/năm. Vật lý trị liệu (4 năm): 39 triệu đồng/năm.",
        "summary": "Học phí khối Y Dược: 35-183 triệu/năm. Răng Hàm Mặt cao nhất 183 triệu/năm (6 năm), Y khoa 95 triệu/năm",
        "word_count": 95,
        "tags": ["học phí", "nhập học", "sinh viên", "đào tạo", "y dược"],
        "key_info": {
            "has_contact": False,
            "has_address": False,
            "has_time": True,
            "has_requirement": False,
            "has_procedure": False
        },
        "question_hints": ["Bao nhiêu tiền?", "Y khoa học phí?", "Ngành nào đắt nhất?"],
        "created_at": datetime.now().isoformat(),
        "embedding": None
    },
    {
        "id": "book::tuition_fees::p999_chunk0004",
        "source": "tuition_2025.txt",
        "section": "Học phí các ngành 2025",
        "page": 999,
        "chunk_index": 4,
        "text": "KHỐI NGÀNH KỸ THUẬT VÀ CÔNG NGHỆ: Kỹ thuật xây dựng (4 năm): 41 triệu đồng/năm. Kiến trúc (5 năm): 45 triệu đồng/năm. Kỹ thuật điện (4 năm): 38 triệu đồng/năm. Cơ khí (4 năm): 39 triệu đồng/năm. Kỹ thuật ô tô (4 năm): 42 triệu đồng/năm. Kỹ thuật môi trường (4 năm): 37 triệu đồng/năm. NGÀNH HỌC PHÍ THẤP NHẤT: Sư phạm Toán (4 năm): 21 triệu đồng/năm. Sư phạm Hóa (4 năm): 22 triệu đồng/năm. Sư phạm Tiếng Anh (4 năm): 23 triệu đồng/năm. LƯU Ý: Tổng học phí toàn khóa = Học phí/năm x Số năm. Ví dụ: Công nghệ thông tin cử nhân 44 triệu/năm x 3 năm = 132 triệu toàn khóa.",
        "text_with_context": "[Học phí các ngành 2025] KHỐI NGÀNH KỸ THUẬT VÀ CÔNG NGHỆ: Kỹ thuật xây dựng (4 năm): 41 triệu đồng/năm. Kiến trúc (5 năm): 45 triệu đồng/năm. Kỹ thuật điện (4 năm): 38 triệu đồng/năm. Cơ khí (4 năm): 39 triệu đồng/năm. Kỹ thuật ô tô (4 năm): 42 triệu đồng/năm. Kỹ thuật môi trường (4 năm): 37 triệu đồng/năm. NGÀNH HỌC PHÍ THẤP NHẤT: Sư phạm Toán (4 năm): 21 triệu đồng/năm. Sư phạm Hóa (4 năm): 22 triệu đồng/năm. Sư phạm Tiếng Anh (4 năm): 23 triệu đồng/năm. LƯU Ý: Tổng học phí toàn khóa = Học phí/năm x Số năm. Ví dụ: Công nghệ thông tin cử nhân 44 triệu/năm x 3 năm = 132 triệu toàn khóa.",
        "summary": "Học phí Kỹ thuật 37-45 triệu/năm. Sư phạm thấp nhất 21 triệu/năm. Tổng khóa = học phí/năm x số năm",
        "word_count": 140,
        "tags": ["học phí", "nhập học", "sinh viên", "đào tạo", "kỹ thuật"],
        "key_info": {
            "has_contact": False,
            "has_address": False,
            "has_time": True,
            "has_requirement": False,
            "has_procedure": False
        },
        "question_hints": ["Bao nhiêu tiền?", "Kỹ thuật học phí?", "Ngành nào rẻ nhất?"],
        "created_at": datetime.now().isoformat(),
        "embedding": None
    }
]

# Insert tuition chunks
for i, chunk in enumerate(tuition_chunks):
    data.insert(insert_index + i, chunk)

print(f"Added {len(tuition_chunks)} tuition chunks")
print(f"New total: {len(data)} chunks")

# Save JSON
with open('documents/book_rag.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("✅ JSON updated successfully!")

# Verify
tuition_test = [c for c in data if '44' in c.get('text','') and 'cong nghe thong tin' in c.get('text','').lower()]
print(f"✅ Verification: Found {len(tuition_test)} chunks with CNTT 44M")
