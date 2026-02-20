import requests
import re

API_URL = "http://localhost:8501/api/chat"
SESSION = "final-test-pagination"

def extract_ids(answer):
    """Extract rental IDs from chotot.com URLs"""
    return re.findall(r'chotot\.com/(\d+)\.htm', answer)

# Request 1
print("="*80)
print("REQUEST 1: tìm phòng trọ quận 12")
print("="*80)
r1 = requests.post(API_URL, json={"message": "tìm phòng trọ quận 12", "session_id": SESSION, "tts_enabled": False})
result1 = r1.json()
ids1 = extract_ids(result1['answer'])
print(f"✅ Success: {result1.get('success')}")
print(f"Found {len(ids1)} rentals: {ids1}\n")

# Request 2
print("="*80)
print("REQUEST 2: tìm thêm đi")
print("="*80)
r2 = requests.post(API_URL, json={"message": "tìm thêm đi", "session_id": SESSION, "tts_enabled": False})
result2 = r2.json()
ids2 = extract_ids(result2['answer'])
print(f"✅ Success: {result2.get('success')}")
print(f"Found {len(ids2)} rentals: {ids2}\n")

# Check duplicates
duplicates = set(ids1) & set(ids2)
if duplicates:
    print(f"❌ FAIL: Duplicate IDs found: {duplicates}")
else:
    print(f"✅ SUCCESS: No duplicates - pagination working!")

# Request 3
print("\n" + "="*80)
print("REQUEST 3: tìm thêm")
print("="*80)
r3 = requests.post(API_URL, json={"message": "tìm thêm", "session_id": SESSION, "tts_enabled": False})
result3 = r3.json()
ids3 = extract_ids(result3['answer'])
print(f"✅ Success: {result3.get('success')}")
print(f"Found {len(ids3)} rentals: {ids3}\n")

all_previous = set(ids1 + ids2)
duplicates3 = all_previous & set(ids3)
if duplicates3:
    print(f"❌ FAIL: Duplicates with previous batches: {duplicates3}")
else:
    print(f"✅ SUCCESS: No duplicates across all 3 batches!")

print("\n" + "="*80)
print("FINAL SUMMARY:")
print("="*80)
print(f"Batch 1: {len(ids1)} rentals - IDs: {ids1}")
print(f"Batch 2: {len(ids2)} rentals - IDs: {ids2}")
print(f"Batch 3: {len(ids3)} rentals - IDs: {ids3}")
print(f"Total unique: {len(set(ids1 + ids2 + ids3))}")
print("="*80)

if len(set(ids1 + ids2 + ids3)) == len(ids1) + len(ids2) + len(ids3):
    print("\n🎉 PERFECT! All rentals are unique - pagination works correctly!")
else:
    print("\n❌ Some duplicates found")
