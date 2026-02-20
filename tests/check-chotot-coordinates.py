"""
Kiểm tra xem Chotot API có trả về coordinates không
"""
import requests

# Test với một rental ID thực tế
rental_ids = [127545893, 128607366, 128582240]

for rental_id in rental_ids:
    url = f"https://gateway.chotot.com/v1/public/ad-listing/{rental_id}"
    
    try:
        response = requests.get(url, timeout=10)
        if response.status_code == 200:
            data = response.json()
            ad = data.get('ad', {})
            
            print(f"\n{'='*80}")
            print(f"ID: {rental_id}")
            print(f"Title: {ad.get('subject', 'N/A')[:60]}")
            
            # Check coordinates
            lat = ad.get('latitude')
            lon = ad.get('longitude')
            print(f"Latitude: {lat}")
            print(f"Longitude: {lon}")
            
            # Check address fields
            print(f"Address: {ad.get('address', 'N/A')}")
            print(f"Ward: {ad.get('ward_name', 'N/A')}")
            print(f"District: {ad.get('area_name', 'N/A')}")
            print(f"Region: {ad.get('region_name', 'N/A')}")
            
            # Check if coordinates are valid
            if lat and lon and lat != 0 and lon != 0:
                gmaps_url = f"https://www.google.com/maps/search/?api=1&query={lat},{lon}"
                print(f"\n✅ HAS COORDINATES!")
                print(f"Google Maps URL: {gmaps_url}")
            else:
                print(f"\n❌ NO COORDINATES")
                
    except Exception as e:
        print(f"Error fetching {rental_id}: {e}")
