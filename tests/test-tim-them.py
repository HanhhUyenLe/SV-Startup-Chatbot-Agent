"""
Test "tìm thêm" (show more) pagination functionality
Tests that follow-up requests return DIFFERENT rental results
"""

import requests
import json
import time

# API endpoint
API_URL = "http://localhost:8501/api/chat"

def send_message(message, session_id="test-pagination-001"):
    """Send message to chatbot API"""
    response = requests.post(
        API_URL,
        json={
            "message": message,
            "session_id": session_id,
            "tts_enabled": False
        }
    )
    return response.json()

def extract_rental_titles(answer):
    """Extract rental titles from response (simple parsing)"""
    titles = []
    lines = answer.split('\n')
    for line in lines:
        if line.strip().startswith('**'):
            # Extract title between ** markers
            title = line.strip().replace('**', '').split('📍')[0].strip()
            if len(title) > 10:  # Valid title
                titles.append(title)
    return titles

def test_pagination():
    """Test pagination with 'tìm thêm' requests"""
    print("=" * 80)
    print("🧪 TESTING 'TÌM THÊM' PAGINATION")
    print("=" * 80)
    
    session_id = f"test-pagination-{int(time.time())}"
    
    # Test 1: Initial query
    print("\n📝 TEST 1: Initial rental search")
    print("Query: 'tìm phòng trọ quận 12 giá 3 triệu'")
    
    result1 = send_message("tìm phòng trọ quận 12 giá 3 triệu", session_id)
    
    if result1.get('answer'):
        titles1 = extract_rental_titles(result1['answer'])
        print(f"✅ Found {len(titles1)} rentals")
        print("\n📋 First batch titles:")
        for i, title in enumerate(titles1, 1):
            print(f"  {i}. {title[:60]}...")
    else:
        print("❌ No answer received")
        return False
    
    time.sleep(1)
    
    # Test 2: Follow-up request
    print("\n" + "=" * 80)
    print("📝 TEST 2: Follow-up 'tìm thêm' request")
    print("Query: 'tìm thêm đi'")
    
    result2 = send_message("tìm thêm đi", session_id)
    
    if result2.get('answer'):
        titles2 = extract_rental_titles(result2['answer'])
        print(f"✅ Found {len(titles2)} rentals")
        print("\n📋 Second batch titles:")
        for i, title in enumerate(titles2, 1):
            print(f"  {i}. {title[:60]}...")
        
        # Check for duplicates
        print("\n🔍 Checking for duplicates...")
        duplicates = set(titles1) & set(titles2)
        
        if duplicates:
            print(f"❌ FAIL: Found {len(duplicates)} duplicate titles:")
            for dup in duplicates:
                print(f"   - {dup}")
            return False
        else:
            print("✅ SUCCESS: No duplicates - pagination working correctly!")
    else:
        print("❌ No answer received")
        # Check if it's "no more results" message
        if "Không còn phòng trọ" in result2.get('answer', ''):
            print("ℹ️ No more rentals available (expected if database has <10 results)")
            return True
        return False
    
    time.sleep(1)
    
    # Test 3: Another follow-up
    print("\n" + "=" * 80)
    print("📝 TEST 3: Third batch 'tìm thêm'")
    print("Query: 'tìm thêm'")
    
    result3 = send_message("tìm thêm", session_id)
    
    if result3.get('answer'):
        titles3 = extract_rental_titles(result3['answer'])
        print(f"✅ Found {len(titles3)} rentals")
        print("\n📋 Third batch titles:")
        for i, title in enumerate(titles3, 1):
            print(f"  {i}. {title[:60]}...")
        
        # Check for duplicates with both previous batches
        all_previous = set(titles1 + titles2)
        duplicates = all_previous & set(titles3)
        
        if duplicates:
            print(f"❌ FAIL: Found {len(duplicates)} duplicate titles with previous batches")
            return False
        else:
            print("✅ SUCCESS: No duplicates across all 3 batches!")
            print(f"\n📊 SUMMARY:")
            print(f"   - Batch 1: {len(titles1)} rentals")
            print(f"   - Batch 2: {len(titles2)} rentals")
            print(f"   - Batch 3: {len(titles3)} rentals")
            print(f"   - Total unique: {len(set(titles1 + titles2 + titles3))} rentals")
    else:
        if "Không còn phòng trọ" in result3.get('answer', ''):
            print("✅ No more results - reached end of available rentals")
            print(f"\n📊 SUMMARY:")
            print(f"   - Batch 1: {len(titles1)} rentals")
            print(f"   - Batch 2: {len(titles2)} rentals")
            print(f"   - Total unique: {len(set(titles1 + titles2))} rentals")
        else:
            print("❌ Unexpected response")
            return False
    
    return True

def test_non_rental_followup():
    """Test that 'tìm thêm' only works after rental queries"""
    print("\n" + "=" * 80)
    print("🧪 TEST 4: 'Tìm thêm' after non-rental query (should not work)")
    print("=" * 80)
    
    session_id = f"test-nonrental-{int(time.time())}"
    
    # Ask non-rental question
    print("\n📝 Query 1: 'Đại học NTT ở đâu?'")
    result1 = send_message("Đại học NTT ở đâu?", session_id)
    print(f"✅ Got answer: {result1['answer'][:100]}...")
    
    time.sleep(1)
    
    # Try 'tìm thêm' - should NOT show rentals
    print("\n📝 Query 2: 'tìm thêm đi'")
    result2 = send_message("tìm thêm đi", session_id)
    
    # Should either search Pinecone or say "no previous rental query"
    if '🏠' in result2.get('answer', '') or 'phòng trọ' in result2.get('answer', '').lower():
        print("❌ FAIL: Incorrectly returned rental results after non-rental query")
        return False
    else:
        print("✅ SUCCESS: Did not return rentals after non-rental query")
        return True

if __name__ == "__main__":
    try:
        print("\n" + "🚀" * 40)
        print("TESTING PAGINATION FUNCTIONALITY")
        print("🚀" * 40 + "\n")
        
        # Main pagination test
        result1 = test_pagination()
        
        # Edge case test
        result2 = test_non_rental_followup()
        
        print("\n" + "=" * 80)
        print("📊 FINAL RESULTS:")
        print("=" * 80)
        print(f"Pagination test: {'✅ PASSED' if result1 else '❌ FAILED'}")
        print(f"Non-rental follow-up test: {'✅ PASSED' if result2 else '❌ FAILED'}")
        
        if result1 and result2:
            print("\n🎉 ALL TESTS PASSED! 'Tìm thêm' pagination working correctly!")
        else:
            print("\n❌ Some tests failed. Check output above.")
        
    except Exception as e:
        print(f"\n❌ Test error: {e}")
        import traceback
        traceback.print_exc()
