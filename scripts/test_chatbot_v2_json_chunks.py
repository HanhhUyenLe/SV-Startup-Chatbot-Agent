"""
TEST CHATBOT v2 - Dùng JSON chunks với metadata (tags, question_hints)
Improved keyword matching dựa trên tags và question_hints
"""

import json
import sys
from typing import List, Dict, Tuple

def load_knowledge_base(file_path="documents/nttu-knowledge-base-full.json") -> List[Dict]:
    """Load knowledge base từ JSON"""
    with open(file_path, 'r', encoding='utf-8') as f:
        return json.load(f)

def extract_keywords(query: str) -> List[str]:
    """Extract keywords from query (loại bỏ stopwords)"""
    stopwords = {'là', 'và', 'các', 'của', 'có', 'những', 'cho', 'theo', 'như', 'để', 
                 'không', 'tôi', 'bạn', 'mình', 'gì', 'này', 'đó', 'khi', 'nào', 'ở', 'đâu'}
    
    words = query.lower().split()
    return [w for w in words if w not in stopwords and len(w) > 1]

def calculate_chunk_score(chunk: Dict, query_keywords: List[str]) -> float:
    """
    Tính điểm relevance cho chunk
    Priority:
    1. question_hints match (highest weight)
    2. tags match (medium weight)  
    3. summary match (medium weight)
    4. text_with_context match (low weight)
    5. text match (lowest weight)
    """
    score = 0.0
    
    # 1. Check question_hints (WEIGHT=50)
    question_hints = chunk.get('question_hints', [])
    for hint in question_hints:
        hint_lower = hint.lower()
        for keyword in query_keywords:
            if keyword in hint_lower:
                score += 50  # Very high score for question match
    
    # 2. Check tags (WEIGHT=30)
    tags = [t.lower() for t in chunk.get('tags', [])]
    for keyword in query_keywords:
        if keyword in ' '.join(tags):
            score += 30
    
    # 3. Check summary (WEIGHT=20)
    summary = (chunk.get('summary') or '').lower()
    for keyword in query_keywords:
        if keyword in summary:
            score += 20
    
    # 4. Check text_with_context (WEIGHT=10)
    text_context = (chunk.get('text_with_context') or '').lower()
    for keyword in query_keywords:
        score += text_context.count(keyword) * 10
    
    # 5. Check full text (WEIGHT=5)
    text = (chunk.get('text') or '').lower()
    for keyword in query_keywords:
        score += text.count(keyword) * 5
    
    # Bonus: Nhiều keywords match
    unique_matches = len([k for k in query_keywords if 
                         k in summary or k in ' '.join(tags) or 
                         any(k in hint.lower() for hint in question_hints)])
    score += unique_matches * 15
    
    return score

def find_relevant_chunks(query: str, chunks: List[Dict], top_k: int = 5) -> List[Tuple[Dict, float]]:
    """Find top-k relevant chunks"""
    keywords = extract_keywords(query)
    print(f"🔑 Keywords: {keywords}")
    
    # Score all chunks
    scored = []
    for chunk in chunks:
        score = calculate_chunk_score(chunk, keywords)
        if score > 0:
            scored.append((chunk, score))
    
    # Sort by score descending
    scored.sort(key=lambda x: x[1], reverse=True)
    
    return scored[:top_k]

def format_answer(chunks_with_scores: List[Tuple[Dict, float]]) -> str:
    """Format answer from top chunks"""
    if not chunks_with_scores:
        return "Không tìm thấy thông tin liên quan."
    
    parts = []
    for i, (chunk, score) in enumerate(chunks_with_scores, 1):
        section = chunk.get('section', 'Unknown')
        # Use summary for concise answer, fall back to text_with_context
        content = chunk.get('summary') or chunk.get('text_with_context') or chunk.get('text', '')
        
        parts.append(f"[Đoạn {i} - Score: {score:.1f} - {section}]\n{content}")
    
    return '\n\n'.join(parts)

# Test questions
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
    """Run test suite"""
    print("=" * 80)
    print("🧪 TEST CHATBOT V2 - JSON CHUNKS with METADATA")
    print("=" * 80)
    
    # Load chunks
    print("\n📂 Loading knowledge base...")
    chunks = load_knowledge_base()
    print(f"✅ Loaded {len(chunks)} chunks")
    
    # Check metadata
    with_tags = sum(1 for c in chunks if c.get('tags'))
    with_hints = sum(1 for c in chunks if c.get('question_hints'))
    print(f"📊 Chunks with tags: {with_tags}/{len(chunks)}")
    print(f"📊 Chunks with question_hints: {with_hints}/{len(chunks)}\n")
    
    results = []
    total_score = 0
    
    for test in TEST_QUESTIONS:
        print(f"\n{'='*80}")
        print(f"❓ Câu {test['id']}: {test['question']}")
        print(f"📌 Category: {test['category']}")
        print(f"🎯 Expected: {', '.join(test['expected_keywords'])}")
        print(f"{'-'*80}")
        
        # Find relevant chunks
        relevant = find_relevant_chunks(test['question'], chunks, top_k=3)
        
        # Format answer
        answer = format_answer(relevant)
        
        # Evaluate
        score, matched = evaluate_answer(answer, test['expected_keywords'])
        
        print(f"\n📊 SCORE: {score:.1f}%")
        print(f"✅ Matched ({len(matched)}/{len(test['expected_keywords'])}): {', '.join(matched)}")
        
        if score < 50:
            missing = [k for k in test['expected_keywords'] if k not in matched]
            print(f"⚠️  Missing: {', '.join(missing)}")
        
        # Show preview
        preview = answer[:400] + "..." if len(answer) > 400 else answer
        print(f"\n📝 Answer preview:\n{preview}")
        
        results.append({
            "question": test['question'],
            "category": test['category'],
            "score": score,
            "matched": len(matched),
            "total_keywords": len(test['expected_keywords']),
            "success": score >= 70
        })
        total_score += score
    
    # Summary
    print(f"\n\n{'='*80}")
    print("📊 SUMMARY")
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
    
    # Save results
    with open("test_results_v2.json", "w", encoding="utf-8") as f:
        json.dump({
            "timestamp": "2025-10-30T01:00:00",
            "total_questions": len(TEST_QUESTIONS),
            "passed": passed,
            "average_score": avg_score,
            "grade": grade,
            "results": results
        }, f, indent=2, ensure_ascii=False)
    
    print(f"💾 Results saved to test_results_v2.json\n")
    
    return avg_score >= 70

if __name__ == "__main__":
    success = run_tests()
    sys.exit(0 if success else 1)
