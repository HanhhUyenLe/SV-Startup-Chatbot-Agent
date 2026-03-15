import json

with open('documents/book_rag.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

output = []
output.append(f"Total chunks in JSON: {len(data)}")

# Find chunks with tuition data containing 44 or 43
tuition_chunks = [c for c in data if 'hoc phi' in c.get('text','').lower() or 'hoc phi' in c.get('text','').lower()]
output.append(f"Chunks mentioning 'hoc phi': {len(tuition_chunks)}")

# Find chunks with specific numbers 44 or 43
cntt_chunks = [c for c in data if (('44' in c.get('text','') or '43' in c.get('text','')) and 
                                    ('cong nghe thong tin' in c.get('text','').lower() or 'cntt' in c.get('text','').lower()))]
output.append(f"Chunks with CNTT tuition (44M/43M): {len(cntt_chunks)}")

if cntt_chunks:
    output.append("\nSample CNTT tuition chunks:")
    for c in cntt_chunks[:2]:
        output.append(f"\nChunk ID: {c.get('id','')}")
        output.append(f"Text preview: {c.get('text','')[:200]}...")
else:
    output.append("\nNO CNTT TUITION DATA FOUND IN JSON!")
    output.append("\nChecking last 15 chunks:")
    for i, c in enumerate(data[-15:], start=len(data)-14):
        output.append(f"\nChunk #{i} - ID: {c.get('id','')}")
        output.append(f"Text preview: {c.get('text','')[:100]}...")

# Write to file
with open('json_verification.txt', 'w', encoding='utf-8') as f:
    f.write('\n'.join(output))

print(f"Verification complete. Total chunks: {len(data)}")
print("Results saved to json_verification.txt")
