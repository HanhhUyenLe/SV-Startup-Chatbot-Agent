import requests
import json

# Test chatbot
response = requests.post(
    "http://localhost:8501/api/chat",
    json={
        "message": "Hoc phi nganh cong nghe thong tin bao nhieu?",
        "session_id": "test123",
        "tts_enabled": False
    },
    timeout=30
)

print("Status:", response.status_code)
if response.status_code == 200:
    data = response.json()
    print("\n=== ANSWER ===")
    print(data.get("answer", "No answer"))
    print("\n=== CHECK ===")
    answer = data.get("answer", "").lower()
    if "44" in answer or "43" in answer:
        print("PASS: Co thong tin hoc phi CNTT (44M hoac 43M)")
    elif "hoc phi" in answer:
        print("PARTIAL: Co noi den hoc phi nhung chua co so cu the")
    else:
        print("FAIL: Khong co thong tin hoc phi")
else:
    print("Error:", response.text)
