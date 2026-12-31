/* Trang quản trị dùng chung admin.js. Kết quả tab ôn thi lưu ở chương 10 với tên hoạt động dạng "29.thi",
   ở đây đổi lại thành chương 29, hoạt động thi trước khi admin.js đọc. Nạp trước admin.js. */
(function () {
  "use strict";
  const N = window.KPDL && window.KPDL[29];
  if (N) { N.ghepq = N.boMuc; delete N.boMuc; delete N.bo; N.doanq = N.tuanMuc; delete N.tuanMuc; delete N.tuan; }
  const goc = window.fetch;
  window.fetch = async function (u, c) {
    const r = await goc.call(this, u, c); if (!r.ok || !/:runQuery$/.test(String(u))) return r;
    const j = await r.json(); (Array.isArray(j) ? j : []).forEach((x) => { const f = x.document && x.document.fields, m = f && f.ch && +f.ch.integerValue === 10 && /^(29)\.(.+)$/.exec((f.act || {}).stringValue || ""); if (m) { f.ch = { integerValue: m[1] }; f.act = { stringValue: m[2] }; } });
    return new Response(JSON.stringify(j), { status: 200, headers: { "content-type": "application/json" } });
  };
})();
