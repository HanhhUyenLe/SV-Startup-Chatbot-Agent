"""
Test search_rentals() directly to see what data is returned
"""
import sys
sys.path.append('.')

from utils.rental_search import RentalSearcher

searcher = RentalSearcher()

# Test search
params = {
    'district': 'Quận 12',
    'max_price': 3500000
}

print("🔍 Testing search_rentals()...")
print(f"📤 Params: {params}\n")

rentals = searcher.search_rentals(params, limit=3)

print(f"✅ Found {len(rentals)} rentals\n")

for i, rental in enumerate(rentals, 1):
    print(f"--- Rental {i} ---")
    print(f"ID: {rental.get('id')}")
    print(f"Title: {rental.get('title')[:50]}")
    print(f"District: {rental.get('district')}")
    print(f"Price: {rental.get('price')}")
    
    # CHECK THIS!
    print(f"✨ Latitude type: {type(rental.get('latitude'))}")
    print(f"✨ Latitude value: {rental.get('latitude')}")
    print(f"✨ Longitude type: {type(rental.get('longitude'))}")
    print(f"✨ Longitude value: {rental.get('longitude')}")
    
    # Test bool check
    has_coords = rental.get('latitude') and rental.get('longitude')
    print(f"✨ Has coords bool: {has_coords}")
    print()
