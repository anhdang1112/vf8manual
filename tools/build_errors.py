"""Lấy các tab lỗi của Google Sheet (bật chia sẻ bằng link) -> data/errors.json.
Từ 11/2026 sheet tách tab 'Danh sách lỗi' thành 'Lỗi thật' + 'Nghi ngờ là lỗi' (cột 'Phân loại' vẫn giữ), nên đọc cả hai.
Lưu ý: tên tab sai thì gviz KHÔNG báo lỗi mà trả về tab đầu tiên (Hướng dẫn) -> script dừng nếu thiếu cột bắt buộc.
Quyền riêng tư: bỏ cột 'Người báo' và 'Ghi chú' (có tên thành viên), và thay tên người trong các cột còn lại.
Chạy: python tools/build_errors.py [--csv file.csv ...]"""
import csv, io, json, re, sys, urllib.request, urllib.parse
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
SHEET_ID = "1mI0qI6eO1R7khzs5-hj9_UdFUf0aaOn9y4dIc62OyDw"
TABS = ["Lỗi thật", "Nghi ngờ là lỗi"]
URL = "https://docs.google.com/spreadsheets/d/%s/gviz/tq?tqx=out:csv&sheet=%s"
COLS = ["Ngày báo", "Nhóm lỗi", "Mô tả lỗi / triệu chứng", "Hoàn cảnh xảy ra", "Phiên bản phần mềm", "Cách xử lý tạm",
        "Cách fix triệt để", "Nơi fix", "Trạng thái", "Số người gặp", "Phân loại"]
NAME = re.compile(r"\b(?:[Bb]ác|[Aa]nh|[Cc]hị|[Bb]ạn|[Ee]m)\s+(?!sale\b|nhân\b|kỹ\b|thợ\b|tư\b)[A-ZĐ][\wÀ-ỹ]*(?:\s+[A-ZĐ][\wÀ-ỹ]*){0,3}")
REF = re.compile(r"\s*\([^)]*(?:trong nhóm|tin nhắn|xem ảnh)[^)]*\)")  # tham chiếu tới tin nhắn/ảnh trong nhóm Zalo

URLS = re.compile(r"\s*https?://\S+?(?=[;,)]?(?:\s|$))")  # link clip/bài viết cá nhân (TikTok, Facebook...) -> bỏ
REPORTERS = []  # tên trong cột 'Người báo' (điền trong main), xóa ở mọi chỗ trong các cột còn lại

def _cap_item(s):
    s = s.strip()
    if s in ("một chủ xe", "vài chủ xe"): return True
    return bool(s) and s[0].isupper() and len(s.split()) <= 4 and not re.search(r"\d", s)

def strip_name_lists(t):
    """'một chủ xe, Lại Năm, Duy xác nhận' / '(một chủ xe, Pham My)' -> 'vài chủ xe xác nhận'.
    Sheet từ 11/2026 hay ghi người xác nhận thành danh sách tên sau 'một chủ xe'."""
    def sub(m):
        items = m.group(1).split(",")[1:]
        keep = []
        for it in items:
            if not _cap_item(it): keep = items[items.index(it):]; break
        n = len(items) - len(keep)
        return ("vài chủ xe" if n else "một chủ xe") + ("," + ",".join(keep) if keep else "")
    t = re.sub(r"một chủ xe((?:,[^,;:().]+)+)", sub, t)
    # tên 1 chữ đứng cuối danh sách, ngay trước động từ: 'vài chủ xe, Du xác nhận' -> 'vài chủ xe xác nhận'
    return re.sub(r"(?:một|vài) chủ xe,\s*([^\s,;:()]+)(?=\s+[a-zđà-ỹ])",
                  lambda m: "vài chủ xe" if m.group(1)[0].isupper() else m.group(0), t)

def clean(t):
    t = REF.sub("", t.strip())
    t = URLS.sub("", t)
    t = NAME.sub("một chủ xe", t)
    t = strip_name_lists(t)
    for n in REPORTERS:
        t = re.sub(r"(?<!\w)%s(?!\w)" % re.escape(n), "một chủ xe", t)
    t = strip_name_lists(t)
    t = re.sub(r"\s*\((?:một|vài) chủ xe\)", "", t)
    t = re.sub(r"^một chủ xe(?: \([^)]*\))?:\s*", "", t)
    t = re.sub(r"^\s*;\s*", "", t)  # sheet nối thêm "; ..." vào ô đang trống
    return re.sub(r"[ \t]+\n", "\n", t)

def rows(raw, tab):
    """Đọc CSV của một tab. gviz có thể dồn dòng tiêu đề vào ô header đầu (vd 'LỖI THẬT (...) Ngày báo'),
    nên chuẩn hóa mỗi header về tên cột chuẩn mà nó kết thúc bằng."""
    rd = csv.reader(io.StringIO(raw))
    head = next(rd)
    head = [next((c for c in COLS + ["STT"] if h.strip().endswith(c)), h.strip()) for h in head]
    miss = [c for c in COLS if c not in head]
    if miss:
        sys.exit(f"Tab '{tab}' thiếu cột {miss} (sai tên tab hoặc sheet đổi cấu trúc) -> dừng, không ghi errors.json")
    return [dict(zip(head, r)) for r in rd]

def main():
    if "--csv" in sys.argv:
        srcs = [(f, open(f, encoding="utf8").read()) for f in sys.argv[sys.argv.index("--csv") + 1:]]
    else:
        srcs = [(t, urllib.request.urlopen(URL % (SHEET_ID, urllib.parse.quote(t)), timeout=60).read().decode("utf8")) for t in TABS]
    allrows = [r for tab, raw in srcs for r in rows(raw, tab)]
    # tên 2+ chữ trong 'Người báo' -> xóa ở mọi cột; tên 1 chữ (Du, Hà, Sơn...) dễ trùng từ thường nên chỉ xóa khi nằm trong danh sách sau 'một chủ xe'
    REPORTERS[:] = sorted({n.strip() for r in allrows for n in (r.get("Người báo") or "").split(",") if len(n.split()) >= 2}, key=len, reverse=True)
    out = []
    for r in allrows:
        if not (r.get("Mô tả lỗi / triệu chứng") or "").strip():
            continue
        try: n = int(r["Số người gặp"] or 0)
        except ValueError: n = 0
        out.append({
            "id": len(out) + 1,  # đánh số liên tục qua các tab (STT mỗi tab tự đánh lại từ 1)
            "date": r["Ngày báo"].strip(),
            "group": r["Nhóm lỗi"].strip() or "Khác",
            "desc": clean(r["Mô tả lỗi / triệu chứng"]),
            "ctx": clean(r["Hoàn cảnh xảy ra"]),
            "ver": r["Phiên bản phần mềm"].strip(),
            "tmp": clean(r["Cách xử lý tạm"]),
            "fix": clean(r["Cách fix triệt để"]),
            "where": r["Nơi fix"].strip(),
            "status": r["Trạng thái"].strip(),
            "n": n,
            "cat": r["Phân loại"].strip(),
        })
    (ROOT / "data/errors.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
    print(len(out), "lỗi ->", "data/errors.json")

main()
