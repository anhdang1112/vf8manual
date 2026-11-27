"""Dấu vân tay ảnh (dHash 64 bit) cho các sơ đồ trong data/figs.json -> data/fighash.json.
app.js dùng để tránh chọn 2 ảnh đại diện trông giống nhau. Chạy SAU build_images.py."""
import json
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
figs = json.load(open(ROOT / "data/figs.json", encoding="utf8"))

def dhash(f):
    im = Image.open(ROOT / f.replace("img/", "img/t/")).convert("L").resize((9, 8), Image.LANCZOS)
    px = im.load()
    bits = "".join("1" if px[c, r] > px[c + 1, r] else "0" for r in range(8) for c in range(8))
    return "%016x" % int(bits, 2)

files = sorted({f for v in figs.values() for f in v})
out = {f: dhash(f) for f in files}
(ROOT / "data/fighash.json").write_text(json.dumps(out, separators=(",", ":")), encoding="utf8")
print(len(out), "ảnh -> data/fighash.json")
