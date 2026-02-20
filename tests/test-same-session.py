"""Test in ONE script with same session"""
import requests

API_URL = "http://localhost:8501/api/chat"

print("Test 1: tìm phòng trọ quận 12")
r1 = requests.post(API_URL, json={
    "message": "tìm phòng trọ quận 12",
    "session_id": "SAME_SESSION_12345",
    "tts_enabled": False
})
result1 = r1.json()
print(f"Success: {result1.get('success')}")
print(f"Docs: {result1.get('docs')}")
print(f"Answer preview: {result1['answer'][:50]}")

# Check logs
for log in result1.get('debug_logs', []):
    if '🔍' in log or 'Starting' in log:
        print(f"  LOG: {log}")

print("\n" + "="*80 + "\n")

print("Test 2: tìm thêm đi")
r2 = requests.post(API_URL, json={
    "message": "tìm thêm đi",
    "session_id": "SAME_SESSION_12345",  # SAME SESSION!
    "tts_enabled": False
})
result2 = r2.json()
print(f"Success: {result2.get('success')}")
print(f"Docs: {result2.get('docs')}")
print(f"Answer preview: {result2['answer'][:100]}")

# Check logs
for log in result2.get('debug_logs', []):
    if any(x in log for x in ['🔍', 'Starting', 'follow', 'Follow', '🔄', 'rental']):
        print(f"  LOG: {log}")
