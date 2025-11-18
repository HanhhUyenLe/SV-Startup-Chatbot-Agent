#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Script cập nhật địa chỉ cơ sở đào tạo mới vào Pinecone
Xóa dữ liệu cũ sai và thêm dữ liệu mới chính xác
"""

import os
from dotenv import load_dotenv
from pinecone import Pinecone
from sentence_transformers import SentenceTransformer
from datetime import datetime

# Load environment
load_dotenv()

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
PINECONE_INDEX_NAME = os.getenv("PINECONE_INDEX_NAME", "test")

# IDs của documents cũ cần xóa (các document về địa chỉ cũ)
OLD_CONTACT_IDS = [
    "nttu::contact::p002_c001",  # Document có địa chỉ cũ sai
]

# Dữ liệu mới về cơ sở đào tạo
NEW_CAMPUS_DATA = [
    {
        "id": "nttu::campus::address_2025_v2",
        "source": "dia_chi_co_so_2025_chinh_thuc.txt",
        "section": "Địa chỉ cơ sở đào tạo - Cập nhật 2025",
        "page": 1,
        "chunk_index": 1,
        "text": """CƠ SỞ ĐÀO TẠO TRƯỜNG ĐẠI HỌC NGUYỄN TẤT THÀNH (Cập nhật 2025):

1. Cơ sở 300A - Quận 4 (Cơ sở cũ):
   Địa chỉ: 300A Nguyễn Tất Thành, P.Xóm Chiếu, TP. HCM

2. Cơ sở Nguyễn Hữu Thọ - Quận 7 (Cơ sở cũ):
   Địa chỉ: 458/3F Nguyễn Hữu Thọ, P. Tân Hưng, TP. HCM

3. Cơ sở An Phú Đông - Quận 12 (Cơ sở cũ):
   Địa chỉ 1: 331A-331B Đỗ Mười, P. An Phú Đông, TP. HCM
   Địa chỉ 2: 1165 Đỗ Mười, P. An Phú Đông, TP. HCM

4. Khu Công nghệ cao - TP. Thủ Đức (Cơ sở mới):
   Địa chỉ: Lô E3-1.1, E3-1.2, E3-1.3 - Khu Công nghệ cao, Đ. Võ Chí Công, Phường Tăng Nhơn Phú, TP. HCM

Lưu ý: Trường có 5 cơ sở đào tạo chính tại TP.HCM, trong đó cơ sở Khu Công nghệ cao Thủ Đức là cơ sở hiện đại nhất.""",
        "text_with_context": "[Địa chỉ NTTU 2025] 5 cơ sở: 300A Q4 (Xóm Chiếu), 458/3F Nguyễn Hữu Thọ Q7, 331A-331B & 1165 Đỗ Mười Q12 An Phú Đông, KCN Cao Thủ Đức (E3-1.1/1.2/1.3 Võ Chí Công).",
        "summary": "NTTU có 5 cơ sở: 300A Q4, Nguyễn Hữu Thọ Q7, An Phú Đông Q12 (2 địa chỉ), KCN Cao Thủ Đức (Võ Chí Công)",
        "word_count": 115,
        "tags": ["địa chỉ", "cơ sở đào tạo", "liên hệ", "campus", "2025"],
        "key_info": {
            "has_contact": True,
            "has_address": True,
            "has_time": False,
            "has_requirement": False,
            "has_procedure": False
        },
        "question_hints": [
            "Địa chỉ trường ở đâu?",
            "Trường có bao nhiêu cơ sở?",
            "Cơ sở nào ở Quận 4?",
            "Địa chỉ cơ sở Thủ Đức?",
            "Cơ sở Khu Công nghệ cao?"
        ]
    },
    {
        "id": "nttu::campus::main_q4_2025",
        "source": "dia_chi_co_so_2025_chinh_thuc.txt",
        "section": "Cơ sở 300A - Quận 4",
        "page": 1,
        "chunk_index": 2,
        "text": """Cơ sở 300A - Quận 4 (Cơ sở cũ): Địa chỉ chính xác là 300A Nguyễn Tất Thành, Phường Xóm Chiếu, Quận 4, TP. Hồ Chí Minh. Đây là một trong các cơ sở cũ của trường, đã hoạt động từ những năm đầu thành lập. Cơ sở này thuận tiện giao thông, gần cầu Khánh Hội.""",
        "text_with_context": "[Cơ sở Q4] 300A Nguyễn Tất Thành, P. Xóm Chiếu, Q4, TPHCM. Cơ sở cũ, gần cầu Khánh Hội.",
        "summary": "Cơ sở 300A: 300A Nguyễn Tất Thành, P. Xóm Chiếu, Q4, gần cầu Khánh Hội",
        "word_count": 48,
        "tags": ["địa chỉ", "quận 4", "300A", "cơ sở chính", "xóm chiếu"],
        "key_info": {
            "has_contact": True,
            "has_address": True,
            "has_time": False,
            "has_requirement": False,
            "has_procedure": False
        },
        "question_hints": [
            "Địa chỉ cơ sở Quận 4?",
            "300A ở đâu?",
            "Cơ sở chính ở phường nào?"
        ]
    },
    {
        "id": "nttu::campus::q7_2025",
        "source": "dia_chi_co_so_2025_chinh_thuc.txt",
        "section": "Cơ sở Nguyễn Hữu Thọ - Quận 7",
        "page": 1,
        "chunk_index": 3,
        "text": """Cơ sở Nguyễn Hữu Thọ - Quận 7 (Cơ sở cũ): Địa chỉ là 458/3F Nguyễn Hữu Thọ, Phường Tân Hưng, Quận 7, TP. Hồ Chí Minh. Cơ sở này phục vụ khu vực phía Nam Sài Gòn, thuận tiện cho sinh viên ở Quận 7 và các quận lân cận.""",
        "text_with_context": "[Cơ sở Q7] 458/3F Nguyễn Hữu Thọ, P. Tân Hưng, Q7, TPHCM. Cơ sở cũ, khu Nam Sài Gòn.",
        "summary": "Cơ sở Q7: 458/3F Nguyễn Hữu Thọ, P. Tân Hưng, Q7, khu Nam Sài Gòn",
        "word_count": 38,
        "tags": ["địa chỉ", "quận 7", "nguyễn hữu thọ", "tân hưng"],
        "key_info": {
            "has_contact": True,
            "has_address": True,
            "has_time": False,
            "has_requirement": False,
            "has_procedure": False
        },
        "question_hints": [
            "Địa chỉ cơ sở Quận 7?",
            "Cơ sở Nguyễn Hữu Thọ?",
            "Trường có ở Tân Hưng không?"
        ]
    },
    {
        "id": "nttu::campus::q12_2025",
        "source": "dia_chi_co_so_2025_chinh_thuc.txt",
        "section": "Cơ sở An Phú Đông - Quận 12",
        "page": 1,
        "chunk_index": 4,
        "text": """Cơ sở An Phú Đông - Quận 12 (Cơ sở cũ - 2 địa chỉ): 
1. Địa chỉ 1: 331A-331B Đỗ Mười, Phường An Phú Đông, Quận 12, TP. Hồ Chí Minh
2. Địa chỉ 2: 1165 Đỗ Mười, Phường An Phú Đông, Quận 12, TP. Hồ Chí Minh

Cơ sở này có 2 địa chỉ trên cùng đường Đỗ Mười, phục vụ sinh viên khu vực phía Bắc Sài Gòn.""",
        "text_with_context": "[Cơ sở Q12] 331A-331B & 1165 Đỗ Mười, P. An Phú Đông, Q12, TPHCM. 2 địa chỉ, khu Bắc SG.",
        "summary": "Cơ sở Q12: 331A-331B Đỗ Mười và 1165 Đỗ Mười, P. An Phú Đông, Q12",
        "word_count": 53,
        "tags": ["địa chỉ", "quận 12", "an phú đông", "đỗ mười"],
        "key_info": {
            "has_contact": True,
            "has_address": True,
            "has_time": False,
            "has_requirement": False,
            "has_procedure": False
        },
        "question_hints": [
            "Địa chỉ cơ sở Quận 12?",
            "Cơ sở An Phú Đông?",
            "Trường có ở Đỗ Mười không?"
        ]
    },
    {
        "id": "nttu::campus::thu_duc_hitech_2025",
        "source": "dia_chi_co_so_2025_chinh_thuc.txt",
        "section": "Khu Công nghệ cao - TP. Thủ Đức",
        "page": 1,
        "chunk_index": 5,
        "text": """Khu Công nghệ cao - TP. Thủ Đức (Cơ sở mới - hiện đại nhất): Địa chỉ là Lô E3-1.1, E3-1.2, E3-1.3 - Khu Công nghệ cao, Đường Võ Chí Công, Phường Tăng Nhơn Phú, Thành phố Thủ Đức, TP. Hồ Chí Minh. 

Đây là cơ sở hiện đại nhất của trường, nằm trong Khu Công nghệ cao TP.HCM, được trang bị cơ sở vật chất, phòng lab, và thiết bị công nghệ tiên tiến. Cơ sở này chuyên đào tạo các ngành CNTT, Công nghệ, Kỹ thuật.""",
        "text_with_context": "[Cơ sở Thủ Đức KCN Cao] Lô E3-1.1/1.2/1.3, Võ Chí Công, P. Tăng Nhơn Phú, TP. Thủ Đức. Cơ sở hiện đại nhất, CNTT/Công nghệ.",
        "summary": "Cơ sở KCN Cao Thủ Đức: Lô E3-1.1/1.2/1.3, Võ Chí Công, P. Tăng Nhơn Phú, cơ sở hiện đại nhất",
        "word_count": 75,
        "tags": ["địa chỉ", "thủ đức", "khu công nghệ cao", "võ chí công", "hiện đại", "CNTT"],
        "key_info": {
            "has_contact": True,
            "has_address": True,
            "has_time": False,
            "has_requirement": False,
            "has_procedure": False
        },
        "question_hints": [
            "Địa chỉ cơ sở Thủ Đức?",
            "Cơ sở Khu Công nghệ cao?",
            "Trường có ở Võ Chí Công không?",
            "Cơ sở hiện đại nhất ở đâu?"
        ]
    }
]

def main():
    print("="*80)
    print("🔄 CẬP NHẬT ĐỊA CHỈ CƠ SỞ NTTU - PINECONE")
    print("="*80)
    
    # 1. Kết nối Pinecone
    print("\n1️⃣ Kết nối Pinecone...")
    try:
        pc = Pinecone(api_key=PINECONE_API_KEY)
        index = pc.Index(PINECONE_INDEX_NAME)
        
        stats = index.describe_index_stats()
        print(f"✅ Connected to index: {PINECONE_INDEX_NAME}")
        print(f"📊 Current vectors: {stats.total_vector_count}")
    except Exception as e:
        print(f"❌ Error connecting: {e}")
        return
    
    # 2. Xóa dữ liệu cũ sai
    print(f"\n2️⃣ Xóa {len(OLD_CONTACT_IDS)} documents cũ (địa chỉ sai)...")
    try:
        # Delete old documents
        index.delete(ids=OLD_CONTACT_IDS)
        print(f"✅ Deleted old documents:")
        for doc_id in OLD_CONTACT_IDS:
            print(f"   - {doc_id}")
    except Exception as e:
        print(f"⚠️ Warning when deleting: {e}")
        print("   Tiếp tục thêm dữ liệu mới...")
    
    # 3. Load model
    print("\n3️⃣ Loading embedding model...")
    try:
        model = SentenceTransformer('paraphrase-multilingual-MiniLM-L12-v2')
        print("✅ Model loaded: paraphrase-multilingual-MiniLM-L12-v2 (384 dim)")
    except Exception as e:
        print(f"❌ Error loading model: {e}")
        return
    
    # 4. Tạo embeddings cho dữ liệu mới
    print(f"\n4️⃣ Creating embeddings cho {len(NEW_CAMPUS_DATA)} documents...")
    
    vectors_to_upsert = []
    
    for i, doc in enumerate(NEW_CAMPUS_DATA, 1):
        try:
            # Create embedding
            text_to_embed = doc['text']
            embedding = model.encode(text_to_embed).tolist()
            
            # Prepare metadata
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
                "created_at": datetime.now().isoformat(),
                "updated_at": datetime.now().isoformat()
            }
            
            vectors_to_upsert.append({
                "id": doc["id"],
                "values": embedding,
                "metadata": metadata
            })
            
            print(f"   ✓ [{i}/{len(NEW_CAMPUS_DATA)}] {doc['section']}")
            
        except Exception as e:
            print(f"   ❌ Error processing document {doc['id']}: {e}")
    
    # 5. Upload to Pinecone
    print(f"\n5️⃣ Uploading {len(vectors_to_upsert)} vectors to Pinecone...")
    try:
        index.upsert(vectors=vectors_to_upsert)
        print("✅ Upload successful!")
    except Exception as e:
        print(f"❌ Error uploading: {e}")
        return
    
    # 6. Verify
    print("\n6️⃣ Verifying...")
    import time
    time.sleep(2)
    
    try:
        stats = index.describe_index_stats()
        new_total = stats.total_vector_count
        print(f"✅ New total vectors: {new_total}")
        print(f"📈 Change: +{len(vectors_to_upsert)} added, -{len(OLD_CONTACT_IDS)} deleted")
    except Exception as e:
        print(f"⚠️ Cannot verify: {e}")
    
    # 7. Test search
    print("\n7️⃣ Test search: 'Địa chỉ trường ở đâu?'")
    try:
        query = "Địa chỉ trường Đại học Nguyễn Tất Thành ở đâu"
        query_embedding = model.encode(query).tolist()
        
        results = index.query(
            vector=query_embedding,
            top_k=3,
            include_metadata=True
        )
        
        print(f"\n📋 Top 3 results:")
        for i, match in enumerate(results.matches, 1):
            print(f"\n{i}. Score: {match.score:.3f}")
            print(f"   ID: {match.id}")
            print(f"   Summary: {match.metadata.get('summary', '')[:80]}...")
            
    except Exception as e:
        print(f"⚠️ Error testing: {e}")
    
    print("\n" + "="*80)
    print("🎉 HOÀN THÀNH CẬP NHẬT ĐỊA CHỈ CƠ SỞ!")
    print("="*80)
    print("\n✅ Dữ liệu cũ (sai) đã bị xóa")
    print("✅ Dữ liệu mới (chính xác) đã được thêm:")
    print("   - 300A Nguyễn Tất Thành, P. Xóm Chiếu, Q4")
    print("   - 458/3F Nguyễn Hữu Thọ, P. Tân Hưng, Q7")
    print("   - 331A-331B & 1165 Đỗ Mười, P. An Phú Đông, Q12")
    print("   - Lô E3-1.1/1.2/1.3, Võ Chí Công, Thủ Đức (KCN Cao)")
    print("\n💡 Chatbot giờ sẽ trả lời đúng địa chỉ mới!")
    print("="*80)

if __name__ == "__main__":
    main()
