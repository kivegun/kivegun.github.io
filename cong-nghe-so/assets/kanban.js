/* Bảng Kanban nhỏ, giữ trên máy người dùng. Kanban.mount(khung) */
(function () {
  "use strict";
  const { $, $$ } = UI, { kho, chep, esc } = CNS, COT = ["Cần làm", "Đang làm", "Chờ duyệt", "Xong"];
  function mount(el) {
    let ds = kho.doc("kanban", []);
    el.innerHTML = `<form class="nhap3"><div><label class="f" for="kb-v">Việc</label><input type="text" id="kb-v" maxlength="120" placeholder="Phỏng vấn 5 khách ở phố đi bộ"></div><div><label class="f" for="kb-n">Người làm</label><input type="text" id="kb-n" maxlength="40"></div><div><label class="f" for="kb-h">Hạn</label><input type="date" id="kb-h"></div><button class="btn main" type="submit">Thêm thẻ</button></form><div class="kb"></div><div class="say" aria-live="polite"></div><div class="row"><button class="btn" type="button" data-c>Chép bảng để gửi nhóm</button><button class="btn" type="button" data-m>Nạp ví dụ</button><button class="btn" type="button" data-x>Xóa hết</button></div>`;
    const ngay = (h) => (h ? h.split("-").reverse().join("/") : ""), nay = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
    function ve() {
      kho.ghi("kanban", ds);
      $(".kb", el).innerHTML = COT.map((c, i) => { const t = ds.filter((x) => x.c === i); return `<section><h4>${c}<span class="num">${t.length}</span></h4>${t.map((x) => `<article class="${i < 3 && x.h && x.h < nay() ? "tre" : ""}"><b>${esc(x.v)}</b><small>${x.n ? esc(x.n) : "Chưa có người làm"}</small><small>${x.h ? "Hạn " + ngay(x.h) + (i < 3 && x.h < nay() ? ", đã trễ" : "") : "Chưa có hạn"}</small><div>${i ? `<button type="button" data-i="${x.i}" data-d="-1">Lùi</button>` : ""}${i < 3 ? `<button type="button" data-i="${x.i}" data-d="1">Chuyển tiếp</button>` : ""}<button type="button" data-i="${x.i}" data-d="0">Xóa</button></div></article>`).join("")}</section>`; }).join("");
      $$(".kb button", el).forEach((b) => (b.onclick = () => { const i = b.dataset.i, d = +b.dataset.d; if (!d) ds = ds.filter((x) => x.i !== i); else ds.find((x) => x.i === i).c += d; ve(); }));
      const canh = [], mo = ds.filter((x) => x.c < 3), thieu = mo.filter((x) => !x.n || !x.h), dang = {};
      if (thieu.length) canh.push(`${thieu.length} thẻ chưa đủ người hoặc hạn.`);
      const tre = mo.filter((x) => x.h && x.h < nay()); if (tre.length) canh.push(`${tre.length} thẻ đã quá hạn.`);
      ds.filter((x) => x.c === 1 && x.n).forEach((x) => (dang[x.n] = (dang[x.n] || 0) + 1));
      Object.entries(dang).filter((x) => x[1] > 2).forEach(([n, k]) => canh.push(`${esc(n)} đang ôm ${k} việc cùng lúc, nên xong bớt rồi hãy nhận thêm.`));
      const dem = {}; ds.filter((x) => x.n).forEach((x) => (dem[x.n] = (dem[x.n] || 0) + 1)); const v = Object.entries(dem);
      if (v.length > 1 && Math.max(...v.map((x) => x[1])) >= 3 * Math.min(...v.map((x) => x[1]))) canh.push("Việc đang chia lệch: " + v.map((x) => `${esc(x[0])} ${x[1]}`).join(", ") + ".");
      CNS.say($(".say", el), !ds.length ? "Bảng đang trống. Mỗi thẻ cần đủ ba thứ: việc gì, ai làm, hạn nào." : canh.length ? canh.join(" ") : "Thẻ nào cũng có người và hạn, chưa thẻ nào trễ.", ds.length && !canh.length ? "ok" : "");
    }
    const them = (v, n, h, c) => ds.push({ i: Math.random().toString(36).slice(2), v, n, h, c: c || 0 });
    $("form", el).onsubmit = (e) => { e.preventDefault(); const v = $("#kb-v").value.trim(); if (!v) return $("#kb-v").focus(); them(v, $("#kb-n").value.trim(), $("#kb-h").value); $("#kb-v").value = ""; $("#kb-v").focus(); ve(); };
    $("[data-m]", el).onclick = () => { const d = (k) => { const x = new Date(Date.now() + k * 864e5); return x.toISOString().slice(0, 10); }; them("Khảo sát giá thuê mặt bằng", "An", d(-1), 1); them("Phỏng vấn 5 khách hàng", "Bình", d(3), 1); them("Dựng bảng hòa vốn", "An", d(5)); them("Thiết kế poster", "", d(6)); them("Chốt phát biểu vấn đề", "Chi", d(-4), 3); ve(); };
    $("[data-x]", el).onclick = (e) => { const b = e.currentTarget; if (b.dataset.s) { ds = []; delete b.dataset.s; b.textContent = "Xóa hết"; ve(); } else { b.dataset.s = 1; b.textContent = "Bấm lần nữa để xóa"; } };
    chep($("[data-c]", el), () => COT.map((c, i) => c.toUpperCase() + "\n" + (ds.filter((x) => x.c === i).map((x) => `- ${x.v} | ${x.n || "chưa giao"} | ${ngay(x.h) || "chưa có hạn"}`).join("\n") || "- (trống)")).join("\n\n"));
    ve();
  }
  window.Kanban = { mount };
})();
