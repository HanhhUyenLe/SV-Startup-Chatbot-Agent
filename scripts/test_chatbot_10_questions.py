"""
TEST CHATBOT với 10 câu hỏi mẫu
Kiểm tra độ chính xác sau khi chuyển sang nttu-knowledge-base-full.json
"""

import json
import sys
import os

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from utils.search import find_relevant_chunks

# Load knowledge base
def load_knowledge_base(file_path="documents/nttu-knowledge-base-full.json"):
    """Load knowledge base từ file JSON"""
    with open(file_path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    # Gộp tất cả text
    content_parts = []
    for item in data:
        if 'text' in item:
            content_parts.append(item['text'])
    
    return '\n\n'.join(content_parts)

# 10 câu hỏi test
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

def evaluate_answer(answer, expected_keywords):
    """Đánh giá câu trả lời dựa trên keywords"""
    if not answer:
        return 0, []
    
    answer_lower = answer.lower()
    matched_keywords = []
    
    for keyword in expected_keywords:
        keyword_lower = keyword.lower()
        if keyword_lower in answer_lower:
            matched_keywords.append(keyword)
    
    score = (len(matched_keywords) / len(expected_keywords)) * 100
    return score, matched_keywords

def run_tests():
    """Chạy test với 10 câu hỏi"""
    print("=" * 80)
    print("🧪 TEST CHATBOT - NTTU KNOWLEDGE BASE")
    print("=" * 80)
    print(f"\n📂 Loading knowledge base...")
    
    document_content = load_knowledge_base()
    print(f"✅ Loaded {len(document_content)} characters\n")
    
    results = []
    total_score = 0
    
    for test in TEST_QUESTIONS:
        print(f"\n{'='*80}")
        print(f"❓ Câu hỏi {test['id']}: {test['question']}")
        print(f"📌 Category: {test['category']}")
        print(f"🔍 Expected keywords: {', '.join(test['expected_keywords'])}")
        print(f"{'-'*80}")
        
        # Tìm kiếm trong knowledge base
        debug_logs = []
        answer = find_relevant_chunks(test['question'], document_content, debug_logs)
        
        if answer:
            # Đánh giá
            score, matched = evaluate_answer(answer, test['expected_keywords'])
            
            print(f"\n📊 SCORE: {score:.1f}%")
            print(f"✅ Matched keywords ({len(matched)}/{len(test['expected_keywords'])}): {', '.join(matched)}")
            
            if score < 50:
                print(f"⚠️  LOW SCORE - Missing keywords: {', '.join([k for k in test['expected_keywords'] if k not in matched])}")
            
            # Hiển thị snippet của answer
            answer_preview = answer[:500] + "..." if len(answer) > 500 else answer
            print(f"\n📝 Answer preview:\n{answer_preview}")
            
            results.append({
                "question": test['question'],
                "category": test['category'],
                "score": score,
                "matched": len(matched),
                "total_keywords": len(test['expected_keywords']),
                "success": score >= 70
            })
            total_score += score
        else:
            print(f"\n❌ NO ANSWER FOUND")
            results.append({
                "question": test['question'],
                "category": test['category'],
                "score": 0,
                "matched": 0,
                "total_keywords": len(test['expected_keywords']),
                "success": False
            })
    
    # Summary
    print(f"\n\n{'='*80}")
    print("📊 TEST SUMMARY")
    print(f"{'='*80}")
    
    avg_score = total_score / len(TEST_QUESTIONS)
    success_count = sum(1 for r in results if r['success'])
    
    print(f"\n✅ Passed: {success_count}/{len(TEST_QUESTIONS)} ({success_count/len(TEST_QUESTIONS)*100:.1f}%)")
    print(f"📊 Average Score: {avg_score:.1f}%")
    print(f"\n{'Category':<30} {'Questions':<10} {'Avg Score':<12}")
    print(f"{'-'*55}")
    
    # Group by category
    categories = {}
    for r in results:
        cat = r['category']
        if cat not in categories:
            categories[cat] = []
        categories[cat].append(r['score'])
    
    for cat, scores in categories.items():
        avg_cat_score = sum(scores) / len(scores)
        print(f"{cat:<30} {len(scores):<10} {avg_cat_score:.1f}%")
    
    # Grade
    print(f"\n{'='*80}")
    if avg_score >= 90:
        grade = "A+ EXCELLENT"
        emoji = "🏆"
    elif avg_score >= 80:
        grade = "A VERY GOOD"
        emoji = "🥇"
    elif avg_score >= 70:
        grade = "B+ GOOD"
        emoji = "🥈"
    elif avg_score >= 60:
        grade = "B SATISFACTORY"
        emoji = "🥉"
    else:
        grade = "C NEEDS IMPROVEMENT"
        emoji = "⚠️"
    
    print(f"{emoji} OVERALL GRADE: {grade}")
    print(f"{'='*80}\n")
    
    # Save results
    with open("test_results.json", "w", encoding="utf-8") as f:
        json.dump({
            "timestamp": "2025-10-30T00:30:00",
            "total_questions": len(TEST_QUESTIONS),
            "passed": success_count,
            "average_score": avg_score,
            "grade": grade,
            "results": results
        }, f, indent=2, ensure_ascii=False)
    
    print(f"💾 Results saved to test_results.json\n")
    
    return avg_score >= 70

if __name__ == "__main__":
    success = run_tests()
    sys.exit(0 if success else 1)
