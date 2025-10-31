import requests

# Test với query khác
queries = [
    "hoc phi cong nghe thong tin cu nhan",
    "hoc phi CNTT 44 trieu",
    "hoc phi nganh cong nghe thong tin 2025",
    "44 trieu cong nghe thong tin"
]

results = []

for query in queries:
    results.append(f"\n{'='*80}")
    results.append(f"Query: {query}")
    results.append('='*80)
    
    response = requests.post(
        "http://localhost:8501/api/chat",
        json={
            "message": query,
            "session_id": "test-final",
            "tts_enabled": False
        },
        timeout=30
    )
    
    if response.status_code == 200:
        answer = response.json().get("answer", "")
        
        # Check if contains correct data
        if "44" in answer or "43" in answer:
            results.append("SUCCESS: Found 44M or 43M!")
            results.append(f"Answer: {answer}")
            break
        else:
            results.append("FAIL: No 44M/43M found")
            results.append(f"Answer preview: {answer[:300]}...")
    else:
        results.append(f"ERROR: {response.status_code}")

# Save to file
with open('test_results.txt', 'w', encoding='utf-8') as f:
    f.write('\n'.join(results))

print("Results saved to test_results.txt")
