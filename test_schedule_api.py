#!/usr/bin/env python3
"""Test API /api/student/schedule"""
import requests
import json

# Giả sử bạn đã có token từ login
# Thay YOUR_JWT_TOKEN bằng token thực tế
TOKEN = "YOUR_JWT_TOKEN"

headers = {
    "Authorization": f"Bearer {TOKEN}",
    "Content-Type": "application/json"
}

try:
    # Test API
    print("=" * 80)
    print("TESTING /api/student/schedule")
    print("=" * 80)
    
    response = requests.get(
        "http://localhost:3000/api/student/schedule",
        headers=headers,
        params={"semester": 1}
    )
    
    print(f"\nStatus Code: {response.status_code}")
    print(f"\nResponse Headers:")
    for key, value in response.headers.items():
        print(f"  {key}: {value}")
    
    print(f"\nResponse Body:")
    if response.status_code == 200:
        data = response.json()
        print(json.dumps(data, indent=2, ensure_ascii=False))
        
        # Kiểm tra structure
        if data.get('success'):
            schedule = data.get('data', {}).get('schedule', [])
            print(f"\n✅ Schedule có {len(schedule)} ngày")
            
            for day in schedule:
                day_name = day.get('day_vi', 'N/A')
                classes = day.get('classes', [])
                print(f"  - {day_name}: {len(classes)} tiết")
                
                # Show sample class
                if classes:
                    sample = classes[0]
                    print(f"    Sample: {sample.get('course_code')} - {sample.get('course_name')}")
        else:
            print(f"\n❌ API returned success=false")
    else:
        print(response.text)
        
except requests.exceptions.RequestException as e:
    print(f"\n❌ Request Error: {e}")
except Exception as e:
    print(f"\n❌ Error: {e}")
