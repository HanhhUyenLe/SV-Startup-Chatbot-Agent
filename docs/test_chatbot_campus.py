#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Test chatbot với câu hỏi về địa chỉ cơ sở mới
"""

import requests
import json
import time

CHATBOT_URL = "http://127.0.0.1:8501"

TEST_QUESTIONS = [
    "Địa chỉ trường Đại học Nguyễn Tất Thành ở đâu?",
    "Trường có cơ sở nào ở Quận 7?",
    "Địa chỉ cơ sở An Phú Đông là gì?",
    "Cơ sở Khu Công nghệ cao ở đâu?",
    "Trường có bao nhiêu cơ sở đào tạo?",
    "Cơ sở 300A ở phường nào?",
]

def test_chatbot_question(question):
    """Test one question"""
    print(f"\n{'='*80}")
    print(f"❓ Câu hỏi: {question}")
    print(f"{'='*80}")
    
    try:
        # Send request
        response = requests.post(
            f"{CHATBOT_URL}/api/chat",
            json={
                "message": question,
                "session_id": "test_campus_2025",
                "tts_enabled": False
            },
            timeout=30
        )
        
        if response.status_code == 200:
            data = response.json()
            answer = data.get("answer", "")
            
            print(f"\n💬 Câu trả lời:")
            print(answer)
            
            # Check for old addresses (should NOT appear)
            old_addresses = [
                "Phường 13, Quận 4",
                "Lương Định Của",
                "259 Lương Định Của",
                "An Phú, Quận 2",
                "Bình Trị Đông",
                "Lê Văn Quới",
                "473 Lê Văn Quới",
                "Aeon Mall Bình Tân"
            ]
            
            found_old = []
            for old_addr in old_addresses:
                if old_addr.lower() in answer.lower():
                    found_old.append(old_addr)
            
            if found_old:
                print(f"\n⚠️ WARNING: Phát hiện địa chỉ cũ SAI:")
                for addr in found_old:
                    print(f"   - {addr}")
                return False
            else:
                print(f"\n✅ GOOD: Không có địa chỉ cũ sai")
                return True
                
        else:
            print(f"❌ Error: {response.status_code}")
            print(response.text)
            return False
            
    except Exception as e:
        print(f"❌ Exception: {e}")
        return False

def main():
    print("="*80)
    print("🧪 TEST CHATBOT - ĐỊA CHỈ CƠ SỞ MỚI")
    print("="*80)
    print(f"\nChatbot URL: {CHATBOT_URL}")
    print(f"Total questions: {len(TEST_QUESTIONS)}")
    
    # Test server
    print("\n1️⃣ Checking server...")
    try:
        response = requests.get(CHATBOT_URL, timeout=5)
        if response.status_code == 200:
            print("✅ Server is running")
        else:
            print(f"⚠️ Server returned: {response.status_code}")
    except Exception as e:
        print(f"❌ Server not accessible: {e}")
        print("\n💡 Please start server first:")
        print("   python app.py")
        return
    
    # Run tests
    print(f"\n2️⃣ Testing {len(TEST_QUESTIONS)} questions...")
    
    results = []
    for i, question in enumerate(TEST_QUESTIONS, 1):
        print(f"\n{'='*80}")
        print(f"TEST {i}/{len(TEST_QUESTIONS)}")
        
        passed = test_chatbot_question(question)
        results.append((question, passed))
        
        # Wait between requests
        if i < len(TEST_QUESTIONS):
            time.sleep(2)
    
    # Summary
    print("\n" + "="*80)
    print("📊 TEST SUMMARY")
    print("="*80)
    
    passed_count = sum(1 for _, passed in results if passed)
    total_count = len(results)
    
    for i, (question, passed) in enumerate(results, 1):
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{i}. {status} - {question[:50]}...")
    
    print(f"\n{'='*80}")
    print(f"✅ Passed: {passed_count}/{total_count} ({passed_count/total_count*100:.1f}%)")
    
    if passed_count == total_count:
        print("🎉 ALL TESTS PASSED!")
        print("✅ Chatbot đang trả lời đúng địa chỉ cơ sở mới")
        print("✅ Không còn địa chỉ cũ sai")
    else:
        print("⚠️ Some tests failed - chatbot may still have old addresses")
    
    print("="*80)

if __name__ == "__main__":
    main()
