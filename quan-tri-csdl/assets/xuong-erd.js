UI.part(function () {
  "use strict";
  const { $, $$ } = UI, { esc, chep } = CNS, H = SQLO.He; let M = null;
  const ve = (m) => { if (m) M = m; if (!M) return; const R = ERD.quanhe(M); $("#ld").innerHTML = ERD.chuLD(R) || "<p>Chưa có bảng nào.</p>"; $("#gi").innerHTML = R.giai.map((g) => `<li>${esc(g[0])}</li>`).join(""); $$("#he button").forEach((b, i) => b.setAttribute("aria-pressed", (i ? "my" : "ss") === H.cur)); const p = $("#sql"); delete p.dataset.to; p.textContent = ERD.lenhSQL(M, H.cur); SQLO.tatTo(); $("#kq").innerHTML = ""; };
  $$("#he button").forEach((b, i) => (b.onclick = () => { H.dat(i ? "my" : "ss"); ve(); }));
  $("#chep").onclick = (e) => chep(ERD.lenhSQL(M, H.cur), e.currentTarget);
  $("#thu").onclick = async () => { try { const m = await SQLO.tao(H.cur, H.cur === "ss" ? "CREATE DATABASE BAIVE;\nGO\nUSE BAIVE;" : "CREATE DATABASE BAIVE; USE BAIVE;"), R = m.chay(ERD.lenhSQL(M, H.cur)); $("#kq").innerHTML = R.some((r) => r.k === "loi") ? SQLO.hien(R, H.cur) : `<p>Chạy được. Đã tạo ${Object.keys(m.CS.baive.bang).length} bảng.</p>`; m.dongVe(); } catch (e) { console.error(e); $("#kq").innerHTML = '<div class="loi"><p>Chưa tải được máy SQL. Kiểm tra mạng rồi thử lại.</p></div>'; } };
  ERD.soan($("#ve"), { luu: "xuong", mau: "sinhvien", cao: 520, doi: ve });
});
