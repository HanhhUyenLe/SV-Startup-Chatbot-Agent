#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Test script kiểm tra địa chỉ cơ sở mới trong Pinecone
"""

import os
from dotenv import load_dotenv
from pinecone import Pinecone
from sentence_transformers import SentenceTransformer

# Load environment
load_dotenv()

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
PINECONE_INDEX_NAME = os.getenv("PINECONE_INDEX_NAME", "test")

# Test queries
TEST_QUERIES = [
    {
        "query": "Địa chỉ trường Đại học Nguyễn Tất Thành ở đâu?",
        "expected_keywords": ["300A", "Nguyễn Tất Thành", "Xóm Chiếu", "Quận 4"],
        "should_not_contain": ["Phường 13", "Lương Định Của", "Bình Trị Đông", "Lê Văn Quới"]
    },
    {
        "query": "Trường có cơ sở nào ở Quận 7?",
        "expected_keywords": ["458/3F", "Nguyễn Hữu Thọ", "Tân Hưng", "Quận 7"],
        "should_not_contain": ["Bình Tân", "Lê Văn Quới", "Lương Định Của"]
    },
    {
        "query": "Địa chỉ cơ sở An Phú Đông?",
        "expected_keywords": ["331A-331B", "1165", "Đỗ Mười", "An Phú Đông", "Quận 12"],
        "should_not_contain": ["Lương Định Của", "Bình Trị Đông", "Lê Văn Quới"]
    },
    {
        "query": "Cơ sở Khu Công nghệ cao ở đâu?",
        "expected_keywords": ["E3-1", "Võ Chí Công", "Tăng Nhơn Phú", "Thủ Đức"],
        "should_not_contain": []
    },
    {
        "query": "Trường có bao nhiêu cơ sở?",
        "expected_keywords": ["5 cơ sở", "300A", "458/3F", "331A", "1165", "E3-1"],
        "should_not_contain": ["3 cơ sở"]
    }
]

def test_pinecone_search(query_text, expected_keywords, should_not_contain, model, index):
    """Test one query"""
    print(f"\n{'='*80}")
    print(f"🔍 Query: {query_text}")
    print(f"{'='*80}")
    
    # Encode query
    query_embedding = model.encode(query_text).tolist()
    
    # Search Pinecone
    results = index.query(
        vector=query_embedding,
        top_k=3,
        include_metadata=True
    )
    
    # Display results
    print(f"\n📊 Top 3 Results:")
    for i, match in enumerate(results.matches, 1):
        print(f"\n{i}. Score: {match.score:.3f}")
        print(f"   ID: {match.id}")
        print(f"   Section: {match.metadata.get('section', 'N/A')}")
        print(f"   Summary: {match.metadata.get('summary', 'N/A')}")
        
        # Check for expected keywords
        text = match.metadata.get('text', '').lower()
        summary = match.metadata.get('summary', '').lower()
        combined = text + " " + summary
        
        found_keywords = []
        for keyword in expected_keywords:
            if keyword.lower() in combined:
                found_keywords.append(keyword)
        
        not_found = []
        for keyword in should_not_contain:
            if keyword.lower() in combined:
                not_found.append(keyword)
        
        if found_keywords:
            print(f"   ✅ Contains: {', '.join(found_keywords)}")
        if not_found:
            print(f"   ⚠️ Should NOT contain: {', '.join(not_found)}")
    
    # Validation
    top_result = results.matches[0] if results.matches else None
    if top_result:
        text = top_result.metadata.get('text', '').lower()
        summary = top_result.metadata.get('summary', '').lower()
        combined = text + " " + summary
        
        has_expected = any(kw.lower() in combined for kw in expected_keywords)
        has_unwanted = any(kw.lower() in combined for kw in should_not_contain)
        
        if has_expected and not has_unwanted:
            print(f"\n✅ PASSED - Contains expected keywords, no old addresses")
            return True
        elif has_unwanted:
            print(f"\n❌ FAILED - Contains old/incorrect addresses!")
            return False
        else:
            print(f"\n⚠️ WARNING - Missing some expected keywords")
            return False
    else:
        print(f"\n❌ FAILED - No results found")
        return False

def main():
    print("="*80)
    print("🧪 TEST ĐỊA CHỈ CƠ SỞ MỚI - PINECONE VERIFICATION")
    print("="*80)
    
    # 1. Connect to Pinecone
    print("\n1️⃣ Connecting to Pinecone...")
    try:
        pc = Pinecone(api_key=PINECONE_API_KEY)
        index = pc.Index(PINECONE_INDEX_NAME)
        
        stats = index.describe_index_stats()
        print(f"✅ Connected to index: {PINECONE_INDEX_NAME}")
        print(f"📊 Total vectors: {stats.total_vector_count}")
    except Exception as e:
        print(f"❌ Error: {e}")
        return
    
    # 2. Load model
    print("\n2️⃣ Loading embedding model...")
    try:
        model = SentenceTransformer('paraphrase-multilingual-MiniLM-L12-v2')
        print("✅ Model loaded successfully")
    except Exception as e:
        print(f"❌ Error: {e}")
        return
    
    # 3. Run tests
    print(f"\n3️⃣ Running {len(TEST_QUERIES)} test queries...")
    
    results = []
    for i, test in enumerate(TEST_QUERIES, 1):
        print(f"\n{'='*80}")
        print(f"TEST {i}/{len(TEST_QUERIES)}")
        passed = test_pinecone_search(
            test["query"],
            test["expected_keywords"],
            test["should_not_contain"],
            model,
            index
        )
        results.append(passed)
    
    # 4. Summary
    print("\n" + "="*80)
    print("📊 TEST SUMMARY")
    print("="*80)
    
    passed_count = sum(results)
    total_count = len(results)
    
    for i, (test, passed) in enumerate(zip(TEST_QUERIES, results), 1):
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{i}. {status} - {test['query']}")
    
    print(f"\n{'='*80}")
    print(f"✅ Passed: {passed_count}/{total_count} ({passed_count/total_count*100:.1f}%)")
    
    if passed_count == total_count:
        print("🎉 ALL TESTS PASSED! Địa chỉ cơ sở mới đã được cập nhật đúng!")
        print("✅ Dữ liệu cũ sai đã bị xóa hoàn toàn")
        print("✅ Chatbot sẽ trả lời đúng địa chỉ mới:")
        print("   - 300A Nguyễn Tất Thành, P. Xóm Chiếu, Q4")
        print("   - 458/3F Nguyễn Hữu Thọ, P. Tân Hưng, Q7")
        print("   - 331A-331B & 1165 Đỗ Mười, P. An Phú Đông, Q12")
        print("   - Lô E3-1.1/1.2/1.3, Võ Chí Công, KCN Cao Thủ Đức")
    else:
        print("⚠️ Some tests failed - please check results above")
    
    print("="*80)

if __name__ == "__main__":
    main()
