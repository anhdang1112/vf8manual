"use strict";
/* "Chạm vào xe" (#/car, #/car/<front|rear|inside>): chấm trên hình dẫn tới chủ đề, mục HDSD hoặc hướng dẫn.
   data/carmap.json: x, y = % trên hình; 'h' = tiêu đề mục HDSD (không ghi mã mục vì mã đổi mỗi bản HDSD). Hình do tools/build_carmap.py tạo. */
let CARMAP = [];
function pinHref(p) {
  if (p.href) return p.href;
  if (p.topic) return "#/topic/" + p.topic;
  const c = CHUNKS.find(x => x.path[0] === p.h);
  return c ? `#/section/${c.lv2}/${c.id}` : "#/search";
}
function carView(id) {
  const v = CARMAP.find(x => x.id === id) || CARMAP[0];
  app.innerHTML = `<a class="back" href="#/search">‹ Tra cứu</a>
    <h1 class="ph">Chạm vào xe</h1>
    <div class="seg3" role="group" aria-label="Góc nhìn">${CARMAP.map(x => `<button data-cv="${x.id}" aria-pressed="${x === v}">${x.t}</button>`).join("")}</div>
    <div class="cmap"><img src="${v.img}" width="${v.w}" height="${v.h}" alt="Hình xe: ${v.t}">
      ${v.pins.map((p, i) => `<a class="cpin" style="left:${p.x}%;top:${p.y}%" href="${pinHref(p)}" aria-label="${esc(p.t)}"><span>${i + 1}</span></a>`).join("")}</div>
    <div class="rows cmlist">${v.pins.map((p, i) => `<a href="${pinHref(p)}"><span class="cnum">${i + 1}</span><span class="rtx"><b>${esc(p.t)}</b></span><span class="ric">${ico(p.ic)}</span></a>`).join("")}</div>
    <p class="note">Hình minh họa, trang bị trên xe của bạn có thể khác. Chấm số đánh dấu vị trí gần đúng.</p>`;
  app.querySelectorAll("[data-cv]").forEach(b => b.onclick = () => { history.replaceState(null, "", "#/car/" + b.dataset.cv); carView(b.dataset.cv); const n = app.querySelector(`[data-cv="${b.dataset.cv}"]`); if (n) n.focus({preventScroll: true}); });
  window.scrollTo(0, 0);
}
const carCard = () => CARMAP.length ? `<a class="carcard" href="#/car"><img src="img/map/front.webp" alt="" width="545" height="425"><span class="rtx"><b>Chạm vào xe</b><small>Chỉ vào bộ phận trên hình để xem cách dùng</small></span><span class="gch">›</span></a>` : "";
