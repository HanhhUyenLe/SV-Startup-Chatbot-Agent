"""
TEST CHATBOT V4 - HYBRID SEARCH (Vector + Keyword Boost)
Kết hợp cosine similarity với exact keyword matching
Mục tiêu: Đạt 70-80% accuracy
"""

import json
import sys
import numpy as np
from sentence_transformers import SentenceTransformer
from typing import List, Dict, Tuple

# Load model (MULTILINGUAL)
print("📥 Loading embedding model (MULTILINGUAL)...")
model = SentenceTransformer('paraphrase-multilingual-MiniLM-L12-v2')
print("✅ Model loaded!\n")

def load_knowledge_base(file_path="documents/nttu-knowledge-base-full.json") -> List[Dict]:
    """Load knowledge base with embeddings"""
    with open(file_path, 'r', encoding='utf-8') as f:
        return json.load(f)

def cosine_similarity(vec1, vec2):
    """Calculate cosine similarity"""
    vec1 = np.array(vec1)
    vec2 = np.array(vec2)
    
    dot = np.dot(vec1, vec2)
    norm1 = np.linalg.norm(vec1)
    norm2 = np.linalg.norm(vec2)
    
    if norm1 == 0 or norm2 == 0:
        return 0.0
    
    return float(dot / (norm1 * norm2))

def extract_keywords(query: str) -> List[str]:
    """Extract keywords from query (remove stopwords)"""
    stopwords = {'là', 'và', 'các', 'của', 'có', 'những', 'cho', 'theo', 'như', 'để', 
                 'không', 'tôi', 'bạn', 'mình', 'gì', 'này', 'đó', 'khi', 'nào', 'ở', 'đâu', 'sao', 'thế'}
    
    words = query.lower().split()
    return [w for w in words if w not in stopwords and len(w) > 1]

def calculate_keyword_score(chunk: Dict, query_keywords: List[str]) -> float:
    """Calculate keyword matching score"""
    score = 0.0
    
    # Get all text fields
    text_full = (chunk.get('text') or '').lower()
    text_context = (chunk.get('text_with_context') or '').lower()
    summary = (chunk.get('summary') or '').lower()
    tags = ' '.join([t.lower() for t in chunk.get('tags', [])])
    
    for keyword in query_keywords:
        # Exact match in text (high weight)
        if keyword in text_full:
            score += text_full.count(keyword) * 3
        
        # Match in summary (medium weight)
        if keyword in summary:
            score += 5
        
        # Match in tags (medium weight)
        if keyword in tags:
            score += 4
    
    return score

def hybrid_search(query: str, chunks: List[Dict], top_k: int = 5, 
                  vector_weight: float = 0.7, keyword_weight: float = 0.3) -> List[Tuple[Dict, float]]:
    """
    Hybrid search: Combine vector similarity + keyword matching
    
    Args:
        query: User query
        chunks: List of knowledge chunks
        top_k: Number of results
        vector_weight: Weight for vector similarity (0-1)
        keyword_weight: Weight for keyword matching (0-1)
    
    Returns:
        List of (chunk, combined_score) tuples
    """
    # Get query embedding
    query_embedding = model.encode(query, convert_to_numpy=True)
    
    # Extract keywords
    keywords = extract_keywords(query)
    print(f"🔑 Keywords: {keywords}")
    
    # Calculate scores
    scored = []
    for chunk in chunks:
        if not chunk.get('embedding'):
            continue
        
        # Vector similarity score (0-1)
        vector_score = cosine_similarity(query_embedding, chunk['embedding'])
        
        # Keyword score (raw count, normalized later)
        keyword_score = calculate_keyword_score(chunk, keywords)
        
        scored.append((chunk, vector_score, keyword_score))
    
    # Normalize keyword scores to 0-1 range
    if scored:
        max_keyword = max(s[2] for s in scored)
        if max_keyword > 0:
            scored = [(c, vs, ks / max_keyword) for c, vs, ks in scored]
        else:
            scored = [(c, vs, 0.0) for c, vs, _ in scored]
    
    # Combine scores
    combined_scored = []
    for chunk, vec_score, key_score in scored:
        combined = (vector_weight * vec_score) + (keyword_weight * key_score)
        combined_scored.append((chunk, combined, vec_score, key_score))
    
    # Sort by combined score
    combined_scored.sort(key=lambda x: x[1], reverse=True)
    
    # Return top_k with detailed scores
    return [(c, combined, vec, key) for c, combined, vec, key in combined_scored[:top_k]]

def format_answer(results: List[Tuple[Dict, float, float, float]]) -> str:
    """Format answer from hybrid search results"""
    if not results:
        return "Không tìm thấy thông tin liên quan."
    
    parts = []
    for i, (chunk, combined, vec, key) in enumerate(results, 1):
        section = chunk.get('section', 'Unknown')
        # Use FULL TEXT for detailed answers
        content = chunk.get('text') or chunk.get('text_with_context') or chunk.get('summary', '')
        
        parts.append(
            f"[Đoạn {i} - Combined: {combined:.3f} (Vec: {vec:.3f}, Key: {key:.3f}) - {section}]\n{content}"
        )
    
    return '\n\n'.join(parts)

# Test questions (same as before)
TEST_QUESTIONS = [
    {
        "id": 1,
        "question": "Ngành Y khoa học phí bao nhiêu?",
        "expected_keywords": ["85", "510", "học bổng", "100%", "27 điểm", "Chợ Rẫy", "Vinmec"],
        "category": "Học phí + Chi tiết ngành"
    },
    {
        "id": 2,
        "question": "Ngành AI học những gì?",
        "expected_keywords": ["Machine Learning", "Deep Learning", "CNN", "NLP", "48 triệu", "30-60 triệu"],
        "category": "Chi tiết ngành CNTT"
    },
    {
        "id": 3,
        "question": "Blockchain có khan hiếm không?",
        "expected_keywords": ["khan hiếm", "500", "2000", "Binance", "Coin98", "35-70 triệu"],
        "category": "Xu hướng thị trường"
    },
    {
        "id": 4,
        "question": "Thực tập Y khoa ở đâu?",
        "expected_keywords": ["Bệnh viện 115", "Chợ Rẫy", "Nhi đồng 1", "Vinmec", "FV Hospital", "Columbia Asia"],
        "category": "Thực tập"
    },
    {
        "id": 5,
        "question": "Lương bác sĩ mới ra trường bao nhiêu?",
        "expected_keywords": ["15-20 triệu", "bệnh viện công", "20-30", "tư nhân", "30-50", "quốc tế"],
        "category": "Lương nghề nghiệp"
    },
    {
        "id": 6,
        "question": "Big 4 là gì?",
        "expected_keywords": ["Deloitte", "PwC", "EY", "KPMG", "kiểm toán", "kế toán"],
        "category": "Công ty đối tác"
    },
    {
        "id": 7,
        "question": "ACCA là chứng chỉ gì?",
        "expected_keywords": ["ACCA", "Chartered Certified Accountants", "kế toán", "quốc tế", "CPA", "CMA"],
        "category": "Chứng chỉ quốc tế"
    },
    {
        "id": 8,
        "question": "Ngành nào có học bổng 100%?",
        "expected_keywords": ["100%", "27 điểm", "Y khoa", "510 triệu", "miễn phí"],
        "category": "Học bổng"
    },
    {
        "id": 9,
        "question": "CNTT có việc làm không?",
        "expected_keywords": ["95%", "92%", "3 tháng", "6 tháng", "FPT", "Viettel", "TMA"],
        "category": "Tỷ lệ có việc"
    },
    {
        "id": 10,
        "question": "Trường có bao nhiêu khoa?",
        "expected_keywords": ["16 khoa", "5 viện", "Y", "Dược", "CNTT", "Kinh tế"],
        "category": "Cơ cấu tổ chức"
    }
]

def evaluate_answer(answer: str, expected_keywords: List[str]) -> Tuple[float, List[str]]:
    """Evaluate answer based on expected keywords"""
    if not answer:
        return 0.0, []
    
    answer_lower = answer.lower()
    matched = []
    
    for keyword in expected_keywords:
        if keyword.lower() in answer_lower:
            matched.append(keyword)
    
    score = (len(matched) / len(expected_keywords)) * 100 if expected_keywords else 0
    return score, matched

def run_tests():
    """Run test suite with hybrid search"""
    print("=" * 80)
    print("🧪 TEST CHATBOT V4 - HYBRID SEARCH (Vector 70% + Keywords 30%)")
    print("=" * 80)
    
    # Load chunks
    print("\n📂 Loading knowledge base...")
    chunks = load_knowledge_base()
    print(f"✅ Loaded {len(chunks)} chunks")
    
    # Check embeddings
    with_embeddings = sum(1 for c in chunks if c.get('embedding'))
    print(f"📊 Chunks with embeddings: {with_embeddings}/{len(chunks)}\n")
    
    results = []
    total_score = 0
    
    for test in TEST_QUESTIONS:
        print(f"\n{'='*80}")
        print(f"❓ Câu {test['id']}: {test['question']}")
        print(f"📌 Category: {test['category']}")
        print(f"🎯 Expected: {', '.join(test['expected_keywords'])}")
        print(f"{'-'*80}")
        
        # Hybrid search
        search_results = hybrid_search(test['question'], chunks, top_k=3)
        
        # Show top scores
        if search_results:
            top_scores = [f"C:{r[1]:.3f}(V:{r[2]:.3f},K:{r[3]:.3f})" for r in search_results[:3]]
            print(f"🔍 Top scores: {', '.join(top_scores)}")
        
        # Format answer
        answer = format_answer(search_results)
        
        # Evaluate
        score, matched = evaluate_answer(answer, test['expected_keywords'])
        
        print(f"\n📊 SCORE: {score:.1f}%")
        print(f"✅ Matched ({len(matched)}/{len(test['expected_keywords'])}): {', '.join(matched)}")
        
        if score < 70:
            missing = [k for k in test['expected_keywords'] if k not in matched]
            print(f"⚠️  Missing: {', '.join(missing)}")
        
        # Show preview
        preview = answer[:500] + "..." if len(answer) > 500 else answer
        print(f"\n📝 Answer preview:\n{preview}")
        
        results.append({
            "question": test['question'],
            "category": test['category'],
            "score": score,
            "matched": len(matched),
            "total_keywords": len(test['expected_keywords']),
            "top_combined": search_results[0][1] if search_results else 0,
            "top_vector": search_results[0][2] if search_results else 0,
            "top_keyword": search_results[0][3] if search_results else 0,
            "success": score >= 70
        })
        total_score += score
    
    # Summary
    print(f"\n\n{'='*80}")
    print("📊 SUMMARY - HYBRID SEARCH")
    print(f"{'='*80}")
    
    avg_score = total_score / len(TEST_QUESTIONS)
    passed = sum(1 for r in results if r['success'])
    
    print(f"\n✅ Passed: {passed}/{len(TEST_QUESTIONS)} ({passed/len(TEST_QUESTIONS)*100:.1f}%)")
    print(f"📊 Average Score: {avg_score:.1f}%")
    
    # By category
    print(f"\n{'Category':<30} {'Questions':<10} {'Avg Score'}")
    print(f"{'-'*55}")
    
    categories = {}
    for r in results:
        cat = r['category']
        if cat not in categories:
            categories[cat] = []
        categories[cat].append(r['score'])
    
    for cat, scores in categories.items():
        avg_cat = sum(scores) / len(scores)
        print(f"{cat:<30} {len(scores):<10} {avg_cat:.1f}%")
    
    # Grade
    print(f"\n{'='*80}")
    if avg_score >= 90:
        grade, emoji = "A+ EXCELLENT", "🏆"
    elif avg_score >= 80:
        grade, emoji = "A VERY GOOD", "🥇"
    elif avg_score >= 70:
        grade, emoji = "B+ GOOD", "🥈"
    elif avg_score >= 60:
        grade, emoji = "B SATISFACTORY", "🥉"
    else:
        grade, emoji = "C NEEDS IMPROVEMENT", "⚠️"
    
    print(f"{emoji} OVERALL GRADE: {grade}")
    print(f"{'='*80}\n")
    
    # Comparison
    print("📈 IMPROVEMENT COMPARISON:")
    print("-" * 60)
    print(f"{'Method':<35} {'Accuracy':<15} {'Grade'}")
    print("-" * 60)
    print(f"{'V1 (Legacy String)':<35} {'23.0%':<15} {'C'}")
    print(f"{'V2 (JSON + Keywords)':<35} {'30.0%':<15} {'C'}")
    print(f"{'V3a (Vector: English)':<35} {'35.0%':<15} {'C'}")
    print(f"{'V3b (Vector: Multilingual)':<35} {'59.9%':<15} {'C'}")
    print(f"{'V4 (Hybrid: Vector 70% + Key 30%)':<35} {f'{avg_score:.1f}%':<15} {grade.split()[0]}")
    print("-" * 60)
    
    improvement_v3b = avg_score - 59.9
    print(f"\n🚀 Improvement from V3b (Multilingual): +{improvement_v3b:.1f}%")
    
    # Save results
    with open("test_results_v4_hybrid.json", "w", encoding="utf-8") as f:
        json.dump({
            "timestamp": "2025-10-30T02:30:00",
            "method": "hybrid_search",
            "model": "paraphrase-multilingual-MiniLM-L12-v2",
            "vector_weight": 0.7,
            "keyword_weight": 0.3,
            "total_questions": len(TEST_QUESTIONS),
            "passed": passed,
            "average_score": avg_score,
            "grade": grade,
            "results": results
        }, f, indent=2, ensure_ascii=False)
    
    print(f"\n💾 Results saved to test_results_v4_hybrid.json\n")
    
    return avg_score >= 70

if __name__ == "__main__":
    success = run_tests()
    sys.exit(0 if success else 1)
