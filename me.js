"use strict";
/* "Của tôi" (#/me): tiến độ, yêu thích, đã xem, câu hỏi gần đây, giao diện. Mọi thứ chỉ lưu trên máy. */
function meView() {
  const st = START_STEPS.filter(s => startDone()[s.id]).length;
  const row = (href, ic, t, n, tot) => `<a href="${href}"><span class="ric">${ico(ic)}</span><span class="rtx"><b>${esc(t)}</b><small>${n === tot ? "Đã xong" : `Đã xong ${n}/${tot}`}</small><i class="bar"><i style="width:${Math.round(n / tot * 100)}%"></i></i></span><span class="gch">›</span></a>`;
  const fav = Store.get("favs", []).filter(findTopic), rec = Store.get("recent", []).filter(id => findTopic(id) && !fav.includes(id)).slice(0, 6), q = Store.get("searches", []);
  const list = ids => `<div class="rows">${ids.map(id => { const t = findTopic(id); return `<a href="#/topic/${id}"><span class="ric">${ico(t.ic)}</span><span class="rtx"><b>${esc(t.t)}</b></span><span class="gch">›</span></a>`; }).join("")}</div>`;
  app.innerHTML = `<h1 class="ph">Của tôi</h1>
    <section class="tg"><h2>Tiến độ</h2><div class="rows">${row("#/start", "flag", "Mới lái xe", st, START_STEPS.length)}${CKL.sections.filter(s => !s.repeat).map(s => row("#/checklist/" + s.id, s.ic, s.t, ckCount(s), s.items.length)).join("")}</div></section>
    <section class="tg"><h2>Yêu thích</h2>${fav.length ? list(fav) : `<p class="asd">Bấm dấu ☆ ở một chức năng để lưu vào đây.</p>`}</section>
    ${rec.length ? `<section class="tg"><h2>Xem gần đây</h2>${list(rec)}</section>` : ""}
    ${q.length ? `<section class="tg"><h2>Đã hỏi gần đây</h2><div class="chips2">${q.map(x => `<a class="chip2" href="#/ask/${encodeURIComponent(x)}">${esc(x)}</a>`).join("")}<button class="chip2 clr" id="clrq">Xóa</button></div></section>` : ""}
    <section class="tg"><h2>Giao diện</h2><div class="seg3" role="group" aria-label="Giao diện">${[["auto", "Tự động"], ["light", "Sáng"], ["dark", "Tối"]].map(([v, l]) => `<button data-th="${v}" aria-pressed="${Store.get("theme", "auto") === v}">${l}</button>`).join("")}</div></section>
    <p class="note">Dữ liệu ở trang này chỉ lưu trên điện thoại của bạn.</p>`;
  app.querySelectorAll("[data-th]").forEach(b => b.onclick = () => { Store.set("theme", b.dataset.th); applyTheme(b.dataset.th); app.querySelectorAll("[data-th]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
  if ($("#clrq")) $("#clrq").onclick = () => { Store.set("searches", []); meView(); };
  window.scrollTo(0, 0);
}
