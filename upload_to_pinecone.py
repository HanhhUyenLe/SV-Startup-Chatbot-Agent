"""
Upload NTTU Knowledge Base từ JSON lên Pinecone
"""

import os
import json
from dotenv import load_dotenv
from pinecone import Pinecone, ServerlessSpec
from tqdm import tqdm

# Load environment variables
load_dotenv()

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
PINECONE_INDEX_NAME = os.getenv("PINECONE_INDEX_NAME", "test")

print("="*80)
print("🚀 UPLOAD NTTU KNOWLEDGE BASE TO PINECONE")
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
    print("❌ No embeddings found! Please run scripts/add_embeddings_multilingual.py first")
    exit(1)

# 2. Initialize Pinecone
print(f"\n🔌 Connecting to Pinecone...")
print(f"API Key: {PINECONE_API_KEY[:10]}..." if PINECONE_API_KEY else "❌ No API key!")
print(f"Index Name: {PINECONE_INDEX_NAME}")

pc = Pinecone(api_key=PINECONE_API_KEY)

# 3. Check if index exists
existing_indexes = pc.list_indexes()
index_names = [idx.name for idx in existing_indexes]

print(f"\n📋 Existing indexes: {index_names}")

if PINECONE_INDEX_NAME in index_names:
    print(f"✅ Index '{PINECONE_INDEX_NAME}' exists")
    
    # Get index info
    index_info = pc.describe_index(PINECONE_INDEX_NAME)
    print(f"   Dimension: {index_info.dimension}")
    print(f"   Metric: {index_info.metric}")
    
    # Check if dimension matches
    embedding_dim = len(chunks[0]['embedding']) if chunks and 'embedding' in chunks[0] else 0
    if index_info.dimension != embedding_dim:
        print(f"⚠️  WARNING: Index dimension ({index_info.dimension}) != embedding dimension ({embedding_dim})")
        response = input("   Delete and recreate index? (y/N): ")
        if response.lower() == 'y':
            print(f"🗑️  Deleting index '{PINECONE_INDEX_NAME}'...")
            pc.delete_index(PINECONE_INDEX_NAME)
            print("✅ Index deleted")
            index_names.remove(PINECONE_INDEX_NAME)
        else:
            print("❌ Cancelled. Please fix dimension mismatch manually.")
            exit(1)

# 4. Create index if not exists
if PINECONE_INDEX_NAME not in index_names:
    print(f"\n🆕 Creating new index '{PINECONE_INDEX_NAME}'...")
    
    embedding_dim = len(chunks[0]['embedding']) if chunks and 'embedding' in chunks[0] else 384
    
    pc.create_index(
        name=PINECONE_INDEX_NAME,
        dimension=embedding_dim,
        metric='cosine',
        spec=ServerlessSpec(
            cloud='aws',
            region='us-east-1'
        )
    )
    print(f"✅ Created index with dimension={embedding_dim}, metric=cosine")

# 5. Connect to index
print(f"\n🔗 Connecting to index '{PINECONE_INDEX_NAME}'...")
index = pc.Index(PINECONE_INDEX_NAME)

# Wait for index to be ready
import time
time.sleep(2)

# Get index stats before upload
stats = index.describe_index_stats()
print(f"📊 Current index stats:")
print(f"   Total vectors: {stats.total_vector_count}")
print(f"   Namespaces: {stats.namespaces}")

# 6. Prepare vectors for upload
print(f"\n📦 Preparing vectors...")
vectors = []

for chunk in chunks:
    chunk_id = chunk.get('id', '')
    embedding = chunk.get('embedding', [])
    
    if not embedding:
        print(f"⚠️  Skipping chunk {chunk_id} - no embedding")
        continue
    
    # Prepare metadata (Pinecone has limits on metadata size)
    metadata = {
        'text': chunk.get('text', '')[:1000],  # Limit to 1000 chars
        'summary': chunk.get('summary', '')[:500],
        'tags': ','.join(chunk.get('tags', [])[:10]),  # Max 10 tags
        'source': chunk.get('source', ''),
        'section': chunk.get('section', ''),
        'chunk_index': chunk.get('chunk_index', 0),
        'total_chunks': chunk.get('total_chunks', 0),
        'word_count': chunk.get('word_count', 0)
    }
    
    vectors.append({
        'id': chunk_id,
        'values': embedding,
        'metadata': metadata
    })

print(f"✅ Prepared {len(vectors)} vectors")

# 7. Upload to Pinecone in batches
print(f"\n⬆️  Uploading to Pinecone...")
BATCH_SIZE = 100

for i in tqdm(range(0, len(vectors), BATCH_SIZE), desc="Uploading"):
    batch = vectors[i:i+BATCH_SIZE]
    index.upsert(vectors=batch)

print(f"✅ Uploaded {len(vectors)} vectors")

# 8. Verify upload
time.sleep(2)  # Wait for index to update
stats = index.describe_index_stats()
print(f"\n📊 Final index stats:")
print(f"   Total vectors: {stats.total_vector_count}")
print(f"   Namespaces: {stats.namespaces}")

# 9. Test query
print(f"\n🧪 Testing search with sample query...")
test_query = "Trường có bao nhiêu khoa?"
print(f"Query: '{test_query}'")

# Get embedding for test query (using first chunk's embedding as dummy)
# In real use, you should encode the query with the same model
test_embedding = chunks[0]['embedding']

results = index.query(
    vector=test_embedding,
    top_k=3,
    include_metadata=True
)

print(f"\n🔍 Top 3 results:")
for i, match in enumerate(results.matches, 1):
    print(f"{i}. ID: {match.id}")
    print(f"   Score: {match.score:.4f}")
    print(f"   Summary: {match.metadata.get('summary', 'N/A')[:100]}...")
    print()

print("="*80)
print("✅ UPLOAD COMPLETED SUCCESSFULLY!")
print("="*80)
print(f"\n📝 Next steps:")
print(f"1. Update app.py to enable Pinecone search")
print(f"2. Uncomment Pinecone import and initialization code")
print(f"3. Test chatbot with real queries")
