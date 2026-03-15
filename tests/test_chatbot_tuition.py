"""
Script test chatbot với câu hỏi về học phí
"""

import requests
import json
import sys
import io

# Fix Windows console encoding
if sys.platform == "win32":
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

API_URL = "http://localhost:8501/api/chat"

def test_tuition_question():
    print("=" * 80)
    print("TEST CHATBOT - HOC PHI")
    print("=" * 80)
    print()
    
    # Test questions
    questions = [
        "Hoc phi truong Dai hoc Nguyen Tat Thanh la bao nhieu?",
        "Hoc phi nganh cong nghe thong tin bao nhieu?",
        "Nganh nao co hoc phi cao nhat?",
        "Hieu truong truong la ai?",
        "Truong co may co so?"
    ]
    
    for i, question in enumerate(questions, 1):
        print(f"Cau hoi {i}: {question}")
        print("-" * 80)
        
        try:
            # Send request
            response = requests.post(
                API_URL,
                json={
                    "message": question,
                    "session_id": "test-session",
                    "tts_enabled": False
                },
                timeout=30
            )
            
            if response.status_code == 200:
                data = response.json()
                answer = data.get("answer", "No answer")
                
                print(f"Tra loi:")
                print(f"   {answer}")
                print()
                
                # Check for expected keywords
                if i == 1 and "hoc phi" in answer.lower():
                    print("   OK - Co thong tin ve hoc phi")
                elif i == 2 and ("44" in answer or "43" in answer or "cong nghe thong tin" in answer.lower()):
                    print("   OK - Co thong tin hoc phi CNTT")
                elif i == 3 and "rang ham mat" in answer.lower():
                    print("   OK - Co thong tin nganh hoc phi cao nhat")
                elif i == 4 and "tran ai cam" in answer.lower():
                    print("   OK - Co thong tin hieu truong")
                elif i == 5 and ("4" in answer or "bon" in answer.lower()):
                    print("   OK - Co thong tin so co so")
                else:
                    print("   WARNING - Cau tra loi co the chua day du")
                print()
                
            else:
                print(f"   ERROR: HTTP {response.status_code}")
                print(f"   {response.text}")
                print()
                
        except Exception as e:
            print(f"   ERROR: {str(e)}")
            print()
        
        print("=" * 80)
        print()

if __name__ == "__main__":
    test_tuition_question()
