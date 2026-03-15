"""Simple manual test for 'tìm thêm' pagination"""
import requests
import json

API_URL = "http://localhost:8501/api/chat"
session_id = "manual-test-002"

def send(message):
    response = requests.post(API_URL, json={
        "message": message,
        "session_id": session_id,
        "tts_enabled": False
    })
    result = response.json()
    answer = result.get('answer', '')
    
    # Extract rental IDs from response (look for chotot.com links)
    ids = []
    for line in answer.split('\n'):
        if 'chotot.com/' in line:
            # Extract ID from URL like https://www.chotot.com/127545893.htm
            try:
                id_part = line.split('chotot.com/')[1].split('.htm')[0]
                ids.append(id_part)
            except:
                pass
    
    return answer, ids

# Test 1: Initial query
print("=" * 80)
print("TEST 1: Initial rental search")
print("=" * 80)
print("Query: 'tìm phòng trọ quận 12 giá 3 triệu'\n")

answer1, ids1 = send("tìm phòng trọ quận 12 giá 3 triệu")
print(f"Found {len(ids1)} rentals")
print(f"IDs: {ids1}\n")
if '🏠' in answer1:
    print("✅ Got rental results")
else:
    print("❌ No rental results!")

input("\nPress ENTER to test 'tìm thêm'...")

# Test 2: Follow-up
print("\n" + "=" * 80)
print("TEST 2: Follow-up 'tìm thêm'")
print("=" * 80)
print("Query: 'tìm thêm đi'\n")

answer2, ids2 = send("tìm thêm đi")
print(f"Found {len(ids2)} rentals")
print(f"IDs: {ids2}\n")

# Check for duplicates
duplicates = set(ids1) & set(ids2)
if duplicates:
    print(f"❌ FAIL: Found duplicate IDs: {duplicates}")
else:
    print(f"✅ SUCCESS: No duplicates! Pagination working!")

if '🔄' in answer2:
    print("✅ Contains follow-up indicator")
else:
    print("⚠️ Missing follow-up indicator")

input("\nPress ENTER to test another 'tìm thêm'...")

# Test 3: Another follow-up
print("\n" + "=" * 80)
print("TEST 3: Third batch")
print("=" * 80)
print("Query: 'tìm thêm'\n")

answer3, ids3 = send("tìm thêm")
print(f"Found {len(ids3)} rentals")
print(f"IDs: {ids3}\n")

all_previous = set(ids1 + ids2)
duplicates = all_previous & set(ids3)

if duplicates:
    print(f"❌ FAIL: Found duplicate IDs with previous batches: {duplicates}")
else:
    print(f"✅ SUCCESS: No duplicates across 3 batches!")

print("\n" + "=" * 80)
print(f"SUMMARY:")
print(f"Batch 1: {len(ids1)} rentals - IDs: {ids1}")
print(f"Batch 2: {len(ids2)} rentals - IDs: {ids2}")
print(f"Batch 3: {len(ids3)} rentals - IDs: {ids3}")
print(f"Total unique: {len(set(ids1 + ids2 + ids3))}")
print("=" * 80)
