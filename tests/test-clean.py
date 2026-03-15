import requests
import re

API_URL = "http://localhost:8501/api/chat"
SESSION = "clean-test-001"

def extract_ids(answer):
    return re.findall(r'chotot\.com/(\d+)\.htm', answer)

print("🧪 TEST: 'Tìm thêm' Pagination\n")

# Query 1
print("Query 1: 'tìm phòng trọ quận 12 giá 3 triệu'")
r1 = requests.post(API_URL, json={"message": "tìm phòng trọ quận 12 giá 3 triệu", "session_id": SESSION, "tts_enabled": False})
ids1 = extract_ids(r1.json()['answer'])
print(f"  Found {len(ids1)} rentals: {ids1}\n")

# Query 2
print("Query 2: 'tìm thêm đi'")
r2 = requests.post(API_URL, json={"message": "tìm thêm đi", "session_id": SESSION, "tts_enabled": False})
ids2 = extract_ids(r2.json()['answer'])
print(f"  Found {len(ids2)} rentals: {ids2}\n")

# Check
duplicates = set(ids1) & set(ids2)
if duplicates:
    print(f"❌ FAIL: Duplicates: {duplicates}")
else:
    print(f"✅ SUCCESS: {len(ids1)+len(ids2)} unique rentals shown!")
    print(f"  Batch 1: {ids1}")
    print(f"  Batch 2: {ids2}")
