"""Test street extraction fix"""
from utils.rental_search import RentalSearcher

rs = RentalSearcher()

test_query = "Tìm phòng trọ Quận 7 đường Nguyễn Thị Thập có điện thoại"

is_rental, params = rs.detect_rental_intent(test_query)

print(f"Query: {test_query}")
print(f"\nExtracted params:")
print(f"  District: {params['district']}")
print(f"  Street: {params['street']}")
print(f"  Require phone: {params['require_phone']}")

# Now search
rentals = rs.search_rentals(params, limit=5)
print(f"\nResults found: {len(rentals)}")

if rentals:
    for r in rentals:
        print(f"\n  - {r['title']}")
        print(f"    Address: {r['address']}, {r['ward']}, {r['district']}")
        print(f"    Phone: {r['phone']}")
else:
    print("\n  No results - checking why...")
    
    # Test without phone requirement
    params_no_phone = params.copy()
    params_no_phone['require_phone'] = False
    rentals2 = rs.search_rentals(params_no_phone, limit=5)
    print(f"  Without phone filter: {len(rentals2)} results")
    
    # Test without street
    params_no_street = params.copy()
    params_no_street['street'] = None
    params_no_street['require_phone'] = False
    rentals3 = rs.search_rentals(params_no_street, limit=5)
    print(f"  Without street filter: {len(rentals3)} results")
