#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Script test để verify câu trả lời chatbot có đúng với dữ liệu trong nttu-knowledge-base-full.json
"""

import os
import json
import requests
from dotenv import load_dotenv
from pinecone import Pinecone
from sentence_transformers import SentenceTransformer

# Load environment
load_dotenv()

CHATBOT_URL = "http://127.0.0.1:8501/api/chat"
PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
PINECONE_INDEX_NAME = os.getenv("PINECONE_INDEX_NAME", "test")
KNOWLEDGE_BASE_FILE = "documents/nttu-knowledge-base-full.json"

# Test queries với expected answers từ knowledge base
TEST_QUERIES = [
    {
        "query": "Địa chỉ trường Đại học Nguyễn Tất Thành",
        "expected_keywords": [
            "300A Nguyễn Tất Thành",
            "Phường 13",
            "Quận 4",
            "TP.HCM",
            "300A"
        ],
        "expected_source": "dia_chi_lien_he"
    },
    {
        "query": "Các ngành đào tạo thuộc Khoa Công nghệ thông tin",
        "expected_keywords": [
            "Công nghệ thông tin",
            "Kỹ thuật phần mềm",
            "An toàn thông tin",
            "Khoa học máy tính"
        ],
        "expected_source": "nganh_dao_tao"
    },
    {
        "query": "Hiệu trưởng trường là ai",
        "expected_keywords": [
            "TS. Trần Ái Cầm",
            "Trần Ái Cầm",
            "Hiệu trưởng"
        ],
        "expected_source": "ban_giam_hieu"
    },
    {
        "query": "Sứ mệnh của trường",
        "expected_keywords": [
            "vừa hồng, vừa chuyên",
            "vừa hồng vừa chuyên",
            "đổi mới",
            "sáng tạo"
        ],
        "expected_source": "su_menh"
    },
    {
        "query": "Học phí ngành Công nghệ thông tin",
        "expected_keywords": [
            "140.613.000",
            "VNĐ",
            "học phí"
        ],
        "expected_source": "hoc_phi"
    },
    {
        "query": "Phó hiệu trưởng phụ trách đào tạo",
        "expected_keywords": [
            "PGS.TS. Nguyễn Lan Phương",
            "Nguyễn Lan Phương",
            "đào tạo"
        ],
        "expected_source": "ban_giam_hieu"
    }
]

def load_knowledge_base():
    """Load knowledge base JSON"""
    print("\n📚 Loading knowledge base...")
    try:
        with open(KNOWLEDGE_BASE_FILE, 'r', encoding='utf-8') as f:
            data = json.load(f)
        print(f"✅ Loaded {len(data)} documents from knowledge base")
        return data
    except Exception as e:
        print(f"❌ Error loading knowledge base: {e}")
        return []

def search_pinecone_direct(query, top_k=5):
    """Tìm kiếm trực tiếp trong Pinecone để xem có kết quả không"""
    print(f"\n🔍 Searching Pinecone directly: '{query}'")
    
    try:
        # Connect to Pinecone
        pc = Pinecone(api_key=PINECONE_API_KEY)
        index = pc.Index(PINECONE_INDEX_NAME)
        
        # Load model
        model = SentenceTransformer('paraphrase-multilingual-MiniLM-L12-v2')
        
        # Encode query
        query_embedding = model.encode(query).tolist()
        
        # Search
        results = index.query(
            vector=query_embedding,
            top_k=top_k,
            include_metadata=True
        )
        
        if not results.matches:
            print("⚠️ No results from Pinecone")
            return []
        
        print(f"✅ Found {len(results.matches)} results from Pinecone")
        
        # Format results
        pinecone_docs = []
        for i, match in enumerate(results.matches, 1):
            score = match.score
            metadata = match.metadata
            
            doc = {
                "id": match.id,
                "score": score,
                "text": metadata.get('text', '')[:200],
                "summary": metadata.get('summary', ''),
                "source": metadata.get('source', 'unknown'),
                "section": metadata.get('section', '')
            }
            pinecone_docs.append(doc)
            
            print(f"\n  [{i}] Score: {score:.3f}")
            print(f"      ID: {match.id}")
            print(f"      Source: {doc['source']}")
            print(f"      Summary: {doc['summary'][:80]}...")
        
        return pinecone_docs
        
    except Exception as e:
        print(f"❌ Error searching Pinecone: {e}")
        return []

def search_knowledge_base(query, knowledge_base):
    """Tìm kiếm trong knowledge base JSON bằng keyword matching"""
    print(f"\n📖 Searching knowledge base locally: '{query}'")
    
    query_lower = query.lower()
    matches = []
    
    for doc in knowledge_base:
        text = doc.get('text', '').lower()
        summary = doc.get('summary', '').lower()
        tags = [tag.lower() for tag in doc.get('tags', [])]
        
        # Simple keyword matching
        if any(keyword in text or keyword in summary for keyword in query_lower.split()):
            matches.append({
                "id": doc.get('id', ''),
                "text": doc.get('text', '')[:200],
                "summary": doc.get('summary', ''),
                "source": doc.get('source', ''),
                "section": doc.get('section', ''),
                "tags": tags
            })
    
    print(f"✅ Found {len(matches)} matches in knowledge base")
    return matches[:5]  # Top 5

def test_chatbot(query):
    """Test chatbot với một câu hỏi"""
    print(f"\n💬 Testing chatbot: '{query}'")
    
    try:
        response = requests.post(
            CHATBOT_URL,
            json={
                "message": query,
                "tts_enabled": False
            },
            timeout=30
        )
        
        if response.status_code == 200:
            data = response.json()
            
            if data.get('success'):
                answer = data.get('answer', '')
                docs = data.get('docs', '')
                debug = data.get('debug', [])
                
                # Check if Pinecone was used
                pinecone_used = any('Pinecone' in log or 'pinecone' in log for log in debug)
                
                return {
                    "success": True,
                    "answer": answer,
                    "docs": docs,
                    "pinecone_used": pinecone_used,
                    "debug": debug
                }
            else:
                return {
                    "success": False,
                    "error": data.get('error', 'Unknown error')
                }
        else:
            return {
                "success": False,
                "error": f"HTTP {response.status_code}"
            }
            
    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }

def verify_answer(answer, expected_keywords):
    """Kiểm tra xem câu trả lời có chứa keywords mong đợi không"""
    answer_lower = answer.lower()
    found_keywords = []
    missing_keywords = []
    
    for keyword in expected_keywords:
        if keyword.lower() in answer_lower:
            found_keywords.append(keyword)
        else:
            missing_keywords.append(keyword)
    
    match_rate = len(found_keywords) / len(expected_keywords) * 100
    
    return {
        "match_rate": match_rate,
        "found": found_keywords,
        "missing": missing_keywords,
        "passed": match_rate >= 50  # Pass if 50%+ keywords found
    }

def main():
    print("="*80)
    print("🧪 KIỂM TRA CHATBOT - VERIFY VỚI KNOWLEDGE BASE")
    print("="*80)
    
    # Load knowledge base
    knowledge_base = load_knowledge_base()
    
    if not knowledge_base:
        print("\n❌ Không thể load knowledge base. Dừng test.")
        return
    
    # Test results
    results = []
    
    for i, test_case in enumerate(TEST_QUERIES, 1):
        print(f"\n{'='*80}")
        print(f"TEST {i}/{len(TEST_QUERIES)}: {test_case['query']}")
        print(f"{'='*80}")
        
        # 1. Search Pinecone directly
        pinecone_results = search_pinecone_direct(test_case['query'], top_k=3)
        
        # 2. Search knowledge base
        kb_results = search_knowledge_base(test_case['query'], knowledge_base)
        
        # 3. Test chatbot
        chatbot_response = test_chatbot(test_case['query'])
        
        # 4. Verify answer
        if chatbot_response['success']:
            verification = verify_answer(
                chatbot_response['answer'],
                test_case['expected_keywords']
            )
            
            result = {
                "query": test_case['query'],
                "pinecone_used": chatbot_response.get('pinecone_used', False),
                "pinecone_results_count": len(pinecone_results),
                "kb_results_count": len(kb_results),
                "match_rate": verification['match_rate'],
                "found_keywords": verification['found'],
                "missing_keywords": verification['missing'],
                "passed": verification['passed']
            }
            
            results.append(result)
            
            # Display results
            print(f"\n📊 VERIFICATION RESULTS:")
            print(f"  ✓ Pinecone used: {'YES' if result['pinecone_used'] else 'NO'}")
            print(f"  ✓ Pinecone results: {result['pinecone_results_count']}")
            print(f"  ✓ Knowledge base matches: {result['kb_results_count']}")
            print(f"  ✓ Match rate: {result['match_rate']:.1f}%")
            print(f"  ✓ Found keywords: {result['found_keywords']}")
            print(f"  ✓ Missing keywords: {result['missing_keywords']}")
            print(f"  ✓ Status: {'✅ PASSED' if result['passed'] else '❌ FAILED'}")
            
            print(f"\n💬 CHATBOT ANSWER (first 300 chars):")
            print(chatbot_response['answer'][:300] + "...")
            
        else:
            print(f"\n❌ Chatbot error: {chatbot_response.get('error')}")
            result = {
                "query": test_case['query'],
                "error": chatbot_response.get('error'),
                "passed": False
            }
            results.append(result)
        
        # Wait between tests
        if i < len(TEST_QUERIES):
            import time
            print("\n⏳ Waiting 3 seconds...")
            time.sleep(3)
    
    # Final summary
    print(f"\n{'='*80}")
    print("📈 FINAL SUMMARY")
    print(f"{'='*80}")
    
    total_tests = len(results)
    passed_tests = sum(1 for r in results if r.get('passed', False))
    pinecone_used_count = sum(1 for r in results if r.get('pinecone_used', False))
    
    print(f"\n  Total tests: {total_tests}")
    print(f"  Passed: {passed_tests}/{total_tests} ({passed_tests/total_tests*100:.1f}%)")
    print(f"  Pinecone used: {pinecone_used_count}/{total_tests} ({pinecone_used_count/total_tests*100:.1f}%)")
    
    # Average match rate
    match_rates = [r['match_rate'] for r in results if 'match_rate' in r]
    if match_rates:
        avg_match_rate = sum(match_rates) / len(match_rates)
        print(f"  Average keyword match rate: {avg_match_rate:.1f}%")
    
    # Detailed results
    print(f"\n📋 DETAILED RESULTS:")
    for i, result in enumerate(results, 1):
        status = "✅ PASS" if result.get('passed', False) else "❌ FAIL"
        match_rate = result.get('match_rate', 0)
        pinecone = "🔍 Pinecone" if result.get('pinecone_used', False) else "📖 Fallback"
        
        print(f"\n  [{i}] {status} - {match_rate:.0f}% - {pinecone}")
        print(f"      Query: {result['query']}")
        if 'found_keywords' in result:
            print(f"      Found: {result['found_keywords']}")
        if 'missing_keywords' in result and result['missing_keywords']:
            print(f"      Missing: {result['missing_keywords']}")
    
    print(f"\n{'='*80}")
    if passed_tests == total_tests:
        print("🎉 ALL TESTS PASSED! Chatbot đang sử dụng đúng knowledge base!")
    elif passed_tests >= total_tests * 0.7:
        print("⚠️ MOST TESTS PASSED. Cần kiểm tra lại một số câu trả lời.")
    else:
        print("❌ MANY TESTS FAILED. Chatbot có thể không dùng đúng knowledge base!")
    print(f"{'='*80}")

if __name__ == "__main__":
    main()
