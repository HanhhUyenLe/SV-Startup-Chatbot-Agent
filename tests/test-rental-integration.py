"""Quick test rental search integration"""

from utils.rental_search import search_rentals_for_chatbot

print("=" * 70)
print("RENTAL SEARCH INTEGRATION TEST")
print("=" * 70)

test_queries = [
    "Tim phong tro Quan 7",
    "Phong tro Quan 12 duoi 5 trieu",
    "Cho thue phong Thu Duc gia 3-5 trieu",
    "Tim tro gan Dai hoc NTT",
    "Nha tro Binh Thanh tren 30m2"
]

for i, query in enumerate(test_queries, 1):
    print(f"\n[TEST {i}] Query: '{query}'")
    print("-" * 70)
    
    result = search_rentals_for_chatbot(query)
    
    if result:
        # Show first 300 chars
        print(result[:300])
        print("...")
        print(f"✅ Found rentals!")
    else:
        print("❌ Not a rental query or no results")
    
    print()

print("=" * 70)
print("TEST COMPLETE")
print("=" * 70)
