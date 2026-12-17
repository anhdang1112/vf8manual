"use strict";
/* "Làm theo từng bước": #/guide (danh sách), #/guide/nhom-<g> (một nhóm), #/guide/<id>[/<n>] (n = 0 trước khi bắt đầu, 1..N các bước, N+1 xong).
   Dữ liệu data/guides.json do tools/build_guides.py tạo từ nguyên văn HDSD; hình lưu sẵn để dùng khi mất mạng.
   Đổi bước chỉ replaceState: nút Back của điện thoại thoát hẳn, tải lại trang vẫn ở đúng bước. */
let GUIDES = [];
const GG = [["sac", "plug", "Sạc xe"], ["lop", "tire", "Thủng lốp"], ["dien", "bolt", "Hết điện 12V"], ["keo", "tow", "Kéo xe"]];
const guideById = id => GUIDES.find(g => g.id === id);
const guideRow = g => `<a href="#/guide/${g.id}"><span class="ric">${ico(g.ic)}</span><span class="rtx"><b>${esc(g.t)}</b><small>${g.steps.length} bước${g.d ? " · " + esc(g.d) : ""}</small></span><span class="gch">›</span></a>`;

function guideListView(only) {
  const gs = GG.filter(x => !only || x[0] === only);
  app.innerHTML = `<a class="back" href="${only ? "#/help" : "#/"}">‹ ${only ? "Xe đang gặp sự cố" : "Trang chủ"}</a>
    <h1 class="ph">${only && gs[0] ? esc(gs[0][2]) : "Làm theo từng bước"}</h1>
    <p class="asd">Mỗi màn hình một bước, kèm hình và cảnh báo. Nội dung nguyên văn Hướng dẫn sử dụng VinFast.</p>
    ${only && only !== "sac" ? callBtn() : ""}
    ${gs.map(([k, ic, t]) => `<section class="tg">${only ? "" : `<h2>${ico(ic)} ${t}</h2>`}<div class="rows">${GUIDES.filter(g => g.g === k).map(guideRow).join("")}</div></section>`).join("")}
    ${only ? `<div class="actions"><a class="btn ghost" href="#/guide">Xem mọi hướng dẫn từng bước</a></div>` : ""}`;
  window.scrollTo(0, 0);
}

// Lối vào ở trang chủ đề (sạc, ắc quy, cứu hộ)
function guideLinks(topicId) {
  const gs = GUIDES.filter(g => g.topic === topicId);
  return gs.length ? `<section class="tg glinks"><h2>Làm theo từng bước</h2><div class="rows">${gs.map(guideRow).join("")}</div></section>` : "";
}

const GBOX = {Warning: ["w", "Cảnh báo"], Caution: ["c", "Thận trọng"], Note: ["n", "Lưu ý"], Detail: ["n", "Lưu ý"]};
// gộp các câu liền nhau cùng loại vào một khung
function gBoxes(list) {
  const out = [];
  (list || []).forEach(([k, t]) => { const l = out[out.length - 1]; if (l && l[0] === k) l[1].push(t); else out.push([k, [t]]); });
  return out.map(([k, ts]) => `<div class="gb ${GBOX[k][0]}"><b>${GBOX[k][1]}</b>${ts.length > 1 ? `<ul>${ts.map(t => `<li>${t}</li>`).join("")}</ul>` : `<p>${ts[0]}</p>`}</div>`).join("");
}
const gFig = (src, alt) => src ? `<div class="figs gfig"><img src="${src}" alt="${esc(alt)}" data-zoom="${src}"></div>` : "";

let GWAKE = null;
async function gWake(on) { // giữ màn hình sáng khi đang làm theo hướng dẫn
  try {
    if (on && !GWAKE && "wakeLock" in navigator && !document.hidden) { GWAKE = await navigator.wakeLock.request("screen"); GWAKE.addEventListener("release", () => { GWAKE = null; }); if (!document.body.classList.contains("gmode")) GWAKE.release(); }
    else if (!on && GWAKE) await GWAKE.release();
  } catch (e) { GWAKE = null; }
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && document.body.classList.contains("gmode")) gWake(true); });
function guideExit() { document.body.classList.remove("gmode"); gWake(false); }

function guideView(id, n) {
  const g = guideById(id);
  if (!g) return guideListView();
  const N = g.steps.length;
  n = Math.min(N + 1, Math.max(0, n || 0));
  document.body.classList.add("gmode");
  gWake(true);
  const s = g.steps[n - 1], c = CHUNKS[g.src];
  const body = n === 0 ? `<h1 tabindex="-1">${g.pre.length ? "Đọc trước khi bắt đầu" : "Trước khi bắt đầu"}</h1>
      ${g.intro.map(t => `<p class="gtext">${t}</p>`).join("")}
      ${gFig(g.img, "Cách kéo xe được phép và không được phép")}
      ${g.need ? `<div class="gb n"><b>Chỉ làm được khi</b><ul>${g.need.map(t => `<li>${t}</li>`).join("")}</ul></div>` : ""}
      ${gBoxes(g.pre)}
      <p class="note">Nguyên văn Hướng dẫn sử dụng VinFast. Không chắc chắn bước nào thì dừng lại và gọi VinFast.</p>`
    : n <= N ? `${s.p ? `<p class="gpart">${esc(s.p)}</p>` : ""}
      ${gFig(s.img, "Hình minh họa bước " + n)}
      <h1 class="gstep" tabindex="-1">${s.h}</h1>
      ${s.more ? `<details class="gmore"><summary>${esc(s.more.t)}</summary>${s.more.img.map(x => gFig(x, s.more.t)).join("")}<ol>${s.more.li.map(t => `<li>${t}</li>`).join("")}</ol></details>` : ""}
      ${gBoxes(s.w)}`
    : `<h1 tabindex="-1">Đã hết ${N} bước</h1>
      ${g.end.map(t => `<p class="gtext">${t}</p>`).join("")}
      ${gBoxes(g.post)}
      ${callBtn()}
      ${(g.see || []).length || g.errg ? `<h2>Xem thêm</h2><div class="rows">${(g.see || []).map(guideById).filter(Boolean).map(guideRow).join("")}${g.errg ? `<a href="#/errors/${encodeURIComponent(g.errg)}"><span class="ric">${ico("wrench")}</span><span class="rtx"><b>Lỗi chủ xe đã gặp</b><small>${esc(g.errg)}</small></span><span class="gch">›</span></a>` : ""}</div>` : ""}
      <div class="actions"><a class="btn ghost" href="#/section/${c.lv2}/${c.id}">Xem nguyên văn HDSD</a></div>`;
  app.innerHTML = `<div class="ghd"><button class="shx" id="gx" aria-label="Thoát hướng dẫn">${ico("close")}</button><div><b>${esc(g.t)}</b><small aria-live="polite">${n === 0 ? `${N} bước` : n <= N ? `Bước ${n}/${N}` : "Hoàn tất"}</small></div><a class="gcall" href="tel:${HOTLINE.tel}" aria-label="Gọi VinFast ${HOTLINE.show}">Gọi VinFast</a></div>
    <div class="gpg" role="progressbar" aria-label="Tiến độ" aria-valuemin="0" aria-valuemax="${N}" aria-valuenow="${Math.min(n, N)}"><i style="width:${Math.min(n, N) / N * 100}%"></i></div>
    <div class="gbody">${body}</div>
    <div class="gft"><button id="gp"${n === 0 ? " hidden" : ""}>Trước</button><button id="gn" class="pri">${n === 0 ? "Bắt đầu" : n < N ? "Tiếp theo" : n === N ? "Xong" : "Đóng"}</button></div>`;
  const go = k => { history.replaceState(null, "", `#/guide/${id}/${k}`); guideView(id, k); const h = app.querySelector("h1"); if (h) h.focus({preventScroll: true}); };
  const close = () => { if (history.length > 1) history.back(); else location.hash = "#/guide"; };
  $("#gx").onclick = close;
  $("#gp").onclick = () => go(n - 1);
  $("#gn").onclick = () => n > N ? close() : go(n + 1);
  let x0 = null, y0 = 0;
  const b = $(".gbody");
  b.addEventListener("touchstart", e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, {passive: true});
  b.addEventListener("touchend", e => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2) return;
    if (dx < 0 && n <= N) go(n + 1); else if (dx > 0 && n > 0) go(n - 1);
  }, {passive: true});
  window.scrollTo(0, 0);
}

// Câu hỏi nhắc tới việc có hướng dẫn từng bước -> lối tắt
const GQ = [[/ (kich binh|cau binh|het (binh|dien|ac quy)|ac quy) /, ["cau-binh"]], [/ (va lop|thung lop|xep lop|lop (thung|xep)|thay lop|lop du phong|kich xe) /, ["va-lop", "thay-lop"]],
  [/ (keo xe|moc keo|mat keo|xe keo) /, ["keo-che-do", "moc-truoc", "moc-sau"]], [/ (khong (rut|nha|thao) (duoc |ra |sung |tay )?|ket (sung|sac)|rut sung)/, ["rut-sac"]],
  [/ (khong sac|loi sac|sac khong (vao|duoc)) /, ["khong-vao"]], [/ (cach sac|sac xe|huong dan sac|sac pin) /, ["sac", "sac-di-dong"]]];
function guideHint(q) {
  const nq = " " + words(q).join(" ") + " ";
  const hit = GQ.find(([r]) => r.test(nq));
  const gs = hit ? hit[1].map(guideById).filter(Boolean) : [];
  return gs.length ? `<div class="ahint">${gs.map(g => `<a href="#/guide/${g.id}"><span>${ico(g.ic)}</span><span><b>Làm theo từng bước: ${esc(g.t)}</b><small>${g.steps.length} bước${g.d ? " · " + esc(g.d) : ""}</small></span><span class="gch">›</span></a>`).join("")}</div>` : "";
}
