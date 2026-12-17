"use strict";
/* "Xe đang gặp sự cố" (#/help) + "Đèn nào đang sáng?" (#/lights, cũng là chủ đề den-canh-bao) + nút gọi tổng đài.
   data/lights.json do tools/build_lights.py tạo từ bảng đèn báo trong HDSD; ảnh nằm trong app nên dùng được khi mất mạng.
   HDSD chỉ ghi TÊN đèn: không tự thêm lời khuyên chạy tiếp hay dừng xe. */
let LIGHTS = [];
const HOTLINE = {tel: "1900232389", show: "1900 23 23 89"}; // HDSD > Liên hệ > Chăm sóc Khách hàng
const CALL_TOPICS = new Set(["lien-he", "cuu-ho", "ac-quy", "ngap-nuoc"]);
const callBtn = () => `<a class="callbtn" href="tel:${HOTLINE.tel}"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg></span><span><b>Gọi VinFast ${HOTLINE.show}</b><small>Chăm sóc khách hàng, 24 giờ mỗi ngày</small></span></a>`;

const LC = [["", "Tất cả"], ["red", "Đỏ"], ["amber", "Vàng"], ["green", "Xanh lá"], ["blue", "Xanh dương"]];
const LO = ["red", "amber", "green", "blue", "white"]; // đỏ, vàng lên trước
const lightImg = l => l.img.map(s => `<img src="${s}" alt="" width="46" height="46">`).join("");
const isFault = l => /lỗi|cảnh báo an toàn|công suất thấp/i.test(l.t);

function lightsView() {
  const t = findTopic("den-canh-bao");
  let col = "";
  app.innerHTML = `<a class="back" href="#/help">‹ Xe đang gặp sự cố</a>
    <div class="lhead"><h1>Đèn nào đang sáng?</h1><button class="fav flat" data-fav="${t.id}" aria-label="Lưu yêu thích" aria-pressed="false">☆</button></div>
    <p class="asd">Chạm vào biểu tượng giống trên màn hình lái.</p>
    <div class="lcol" role="group" aria-label="Lọc theo màu đèn">${LC.map(([k, n]) => `<button class="fchip lc-${k || "all"}" data-lc="${k}" aria-pressed="${!k}">${n}</button>`).join("")}</div>
    <div class="lgrid">${LIGHTS.map((l, i) => [l, i]).sort((a, b) => LO.indexOf(a[0].c) - LO.indexOf(b[0].c) || a[1] - b[1]).map(([l, i]) => `<button class="lt" data-lt="${i}" data-c="${l.c}"><span class="lic">${lightImg(l)}</span><span>${esc(l.t)}</span></button>`).join("")}</div>
    <p class="note">Biểu tượng và tên đèn lấy từ Hướng dẫn sử dụng chính hãng (${LIGHTS.length} loại). Đèn trên xe không có ở đây: chạm vào thông báo bật lên trên màn hình lái, hoặc gọi VinFast.</p>
    ${callBtn()}
    <div class="actions"><a class="btn ghost" href="#/section/${lightsChunk().lv2}/${lightsChunk().id}">Xem nguyên văn HDSD</a></div>`;
  app.querySelectorAll("[data-lc]").forEach(b => b.onclick = () => {
    col = b.dataset.lc;
    app.querySelectorAll("[data-lc]").forEach(x => x.setAttribute("aria-pressed", x === b));
    app.querySelectorAll(".lt").forEach(x => x.hidden = !!col && x.dataset.c !== col);
  });
  app.querySelectorAll("[data-lt]").forEach(b => b.onclick = () => lightSheet(LIGHTS[+b.dataset.lt], b));
  topicDecorate(t);
  window.scrollTo(0, 0);
}
const lightsChunk = () => CHUNKS.find(c => c.path[0] === "Đèn cảnh báo và Đèn báo") || CHUNKS[0];

function sheetClose() {
  const s = document.getElementById("sheet");
  if (!s) return;
  s.remove(); document.body.classList.remove("nosc");
  if (sheetClose.from && sheetClose.from.isConnected) sheetClose.from.focus({preventScroll: true});
}
function lightSheet(l, from) {
  sheetClose();
  const t = l.topic && findTopic(l.topic), sec = l.sec != null && CHUNKS[l.sec];
  const errs = (l.errk || []).map(k => ERRS.find(e => e.desc.includes(k))).filter(Boolean);
  const el = document.createElement("div");
  el.id = "sheet";
  el.innerHTML = `<div class="shback"></div><section class="shbox" role="dialog" aria-modal="true" aria-labelledby="sht">
    <div class="shtop"><span class="lic big">${lightImg(l)}</span><h2 id="sht">${esc(l.t)}</h2><button class="shx" aria-label="Đóng">${ico("close")}</button></div>
    <p>Chạm vào thông báo bật lên trên màn hình lái để xem chi tiết và hành động xe khuyến nghị.</p>
    <p class="note">HDSD chỉ ghi tên đèn này, không ghi cách xử lý riêng.</p>
    ${isFault(l) ? callBtn() : ""}
    ${t ? `<a class="shlink" href="#/topic/${t.id}"><span>${ico(t.ic)}</span><b>Đọc mục: ${esc(t.t)}</b><span class="gch">›</span></a>` : ""}
    ${sec ? `<a class="shlink" href="#/section/${sec.lv2}/${sec.id}"><span>${ico("book")}</span><b>Đọc mục: ${esc(l.sect)}</b><span class="gch">›</span></a>` : ""}
    ${errs.length ? `<h3>Chủ xe đã gặp</h3>${errs.map(e => errCard(e)).join("")}<p class="note">Thông tin cộng đồng, không phải chính hãng VinFast.</p>` : ""}
  </section>`;
  document.body.appendChild(el);
  document.body.classList.add("nosc");
  sheetClose.from = from;
  el.querySelector(".shback").onclick = sheetClose;
  el.querySelector(".shx").onclick = sheetClose;
  el.querySelector(".shx").focus({preventScroll: true});
}
document.addEventListener("keydown", e => {
  const s = document.getElementById("sheet");
  if (!s) return;
  if (e.key === "Escape") return sheetClose();
  if (e.key !== "Tab") return; // giữ tiêu điểm trong bảng
  const f = [...s.querySelectorAll("a,button,summary")], a = f[0], z = f[f.length - 1];
  if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
  else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
});
window.addEventListener("hashchange", sheetClose);

/* ---------- Xe đang gặp sự cố ---------- */
const HELP = [
  {ic: "telltale", t: "Có đèn lạ sáng trên màn hình lái", d: "Tra theo biểu tượng và màu", href: "#/lights"},
  {ic: "bolt", t: "Xe không lên điện, hết ắc quy 12V", d: "Kích bình từng bước", href: "#/guide/cau-binh"},
  {ic: "tire", t: "Thủng lốp", d: "Vá hoặc thay lốp từng bước", href: "#/guide/nhom-lop"},
  {ic: "tow", t: "Cần kéo xe", d: "Cách kéo được phép, lắp mắt kéo", href: "#/guide/nhom-keo"},
  {ic: "help", t: "Va chạm, cần gọi khẩn cấp từ xe", d: "Nút SOS trên xe (nếu có)", href: "#/topic/lien-he"},
  {ic: "waves", t: "Gặp đường ngập nước", d: "Lưu ý trước khi đi qua", href: "#/topic/ngap-nuoc"},
  {ic: "plug", t: "Sạc không vào, tay cầm sạc bị kẹt", d: "Xử lý từng bước", href: "#/guide/nhom-sac"},
  {ic: "key", t: "Không nhận chìa, cửa hoặc app trục trặc", d: "Lỗi chủ xe đã gặp", g: "Khóa / Chìa khóa / App"},
  {ic: "screen", t: "Màn hình đơ, mất tiếng", d: "Lỗi chủ xe đã gặp", g: "Màn hình / Giải trí"}
];
function helpView() {
  app.innerHTML = `<a class="back" href="#/">‹ Trang chủ</a>
    <h1 class="ph">Xe đang gặp sự cố</h1>
    <p class="asd">Dừng xe ở nơi an toàn trước, rồi chọn tình huống bên dưới.</p>
    ${callBtn()}
    <div class="rows">${HELP.map(h => `<a href="${h.g ? "#/errors/" + encodeURIComponent(h.g) : h.href}"><span class="ric">${ico(h.ic)}</span><span class="rtx"><b>${h.t}</b><small>${h.d}</small></span><span class="gch">›</span></a>`).join("")}
      <a href="#/errors"><span class="ric">${ico("wrench")}</span><span class="rtx"><b>Lỗi khác</b><small>Tìm trong ${ERRS.length} lỗi chủ xe đã báo</small></span><span class="gch">›</span></a></div>`;
  window.scrollTo(0, 0);
}

// Câu hỏi nhắc tới đèn báo -> lối tắt sang trang tra theo biểu tượng
function lightHint(q) {
  if (!LIGHTS.length || !/ (den (canh bao|bao|tren|la|taplo)|taplo|bieu tuong) /.test(" " + words(q).join(" ") + " ")) return "";
  return `<div class="ahint"><a href="#/lights"><span>${ico("telltale")}</span><span><b>Tra đèn theo biểu tượng</b><small>Chạm vào hình giống đèn đang sáng trên xe</small></span><span class="gch">›</span></a></div>`;
}
