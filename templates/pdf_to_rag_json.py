import pdfplumber
import re
import json
from tqdm import tqdm
from datetime import datetime
from math import ceil
from pathlib import Path

PDF_PATH = "book.pdf"
OUTPUT_JSON = "book_rag.json"
CHUNK_WORD_LIMIT = 400

REMOVE_HEADER_FOOTER_PATTERNS = [
    r"Sổ tay sinh viên.*Trang\s*\d+",
    r"Trang\s*\d+"
]
HEADING_PATTERN = re.compile(r"^(?P<num>(\d+(\.\d+)*))\s+(?P<title>.+)$", re.MULTILINE)

def clean_text(raw: str) -> str:
    if not raw:
        return ""
    s = raw
    for p in REMOVE_HEADER_FOOTER_PATTERNS:
        s = re.sub(p, " ", s, flags=re.IGNORECASE)
    s = re.sub(r"\s+", " ", s)
    return s.strip()

def split_into_sections(text: str):
    sections = []
    matches = list(HEADING_PATTERN.finditer(text))
    if not matches:
        return [(None, text)]
    for i, m in enumerate(matches):
        start = m.end()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        heading = f"{m.group('num')} {m.group('title').strip()}"
        body = text[start:end].strip()
        if body:
            sections.append((heading, body))
    return sections

def chunk_text(text: str, words_per_chunk=CHUNK_WORD_LIMIT):
    words = text.split()
    if not words:
        return []
    chunks = []
    for i in range(0, len(words), words_per_chunk):
        chunk = " ".join(words[i:i + words_per_chunk])
        chunks.append(chunk)
    return chunks

def make_id(source, section, page, chunk_idx):
    slug = re.sub(r"[^a-zA-Z0-9]+", "_", section or "intro")[:50]
    return f"{Path(source).stem}::{slug}::p{page}_chunk{chunk_idx:04d}"

def main():
    docs = []
    with pdfplumber.open(PDF_PATH) as pdf:
        for page_idx, page in enumerate(tqdm(pdf.pages, desc="Đang xử lý PDF..."), start=1):
            text = page.extract_text()
            cleaned = clean_text(text)
            if not cleaned:
                continue
            sections = split_into_sections(cleaned)
            for section, body in sections:
                chunks = chunk_text(body)
                for c_idx, chunk in enumerate(chunks):
                    doc = {
                        "id": make_id(PDF_PATH, section, page_idx, c_idx),
                        "source": PDF_PATH,
                        "section": section,
                        "page": page_idx,
                        "chunk_index": c_idx,
                        "text": chunk,
                        "summary": None,
                        "tags": [],
                        "created_at": datetime.now().isoformat(),
                        "embedding": None
                    }
                    docs.append(doc)

    with open(OUTPUT_JSON, "w", encoding="utf-8") as f:
        json.dump(docs, f, ensure_ascii=False, indent=2)

    print(f"\n✅ Hoàn thành! Đã tạo {len(docs)} đoạn trong '{OUTPUT_JSON}'.")

if __name__ == "__main__":
    main()
