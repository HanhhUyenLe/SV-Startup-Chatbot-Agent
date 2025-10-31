import sys
sys.path.insert(0, 'utils')

from rental_search import RentalSearcher

searcher = RentalSearcher()

# Test street search
query = 'Tìm phòng trọ Quận 7 đường Nguyễn Thị Thập'
results = searcher.search_rentals(query)

print(f"\nQuery: {query}")
print(f"Results found: {len(results)}\n")

for i, r in enumerate(results[:3], 1):
    print(f"{i}. {r['title'][:60]}...")
    print(f"   Address: {r['address']}")
    print()
