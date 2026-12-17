"""Soát icon và bản đồ 'Chạm vào xe': mọi tên icon đang dùng có trong icons.js; mọi điểm chạm trỏ tới chủ đề / mục HDSD / hướng dẫn có thật.
Chạy: python tools/check_icons.py (thoát mã 1 nếu có lỗi)"""
import json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
R = lambda p: (ROOT / p).read_text(encoding="utf8")
J = lambda p: json.loads(R(p))
have = set(re.findall(r'^  (\w+): "', R("icons.js"), re.M))
bad, used = [], set()
for f in ROOT.glob("*.js"):
    t = f.read_text(encoding="utf8")
    for n in re.findall(r'ico\("(\w+)"', t) + re.findall(r'\bic: "([^"]*)"', t):
        used.add(n)
        if n and f.name != "icons.js" and n not in have: bad.append(f"{f.name}: icon '{n}' không có")
def walk(o, f):
    if isinstance(o, dict):
        if "ic" in o and o["ic"] not in have: bad.append(f"{f}: icon '{o['ic']}' không có")
        for v in o.values(): walk(v, f)
    elif isinstance(o, list):
        for v in o: walk(v, f)
for f in ("data/adas.json", "data/checklist.json", "data/guides.json", "data/carmap.json"): walk(J(f), f)
heads = {c["path"][0] for c in J("data/manual.json") if c["path"]}
topics = set(re.findall(r'\{id: "([\w-]+)", ic:', R("topics.js")))
np = 0
for v in J("data/carmap.json"):
    if not (ROOT / v["img"]).exists(): bad.append(f"carmap: thiếu {v['img']}")
    for p in v["pins"]:
        np += 1
        if "topic" in p and p["topic"] not in topics: bad.append(f"carmap {p['t']}: không có chủ đề {p['topic']}")
        if "h" in p and p["h"] not in heads: bad.append(f"carmap {p['t']}: HDSD không có mục '{p['h']}'")
print(f"{len(have)} icon, {np} điểm chạm, {len(bad)} lỗi")
for b in bad: print("  -", b)
sys.exit(1 if bad else 0)
