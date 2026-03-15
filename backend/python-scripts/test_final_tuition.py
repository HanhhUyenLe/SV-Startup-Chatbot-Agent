"""
Test chatbot API với câu hỏi học phí sau khi implement metadata filter
"""
import requests

def test_chatbot():
    url = "http://localhost:8501/api/chat"
    
    payload = {
        "message": "Học phí ngành công nghệ thông tin bao nhiêu?",
        "session_id": "test_tuition_filter"
    }
    
    print("="*80)
    print("Testing chatbot API with metadata filter")
    print("="*80)
    print(f"\nQuery: {payload['message']}")
    print(f"Session ID: {payload['session_id']}\n")
    
    try:
        response = requests.post(url, json=payload, timeout=60)
        
        print(f"Status: {response.status_code}\n")
        
        if response.status_code == 200:
            data = response.json()
            answer = data.get("answer", "")
            
            print("=" * 80)
            print("ANSWER")
            print("=" * 80)
            print(answer)
            print("\n" + "=" * 80)
            
            # Check result
            print("\nCHECK RESULT:")
            
            # Check for correct tuition
            has_44 = "44" in answer
            has_43 = "43" in answer
            has_wrong_140 = "140" in answer
            
            print(f"  - Contains '44': {has_44}")
            print(f"  - Contains '43': {has_43}")
            print(f"  - Contains '140' (wrong): {has_wrong_140}")
            
            if (has_44 or has_43) and not has_wrong_140:
                print("\n  ✅ SUCCESS! Chatbot trả lời ĐÚNG học phí CNTT!")
            elif has_wrong_140:
                print("\n  ❌ FAIL! Vẫn trả lời sai 140M")
            else:
                print("\n  ⚠️  UNKNOWN: Không tìm thấy số học phí cụ thể")
        else:
            print(f"Error: {response.status_code}")
            print(response.text)
            
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    test_chatbot()
