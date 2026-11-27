"""Kiểm tra data/adas.json đối chiếu HDSD (data/manual.json).
- Mọi chunk trong 'src' phải tồn tại.
- Mọi con số xuất hiện trong thẻ phải có trong nguyên văn các chunk 'src' (tránh bịa / gõ sai số).
Chạy SAU build_data.py mỗi lần cập nhật HDSD: id chunk đổi thì phải sửa 'src' theo
(tìm lại theo tiêu đề mục, ví dụ 'ACC- Kiểm soát hành trình thích ứng').
Chạy: python tools/check_adas.py   (thoát mã 1 nếu có lỗi)"""
import json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
chunks = {c["id"]: c for c in json.load(open(ROOT / "data/manual.json", encoding="utf8"))}
data = json.load(open(ROOT / "data/adas.json", encoding="utf8"))
NUM = re.compile(r"\d+(?:[,.]\d+)?")

def strings(o):
    if isinstance(o, str): yield o
    elif isinstance(o, list):
        for x in o: yield from strings(x)
    elif isinstance(o, dict):
        for k, v in o.items():
            if k not in ("id", "src", "ic", "sit", "mode", "equip", "errk", "flag"): yield from strings(v)

bad = []
for card in data["cards"] + [dict(c, id="so sánh: " + c["t"]) for c in data.get("compare", [])]:
    miss = [s for s in card["src"] if s not in chunks]
    if miss: bad.append(f'{card["id"]}: không có chunk {miss}'); continue
    src = " ".join(chunks[s]["text"] for s in card["src"])
    have = set(NUM.findall(src.replace(".", ",")))
    for txt in strings(card):
        for n in NUM.findall(txt):
            if n.replace(".", ",") not in have and n not in ("1", "2", "3"):  # 1-3: đếm bước/mức, không phải số liệu
                bad.append(f'{card["id"]}: số "{n}" không có trong nguồn ({txt[:60]}…)')
print(f'{len(data["cards"])} thẻ, {len(bad)} lỗi')
for b in bad: print("  -", b)
sys.exit(1 if bad else 0)
