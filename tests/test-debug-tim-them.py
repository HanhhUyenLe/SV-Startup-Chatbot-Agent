"""Check what 'tìm thêm' actually returns"""
import requests
import json

API_URL = "http://localhost:8501/api/chat"
session_id = "debug-test-003"

# First query
print("Query 1: 'tìm phòng trọ quận 12'")
r1 = requests.post(API_URL, json={"message": "tìm phòng trọ quận 12", "session_id": session_id, "tts_enabled": False})
result1 = r1.json()
print(f"Answer type: {type(result1['answer'])}")
print(f"First 100 chars: {result1['answer'][:100]}")
print()

# Second query - follow-up
print("Query 2: 'tìm thêm đi'")
r2 = requests.post(API_URL, json={"message": "tìm thêm đi", "session_id": session_id, "tts_enabled": False})
result2 = r2.json()
print(f"Answer type: {type(result2['answer'])}")
print(f"Answer content:\n{result2['answer']}")
print()

# Check debug logs
if 'debug_logs' in result2:
    print("Debug logs:")
    for log in result2['debug_logs']:
        if '🔄' in log or 'shown_rental_ids' in log or 'Follow' in log:
            print(f"  {log}")
