"""
Re-index Pinecone với Metadata Tags Đầy Đủ
- Phân loại chunks theo category (học phí, ngành học, cơ sở vật chất, v.v.)
- Thêm tags chi tiết cho filtering
- Chuẩn hóa metadata cho tìm kiếm tốt hơn
"""

import os
import json
import time
from dotenv import load_dotenv
from pinecone import Pinecone
from tqdm import tqdm

# Load environment variables
load_dotenv()

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
PINECONE_INDEX_NAME = os.getenv("PINECONE_INDEX_NAME", "test")

print("="*80)
print("🔄 RE-INDEX PINECONE VỚI METADATA TAGS ĐẦY ĐỦ")
print("="*80)

# 1. Load JSON data
print("\n📂 Loading JSON knowledge base...")
with open('documents/nttu-knowledge-base-full.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

if isinstance(data, list):
    chunks = data
elif isinstance(data, dict):
    chunks = data.get('chunks', [])
else:
    print("❌ Invalid JSON format!")
    exit(1)

print(f"✅ Loaded {len(chunks)} chunks")

# Check embeddings
has_embeddings = sum(1 for c in chunks if 'embedding' in c and c['embedding'])
print(f"✅ {has_embeddings}/{len(chunks)} chunks have embeddings")

if has_embeddings == 0:
    print("❌ No embeddings found! Please run add_embeddings script first")
    exit(1)

# 2. Initialize Pinecone
print(f"\n🔌 Connecting to Pinecone...")
pc = Pinecone(api_key=PINECONE_API_KEY)
index = pc.Index(PINECONE_INDEX_NAME)

# 3. Category detection functions
def detect_category(chunk):
    """Phát hiện category của chunk dựa trên nội dung"""
    text = chunk.get('text', '').lower()
    tags = [t.lower() for t in chunk.get('tags', [])]
    source = chunk.get('source', '').lower()
    
    categories = []
    
    # Học phí
    tuition_keywords = ['học phí', 'tuition', 'chi phí', 'học bổng', 'miễn giảm', 'triệu']
    if any(kw in text for kw in tuition_keywords) or 'tuition' in source:
        categories.append('học phí')
    
    # Ngành học
    major_keywords = ['ngành', 'major', 'chuyên ngành', 'y khoa', 'dược', 'điều dưỡng', 
                      'kinh tế', 'công nghệ thông tin', 'luật', 'kế toán']
    if any(kw in text for kw in major_keywords):
        categories.append('ngành học')
    
    # Tuyển sinh
    admission_keywords = ['tuyển sinh', 'admission', 'xét tuyển', 'điểm chuẩn', 'hồ sơ']
    if any(kw in text for kw in admission_keywords):
        categories.append('tuyển sinh')
    
    # Cơ sở vật chất
    facility_keywords = ['cơ sở vật chất', 'phòng lab', 'thư viện', 'ký túc xá', 'sân bóng']
    if any(kw in text for kw in facility_keywords):
        categories.append('cơ sở vật chất')
    
    # Việc làm
    career_keywords = ['việc làm', 'career', 'cơ hội nghề nghiệp', 'tốt nghiệp', 'mức lương']
    if any(kw in text for kw in career_keywords):
        categories.append('việc làm')
    
    # Giảng viên
    faculty_keywords = ['giảng viên', 'giáo sư', 'tiến sĩ', 'thạc sĩ', 'faculty']
    if any(kw in text for kw in faculty_keywords):
        categories.append('giảng viên')
    
    # Thông tin chung
    general_keywords = ['địa chỉ', 'liên hệ', 'khoa', 'viện', 'lịch sử', 'thành lập']
    if any(kw in text for kw in general_keywords):
        categories.append('thông tin chung')
    
    # Điều kiện tốt nghiệp
    graduation_keywords = ['tốt nghiệp', 'graduation', 'toeic', 'tin học', 'luận văn']
    if any(kw in text for kw in graduation_keywords):
        categories.append('điều kiện tốt nghiệp')
    
    return categories if categories else ['general']

def extract_major_names(text):
    """Trích xuất tên ngành từ text"""
    majors = []
    major_list = ['y khoa', 'dược', 'điều dưỡng', 'xét nghiệm', 'răng hàm mặt',
                  'công nghệ thông tin', 'kinh tế', 'kế toán', 'luật', 'ngoại ngữ',
                  'du lịch', 'giáo dục', 'nông nghiệp', 'môi trường']
    
    text_lower = text.lower()
    for major in major_list:
        if major in text_lower:
            majors.append(major)
    
    return majors

def extract_tuition_amount(text):
    """Trích xuất số tiền học phí (triệu đồng)"""
    import re
    # Tìm các pattern như "510 triệu", "85 triệu/năm"
    patterns = [
        r'(\d+)\s*triệu',
        r'(\d+)\s*tr',
        r'(\d+\.\d+)\s*triệu'
    ]
    
    amounts = []
    for pattern in patterns:
        matches = re.findall(pattern, text.lower())
        amounts.extend(matches)
    
    return amounts

# 4. Process chunks and add enhanced metadata
print(f"\n🏷️  Adding enhanced metadata tags...")

vectors = []
stats = {
    'total': 0,
    'categories': {},
    'has_tuition_amount': 0,
    'has_major_info': 0
}

for i, chunk in enumerate(tqdm(chunks, desc="Processing chunks")):
    chunk_id = chunk.get('id', f"chunk_{i}")
    embedding = chunk.get('embedding')
    
    if not embedding:
        continue
    
    # Detect categories
    categories = detect_category(chunk)
    
    # Extract specific info
    majors = extract_major_names(chunk.get('text', ''))
    tuition_amounts = extract_tuition_amount(chunk.get('text', ''))
    
    # Update stats
    stats['total'] += 1
    for cat in categories:
        stats['categories'][cat] = stats['categories'].get(cat, 0) + 1
    if tuition_amounts:
        stats['has_tuition_amount'] += 1
    if majors:
        stats['has_major_info'] += 1
    
    # Build enhanced metadata
    metadata = {
        # Basic info
        'text': chunk.get('text', '')[:1000],
        'summary': chunk.get('summary', '')[:500],
        'source': chunk.get('source', ''),
        'section': chunk.get('section', ''),
        
        # Enhanced tags
        'categories': categories,  # List of categories
        'tags': chunk.get('tags', [])[:10],  # Original tags
        
        # Specific filters
        'has_tuition_info': len(tuition_amounts) > 0,
        'has_major_info': len(majors) > 0,
        
        # Extracted data
        'majors': majors[:5],  # List of majors mentioned
        'tuition_amounts': [str(amt) for amt in tuition_amounts[:3]],  # Convert to strings
        
        # Chunk info
        'chunk_index': chunk.get('chunk_index', 0),
        'total_chunks': chunk.get('total_chunks', 0),
        'word_count': chunk.get('word_count', 0)
    }
    
    vectors.append({
        'id': chunk_id,
        'values': embedding,
        'metadata': metadata
    })

print(f"\n✅ Prepared {len(vectors)} vectors with enhanced metadata")

# Print stats
print(f"\n📊 Metadata Statistics:")
print(f"   Total vectors: {stats['total']}")
print(f"   Vectors with tuition info: {stats['has_tuition_amount']}")
print(f"   Vectors with major info: {stats['has_major_info']}")
print(f"\n   Categories breakdown:")
for cat, count in sorted(stats['categories'].items(), key=lambda x: x[1], reverse=True):
    print(f"      {cat:25s}: {count:3d} ({count/stats['total']*100:.1f}%)")

# 5. Clear existing index
print(f"\n🗑️  Clearing existing vectors...")
response = input("⚠️  This will DELETE all existing vectors. Continue? (yes/N): ")
if response.lower() != 'yes':
    print("❌ Cancelled")
    exit(0)

# Delete all vectors
index.delete(delete_all=True)
print("✅ All vectors deleted")
time.sleep(2)

# 6. Upload new vectors with enhanced metadata
print(f"\n⬆️  Uploading {len(vectors)} vectors to Pinecone...")
BATCH_SIZE = 100

for i in tqdm(range(0, len(vectors), BATCH_SIZE), desc="Uploading"):
    batch = vectors[i:i+BATCH_SIZE]
    index.upsert(vectors=batch)

print(f"✅ Uploaded {len(vectors)} vectors")

# 7. Verify upload
time.sleep(2)
stats_result = index.describe_index_stats()
print(f"\n📊 Final index stats:")
print(f"   Total vectors: {stats_result.total_vector_count}")
print(f"   Dimension: {stats_result.dimension}")

# 8. Test queries with metadata filters
print(f"\n🧪 Testing metadata filters...")

# Test 1: Search for tuition info
print(f"\n[Test 1] Searching with tuition filter...")
from sentence_transformers import SentenceTransformer
model = SentenceTransformer('paraphrase-multilingual-MiniLM-L12-v2')

query = "Học phí ngành Y khoa là bao nhiêu?"
query_embedding = model.encode(query).tolist()

results = index.query(
    vector=query_embedding,
    top_k=3,
    include_metadata=True,
    filter={
        "has_tuition_info": {"$eq": True}
    }
)

print(f"   Found {len(results.matches)} results with tuition filter")
if results.matches:
    print(f"   Top result categories: {results.matches[0].metadata.get('categories', [])}")
    print(f"   Tuition amounts: {results.matches[0].metadata.get('tuition_amounts', [])}")

# Test 2: Search for specific major
print(f"\n[Test 2] Searching with major filter...")
query2 = "Ngành dược có những gì?"
query_embedding2 = model.encode(query2).tolist()

results2 = index.query(
    vector=query_embedding2,
    top_k=3,
    include_metadata=True,
    filter={
        "majors": {"$in": ["dược"]}
    }
)

print(f"   Found {len(results2.matches)} results with major='dược'")

# Test 3: Search by category
print(f"\n[Test 3] Searching with category filter...")
results3 = index.query(
    vector=query_embedding,
    top_k=5,
    include_metadata=True,
    filter={
        "categories": {"$in": ["học phí"]}
    }
)

print(f"   Found {len(results3.matches)} results in 'học phí' category")

print("\n" + "="*80)
print("✅ RE-INDEXING COMPLETE!")
print("="*80)
print("\n💡 Now you can use metadata filters:")
print("   - filter={'has_tuition_info': True}")
print("   - filter={'majors': {'$in': ['y khoa', 'dược']}}")
print("   - filter={'categories': {'$in': ['học phí', 'ngành học']}}")
print()
