"use strict";
/* "Hiểu ADAS": giải thích các hệ thống hỗ trợ lái cho người mới (data/adas.json).
   Nội dung viết lại từ chính chữ trong HDSD; mỗi thẻ có 'src' = id chunk nguồn, tools/check_adas.py soát con số.
   Route: #/adas (tổng quan), #/adas/<id> (thẻ chi tiết). */
let ADAS = {cards: [], sits: [], compare: []};
const ADAS_MODE = {auto: ["Tự hoạt động", "auto"], on: ["Bạn bật", "on"]};
const adasCardById = id => ADAS.cards.find(c => c.id === id);

function adasPills(c) {
  const m = ADAS_MODE[c.mode] || ADAS_MODE.auto;
  return `<span class="apill ${m[1]}">${m[0]}</span>${c.flag ? `<span class="apill flag">${esc(c.flag)}</span>` : ""}${c.equip ? `<span class="apill eq">Nếu xe có trang bị</span>` : ""}`;
}

function adasBanner() {
  if (!ADAS.cards.length) return "";
  return `<a class="abanner" href="#/adas"><span class="abi">${ico("shieldok")}</span><span class="abt"><b>Hiểu ADAS cho người mới</b><small>${ADAS.cards.length} hệ thống hỗ trợ lái: làm gì, bật thế nào, khi nào không hoạt động</small></span><span class="gch">›</span></a>`;
}

function adasView() {
  app.innerHTML = `<a class="back" href="#/">‹ Trang chủ</a>
    <header class="ahero"><span>${ico("shieldok")}</span><div><h1>Hiểu ADAS cho người mới</h1><p>Xe tự hỗ trợ bạn những gì, bật thế nào, khi nào không được tin</p></div></header>
    <a class="acheck" href="#/adas/aeb"><span>${ico("alert")}</span><p><b>Kiểm tra ngay: Phanh khẩn cấp F-AEB.</b> Theo HDSD, hồ sơ người dùng mới để F-AEB ở trạng thái <b>TẮT</b>. Bấm để xem cách bật.</p></a>
    <p class="alegend"><span class="apill auto">Tự hoạt động</span> chạy sẵn, không cần làm gì · <span class="apill on">Bạn bật</span> phải chủ động bật khi dùng</p>
    ${ADAS.sits.map(s => {
      const cs = ADAS.cards.filter(c => c.sit === s.id);
      return `<section class="asit"><h2>${ico(s.ic)} ${esc(s.t)}</h2><p class="asd">${esc(s.d)}</p>
        ${cs.map(c => `<a class="arow" href="#/adas/${c.id}"><span class="aic">${ico(c.ic)}</span><span class="atx"><b>${esc(c.name)}${c.abbr ? ` <i>${esc(c.abbr)}</i>` : ""}</b><small>${esc(c.tag)}</small><span class="apills">${adasPills(c)}</span></span><span class="gch">›</span></a>`).join("")}</section>`;
    }).join("")}
    <section class="asit"><h2>${ico("scale")} Dễ nhầm: so sánh nhanh</h2>${ADAS.compare.map(adasTable).join("")}</section>
    ${adasErrs(ADAS.errk, "Chủ xe hay hỏi về ADAS")}
    <p class="note">Các thẻ được viết lại ngắn gọn từ Hướng dẫn sử dụng chính hãng, không thêm thông tin ngoài; mỗi thẻ có nút xem nguyên văn. ADAS chỉ hỗ trợ, bạn luôn là người chịu trách nhiệm lái xe.</p>`;
  window.scrollTo(0, 0);
}

function adasTable(t) {
  return `<details class="acmp"><summary>${esc(t.t)}</summary><div class="atw"><table>
    <thead><tr>${t.cols.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead>
    <tbody>${t.rows.map(r => `<tr>${r.map((v, i) => i ? `<td>${esc(v)}</td>` : `<th scope="row">${esc(v)}</th>`).join("")}</tr>`).join("")}</tbody>
  </table></div></details>`;
}

function adasCardView(id) {
  const c = adasCardById(id);
  if (!c) return adasView();
  const i = ADAS.cards.indexOf(c), prev = ADAS.cards[i - 1], next = ADAS.cards[i + 1];
  const src = c.src.map(s => CHUNKS[s]).filter(Boolean);
  const list = (arr, cls) => `<ul class="${cls || ""}">${arr.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  const blk = (ic, h, body, cls) => `<section class="ab${cls ? " " + cls : ""}"><h3>${ico(ic)} ${h}</h3>${body}</section>`;
  app.innerHTML = `<a class="back" href="#/adas">‹ Hiểu ADAS</a>
    <header class="ahead"><span class="aic">${ico(c.ic)}</span><div><h1>${esc(c.name)}</h1>${c.abbr ? `<p>${esc(c.abbr)}</p>` : ""}<div class="apills">${adasPills(c)}</div></div></header>
    ${blk("bulb", "Nó làm gì", `<p>${esc(c.what)}</p>`)}
    ${c.why ? blk("target", "Giúp gì cho bạn", `<p>${esc(c.why)}</p>`) : ""}
    ${blk("tap", c.mode === "on" ? "Bật, chỉnh và tắt" : "Cài đặt", `<ol>${c.how.map(x => `<li>${esc(x)}</li>`).join("")}</ol>`)}
    ${c.nums.length ? `<section class="ab"><h3>${ico("hash")} Con số cần nhớ</h3><div class="anums">${c.nums.map(([k, v]) => `<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join("")}</div></section>` : ""}
    ${c.after ? blk("receipt", "Sau khi xe dừng", `<p>${esc(c.after)}</p>`) : ""}
    ${c.off.length ? blk("power", "Khi nào nó tự tắt hoặc ngừng", list(c.off)) : ""}
    ${c.nodetect ? blk("eyeoff", "Không phát hiện hoặc dễ sai khi", `<p>${esc(c.nodetect)}</p>`, "warn") : ""}
    ${c.avoid.length ? blk("ban", "Không nên dùng khi", list(c.avoid), "warn") : ""}
    ${c.tip ? blk("note", "Lưu ý cho người mới", `<p>${esc(c.tip)}</p>`, "tip") : ""}
    <div id="aerr"></div>
    <div class="actions">${src[0] ? `<a class="btn ghost" href="#/section/${src[0].lv2}/${src[0].id}">Xem nguyên văn HDSD</a><a class="btn ghost" target="_blank" rel="noopener" href="${officialUrl(src[0])}">Bản gốc ↗</a>` : ""}</div>
    <nav class="anext">${prev ? `<a href="#/adas/${prev.id}">‹ ${esc(prev.abbr || prev.name)}</a>` : "<span></span>"}${next ? `<a href="#/adas/${next.id}">${esc(next.abbr || next.name)} ›</a>` : ""}</nav>
    <p class="note">Viết lại từ HDSD chính hãng (${esc(src[0] ? src[0].path[0] : "")}). Hệ thống chỉ hỗ trợ, không thay bạn quan sát và điều khiển xe.</p>`;
  $("#aerr").innerHTML = adasErrs(c.errk, "Chủ xe đã gặp");
  window.scrollTo(0, 0);
}

// Lỗi cộng đồng gắn tay theo cụm từ trong mô tả (errk), vì id lỗi đánh lại mỗi lần chạy build_errors.py
function adasErrs(keys, title) {
  const list = (keys || []).map(k => ERRS.find(e => e.desc.includes(k))).filter((e, i, a) => e && a.indexOf(e) === i);
  if (!list.length) return "";
  return `<section class="eask"><h2>${ico("wrench")} ${title}</h2>${list.map(e => errCard(e)).join("")}<p class="note">Thông tin do cộng đồng chủ xe chia sẻ, chỉ để tham khảo, không phải chính hãng VinFast.</p></section>`;
}

// Gợi ý thẻ ADAS khi câu hỏi nhắc tới tên/viết tắt hệ thống (vd "acc dùng sao", "giữ làn")
function adasHint(q) {
  if (!ADAS.cards.length) return "";
  const nq = " " + words(q).join(" ") + " ";
  const hit = ADAS.cards.filter(c => {
    const abbrs = (c.abbr || "").toLowerCase().split(/[^a-z0-9-]+/).filter(Boolean).map(a => a.replace("-", " "));
    const name = words(c.name).join(" ");
    return abbrs.some(a => a.length > 2 && nq.includes(" " + a + " ")) || nq.includes(" " + name + " ");
  }).slice(0, 2);
  if (!hit.length) return "";
  return `<div class="ahint">${hit.map(c => `<a href="#/adas/${c.id}"><span>${ico(c.ic)}</span><span><b>Hiểu nhanh: ${esc(c.name)}</b><small>${esc(c.tag)}</small></span><span class="gch">›</span></a>`).join("")}</div>`;
}
