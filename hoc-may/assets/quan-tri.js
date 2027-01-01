/* Trang quản trị dùng chung admin.js. Kết quả của học phần này lưu ở chương 10 với tên hoạt động dạng "35.chaptay",
   ở đây đổi lại thành chương 35, hoạt động chaptay trước khi admin.js đọc. Nạp trước admin.js. */
(function () {
  "use strict";
  /* Đề bài có thẻ HTML, trang quản trị hiện chữ thuần nên bỏ thẻ ở đây */
  const doc = new DOMParser(); Object.values(window.KPDL || {}).forEach((B) => Object.values(B).forEach((L) => Array.isArray(L) && L.forEach((q) => { if (q && typeof q.q === "string" && /[<&]/.test(q.q)) q.q = doc.parseFromString(q.q.replace(/<pre/g, " <pre"), "text/html").body.textContent.replace(/\s+/g, " ").trim(); })));
  const goc = window.fetch;
  window.fetch = async function (u, c) {
    const r = await goc.call(this, u, c); if (!r.ok || !/:runQuery$/.test(String(u))) return r;
    const j = await r.json(); (Array.isArray(j) ? j : []).forEach((x) => { const f = x.document && x.document.fields, m = f && f.ch && +f.ch.integerValue === 10 && /^(3[1-6])\.(.+)$/.exec((f.act || {}).stringValue || ""); if (m) { f.ch = { integerValue: m[1] }; f.act = { stringValue: m[2] }; } });
    return new Response(JSON.stringify(j), { status: 200, headers: { "content-type": "application/json" } });
  };
})();
