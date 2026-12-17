"""Quy trình trong HDSD -> data/guides.json + img/g/*.webp cho màn 'Làm theo từng bước' (#/guide/<id>, dùng offline).
Chữ của từng bước, cảnh báo, lưu ý giữ NGUYÊN VĂN HDSD (chỉ bỏ định dạng). Ở đây chỉ khai báo: lấy danh sách nào, hình nào và câu cảnh báo nào đi với bước nào.
Mọi tiêu đề / hình / câu không còn trong HDSD đều bị báo lỗi (thoát mã 1). Số bước ('n') khai báo cứng để phát hiện HDSD thêm/bớt bước -> phải soát lại hình và cảnh báo.
Chạy SAU build_images.py: python tools/build_guides.py"""
import html as H, io, json, re, sys, urllib.request
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
chunks = json.load(open(ROOT / "data/manual.json", encoding="utf8"))
bad = []
SAC, SUA, KHOI, KEO = "Hướng dẫn sạc", "Kích xe và Sửa chữa lốp", "Khởi động bằng nguồn hỗ trợ", "Kéo xe (EV)"
DP = "Thay thế lốp dự phòng (nếu được trang bị)"
KEO_PRE = dict(
    pre_text=[((KEO,), "Nếu xe bị hỏng và cần kéo"), ((KEO, "Phương pháp kéo xe được phê duyệt"), "Khuyến nghị sử dụng xe tải sàn phẳng"),
              ((KEO, "Chuẩn bị xe để kéo"), "Trước khi kéo xe, đảm bảo nhả phanh tay")],
    pre_box=[(KEO,), (KEO, "Chuẩn bị xe để kéo")], pre_img="item6114_16623", topic="cuu-ho", g="keo")
GUIDES = [
    dict(id="sac", g="sac", ic="plug", t="Sạc xe", topic="sac", n=13,
         parts=[("", (SAC, "Để sạc xe, hãy thực hiện theo quy trình dưới đây và hướng dẫn của thiết bị sạc:"), "ol", 0, None)],
         img={5: "item4961_14332", 6: "item4933_14234", 13: "item4961_14471"},
         pre_box=[("Thiết bị sạc", "Cảnh báo an toàn quan trọng liên quan đến sạc")],
         warn={6: [((SAC, "Để cắm tay cầm sạc"), "Đảm bảo không có nước, bụi")],
               9: [((SAC, "Để cắm tay cầm sạc"), "Dừng sạc ngay lập tức nếu phát hiện")],
               11: [((SAC, "Trạng thái sạc xe", "Để dừng sạc từ Màn hình thông tin giải trí:"), "Trong quá trình sạc, xe sẽ tự động khóa tay cầm sạc")],
               12: [((SAC, "Trạng thái sạc xe", "Để dừng sạc từ Màn hình thông tin giải trí:"), "Cầm tay cầm sạc chứ không cầm cáp")]},
         errg="Pin / Sạc", see=["khong-vao", "rut-sac"]),
    dict(id="sac-di-dong", g="sac", ic="home", t="Dùng bộ sạc di động", d="Nếu xe được trang bị", topic="sac", n=7,
         parts=[("", ("Thiết bị sạc", "Bộ sạc di động (Nếu được trang bị)", "Để sử dụng bộ sạc di động:"), "ol", 0, None)],
         img={3: "item4961_14332", 4: "item4933_14234"}, errg="Pin / Sạc", see=["khong-vao", "rut-sac"]),
    dict(id="khong-vao", g="sac", ic="ban", t="Cắm sạc nhưng xe không sạc", topic="sac", n=9,
         parts=[("", (SAC, "Lỗi sạc", "Lỗi xác thực sạc"), "ul", 2, None)],
         img={1: "item4933_14234", 2: "item4961_14471", 7: "item4961_14332", 8: "item4933_14234"},
         pre_text=[((SAC, "Lỗi sạc", "Lỗi xác thực sạc"), "Nếu xảy ra lỗi xác thực"), ((SAC, "Lỗi sạc", "Lỗi xác thực sạc"), "Nếu quá trình sạc không bắt đầu")],
         post_text=[((SAC, "Lỗi sạc", "Lỗi xác thực sạc"), "Nếu sự cố vẫn tiếp diễn, hãy liên hệ")], errg="Pin / Sạc", see=["rut-sac"]),
    dict(id="rut-sac", g="sac", ic="unlock", t="Tay cầm sạc không nhả ra", topic="sac", n=7,
         parts=[("", (SAC, "Trạng thái sạc xe", "Nhả tay cầm sạc thủ công:"), "ol", 0, None)],
         img={5: "item4961_14447", 6: "item4961_14447"}, more={4: "Để mở nắp ca-pô"},
         pre_text=[((SAC, "Trạng thái sạc xe", "Nhả tay cầm sạc thủ công:"), "Tay cầm sạc được tự động khóa")],
         warn={6: [((SAC, "Trạng thái sạc xe", "Nhả tay cầm sạc thủ công:"), "Để đảm bảo an toàn khi ngắt kết nối sạc")]}, errg="Pin / Sạc"),
    dict(id="va-lop", g="lop", ic="bottle", t="Vá lốp bằng bình dung dịch", d="Nếu xe được trang bị", topic="cuu-ho", n=7,
         parts=[("Trước khi thực hiện", (SUA, "Bình dung dịch sửa chữa lốp (nếu được trang bị)"), "ul", 0, 2),
                ("Thực hiện vá lốp", (SUA, "Bình dung dịch sửa chữa lốp (nếu được trang bị)"), "ol", 0, None)],
         img={5: "item6058_35438", 6: "item6058_35438", 7: "item6058_35438"},
         pre_text=[((SUA, "Bình dung dịch sửa chữa lốp (nếu được trang bị)"), "Khi nhiệt độ môi trường")],
         warn={3: [((SUA, "Bình dung dịch sửa chữa lốp (nếu được trang bị)"), "Sản phẩm này được sử dụng để sửa chữa các vết thủng")],
               6: [((SUA, "Bình dung dịch sửa chữa lốp (nếu được trang bị)"), "Nếu dung dịch tiếp xúc với mắt")]},
         post_text=[((SUA, "Bình dung dịch sửa chữa lốp (nếu được trang bị)"), p) for p in ("Ngay sau khi bơm dung dịch", "Hãy đưa xe đến cơ sở", "Nếu lốp tiếp tục bị mất áp suất", "Nếu lốp bị mất áp suất bất kỳ")],
         errg="Lốp / Mâm", see=["thay-lop"]),
    dict(id="thay-lop", g="lop", ic="tire", t="Thay lốp dự phòng", d="Nếu xe được trang bị", topic="cuu-ho", n=18,
         parts=[("Trước khi thay", (SUA, DP), "ul", 0, None), ("Lấy lốp dự phòng", (SUA, DP, "Để tháo lốp dự phòng:"), "ol", 0, None),
                ("Thay lốp", (SUA, DP, "Để lắp lốp dự phòng:"), "ol", 0, None)],
         img={3: "item6058_16357", 4: "item6058_16373", 5: "item6058_16385", 8: "item6058_16410", 9: "item6058_16426", 10: "item6058_16437", 15: "item6058_16467", 16: "item6058_16484"},
         warn={9: [((SUA, DP, "Để lắp lốp dự phòng:"), "Chỉ đặt kích xe tại các điểm nâng")],
               10: [((SUA, DP, "Để lắp lốp dự phòng:"), "Không nâng xe bằng kích khi tất cả hành khách"), ((SUA, DP, "Để lắp lốp dự phòng:"), "Luôn nâng xe bằng kích trên bề mặt")],
               11: [((SUA, DP, "Để lắp lốp dự phòng:"), "Không làm việc dưới xe đang được nâng"), ((SUA, DP, "Để lắp lốp dự phòng:"), "Không chạm vào đĩa phanh")],
               12: [((SUA, DP, "Để lắp lốp dự phòng:"), "Không chạm vào đĩa phanh")]},
         pre_box=[(SUA, DP, "Để lắp lốp dự phòng:")],
         post_box=[((SUA, DP, "Để tháo lốp dự phòng:"), p) for p in ("Khi lái xe với lốp dự phòng", "Lốp dự phòng không được thiết kế", "Lốp dự phòng được trang bị trên xe CHỈ", "Không lái xe vượt quá tốc độ tối đa")],
         errg="Lốp / Mâm", see=["va-lop"]),
    dict(id="cau-binh", g="dien", ic="bolt", t="Kích bình ắc quy 12V", topic="ac-quy", n=13,
         parts=[("Nối dây câu bình", (KHOI, "Nếu xe không có nguồn điện 12 V, hãy thực hiện như sau:"), "ol", 0, None),
                ("Ngắt dây câu bình", (KHOI, "Quy trình ngắt kết nối dây câu bình:"), "ol", 0, None)],
         img={3: "item6086_16514"}, more={2: "Để mở nắp ca-pô"},
         pre_text=[((KHOI,), "Nếu ắc quy 12 V bị cạn điện")], pre_box=[(KHOI,)],
         warn={1: [((KHOI,), "Đảm bảo xe không được kết nối với bộ sạc điện áp cao")],
               **{k: [((KHOI,), "Không để các dây câu bình tiếp xúc với nhau")] for k in (5, 6, 7, 8, 10, 11, 12, 13)}}),
    dict(id="keo-che-do", ic="tow", t="Bật Chế độ Kéo xe", d="Nếu xe có chế độ này", n=3,
         parts=[("", (KEO, "Chế độ Kéo xe (nếu có)", "Để kích hoạt Chế độ Kéo xe:"), "ol", 0, None)],
         pre_list=(KEO, "Chế độ Kéo xe (nếu có)"), post_list=("Để tắt Chế độ Kéo xe thủ công", (KEO, "Chế độ Kéo xe (nếu có)", "Để tắt Chế độ Kéo xe thủ công:")),
         see=["moc-truoc", "moc-sau"], **KEO_PRE),
    dict(id="moc-truoc", ic="hook", t="Lắp mắt kéo phía trước", n=4,
         parts=[("", (KEO, "Sử dụng Mắt kéo/Móc kéo:", "Cách lắp mắt kéo phía trước:"), "ol", 0, None)],
         img={k: "item6114_16558" for k in (1, 2, 3, 4)}, see=["keo-che-do", "moc-sau"],
         **{**KEO_PRE, "pre_text": KEO_PRE["pre_text"] + [((KEO, "Sử dụng Mắt kéo/Móc kéo:"), "Mở cửa hậu và nâng tấm che")]}),
    dict(id="moc-sau", ic="hook", t="Lắp mắt kéo phía sau", n=4,
         parts=[("", (KEO, "Sử dụng Mắt kéo/Móc kéo:", "Cách lắp mắt kéo phía sau:"), "ol", 0, None)],
         img={k: "item6114_16589" for k in (1, 2, 3, 4)}, see=["keo-che-do", "moc-truoc"],
         warn={3: [((KEO, "Sử dụng Mắt kéo/Móc kéo:", "Cách lắp mắt kéo phía sau:"), "Đảm bảo mắt kéo được cố định đúng cách")]},
         **{**KEO_PRE, "pre_text": KEO_PRE["pre_text"] + [((KEO, "Sử dụng Mắt kéo/Móc kéo:"), "Mở cửa hậu và nâng tấm che")]}),
]
# hai bước cuối của phần lắp mắt kéo là tháo ra sau khi kéo xong: chỉ thêm nhãn, không đổi chữ
TAG = {("moc-truoc", 4): "Sau khi kéo xong", ("moc-sau", 4): "Sau khi kéo xong"}

def chunk(path):
    hit = [c for c in chunks if tuple(c["path"]) == tuple(path)]
    if len(hit) != 1: bad.append(f"mục {' > '.join(path)}: khớp {len(hit)}"); return None
    return hit[0]

def icon(url):
    """Số chú thích / biểu tượng nhỏ giữa câu: lưu vào app để dùng khi mất mạng."""
    stem = Path(url.split("?")[0]).stem; f = f"img/g/{stem}.webp"
    if not (ROOT / f).exists():
        (ROOT / "img/g").mkdir(parents=True, exist_ok=True)
        im = Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=40).read())).convert("RGBA")
        im.thumbnail((96, 96)); im.save(ROOT / f, "WEBP", quality=88)
    return f

def txt(h):
    """html HDSD -> chữ thuần đã escape + <img class=gi> cho biểu tượng giữa câu."""
    imgs = []
    h = re.sub(r'<img[^>]*src="([^"]+)"[^>]*>', lambda m: imgs.append(icon(m[1])) or f"\x00{len(imgs) - 1}\x00", h)
    s = H.escape(re.sub(r"\s+", " ", H.unescape(re.sub(r"<[^>]+>", " ", h))).strip(), quote=False)
    s = re.sub(r"\s+([.,;:)”])", r"\1", s).replace("“ ", "“")
    s = re.sub("(\x00)(?=[^\\W\\d])", r"\1 ", re.sub("(?<=[^\\W\\d])(?=\x00\\d)", " ", s))
    return re.sub("\x00(\\d+)\x00", lambda m: f'<img class="gi" src="{imgs[int(m[1])]}" alt="">', s)

def boxes(c):
    """[(loại, [câu...])] từ các khung CẢNH BÁO / THẬN TRỌNG / LƯU Ý."""
    out = []
    for kind, body in re.findall(r'<p class="(Warning|Caution|Note)"[^>]*>(.*?)</p>', c["html"], re.S):
        body = re.sub(r'<span class="[A-Z]+-HEADING">.*?</span>', "", body, count=1, flags=re.S)
        body = re.sub(r"<img[^>]*>", "", body)
        lines = [txt(x) for x in re.split(r"<br\s*/?>", body)]
        lines = [x for x in lines if x and x not in ("CẢNH BÁO", "THẬN TRỌNG", "LƯU Ý", "CHÚ Ý")]
        if lines: out.append((kind, lines))
    return out

def sentence(path, start, kinds=None):
    c = chunk(path)
    if not c: return None
    pool = [(k, l) for k, ls in boxes(c) for l in ls] + [("Detail", txt(d)) for d in re.findall(r'<p class="Detail"[^>]*>(.*?)</p>', c["html"], re.S)]
    hit = [x for x in pool if x[1].startswith(start)]
    if len(hit) != 1: bad.append(f"câu '{start}…' trong {path[-1]}: khớp {len(hit)}"); return None
    return hit[0]

def items(path, tag, a, b):
    c = chunk(path)
    if not c: return []
    li = [x for l in re.findall(rf"<{tag}\b[^>]*>(.*?)</{tag}>", c["html"], re.S) for x in re.findall(r"<li>(.*?)</li>", l, re.S)]
    return [txt(x) for x in li][a:b]

def fig(stem):
    f = f"img/{stem}.webp"
    if not (ROOT / f).exists() or not any(f in c["html"] for c in chunks): bad.append(f"hình {stem} không còn trong HDSD")
    return f

out = []
for g in GUIDES:
    steps, used = [], []
    for title, path, tag, a, b in g["parts"]:
        c = chunk(path); used.append(path)
        for s in items(path, tag, a, b): steps.append({"h": s, **({"p": title} if title else {})})
    if len(steps) != g["n"]: bad.append(f'{g["id"]}: {len(steps)} bước, khai báo {g["n"]} -> HDSD đổi, soát lại hình/cảnh báo'); 
    for k, s in g.get("img", {}).items():
        if k <= len(steps): steps[k - 1]["img"] = fig(s)
    for k, ws in g.get("warn", {}).items():
        got = [sentence(*w) for w in ws]
        if k <= len(steps): steps[k - 1]["w"] = [list(x) for x in got if x]
    for k, head in g.get("more", {}).items():
        hit = [c for c in chunks if c["path"] and c["path"][-1].strip().rstrip(":") == head]
        if not hit: bad.append(f"mục đọc thêm '{head}' không có")
        elif k <= len(steps): steps[k - 1]["more"] = {"t": head, "li": items(hit[0]["path"], "ol", 0, None) or items(hit[0]["path"], "ul", 0, None), "img": re.findall(r'src="(img/\w+\.webp)"', hit[0]["html"])}
    for (gid, k), tg in TAG.items():
        if gid == g["id"] and k <= len(steps): steps[k - 1]["p"] = tg
    # trước khi bắt đầu: MỌI khung cảnh báo/thận trọng của các mục dùng tới; lưu ý để cuối
    pre, post, seen = [], [], set()
    for p in list(dict.fromkeys(g.get("pre_box", []) + used)):
        c = chunk(p)
        for kind, ls in boxes(c) if c else []:
            for l in ls:
                if l in seen: continue
                seen.add(l); (post if kind == "Note" else pre).append([kind, l])
    sent = lambda key: [list(x) for x in (sentence(*w) for w in g.get(key, [])) if x]
    o = {"id": g["id"], "g": g["g"], "ic": g["ic"], "t": g["t"], "topic": g["topic"], "src": chunk(used[0])["id"], "steps": steps,
         "intro": [x[1] for x in sent("pre_text")], "pre": pre, "end": [x[1] for x in sent("post_text")] , "post": sent("post_box") + post}
    if g.get("d"): o["d"] = g["d"]
    if g.get("pre_img"): o["img"] = fig(g["pre_img"])
    if g.get("pre_list"): o["need"] = items(g["pre_list"], "ul", 0, None)
    if g.get("post_list"): o["end"] += [g["post_list"][0] + ": " + x for x in items(g["post_list"][1], "ul", 0, None)]
    for k in ("errg", "see"):
        if g.get(k): o[k] = g[k]
    post_seen = {x[1] for x in o["post"][:len(g.get("post_box", []))]}
    o["post"] = o["post"][:len(g.get("post_box", []))] + [x for x in o["post"][len(g.get("post_box", [])):] if x[1] not in post_seen]
    out.append(o)
ids = {o["id"] for o in out}
bad += [f'{o["id"]}: liên kết sai {x}' for o in out for x in o.get("see", []) if x not in ids]
keep = {Path(x).name for x in re.findall(r"img/g/[\w-]+\.webp", json.dumps(out))}
for f in (ROOT / "img/g").glob("*.webp"):
    if f.name not in keep: f.unlink()
json.dump(out, open(ROOT / "data/guides.json", "w", encoding="utf8"), ensure_ascii=False, indent=0)
print(len(out), "quy trình,", sum(len(o["steps"]) for o in out), "bước,", len(keep), "biểu tượng;", len(bad), "lỗi")
for b in bad: print("  -", b)
sys.exit(1 if bad else 0)
