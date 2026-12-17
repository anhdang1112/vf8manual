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

# Checklist nhận xe: mục theo HDSD có 'src' -> soát giống thẻ ADAS
ck = json.load(open(ROOT / "data/checklist.json", encoding="utf8"))
bad2 = []
for s in ck["sections"]:
    for it in s["items"]:
        if "src" not in it: continue
        miss = [x for x in it["src"] if x not in chunks]
        if miss: bad2.append(f'checklist {s["id"]}.{it["id"]}: không có chunk {miss}'); continue
        have = set(NUM.findall(" ".join(chunks[x]["text"] for x in it["src"]).replace(".", ",")))
        for n in NUM.findall(it["t"] + " " + it["d"]):
            if n.replace(".", ",") not in have: bad2.append(f'checklist {s["id"]}.{it["id"]}: số "{n}" không có trong nguồn')
print(f'checklist: {sum(len(s["items"]) for s in ck["sections"])} mục, {len(bad2)} lỗi')
for b in bad2: print("  -", b)

# errk: cụm từ gắn lỗi cộng đồng phải khớp ĐÚNG 1 lỗi trong data/errors.json
# (sheet đổi chữ / gộp lỗi sau mỗi lần build_errors.py thì sửa cụm từ cho khớp lại)
errs = json.load(open(ROOT / "data/errors.json", encoding="utf8"))
bad3 = []
def errk_check(where, keys):
    for k in keys or []:
        hit = [e["id"] for e in errs if k in e["desc"]]
        if len(hit) != 1: bad3.append(f'{where}: "{k}" khớp {len(hit)} lỗi {hit[:5]}')
errk_check("adas tổng quan", data.get("errk"))
for c in data["cards"]: errk_check("adas " + c["id"], c.get("errk"))
for s in ck["sections"]:
    for it in s["items"]: errk_check(f'checklist {s["id"]}.{it["id"]}', it.get("errk"))
# đèn cảnh báo (tools/build_lights.py): mục HDSD đúng tiêu đề, đủ ảnh, errk khớp
for l in json.load(open(ROOT / "data/lights.json", encoding="utf8")):
    errk_check("đèn " + l["t"], l.get("errk"))
    if "sec" in l and chunks.get(l["sec"], {}).get("path", [""])[:1] != [l["sect"]]: bad3.append(f'đèn {l["t"]}: mục HDSD lệch, chạy lại build_lights.py')
    bad3 += [f'đèn {l["t"]}: thiếu ảnh {i}' for i in l["img"] if not (ROOT / i).exists()]
# hướng dẫn từng bước (tools/build_guides.py): chữ của mọi bước/cảnh báo phải còn nguyên trong HDSD
import html as H
flat = lambda s: re.sub(r"[\W_]+", "", H.unescape(re.sub(r"<[^>]+>", "", s))).lower()
ALL = flat(" ".join(c["text"] for c in chunks.values()))
ng = 0
for g in json.load(open(ROOT / "data/guides.json", encoding="utf8")):
    for t in [s["h"] for s in g["steps"]] + [w[1] for s in g["steps"] for w in s.get("w", [])] + [x[1] for x in g["pre"] + g["post"]] + g["intro"] + g.get("need", []) + [l for s in g["steps"] for l in s.get("more", {}).get("li", [])]:
        ng += 1
        if flat(t) not in ALL: bad3.append(f'guide {g["id"]}: không còn nguyên văn trong HDSD: {t[:70]}')
    for f in set(re.findall(r"img/[\w/-]+\.webp", json.dumps(g))):
        if not (ROOT / f).exists(): bad3.append(f'guide {g["id"]}: thiếu ảnh {f}')
print(f"hướng dẫn từng bước: đã đối chiếu {ng} câu")
print(f'errk (lỗi cộng đồng): {len(bad3)} lỗi')
for b in bad3: print("  -", b)
sys.exit(1 if bad or bad2 or bad3 else 0)
