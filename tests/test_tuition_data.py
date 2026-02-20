"""
Test xem dữ liệu học phí có trong JSON không
"""
import json

# Load JSON
with open("documents/book_rag.json", "r", encoding="utf-8") as f:
    data = json.load(f)

print(f"📊 Tổng số chunks: {len(data)}")
print(f"\n🔍 Tìm kiếm chunks về học phí:")

# Tìm chunks có từ khóa "học phí"
tuition_chunks = []
for i, chunk in enumerate(data):
    if "học phí" in chunk["text"].lower():
        tuition_chunks.append((i, chunk))

print(f"\nTìm thấy {len(tuition_chunks)} chunks có từ 'học phí'\n")

# Hiển thị 5 chunks đầu tiên
for idx, (i, chunk) in enumerate(tuition_chunks[:5]):
    print(f"{'='*70}")
    print(f"Chunk #{i+1} - ID: {chunk['id']}")
    print(f"Section: {chunk.get('section', 'N/A')}")
    print(f"Tags: {chunk.get('tags', [])}")
    print(f"Summary: {chunk.get('summary', 'N/A')[:100]}...")
    print(f"Text preview: {chunk['text'][:200]}...")
    print()

# Kiểm tra chunk về học phí các ngành cụ thể
print(f"\n{'='*70}")
print("🎯 Kiểm tra chunk học phí chi tiết:")
print(f"{'='*70}")

for i, chunk in enumerate(data):
    if "công nghệ thông tin" in chunk["text"].lower() and "44.000.000" in chunk["text"]:
        print(f"\n✅ Tìm thấy chunk có học phí CNTT (44 triệu/năm)")
        print(f"Chunk index: {i}")
        print(f"ID: {chunk['id']}")
        print(f"Tags: {chunk.get('tags', [])}")
        print(f"Has tuition info: {'học phí' in chunk['text'].lower()}")
        print(f"Text length: {len(chunk['text'])} chars")
        print(f"\nText preview:")
        print(chunk['text'][:500])
        break
else:
    print("❌ KHÔNG tìm thấy chunk có học phí CNTT cụ thể!")
    print("\n🔍 Tìm kiếm chunks có 'công nghệ thông tin':")
    for i, chunk in enumerate(data):
        if "công nghệ thông tin" in chunk["text"].lower():
            print(f"  - Chunk {i}: {chunk['id']}")
            if "44" in chunk["text"] or "43" in chunk["text"] or "53" in chunk["text"]:
                print(f"    → Có số liệu học phí: {chunk['text'][chunk['text'].lower().find('công nghệ thông tin'):chunk['text'].lower().find('công nghệ thông tin')+150]}")
