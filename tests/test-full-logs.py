import requests
import json

API_URL = "http://localhost:8501/api/chat"

print("="*80)
print("REQUEST 1: tìm phòng trọ quận 12")
print("="*80)
r1 = requests.post(API_URL, json={"message": "tìm phòng trọ quận 12", "session_id": "test999", "tts_enabled": False})
result1 = r1.json()
print(f"Success: {result1.get('success')}")
print(f"Docs: {result1.get('docs')}")

print("\nAll debug logs:")
for i, log in enumerate(result1.get('debug_logs', [])):
    print(f"{i+1}. {log}")

print("\n" + "="*80)
print("REQUEST 2: tìm thêm đi")
print("="*80)
r2 = requests.post(API_URL, json={"message": "tìm thêm đi", "session_id": "test999", "tts_enabled": False})
result2 = r2.json()
print(f"Success: {result2.get('success')}")
print(f"Docs: {result2.get('docs')}")

print("\nAll debug logs:")
for i, log in enumerate(result2.get('debug_logs', [])):
    print(f"{i+1}. {log}")
