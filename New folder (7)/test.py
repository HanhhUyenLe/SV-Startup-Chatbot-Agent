import cv2
import pytesseract
import csv
import os
import re

# ✅ Cấu hình Tesseract
pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"
os.environ["TESSDATA_PREFIX"] = r"C:\Program Files\Tesseract-OCR\tessdata"

# ✅ Đọc ảnh
image_path = "khoi-suc-khoe-v02.jpg"
img = cv2.imread(image_path)
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

# ✅ OCR tiếng Việt
text = pytesseract.image_to_string(gray, lang="vie")

# ✅ Làm sạch text
lines = [l.strip() for l in text.split("\n") if l.strip()]
print("📜 OCR Output Preview:")
print("\n".join(lines[:20]))  # in thử 20 dòng đầu

# ✅ Regex tách thông tin ngành
pattern = re.compile(r"(.+?)\s+(\d{6,7})\s+([\d\-.]+)\s+([A-Z0-9,\s]+)$")

data = []
for line in lines:
    match = pattern.search(line)
    if match:
        nganh = match.group(1).strip()
        ma = match.group(2).strip()
        diem = match.group(3).strip()
        tohop = match.group(4).strip()
        data.append({
            "Ngành": nganh,
            "Mã ngành": ma,
            "Điểm": diem,
            "Tổ hợp": tohop
        })

# ✅ Ghi ra CSV
if data:
    with open("khoi_suc_khoe_clean.csv", "w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=data[0].keys())
        writer.writeheader()
        writer.writerows(data)
    print(f"✅ Đã xuất {len(data)} dòng sang khoi_suc_khoe_clean.csv")
else:
    print("⚠️ Không nhận được dòng nào phù hợp, có thể OCR bị lỗi format.")

