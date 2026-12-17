"""Bảng đèn cảnh báo trong HDSD -> img/l/*.webp + data/lights.json (dùng offline, trang #/lights).
Tên đèn lấy nguyên văn HDSD; màu tính từ chính biểu tượng. Liên kết 'đọc thêm' trỏ theo TIÊU ĐỀ mục (id mục đổi mỗi bản HDSD).
HDSD không ghi cách xử lý từng đèn: KHÔNG tự thêm lời khuyên 'chạy tiếp/dừng ngay'.
Chạy SAU build_images.py: python tools/build_lights.py (thoát mã 1 nếu có đèn/mục không khớp)"""
import colorsys, io, json, re, sys, urllib.request
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
chunks = json.load(open(ROOT / "data/manual.json", encoding="utf8"))
# tên đèn (HDSD) -> (chủ đề trong topics.js hoặc None, tiêu đề mục HDSD hoặc None, cụm từ lỗi cộng đồng)
LINK = {
    "Đèn định vị": ("den", None, []), "Đèn chiếu gần": ("den", None, []), "Đèn chiếu xa": ("den", None, []),
    "Đèn báo rẽ/Đèn cảnh báo nguy hiểm": ("den", None, ["Mất một vế xi nhan"]),
    "Xe sẵn sàng vận hành": ("khoi-dong", None, ["Không hiện READY"]),
    "Hệ thống ABS bị lỗi": (None, "Hệ thống chống bó cứng phanh (ABS)", []),
    "Lỗi phanh đỗ xe": ("phanh-tay", None, ["vào số D mà vẫn hiện phanh tay"]),
    "ESC/TCS tắt": (None, "Hệ thống cân bằng điện tử (ESC)", []),
    "Chế độ công suất thấp": ("pin", None, ["hiện biểu tượng con rùa"]),
    "Cảnh báo an toàn": (None, None, []),
    "Đã kích hoạt phanh đỗ xe": ("phanh-tay", None, ["vào số D mà vẫn hiện phanh tay"]),
    "Lỗi hệ thống phanh": (None, None, []),
    "Lỗi hệ thống EV": (None, None, []),
    "Lỗi túi khí": ("tui-khi", None, ["Báo lỗi túi khí sau 'ảo'"]),
    "Nhắc nhở dây an toàn": ("day-dai", None, ["cảnh báo chưa cài dây an toàn hàng ghế sau"]),
    "Tự động giữ phanh đang hoạt động": ("phanh-tay", None, ["Auto Hold lỗi"]),
    "Nhắc nhở cửa chưa đóng": (None, None, []), "Nhắc nhở cửa hậu chưa đóng": (None, "Cửa hậu", []),
    "Lỗi hệ thống hỗ trợ xuống dốc": (None, "Hỗ trợ xuống dốc (HDC)", []),
    "Hệ thống hỗ trợ xuống dốc ở chế độ chờ": (None, "Hỗ trợ xuống dốc (HDC)", []),
    "Hệ thống hỗ trợ xuống dốc đang hoạt động": (None, "Hỗ trợ xuống dốc (HDC)", []),
}

def colour(im):
    """Màu chủ đạo của nét vẽ: red / amber / green / blue / white."""
    n = {}
    for r, g, b, a in (lambda q: (q.getpixel((x, y)) for x in range(64) for y in range(64)))(im.resize((64, 64))):
        if a < 128: continue
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if s < .35 or v < .35: continue
        h *= 360
        k = "red" if h < 18 or h > 335 else "amber" if h < 70 else "green" if h < 175 else "blue"
        n[k] = n.get(k, 0) + 1
    return max(n, key=n.get) if n else "white"

def main():
    tb = [c for c in chunks if c["path"][-1:] == ["Các biểu tượng đèn báo:"]]
    if len(tb) != 1: sys.exit("Không tìm thấy bảng đèn báo trong HDSD")
    out, bad = [], []
    (ROOT / "img/l").mkdir(parents=True, exist_ok=True)
    for tr in re.findall(r"<tr>.*?</tr>", tb[0]["html"], re.S):
        imgs = re.findall(r'src="([^"]+)"', tr)
        names = [re.sub(r"<[^>]+>|\s+", " ", p).strip() for p in re.findall(r"<p[^>]*>(.*?)</p>", tr, re.S)]
        names = [n for n in names if n]
        pairs = list(zip([[u] for u in imgs], names)) if len(imgs) == len(names) else [(imgs, names[0])] if len(names) == 1 else None
        if not pairs: bad.append(f"dòng không khớp hình/tên: {names}"); continue
        for us, name in pairs:
            files, col = [], None
            for u in us:
                f = "img/l/" + Path(u).stem + ".webp"
                im = Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=40).read())).convert("RGBA")
                col = col or colour(im)
                im.thumbnail((160, 160)); im.save(ROOT / f, "WEBP", quality=88); files.append(f)
            if name not in LINK: bad.append(f"đèn mới, chưa có liên kết: {name}")
            topic, head, errk = LINK.get(name, (None, None, []))
            d = {"t": name, "img": files, "c": col}
            if topic: d["topic"] = topic
            if head:
                hit = next((c for c in chunks if c["path"][:1] == [head]), None)
                if hit: d["sec"] = hit["id"]; d["sect"] = head
                else: bad.append(f"{name}: không có mục '{head}'")
            if errk: d["errk"] = errk
            out.append(d)
    json.dump(out, open(ROOT / "data/lights.json", "w", encoding="utf8"), ensure_ascii=False, indent=0)
    print(len(out), "đèn ->", "data/lights.json;", len(bad), "lỗi")
    for b in bad: print("  -", b)
    sys.exit(1 if bad else 0)
main()
