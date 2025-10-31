"""Check debug logs from 'tìm thêm'"""
import requests
import json

API_URL = "http://localhost:8501/api/chat"
session_id = "debug-logs-test"

# First query
print("=" * 80)
print("Query 1: 'tìm phòng trọ quận 12'")
print("=" * 80)
r1 = requests.post(API_URL, json={"message": "tìm phòng trọ quận 12", "session_id": session_id, "tts_enabled": False})
result1 = r1.json()
print("Debug logs:")
for log in result1.get('debug_logs', []):
    if 'rental' in log.lower() or 'shown' in log.lower():
        print(f"  {log}")
print()

# Second query - follow-up
print("=" * 80)
print("Query 2: 'tìm thêm đi'")
print("=" * 80)
r2 = requests.post(API_URL, json={"message": "tìm thêm đi", "session_id": session_id, "tts_enabled": False})
result2 = r2.json()
print("Debug logs:")
for log in result2.get('debug_logs', []):
    if any(x in log for x in ['rental', 'shown', 'follow', 'Follow', '🔄', '🏠', '🆕', 'Rental']):
        print(f"  {log}")
print()

print("Full answer:")
print(result2['answer'][:200])
