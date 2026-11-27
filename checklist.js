"use strict";
/* Checklist nhận xe & trước mỗi chuyến (data/checklist.json). Route #/checklist.
   Phần "Tại đại lý" là kinh nghiệm cộng đồng (đã viết lại, bỏ tên người); hai phần sau theo HDSD, mỗi mục có 'src' = id chunk.
   Đánh dấu lưu trên máy (Store "ck": {"<phần>.<mục>": true}). */
let CKL = {sections: []};
const ckDone = () => Store.get("ck", {});
const ckCount = s => { const d = ckDone(); return s.items.filter(it => d[s.id + "." + it.id]).length; };

function checklistBanner() {
  if (!CKL.sections.length) return "";
  const s = CKL.sections[0], n = ckCount(s);
  return `<a class="cbanner" href="#/checklist"><span class="abi">📋</span><span class="abt"><b>Checklist khi nhận xe</b><small>${n ? `Đã kiểm ${n}/${s.items.length} mục tại đại lý · ` : ""}Kiểm tra tại đại lý, cài đặt lần đầu, trước mỗi chuyến</small></span><span class="gch">›</span></a>`;
}

function checklistView() {
  const d = ckDone();
  app.innerHTML = `<a class="back" href="#/">‹ Trang chủ</a>
    <header class="phead ck"><span>📋</span><div><h1>Checklist khi nhận xe</h1><p>Bấm vào từng mục để đánh dấu. Lưu trên điện thoại của bạn.</p></div></header>
    ${CKL.sections.map(s => `<section class="cks" id="ck-${s.id}">
      <h2>${s.ic} ${esc(s.t)}</h2>
      <p class="cksrc ${s.src}">${s.src === "cd" ? "👥 Kinh nghiệm chủ xe, không phải hướng dẫn chính hãng" : "📖 Theo Hướng dẫn sử dụng VinFast"}</p>
      <p class="asd">${esc(s.d)}</p>
      <div class="prog"><i style="width:${Math.round(ckCount(s) / s.items.length * 100)}%"></i></div>
      <p class="progt"><span>Đã kiểm <b>${ckCount(s)}/${s.items.length}</b></span><button class="ckreset" data-reset="${s.id}">${s.repeat ? "Làm lại" : "Bỏ đánh dấu"}</button></p>
      <ul class="ckl">${s.items.map(it => {
        const k = s.id + "." + it.id, on = !!d[k];
        return `<li class="${on ? "done" : ""}"><button class="ckb" data-ck="${k}" aria-pressed="${on}"><span class="ckx" aria-hidden="true">${on ? "✓" : ""}</span><span class="ckt"><b>${esc(it.t)}</b><small>${esc(it.d)}</small></span></button>${it.link ? `<a class="ckgo" href="${it.link === "chunk" && CHUNKS[it.src[0]] ? `#/section/${CHUNKS[it.src[0]].lv2}/${it.src[0]}` : it.link}" aria-label="Xem hướng dẫn: ${esc(it.t)}">›</a>` : ""}</li>`;
      }).join("")}</ul></section>`).join("")}
    <p class="note">Mục có dấu › dẫn tới hướng dẫn chi tiết. Phần kiểm tra tại đại lý tổng hợp từ nhóm chủ xe VF 8 All New, chỉ để tham khảo.</p>`;
  app.querySelectorAll("[data-ck]").forEach(b => b.onclick = () => {
    const x = ckDone(), k = b.dataset.ck; x[k] = !x[k]; if (!x[k]) delete x[k]; Store.set("ck", x);
    const li = b.closest("li"); li.classList.toggle("done", !!x[k]); b.setAttribute("aria-pressed", !!x[k]); b.querySelector(".ckx").textContent = x[k] ? "✓" : "";
    ckProgress(k.split(".")[0]);
  });
  app.querySelectorAll("[data-reset]").forEach(b => b.onclick = () => {
    const x = ckDone(), id = b.dataset.reset; Object.keys(x).forEach(k => { if (k.startsWith(id + ".")) delete x[k]; }); Store.set("ck", x);
    const sec = $("#ck-" + id); sec.querySelectorAll("li").forEach(li => { li.classList.remove("done"); li.querySelector(".ckx").textContent = ""; li.querySelector(".ckb").setAttribute("aria-pressed", "false"); });
    ckProgress(id);
  });
  window.scrollTo(0, 0);
}

function ckProgress(id) {
  const s = CKL.sections.find(x => x.id === id), sec = $("#ck-" + id), n = ckCount(s);
  sec.querySelector(".prog i").style.width = Math.round(n / s.items.length * 100) + "%";
  sec.querySelector(".progt b").textContent = n + "/" + s.items.length;
}
