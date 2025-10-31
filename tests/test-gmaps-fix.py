"""
Test Google Maps Fix - Verify coordinates are used instead of text address
"""
import requests
import re

API_URL = "http://localhost:8501/api/chat"

# Test query
test_data = {
    "message": "tìm phòng trọ quận 7 dưới 5 triệu",  # Changed query
    "session_id": "test-gmaps-coordinates-final",  # New session
    "tts_enabled": False
}

print("🧪 Testing Google Maps coordinate fix...")
print(f"📤 Query: {test_data['message']}\n")

response = requests.post(API_URL, json=test_data)
result = response.json()

if response.status_code == 200:
    # API returns flat structure, not nested 'data'
    answer = result.get('answer', '')
    
    if not answer or 'không tìm thấy' in answer.lower():
        print("❌ No rentals found in response")
        print(f"   Response: {answer[:200]}...")
        exit(1)
    
    # Extract Google Maps URLs
    gmaps_pattern = r'https://www\.google\.com/maps/search/\?api=1&query=([^)\s]+)'
    gmaps_urls = re.findall(gmaps_pattern, answer)
    
    print(f"✅ Found {len(gmaps_urls)} Google Maps links:\n")
    
    for i, query_param in enumerate(gmaps_urls, 1):
        # Check if it's coordinates (format: number,number)
        is_coordinates = bool(re.match(r'^\d+\.\d+,\d+\.\d+$', query_param))
        
        if is_coordinates:
            lat, lon = query_param.split(',')
            print(f"{i}. ✅ COORDINATES (CORRECT!)")
            print(f"   Latitude: {lat}")
            print(f"   Longitude: {lon}")
            print(f"   Full URL: https://www.google.com/maps/search/?api=1&query={query_param}")
        else:
            print(f"{i}. ❌ TEXT ADDRESS (WRONG!)")
            print(f"   Query: {query_param}")
        print()
    
    # Count success rate
    coordinate_count = sum(1 for q in gmaps_urls if re.match(r'^\d+\.\d+,\d+\.\d+$', q))
    success_rate = (coordinate_count / len(gmaps_urls) * 100) if gmaps_urls else 0
    
    print(f"\n📊 Results:")
    print(f"   Total Google Maps links: {len(gmaps_urls)}")
    print(f"   Using coordinates: {coordinate_count}")
    print(f"   Using text address: {len(gmaps_urls) - coordinate_count}")
    print(f"   Success rate: {success_rate:.1f}%")
    
    if success_rate == 100:
        print("\n🎉 SUCCESS! All Google Maps links use COORDINATES!")
    elif success_rate > 0:
        print("\n⚠️  PARTIAL: Some links still use text address")
    else:
        print("\n❌ FAILED: No links use coordinates")
        
else:
    print(f"❌ API Error: {result.get('error', 'Unknown error')}")
