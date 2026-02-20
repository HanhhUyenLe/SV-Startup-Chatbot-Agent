"""Quick test to see response format"""
import requests
import json

response = requests.post(
    "http://localhost:8501/api/chat",
    json={
        "message": "tìm phòng trọ quận 12 giá 3 triệu",
        "session_id": "test-format-check",
        "tts_enabled": False
    }
)

result = response.json()
print("Response type:", type(result))
print("\nFull response:")
print(json.dumps(result, indent=2, ensure_ascii=False))

if 'answer' in result:
    print("\n'answer' field type:", type(result['answer']))
    print("'answer' content:", result['answer'])
