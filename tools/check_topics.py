"""Kiểm tra mọi chức năng trong topics.js đều trỏ tới nội dung có thật trong data/manual.json.
VinFast đổi mã mục (lv2) mỗi khi ra bản HDSD mới -> chạy SAU build_data.py, trước khi push.
(11/2026: bản 1.0.2 đổi toàn bộ mã 13322xx -> 13709xx, cả 33 chức năng bị trắng.)
Logic giống topicChunks() trong app.js: chunk có lv2 == ref.s, và nếu có ref.h thì path[0] phải nằm trong h.
Cần Node (đọc topics.js). Chạy: python tools/check_topics.py   (thoát mã 1 nếu có lỗi)"""
import json, shutil, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
chunks = json.load(open(ROOT / "data/manual.json", encoding="utf8"))
js = "global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(window.TOPIC_GROUPS))"
groups = json.loads(subprocess.run([shutil.which("node") or "node", "-e", js, str(ROOT / "topics.js")], capture_output=True, check=True).stdout.decode("utf8"))
heads = {}
for c in chunks:
    heads.setdefault(c["lv2"], set()).add((c["path"] or [""])[0])
topics = [t for g in groups for t in g["topics"]]
bad = []
for t in topics:
    for r in t["refs"]:
        if r["s"] not in heads:
            bad.append(f'{t["id"]}: không có mục s={r["s"]}')
        elif r.get("h"):
            miss = [x for x in r["h"] if x not in heads[r["s"]]]
            if miss: bad.append(f'{t["id"]}: s={r["s"]} thiếu tiêu đề {miss}')
print(f"{len(topics)} chức năng, {len(bad)} lỗi")
for b in bad: print("  -", b)
sys.exit(1 if bad else 0)
