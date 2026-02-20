#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Test Chatbot Integration - Rental Search
Verify chatbot can answer rental queries correctly with price filters
"""

import requests
import json

def test_chatbot_rental_queries():
    """Test chatbot API với các queries về phòng trọ"""
    
    # Chatbot API endpoint
    API_URL = "http://localhost:8501/api/chat"
    
    print("=" * 100)
    print("🤖 TEST CHATBOT RENTAL QUERIES")
    print("=" * 100)
    
    test_queries = [
        {
            "query": "Tìm phòng trọ Quận 7 giá từ 2 triệu đến 5 triệu",
            "expected": {
                "has_results": True,
                "mentions_district": "Quận 7",
                "mentions_price": True
            }
        },
        {
            "query": "Phòng trọ Quận 12 khoảng 3 triệu",
            "expected": {
                "has_results": True,
                "mentions_district": "Quận 12",
                "mentions_price": True
            }
        },
        {
            "query": "Tìm phòng trọ gần trường Nguyễn Tất Thành giá từ 2 triệu 5 đến 5 triệu",
            "expected": {
                "has_results": True,
                "mentions_location": "Nguyễn Tất Thành",
                "mentions_price": True
            }
        },
        {
            "query": "Phòng trọ Quận Gò Vấp dưới 4 triệu",
            "expected": {
                "has_results": True,
                "mentions_district": "Gò Vấp",
                "mentions_price": True
            }
        },
        {
            "query": "Cho thuê phòng trọ Huyện Bình Chánh",
            "expected": {
                "has_results": True,
                "mentions_district": "Bình Chánh"
            }
        }
    ]
    
    results = []
    
    for i, test in enumerate(test_queries, 1):
        print(f"\n{'='*100}")
        print(f"TEST {i}/{len(test_queries)}: {test['query']}")
        print('='*100)
        
        try:
            # Call chatbot API
            response = requests.post(
                API_URL,
                json={
                    "message": test["query"],
                    "tts_enabled": False
                },
                timeout=30
            )
            
            if response.status_code != 200:
                print(f"❌ HTTP Error: {response.status_code}")
                results.append({
                    "query": test["query"],
                    "status": "FAIL",
                    "error": f"HTTP {response.status_code}"
                })
                continue
            
            data = response.json()
            answer = data.get("answer", "")
            
            # Check if answer exists
            if not answer:
                print(f"❌ No answer returned")
                results.append({
                    "query": test["query"],
                    "status": "FAIL",
                    "error": "No answer"
                })
                continue
            
            # Display answer preview
            print(f"\n📝 Answer Preview (first 500 chars):")
            print("-" * 100)
            print(answer[:500])
            if len(answer) > 500:
                print(f"\n... (truncated, total {len(answer)} characters)")
            print("-" * 100)
            
            # Validate answer
            validation = {
                "has_content": len(answer) > 100,
                "has_rental_info": any(keyword in answer.lower() for keyword in [
                    'phòng trọ', 'cho thuê', 'giá', 'quận', 'huyện', 'địa chỉ'
                ]),
                "has_price": any(keyword in answer for keyword in [
                    'VND', 'triệu', 'đồng', '💰'
                ]),
                "has_location": any(keyword in answer for keyword in [
                    'Quận', 'Huyện', '📍', 'Khu vực'
                ]),
                "has_formatting": any(keyword in answer for keyword in [
                    '###', '**', '📍', '💰', '✅'
                ])
            }
            
            # Check expected values
            all_valid = True
            
            print(f"\n✅ Validation:")
            for key, value in validation.items():
                status = "✅" if value else "❌"
                print(f"   {status} {key}: {value}")
                if not value:
                    all_valid = False
            
            # Check specific expectations
            if "mentions_district" in test["expected"]:
                district_found = test["expected"]["mentions_district"] in answer
                status = "✅" if district_found else "❌"
                print(f"   {status} mentions_district '{test['expected']['mentions_district']}': {district_found}")
                if not district_found:
                    all_valid = False
            
            if all_valid:
                print(f"\n🎉 TEST {i} PASSED")
                results.append({
                    "query": test["query"],
                    "status": "PASS",
                    "answer_length": len(answer),
                    "validation": validation
                })
            else:
                print(f"\n⚠️ TEST {i} PARTIALLY PASSED (some checks failed)")
                results.append({
                    "query": test["query"],
                    "status": "PARTIAL",
                    "answer_length": len(answer),
                    "validation": validation
                })
            
        except requests.exceptions.ConnectionError:
            print(f"❌ Connection Error: Flask app không chạy!")
            print(f"   Hãy chạy: python app.py")
            results.append({
                "query": test["query"],
                "status": "FAIL",
                "error": "Flask app not running"
            })
            break
        except Exception as e:
            print(f"❌ Error: {e}")
            results.append({
                "query": test["query"],
                "status": "FAIL",
                "error": str(e)
            })
    
    # Summary
    print("\n" + "="*100)
    print("📊 SUMMARY")
    print("="*100)
    
    total = len(results)
    passed = sum(1 for r in results if r["status"] == "PASS")
    partial = sum(1 for r in results if r["status"] == "PARTIAL")
    failed = sum(1 for r in results if r["status"] == "FAIL")
    
    print(f"\nTotal tests: {total}")
    print(f"✅ Passed: {passed}")
    print(f"⚠️  Partial: {partial}")
    print(f"❌ Failed: {failed}")
    
    if passed == total:
        print("\n🎉 ALL TESTS PASSED - CHATBOT WORKING PERFECTLY!")
        success_rate = 100.0
    elif passed + partial == total:
        print("\n✅ CHATBOT WORKING - Some minor issues")
        success_rate = (passed + partial * 0.5) / total * 100
    else:
        print("\n⚠️ CHATBOT HAS ISSUES - Check Flask app")
        success_rate = passed / total * 100
    
    print(f"\nSuccess Rate: {success_rate:.1f}%")
    
    # Save results
    with open('test-chatbot-rental-results.json', 'w', encoding='utf-8') as f:
        json.dump({
            'timestamp': __import__('datetime').datetime.now().isoformat(),
            'total_tests': total,
            'passed': passed,
            'partial': partial,
            'failed': failed,
            'success_rate': f"{success_rate:.1f}%",
            'results': results
        }, f, ensure_ascii=False, indent=2)
    
    print(f"\n📁 Results saved to: test-chatbot-rental-results.json")
    
    return success_rate == 100.0

if __name__ == '__main__':
    print("\n⚠️  IMPORTANT: Make sure Flask app is running!")
    print("   Run in another terminal: python app.py\n")
    
    input("Press ENTER when Flask app is ready...")
    
    success = test_chatbot_rental_queries()
    exit(0 if success else 1)
