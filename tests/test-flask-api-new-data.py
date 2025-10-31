#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Test Flask API directly to see if it returns new data
"""

import requests
import json

API_URL = 'http://localhost:8501/api/chat'

def test_api_query(message):
    """Test chatbot API with a query"""
    
    print(f"\n🧪 TEST: {message}")
    print("=" * 80)
    
    payload = {
        'message': message,
        'session_id': 'test-new-data-' + str(hash(message))[-6:],
        'tts_enabled': False
    }
    
    try:
        response = requests.post(API_URL, json=payload, timeout=30)
        data = response.json()
        
        answer = data.get('answer', '')
        
        # Count number of rentals mentioned
        rental_count = answer.count('###')  # Each rental starts with ###
        
        print(f"\n✅ API Response received")
        print(f"📊 Rentals found: {rental_count}")
        
        # Show first 500 chars
        print(f"\n📝 Answer preview:")
        print("-" * 80)
        print(answer[:500])
        print("..." if len(answer) > 500 else "")
        print("-" * 80)
        
        # Check if mentions new district
        if 'Phú Nhuận' in message and 'Phú Nhuận' in answer:
            print("\n✅ GOOD: Answer mentions Phú Nhuận")
        
        if rental_count > 0:
            print(f"\n✅ SUCCESS: Found {rental_count} rentals")
            return True
        else:
            print("\n❌ PROBLEM: No rentals found in answer")
            return False
            
    except Exception as e:
        print(f"\n❌ Error: {e}")
        return False

if __name__ == '__main__':
    print("\n" + "=" * 80)
    print("🤖 TEST FLASK CHATBOT API WITH NEW DISTRICTS")
    print("=" * 80)
    
    # Test new districts that didn't have data before
    test_cases = [
        "Tìm phòng trọ Quận Phú Nhuận dưới 5 triệu",
        "Phòng trọ Quận 11 giá khoảng 3 triệu",
        "Cho thuê phòng trọ Quận Bình Tân",
    ]
    
    results = []
    for query in test_cases:
        result = test_api_query(query)
        results.append(result)
        print("\n")
    
    # Summary
    print("=" * 80)
    print("📊 SUMMARY")
    print("=" * 80)
    passed = sum(results)
    print(f"✅ Passed: {passed}/{len(results)}")
    
    if passed == len(results):
        print("\n🎉 ALL TESTS PASSED - Flask API sees new data!")
    else:
        print("\n⚠️  SOME TESTS FAILED - Flask might need restart")
