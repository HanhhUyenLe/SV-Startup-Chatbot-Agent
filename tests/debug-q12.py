from utils.rental_search import RentalSearcher

rs = RentalSearcher()

# Test query
query = "Phòng trọ Quận 12 có điện thoại dưới 3 triệu"

# Extract params
is_rental, params = rs.detect_rental_intent(query)

print(f"Query: {query}")
print(f"\nParams extracted:")
for k, v in params.items():
    print(f"  {k}: {v}")

# Search
print(f"\n--- Searching with all filters ---")
rentals = rs.search_rentals(params, limit=5)
print(f"Results: {len(rentals)}")

if not rentals:
    # Try without phone filter
    print(f"\n--- Try without phone filter ---")
    params2 = params.copy()
    params2['require_phone'] = False
    rentals2 = rs.search_rentals(params2, limit=5)
    print(f"Results: {len(rentals2)}")
    
    if rentals2:
        for r in rentals2:
            print(f"\n  - {r['title'][:50]}")
            print(f"    Price: {r['price']:,}")
            print(f"    Phone: {r.get('phone')}")
            print(f"    Phone valid: {r.get('phone_valid')}")
