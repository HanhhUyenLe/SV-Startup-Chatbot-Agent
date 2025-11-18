#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Test chatbot với câu hỏi về Ban Giám hiệu
"""

import requests
import json

CHATBOT_URL = "http://127.0.0.1:8501/api/chat"

# Danh sách câu hỏi test
test_questions = [
    "Hiệu trưởng trường là ai?",
    "Phó hiệu trưởng phụ trách đào tạo là ai?",
    "Ai phụ trách nghiên cứu khoa học?",
    "Ai quản lý công tác sinh viên?",
    "Phó hiệu trưởng phụ trách hợp tác quốc tế?",
    "Sứ mệnh của trường là gì?"
]

def test_chatbot(question):
    """Test một câu hỏi"""
    print(f"\n{'='*60}")
    print(f"❓ CÂU HỎI: {question}")
    print(f"{'='*60}")
    
    try:
        response = requests.post(
            CHATBOT_URL,
            json={
                "message": question,
                "tts_enabled": False  # Tắt TTS để nhanh hơn
            },
            timeout=30
        )
        
        if response.status_code == 200:
            data = response.json()
            
            if data.get('success'):
                answer = data.get('answer', '')
                docs = data.get('docs', '')
                
                print(f"\n💬 TRẢ LỜI:")
                print(answer)
                
                print(f"\n📄 TÀI LIỆU LIÊN QUAN:")
                print(docs[:200] + "..." if len(docs) > 200 else docs)
                
                # Debug info
                debug = data.get('debug', [])
                if debug:
                    print(f"\n🔍 DEBUG (5 dòng cuối):")
                    for line in debug[-5:]:
                        print(f"   {line}")
            else:
                print(f"❌ Lỗi: {data.get('error', 'Unknown error')}")
        else:
            print(f"❌ HTTP Error {response.status_code}")
            print(response.text[:200])
            
    except Exception as e:
        print(f"❌ Exception: {e}")

def main():
    print("🤖 BẮT ĐẦU TEST CHATBOT - BAN GIÁM HIỆU")
    print(f"{'='*60}\n")
    
    for i, question in enumerate(test_questions, 1):
        print(f"\n[TEST {i}/{len(test_questions)}]")
        test_chatbot(question)
        
        # Đợi 2s giữa các request
        if i < len(test_questions):
            import time
            print("\n⏳ Đợi 2s...")
            time.sleep(2)
    
    print(f"\n\n{'='*60}")
    print("✅ HOÀN THÀNH TẤT CẢ TESTS!")
    print(f"{'='*60}")

if __name__ == "__main__":
    main()
