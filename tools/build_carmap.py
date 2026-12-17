"""Hình cho trang 'Chạm vào xe' (#/car): img/map/{front,rear,inside}.webp.
front/rear: hình trong HDSD, xóa số chú thích và cắt gọn. inside: ảnh nội thất tools/assets/interior.png (thay ảnh khác cùng góc thì sửa tọa độ trong data/carmap.json).
Chạy: python tools/build_carmap.py"""
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
(ROOT / "img/map").mkdir(parents=True, exist_ok=True)

def wipe(im, x0, y0, x1, y1):
    """Xóa vùng [x0,x1) bằng cách nối màu hai mép theo chiều ngang."""
    px = im.load()
    for y in range(y0, y1):
        a, b = px[x0 - 1, y], px[x1, y]
        for x in range(x0, x1):
            t = (x - x0 + 1) / (x1 - x0 + 1)
            px[x, y] = tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))

def disc(im, box, p, q):
    """Xóa vòng số nằm vắt qua mép dưới thân xe: trên đường p-q lấy màu thân xe ngay phía trên, dưới là nền trắng."""
    px = im.load(); x0, y0, x1, y1 = box
    for x in range(x0, x1):
        edge = p[1] + (x - p[0]) * (q[1] - p[1]) / (q[0] - p[0])
        top = px[x, y0 - 7]
        for y in range(y0, y1):
            k = min(1, max(0, y - edge + .5))
            px[x, y] = tuple(round(top[i] * (1 - k) + 255 * k) for i in range(3))

im = Image.open(ROOT / "img/item2407_11075.webp").convert("L").convert("RGB")
for x0, y0, x1, y1 in ((288, 312, 300, 392), (359, 316, 371, 392), (520, 188, 531, 262)): wipe(im, x0, y0, x1, y1)
disc(im, (270, 386, 318, 435), (275, 396), (318, 404))
disc(im, (341, 386, 389, 435), (342, 409), (389, 405))
disc(im, (501, 257, 551, 305), (515, 302), (549, 272.5))
im.crop((130, 10, 675, 435)).save(ROOT / "img/map/front.webp", "WEBP", quality=84)
im = Image.open(ROOT / "img/item6058_35438.webp").convert("RGB")  # bình xanh cạnh bánh sau là bình vá lốp, đúng điểm chạm "Thủng lốp"
im.crop((0, 15, 820, 440)).save(ROOT / "img/map/rear.webp", "WEBP", quality=84)
im = Image.open(ROOT / "tools/assets/interior.png").convert("RGB"); print("inside", im.size)
im.save(ROOT / "img/map/inside.webp", "WEBP", quality=84)
