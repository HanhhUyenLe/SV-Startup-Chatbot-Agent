#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Script thêm thông tin Ban Giám hiệu vào Pinecone
Chạy một lần để update knowledge base
"""

import os
import json
from datetime import datetime
from pinecone import Pinecone
from sentence_transformers import SentenceTransformer
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
PINECONE_INDEX_NAME = os.getenv("PINECONE_INDEX_NAME", "test")

# Dữ liệu Ban Giám hiệu
leadership_data = [
    {
        "id": "nttu::leadership::mission_001",
        "source": "ban_giam_hieu_2025.txt",
        "section": "Sứ mệnh và định hướng",
        "page": 1,
        "chunk_index": 1,
        "text": """Ngay từ lúc thành lập, trường ĐH Nguyễn Tất Thành xác định sứ mệnh đào tạo ra những con người "vừa hồng, vừa chuyên", có kiến thức vững chắc, có kỹ năng thuần phục, có khát vọng đổi mới tư duy và năng lực sáng tạo để tham gia tích cực vào tiến trình đổi mới sáng tạo trong xã hội. Đến nay, sau 24 năm, Nhà trường gần như đã đạt được những điều ấy nhờ có những đột phá trong cách thức quản lý giáo dục, luôn bồi dưỡng văn hóa chất lượng, văn hóa tổ chức, văn hóa phục vụ và không ngừng đổi mới tư duy, cơ chế quản lý Nhà trường, đổi mới chương trình đào tạo, phương pháp dạy và học, đổi mới cơ chế nghiên cứu khoa học, đồng thời đẩy mạnh việc áp dụng các chương trình đào tạo tiên tiến tăng cường liên kết hợp tác với các trường đại học trong và ngoài nước.""",
        "text_with_context": "[Sứ mệnh NTTU] Đào tạo con người vừa hồng vừa chuyên, kiến thức vững, kỹ năng thuần thục, tư duy đổi mới, sáng tạo. 24 năm đột phá quản lý giáo dục, văn hóa chất lượng, liên kết quốc tế.",
        "summary": "Sứ mệnh NTTU: đào tạo vừa hồng vừa chuyên, đổi mới tư duy, sáng tạo. 24 năm đột phá văn hóa chất lượng, hợp tác quốc tế",
        "word_count": 113,
        "tags": ["sứ mệnh", "định hướng", "văn hóa", "chất lượng", "đổi mới", "hợp tác quốc tế"],
        "key_info": {
            "has_contact": False,
            "has_address": False,
            "has_time": True,
            "has_requirement": False,
            "has_procedure": False
        },
        "question_hints": [
            "Sứ mệnh của trường là gì?",
            "Trường đào tạo theo phương châm gì?",
            "Văn hóa của trường?",
            "Định hướng phát triển?"
        ]
    },
    {
        "id": "nttu::leadership::rector_001",
        "source": "ban_giam_hieu_2025.txt",
        "section": "Ban Giám hiệu - Hiệu trưởng",
        "page": 1,
        "chunk_index": 2,
        "text": """Hiệu trưởng – TS. Trần Ái Cầm: Phụ trách chung và phụ trách trực tiếp các lĩnh vực: chịu trách nhiệm trước Pháp luật và Hội đồng Trường Đại học Nguyễn Tất Thành về các hoạt động của Nhà trường; tổ chức thực hiện các nghị quyết của Hội đồng trường; những nhiệm vụ đột xuất, quan trọng và những giải pháp có tính đột phá trên các mặt công tác. Trực tiếp chỉ đạo, điều hành các lĩnh vực công tác: chiến lược và định hướng phát triển Trường; Kiểm định chất lượng giáo dục; Tạp chí khoa học và công nghệ; Tổ chức bộ máy và nhân sự; Pháp chế; Kế toán; Kế hoạch tài chính; Thi đua khen thưởng; Hành chính tổng hợp; Các khóa đào tạo theo đơn đặt hàng; Văn hóa – Tư tưởng; Thanh tra; Tuyển sinh; Quản lý công tác đào tạo kỹ năng; Công tác khảo thí; Phụ trách Quỹ học bổng NTTU; Các đơn vị đào tạo.""",
        "text_with_context": "[Hiệu trưởng NTTU] TS. Trần Ái Cầm - phụ trách chung, chịu trách nhiệm Hội đồng Trường. Lĩnh vực: chiến lược phát triển, kiểm định chất lượng, nhân sự, tài chính, tuyển sinh, kỹ năng, quỹ học bổng.",
        "summary": "Hiệu trưởng TS. Trần Ái Cầm: phụ trách chiến lược, kiểm định, nhân sự, tài chính, tuyển sinh, đào tạo kỹ năng, quỹ học bổng",
        "word_count": 100,
        "tags": ["hiệu trưởng", "ban giám hiệu", "lãnh đạo", "quản lý", "chiến lược"],
        "key_info": {
            "has_contact": False,
            "has_address": False,
            "has_time": False,
            "has_requirement": False,
            "has_procedure": False
        },
        "question_hints": [
            "Hiệu trưởng là ai?",
            "Ai là hiệu trưởng trường?",
            "Hiệu trưởng phụ trách gì?",
            "Lãnh đạo trường?"
        ]
    },
    {
        "id": "nttu::leadership::vice_rector_health_001",
        "source": "ban_giam_hieu_2025.txt",
        "section": "Ban Giám hiệu - Phó Hiệu trưởng",
        "page": 1,
        "chunk_index": 3,
        "text": """Phó hiệu trưởng – GS.TS. NGƯT. Nguyễn Văn Thanh: Phụ trách trực tiếp các lĩnh vực: Hội đồng Khoa học và Đào tạo; các Khoa thuộc khối ngành sức khỏe.""",
        "text_with_context": "[Phó Hiệu trưởng NTTU] GS.TS. NGƯT. Nguyễn Văn Thanh - phụ trách Hội đồng Khoa học và Đào tạo, các khoa khối ngành sức khỏe.",
        "summary": "Phó HT GS.TS. Nguyễn Văn Thanh: Hội đồng Khoa học và Đào tạo, khối ngành sức khỏe",
        "word_count": 23,
        "tags": ["phó hiệu trưởng", "ban giám hiệu", "sức khỏe", "y dược", "khoa học"],
        "key_info": {
            "has_contact": False,
            "has_address": False,
            "has_time": False,
            "has_requirement": False,
            "has_procedure": False
        },
        "question_hints": [
            "Phó hiệu trưởng phụ trách sức khỏe?",
            "Ai phụ trách ngành y?",
            "Hội đồng khoa học do ai quản lý?"
        ]
    },
    {
        "id": "nttu::leadership::vice_rector_training_001",
        "source": "ban_giam_hieu_2025.txt",
        "section": "Ban Giám hiệu - Phó Hiệu trưởng",
        "page": 1,
        "chunk_index": 4,
        "text": """Phó hiệu trưởng – PGS.TS. Nguyễn Lan Phương: Phụ trách trực tiếp các lĩnh vực: Đào tạo đại học; Đào tạo sau đại học; Đào tạo theo nhu cầu xã hội; Đào tạo ngắn hạn; Phát triển văn hóa, giáo dục Đức, Nhật; Đào tạo ngắn hạn các kỹ năng ngoại ngữ, tin học; Hợp tác quốc tế; Quản trị thông tin; Các phần mềm quản lý; E-learning; Đào tạo từ xa.""",
        "text_with_context": "[Phó Hiệu trưởng NTTU] PGS.TS. Nguyễn Lan Phương - phụ trách đào tạo đại học, sau đại học, ngắn hạn, văn hóa Đức Nhật, hợp tác quốc tế, e-learning, đào tạo từ xa.",
        "summary": "Phó HT PGS.TS. Nguyễn Lan Phương: đào tạo ĐH/sau ĐH, hợp tác quốc tế, e-learning, văn hóa Đức Nhật",
        "word_count": 47,
        "tags": ["phó hiệu trưởng", "ban giám hiệu", "đào tạo", "hợp tác quốc tế", "e-learning"],
        "key_info": {
            "has_contact": False,
            "has_address": False,
            "has_time": False,
            "has_requirement": False,
            "has_procedure": False
        },
        "question_hints": [
            "Phó hiệu trưởng phụ trách đào tạo?",
            "Ai quản lý hợp tác quốc tế?",
            "E-learning do ai phụ trách?",
            "Đào tạo từ xa liên hệ ai?"
        ]
    },
    {
        "id": "nttu::leadership::vice_rector_research_001",
        "source": "ban_giam_hieu_2025.txt",
        "section": "Ban Giám hiệu - Phó Hiệu trưởng",
        "page": 1,
        "chunk_index": 5,
        "text": """Phó hiệu trưởng – PGS.TS. Trần Thị Hồng: Phụ trách trực tiếp các lĩnh vực: Nghiên cứu khoa học; Chuyển giao công nghệ; Công tác sáng tạo, khởi nghiệp; Thực tập và việc làm cho sinh viên; phụ trách tổ chức Hội đồng học hàm cơ sở Trường Đại học Nguyễn Tất Thành.""",
        "text_with_context": "[Phó Hiệu trưởng NTTU] PGS.TS. Trần Thị Hồng - phụ trách nghiên cứu khoa học, chuyển giao công nghệ, khởi nghiệp, thực tập việc làm, Hội đồng học hàm.",
        "summary": "Phó HT PGS.TS. Trần Thị Hồng: nghiên cứu khoa học, chuyển giao công nghệ, khởi nghiệp, thực tập việc làm",
        "word_count": 37,
        "tags": ["phó hiệu trưởng", "ban giám hiệu", "nghiên cứu", "khởi nghiệp", "thực tập", "việc làm"],
        "key_info": {
            "has_contact": False,
            "has_address": False,
            "has_time": False,
            "has_requirement": False,
            "has_procedure": False
        },
        "question_hints": [
            "Phó hiệu trưởng phụ trách nghiên cứu?",
            "Ai quản lý khởi nghiệp?",
            "Thực tập sinh viên liên hệ ai?",
            "Việc làm do ai phụ trách?"
        ]
    },
    {
        "id": "nttu::leadership::vice_rector_student_001",
        "source": "ban_giam_hieu_2025.txt",
        "section": "Ban Giám hiệu - Phó Hiệu trưởng",
        "page": 1,
        "chunk_index": 6,
        "text": """Phó hiệu trưởng – TS. Hoàng Hữu Dũng: Phụ trách trực tiếp các lĩnh vực: Công tác sinh viên; Mua sắm trang thiết bị; Quản lý cơ sở vật chất, trang thiết bị, bố trí phòng làm việc cho các đơn vị; Dự án xây dựng; Truyền thông; Tổ chức thực hiện các biện pháp bảo đảm vệ sinh, trật tự, an ninh và an toàn trong trường; Hỗ trợ sinh viên Quốc tế; Thông tin thư viện; Các tổ chức Đoàn thể.""",
        "text_with_context": "[Phó Hiệu trưởng NTTU] TS. Hoàng Hữu Dũng - phụ trách công tác sinh viên, cơ sở vật chất, truyền thông, an ninh, hỗ trợ SV quốc tế, thư viện, Đoàn thể.",
        "summary": "Phó HT TS. Hoàng Hữu Dũng: công tác sinh viên, cơ sở vật chất, truyền thông, an ninh, thư viện, Đoàn thể",
        "word_count": 60,
        "tags": ["phó hiệu trưởng", "ban giám hiệu", "sinh viên", "cơ sở vật chất", "truyền thông", "thư viện"],
        "key_info": {
            "has_contact": False,
            "has_address": False,
            "has_time": False,
            "has_requirement": False,
            "has_procedure": False
        },
        "question_hints": [
            "Phó hiệu trưởng phụ trách sinh viên?",
            "Ai quản lý công tác sinh viên?",
            "Cơ sở vật chất do ai phụ trách?",
            "Thư viện liên hệ ai?"
        ]
    },
    {
        "id": "nttu::leadership::vice_rector_international_001",
        "source": "ban_giam_hieu_2025.txt",
        "section": "Ban Giám hiệu - Phó Hiệu trưởng",
        "page": 1,
        "chunk_index": 7,
        "text": """Phó hiệu trưởng – TS. Nguyễn Tuấn Anh: Phụ trách trực tiếp các lĩnh vực: Các dự án EU; Đào tạo quốc tế; Công tác phát triển các chương trình đào tạo quốc tế.""",
        "text_with_context": "[Phó Hiệu trưởng NTTU] TS. Nguyễn Tuấn Anh - phụ trách dự án EU, đào tạo quốc tế, phát triển chương trình đào tạo quốc tế.",
        "summary": "Phó HT TS. Nguyễn Tuấn Anh: dự án EU, đào tạo quốc tế, chương trình quốc tế",
        "word_count": 26,
        "tags": ["phó hiệu trưởng", "ban giám hiệu", "quốc tế", "EU", "đào tạo"],
        "key_info": {
            "has_contact": False,
            "has_address": False,
            "has_time": False,
            "has_requirement": False,
            "has_procedure": False
        },
        "question_hints": [
            "Phó hiệu trưởng phụ trách quốc tế?",
            "Ai quản lý dự án EU?",
            "Đào tạo quốc tế liên hệ ai?",
            "Chương trình quốc tế do ai phụ trách?"
        ]
    }
]

def main():
    """Thêm dữ liệu Ban Giám hiệu vào Pinecone"""
    
    print("🚀 BẮT ĐẦU THÊM THÔNG TIN BAN GIÁM HIỆU VÀO PINECONE")
    print("=" * 60)
    
    # 1. Kết nối Pinecone
    print("\n1️⃣ Kết nối Pinecone...")
    try:
        pc = Pinecone(api_key=PINECONE_API_KEY)
        index = pc.Index(PINECONE_INDEX_NAME)
        
        # Kiểm tra stats
        stats = index.describe_index_stats()
        print(f"✅ Đã kết nối Pinecone index: {PINECONE_INDEX_NAME}")
        print(f"📊 Tổng vectors hiện tại: {stats.total_vector_count}")
    except Exception as e:
        print(f"❌ Lỗi kết nối Pinecone: {e}")
        return
    
    # 2. Load embedding model
    print("\n2️⃣ Đang load embedding model...")
    try:
        # QUAN TRỌNG: Phải dùng cùng model với Pinecone index (384 dimensions)
        model = SentenceTransformer('paraphrase-multilingual-MiniLM-L12-v2')
        print("✅ Đã load model: paraphrase-multilingual-MiniLM-L12-v2 (384 dim)")
    except Exception as e:
        print(f"❌ Lỗi load model: {e}")
        return
    
    # 3. Tạo embeddings và upsert
    print(f"\n3️⃣ Đang tạo embeddings cho {len(leadership_data)} documents...")
    
    vectors_to_upsert = []
    
    for i, doc in enumerate(leadership_data, 1):
        try:
            # Tạo embedding từ text
            text_to_embed = doc['text']
            embedding = model.encode(text_to_embed).tolist()
            
            # Chuẩn bị metadata (không chứa embedding)
            metadata = {
                "source": doc["source"],
                "section": doc["section"],
                "page": doc["page"],
                "chunk_index": doc["chunk_index"],
                "text": doc["text"],
                "text_with_context": doc["text_with_context"],
                "summary": doc["summary"],
                "word_count": doc["word_count"],
                "tags": doc["tags"],
                "has_contact": doc["key_info"]["has_contact"],
                "has_address": doc["key_info"]["has_address"],
                "has_time": doc["key_info"]["has_time"],
                "has_requirement": doc["key_info"]["has_requirement"],
                "has_procedure": doc["key_info"]["has_procedure"],
                "question_hints": doc["question_hints"],
                "created_at": datetime.now().isoformat()
            }
            
            # Thêm vào danh sách
            vectors_to_upsert.append({
                "id": doc["id"],
                "values": embedding,
                "metadata": metadata
            })
            
            print(f"   ✓ [{i}/{len(leadership_data)}] {doc['id'][:40]}...")
            
        except Exception as e:
            print(f"   ❌ Lỗi xử lý document {doc['id']}: {e}")
    
    # 4. Upsert vào Pinecone
    print(f"\n4️⃣ Đang upload {len(vectors_to_upsert)} vectors vào Pinecone...")
    try:
        # Upsert theo batch (100 vectors/batch)
        batch_size = 100
        for i in range(0, len(vectors_to_upsert), batch_size):
            batch = vectors_to_upsert[i:i+batch_size]
            index.upsert(vectors=batch)
            print(f"   ✓ Uploaded batch {i//batch_size + 1}/{(len(vectors_to_upsert)-1)//batch_size + 1}")
        
        print("✅ Hoàn thành upload!")
        
    except Exception as e:
        print(f"❌ Lỗi upload: {e}")
        return
    
    # 5. Kiểm tra kết quả
    print("\n5️⃣ Kiểm tra kết quả...")
    import time
    time.sleep(2)  # Đợi Pinecone index
    
    try:
        stats = index.describe_index_stats()
        print(f"✅ Tổng vectors sau khi thêm: {stats.total_vector_count}")
        print(f"📈 Đã thêm: {len(vectors_to_upsert)} vectors mới")
    except Exception as e:
        print(f"⚠️ Không thể kiểm tra stats: {e}")
    
    # 6. Test query
    print("\n6️⃣ Test query: 'Hiệu trưởng là ai?'")
    try:
        query = "Hiệu trưởng trường là ai?"
        query_embedding = model.encode(query).tolist()
        
        results = index.query(
            vector=query_embedding,
            top_k=3,
            include_metadata=True
        )
        
        print(f"\n📋 Kết quả tìm kiếm (top 3):")
        for i, match in enumerate(results.matches, 1):
            print(f"\n{i}. Score: {match.score:.3f}")
            print(f"   ID: {match.id}")
            print(f"   Summary: {match.metadata.get('summary', '')[:100]}...")
            
    except Exception as e:
        print(f"⚠️ Lỗi test query: {e}")
    
    print("\n" + "=" * 60)
    print("🎉 HOÀN THÀNH! Thông tin Ban Giám hiệu đã được thêm vào Pinecone")
    print("💡 Chatbot giờ đã có thể trả lời câu hỏi về lãnh đạo nhà trường!")
    print("=" * 60)

if __name__ == "__main__":
    main()
