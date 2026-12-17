"use strict";
/* Checklist nhận xe & trước mỗi chuyến (data/checklist.json). Route #/checklist.
   Phần cộng đồng (src "cd") soạn từ lỗi chủ xe đã gặp, mỗi mục gắn lỗi qua errk; phần HDSD, mỗi mục có 'src' = id chunk.
   Đánh dấu lưu trên máy (Store "ck": {"<phần>.<mục>": true}). */
let CKL = {sections: []};
const ckDone = () => Store.get("ck", {});
const ckCount = s => { const d = ckDone(); return s.items.filter(it => d[s.id + "." + it.id]).length; };

function checklistBanner() {
  if (!CKL.sections.length) return "";
  const dl = CKL.sections.filter(s => s.dl), n = dl.reduce((a, s) => a + ckCount(s), 0), tot = dl.reduce((a, s) => a + s.items.length, 0);
  return `<a class="cbanner" href="#/checklist"><span class="abi">${ico("clipboard")}</span><span class="abt"><b>Checklist khi nhận xe</b><small>${n ? `Đã kiểm ${n}/${tot} mục tại đại lý · ` : ""}Soạn từ lỗi chủ xe đã gặp: kiểm tại đại lý, cài đặt lần đầu, tuần đầu</small></span><span class="gch">›</span></a>`;
}

function checklistView(openId) {
  const d = ckDone();
  const cur = CKL.sections.find(s => s.id === openId) || CKL.sections.find(s => !s.repeat && ckCount(s) < s.items.length) || CKL.sections[CKL.sections.length - 1]; // mở sẵn phần chưa xong
  app.innerHTML = `<a class="back" href="#/me">‹ Của tôi</a>
    <header class="phead ck"><span>${ico("clipboard")}</span><div><h1>Checklist khi nhận xe</h1><p>Bấm vào từng mục để đánh dấu. Lưu trên điện thoại của bạn.</p></div></header>
    ${CKL.sections.map(s => `<details class="cks" id="ck-${s.id}"${s === cur ? " open" : ""}>
      <summary><span class="ric">${ico(s.ic)}</span><span class="rtx"><b>${esc(s.t)}</b><small class="ckn">${ckLabel(s)}</small></span></summary>
      <p class="cksrc ${s.src}">${s.src === "cd" ? ico("users") + " Kinh nghiệm chủ xe, không phải hướng dẫn chính hãng" : ico("book") + " Theo Hướng dẫn sử dụng VinFast"}</p>
      <p class="asd">${esc(s.d)}</p>
      <div class="prog"><i style="width:${Math.round(ckCount(s) / s.items.length * 100)}%"></i></div>
      <p class="progt"><span>Đã kiểm <b>${ckCount(s)}/${s.items.length}</b></span><button class="ckreset" data-reset="${s.id}">${s.repeat ? "Làm lại" : "Bỏ đánh dấu"}</button></p>
      <ul class="ckl">${s.items.map(it => {
        const k = s.id + "." + it.id, on = !!d[k];
        return `<li class="${on ? "done" : ""}"><div class="ckr"><button class="ckb" data-ck="${k}" aria-pressed="${on}"><span class="ckx" aria-hidden="true">${on ? "✓" : ""}</span><span class="ckt"><b>${esc(it.t)}</b><small>${esc(it.d)}</small></span></button>${it.link ? `<a class="ckgo" href="${it.link === "chunk" && CHUNKS[it.src[0]] ? `#/section/${CHUNKS[it.src[0]].lv2}/${it.src[0]}` : it.link}" aria-label="Xem hướng dẫn: ${esc(it.t)}">›</a>` : ""}</div>${ckErrs(it)}</li>`;
      }).join("")}</ul></details>`).join("")}
    <p class="note">Mục có dấu › dẫn tới hướng dẫn chi tiết. Dòng ${ico("users")} dưới mỗi mục mở ra các lỗi chủ xe VF 8 All New đã gặp (từ mục Lỗi thường gặp), chỉ để tham khảo, không phải chính hãng VinFast.</p>`;
  // mở một phần thì đóng phần khác, giữ đầu phần vừa mở trong tầm nhìn
  app.querySelectorAll(".cks>summary").forEach(m => m.addEventListener("click", () => setTimeout(() => {
    const me = m.parentElement;
    if (!me.open) return;
    app.querySelectorAll(".cks[open]").forEach(x => { if (x !== me) x.open = false; });
    me.scrollIntoView({block: "start"});
  }, 0)));
  app.querySelectorAll("[data-ck]").forEach(b => b.onclick = () => {
    const x = ckDone(), k = b.dataset.ck; x[k] = !x[k]; if (!x[k]) delete x[k]; Store.set("ck", x);
    const li = b.closest("li"); li.classList.toggle("done", !!x[k]); b.setAttribute("aria-pressed", !!x[k]); b.querySelector(".ckx").textContent = x[k] ? "✓" : "";
    ckProgress(k.split(".")[0]);
  });
  app.querySelectorAll("[data-reset]").forEach(b => b.onclick = () => {
    const x = ckDone(), id = b.dataset.reset; Object.keys(x).forEach(k => { if (k.startsWith(id + ".")) delete x[k]; }); Store.set("ck", x);
    const sec = $("#ck-" + id); sec.querySelectorAll(".ckl>li").forEach(li => { li.classList.remove("done"); li.querySelector(".ckx").textContent = ""; li.querySelector(".ckb").setAttribute("aria-pressed", "false"); });
    ckProgress(id);
  });
  app.querySelectorAll(".ckerr").forEach(d => d.addEventListener("toggle", () => {
    const box = d.querySelector(".ckel");
    if (d.open && !box.innerHTML) box.innerHTML = ckErrList({errk: JSON.parse(box.dataset.errk)}).map(e => errCard(e)).join("") + `<a class="ckall" href="#/errors">Xem tất cả lỗi thường gặp ›</a>`;
  }));
  window.scrollTo(0, 0);
}

// Lỗi cộng đồng liên quan tới mục (errk = cụm từ trong mô tả lỗi, giống thẻ ADAS); thẻ lỗi chỉ dựng khi mở
const ckErrList = it => (it.errk || []).map(k => ERRS.find(e => e.desc.includes(k))).filter((e, i, a) => e && a.indexOf(e) === i);
function ckErrs(it) {
  const l = ckErrList(it);
  if (!l.length) return "";
  const n = l.reduce((a, e) => a + (e.n || 0), 0);
  return `<details class="ckerr"><summary>${ico("users")} Chủ xe đã gặp: ${l.length} lỗi${n ? ` · ${n} lượt báo` : ""}</summary><div class="ckel" data-errk="${esc(JSON.stringify(it.errk))}"></div></details>`;
}

const ckLabel = s => { const n = ckCount(s), t = s.items.length; return n === t ? `✓ Xong ${n}/${t}` : `Đã kiểm ${n}/${t}`; };
function ckProgress(id) {
  const s = CKL.sections.find(x => x.id === id), sec = $("#ck-" + id), n = ckCount(s);
  sec.querySelector(".prog i").style.width = Math.round(n / s.items.length * 100) + "%";
  sec.querySelector(".progt b").textContent = n + "/" + s.items.length;
  sec.querySelector(".ckn").textContent = ckLabel(s);
}
