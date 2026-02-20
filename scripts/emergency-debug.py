"""
EMERGENCY DEBUG: Check if rentals still exist in database
"""
import sys
sys.path.append('.')

from utils.rental_search import RentalSearcher

# Test direct search
searcher = RentalSearcher()

print("🔍 EMERGENCY DEBUG - Rental Search\n")
print("=" * 60)

# Test 1: Check if any rentals exist
print("\n1️⃣ Testing: Basic search (any district)")
params = {}
all_rentals = searcher.search_rentals(params, limit=5)
print(f"   Result: Found {len(all_rentals)} rentals")
if all_rentals:
    print(f"   Sample ID: {all_rentals[0]['id']}, District: {all_rentals[0]['district']}")

# Test 2: Quận 12 search
print("\n2️⃣ Testing: Quận 12 search")
params = {'district': 'Quận 12'}
q12_rentals = searcher.search_rentals(params, limit=5)
print(f"   Result: Found {len(q12_rentals)} rentals")
if q12_rentals:
    for r in q12_rentals[:3]:
        print(f"   - ID {r['id']}: {r['price']:,.0f} VND, {r['title'][:40]}")

# Test 3: Quận 12 with price filter
print("\n3️⃣ Testing: Quận 12 price < 3.5 triệu")
params = {'district': 'Quận 12', 'max_price': 3500000}
filtered = searcher.search_rentals(params, limit=5)
print(f"   Result: Found {len(filtered)} rentals")
if filtered:
    for r in filtered[:3]:
        print(f"   - ID {r['id']}: {r['price']:,.0f} VND")

# Test 4: Intent detection
print("\n4️⃣ Testing: Intent detection")
test_query = "tìm phòng trọ quận 12 giá 3 triệu"
is_rental, detected_params = searcher.detect_rental_intent(test_query)
print(f"   Is rental query: {is_rental}")
print(f"   Detected params: {detected_params}")

# Test 5: Full search_rentals_for_chatbot
print("\n5️⃣ Testing: search_rentals_for_chatbot()")
try:
    from utils.rental_search import search_rentals_for_chatbot
    result = search_rentals_for_chatbot(test_query)
    
    if result:
        response, rental_ids = result
        print(f"   ✅ Success!")
        print(f"   Rental IDs: {rental_ids}")
        print(f"   Response length: {len(response)} chars")
        print(f"   First 200 chars: {response[:200]}...")
    else:
        print(f"   ❌ Returned None")
except Exception as e:
    print(f"   ❌ Error: {e}")

print("\n" + "=" * 60)
print("🏁 DEBUG COMPLETE")
