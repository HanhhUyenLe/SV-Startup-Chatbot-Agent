import requests

API_URL = "http://localhost:8501/api/chat"

print("Request 2 ONLY:")
r2 = requests.post(API_URL, json={"message": "tìm thêm đi", "session_id": "isolated-test", "tts_enabled": False})

print(f"Status code: {r2.status_code}")
print(f"Headers: {r2.headers}")
print(f"\nJSON response:")
import json
print(json.dumps(r2.json(), indent=2, ensure_ascii=False))
