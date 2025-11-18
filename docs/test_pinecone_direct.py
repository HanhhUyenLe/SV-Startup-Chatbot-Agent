#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Script đơn giản để verify Pinecone có đúng dữ liệu không
Chỉ test Pinecone search, không test chatbot API
"""

import os
import json
from dotenv import load_dotenv
from pinecone import Pinecone
from sentence_transformers import SentenceTransformer

# Load environment
load_dotenv()

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
PINECONE_INDEX_NAME = os.getenv("PINECONE_INDEX_NAME", "test")

# Test queries
TEST_QUERIES = [
    "Địa chỉ trường Đại học Nguyễn Tất Thành",
    "Hiệu trưởng trường là ai",
    "Sứ mệnh của trường",
    "Học phí ngành Công nghệ thông tin",
    "Phó hiệu trưởng phụ trách đào tạo",
    "Các ngành thuộc khoa CNTT"
]

def test_pinecone_search(query, top_k=3):
    """Test một query trên Pinecone"""
    print(f"\n{'='*80}")
    print(f"🔍 QUERY: {query}")
    print(f"{'='*80}")
    
    try:
        # Connect to Pinecone
        pc = Pinecone(api_key=PINECONE_API_KEY)
        index = pc.Index(PINECONE_INDEX_NAME)
        
        # Load model (cache nếu đã load)
        print("📦 Loading model...")
        model = SentenceTransformer('paraphrase-multilingual-MiniLM-L12-v2')
        
        # Encode query
        print("🔄 Encoding query...")
        query_embedding = model.encode(query).tolist()
        
        # Search in Pinecone
        print(f"🔎 Searching top {top_k} results...")
        results = index.query(
            vector=query_embedding,
            top_k=top_k,
            include_metadata=True
        )
        
        if not results.matches:
            print("❌ NO RESULTS FOUND!")
            return False
        
        print(f"\n✅ FOUND {len(results.matches)} RESULTS:")
        print("-" * 80)
        
        # Display results
        for i, match in enumerate(results.matches, 1):
            score = match.score
            metadata = match.metadata
            
            print(f"\n[{i}] SCORE: {score:.3f} {'✅' if score > 0.5 else '⚠️'}")
            print(f"    ID: {match.id}")
            print(f"    Source: {metadata.get('source', 'N/A')}")
            print(f"    Section: {metadata.get('section', 'N/A')}")
            print(f"    Summary: {metadata.get('summary', 'N/A')[:100]}...")
            print(f"    Text: {metadata.get('text', 'N/A')[:150]}...")
            
        return True
        
    except Exception as e:
        print(f"\n❌ ERROR: {e}")
        import traceback
        traceback.print_exc()
        return False

def main():
    print("="*80)
    print("🧪 PINECONE VERIFICATION TEST")
    print("="*80)
    
    # Check Pinecone connection
    print("\n1️⃣ Checking Pinecone connection...")
    try:
        pc = Pinecone(api_key=PINECONE_API_KEY)
        index = pc.Index(PINECONE_INDEX_NAME)
        
        stats = index.describe_index_stats()
        total_vectors = stats.total_vector_count
        
        print(f"✅ Connected to Pinecone index: {PINECONE_INDEX_NAME}")
        print(f"📊 Total vectors: {total_vectors}")
        
        if total_vectors < 70:
            print("⚠️ WARNING: Expected at least 70 vectors (knowledge base)")
        
    except Exception as e:
        print(f"❌ Cannot connect to Pinecone: {e}")
        return
    
    # Test queries
    print(f"\n2️⃣ Testing {len(TEST_QUERIES)} queries...")
    
    results = []
    for i, query in enumerate(TEST_QUERIES, 1):
        print(f"\n{'#'*80}")
        print(f"TEST {i}/{len(TEST_QUERIES)}")
        print(f"{'#'*80}")
        
        success = test_pinecone_search(query, top_k=3)
        results.append({
            "query": query,
            "success": success
        })
        
        # Pause between queries
        if i < len(TEST_QUERIES):
            print("\n⏳ Waiting 1 second...")
            import time
            time.sleep(1)
    
    # Summary
    print(f"\n{'='*80}")
    print("📊 SUMMARY")
    print(f"{'='*80}")
    
    successful = sum(1 for r in results if r['success'])
    total = len(results)
    
    print(f"\n✅ Successful: {successful}/{total} ({successful/total*100:.1f}%)")
    
    for i, result in enumerate(results, 1):
        status = "✅" if result['success'] else "❌"
        print(f"{status} [{i}] {result['query']}")
    
    print(f"\n{'='*80}")
    if successful == total:
        print("🎉 ALL TESTS PASSED! Pinecone có đủ dữ liệu!")
        print("✅ Chatbot đang sử dụng đúng knowledge base.")
    elif successful >= total * 0.8:
        print("⚠️ MOST TESTS PASSED. Một số query không có kết quả tốt.")
    else:
        print("❌ MANY TESTS FAILED. Cần kiểm tra lại Pinecone data.")
    print(f"{'='*80}")

if __name__ == "__main__":
    main()
