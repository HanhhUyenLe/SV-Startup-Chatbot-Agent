#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Test Flask API - verify it returns REAL Chotot data only
"""

import requests
import json

API_URL = 'http://localhost:8501/api/chat'

def test_real_data():
    """Test if chatbot returns real Chotot data"""
    
    print("\n" + "="*80)
    print("🧪 TEST: Chatbot Returns REAL Data from Chotot")
    print("="*80)
    
    query = "Tìm phòng trọ Quận 12 giá 3 triệu trở lên"
    
    print(f"\n📝 Query: {query}")
    
    payload = {
        'message': query,
        'session_id': 'test-real-' + str(hash(query))[-6:],
        'tts_enabled': False
    }
    
    try:
        response = requests.post(API_URL, json=payload, timeout=30)
        data = response.json()
        
        answer = data.get('answer', '')
        
        # Check for fake data indicators
        fake_indicators = [
            'gần Đại học NTT',
            'gần Đại học Quốc tế',
            'gần Đại học Tôn Đức Thắng',
            'gần Đại học Kinh tế',
            'gần Đại học Bách khoa',
            '250 Tô Ký',
            '350 Tô Ký',
            '450 Tô Ký',
            '✅ Đã xác minh'  # All real Chotot data should be "⚠️ Chưa xác minh"
        ]
        
        found_fake = []
        for indicator in fake_indicators:
            if indicator in answer:
                found_fake.append(indicator)
        
        # Count rentals
        rental_count = answer.count('###')
        
        print(f"\n📊 Rentals found: {rental_count}")
        
        if found_fake:
            print(f"\n❌ FOUND FAKE DATA INDICATORS:")
            for fake in found_fake:
                print(f"   • {fake}")
            print("\n⚠️  PROBLEM: Chatbot is still returning FAKE data!")
            return False
        else:
            print(f"\n✅ NO FAKE INDICATORS FOUND")
            
            # Show first rental to verify
            if '###' in answer:
                first_rental = answer.split('###')[1].split('###')[0]
                print(f"\n📄 First rental preview:")
                print("-"*80)
                print(first_rental[:400])
                print("..."if len(first_rental) > 400 else "")
                print("-"*80)
            
            # Check for Chotot link
            if 'chotot.com' in answer:
                print(f"\n✅ Contains Chotot.com links - REAL DATA!")
                return True
            else:
                print(f"\n⚠️  No Chotot links found")
                return False
                
    except Exception as e:
        print(f"\n❌ Error: {e}")
        return False

if __name__ == '__main__':
    result = test_real_data()
    
    if result:
        print("\n🎉 SUCCESS: Chatbot returns REAL Chotot data!")
    else:
        print("\n❌ FAILED: Chatbot might still have fake data")
        print("   Try restarting Flask app: python app.py")
