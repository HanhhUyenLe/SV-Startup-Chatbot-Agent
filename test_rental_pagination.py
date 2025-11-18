"""
Automated test for rental search pagination bug
Tests "tìm thêm" deduplication functionality
"""

import requests
import time
import json

API_URL = "http://127.0.0.1:8501/api/chat"
session_id = f"test_{int(time.time())}"

def send_message(message):
    """Send message and return response"""
    print(f"\n{'='*80}")
    print(f"📤 SENDING: {message}")
    print(f"{'='*80}")
    
    response = requests.post(
        API_URL,
        json={
            "message": message,
            "session_id": session_id,
            "tts_enabled": False
        },
        timeout=60
    )
    
    if response.status_code == 200:
        data = response.json()
        answer = data.get("answer", "")
        
        # Extract rental titles from response
        rentals = []
        for line in answer.split('\n'):
            if line.startswith('🏠') or line.startswith('🏘️') or line.startswith('📍'):
                # Extract title after number
                if '. ' in line:
                    title = line.split('. ', 1)[1]
                    rentals.append(title)
        
        print(f"\n📥 RESPONSE: Found {len(rentals)} rentals")
        for i, rental in enumerate(rentals, 1):
            print(f"   {i}. {rental[:80]}")
        
        return rentals
    else:
        print(f"❌ ERROR: {response.status_code}")
        print(f"   {response.text}")
        return []

def main():
    print(f"""
    ╔═══════════════════════════════════════════════════════════╗
    ║     AUTOMATED RENTAL PAGINATION TEST                      ║
    ║     Testing: Deduplication for "tìm thêm"                 ║
    ╚═══════════════════════════════════════════════════════════╝
    
    Session ID: {session_id}
    """)
    
    # Wait for server to be ready
    print("⏳ Waiting for server...")
    time.sleep(5)
    
    # Test 1: Initial search
    print("\n\n🧪 TEST 1: Initial search")
    rentals_1 = send_message("tìm phòng trọ quận 12 giá 3 triệu")
    time.sleep(2)
    
    if not rentals_1:
        print("\n❌ TEST FAILED: No rentals returned in first search")
        return False
    
    # Test 2: Load more
    print("\n\n🧪 TEST 2: Load more (tìm thêm)")
    rentals_2 = send_message("tìm thêm")
    time.sleep(2)
    
    if not rentals_2:
        print("\n❌ TEST FAILED: No rentals returned in load more")
        return False
    
    # Test 3: Check for duplicates
    print("\n\n🧪 TEST 3: Checking for duplicates...")
    
    duplicates = []
    for i, rental_1 in enumerate(rentals_1):
        for j, rental_2 in enumerate(rentals_2):
            # Compare first 50 characters (title similarity)
            if rental_1[:50] == rental_2[:50]:
                duplicates.append({
                    'rental': rental_1[:80],
                    'position_1': i+1,
                    'position_2': j+1
                })
    
    if duplicates:
        print(f"\n❌ TEST FAILED: Found {len(duplicates)} duplicates!")
        for dup in duplicates:
            print(f"\n   DUPLICATE:")
            print(f"   - Rental: {dup['rental']}")
            print(f"   - Position in set 1: {dup['position_1']}")
            print(f"   - Position in set 2: {dup['position_2']}")
        
        return False
    else:
        print(f"\n✅ TEST PASSED: No duplicates found!")
        print(f"   Set 1: {len(rentals_1)} rentals")
        print(f"   Set 2: {len(rentals_2)} rentals")
        print(f"   Total unique: {len(rentals_1) + len(rentals_2)} rentals")
        
        return True

if __name__ == "__main__":
    try:
        success = main()
        
        print("\n\n" + "="*80)
        if success:
            print("✅ ALL TESTS PASSED - Deduplication working correctly!")
        else:
            print("❌ TESTS FAILED - Deduplication not working!")
        print("="*80)
        
        exit(0 if success else 1)
        
    except Exception as e:
        print(f"\n\n❌ TEST ERROR: {e}")
        import traceback
        traceback.print_exc()
        exit(1)
