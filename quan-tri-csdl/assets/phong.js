/* Phòng SQL: cây đối tượng, ô soạn lệnh có lưu nháp, đăng nhập bằng tài khoản khác, danh sách bài luyện */
UI.part(function () {
  "use strict";
  const { $, $$ } = UI, { esc, kho, tai } = CNS;
  const BO = { QLSV: ["Quản lý sinh viên", "SELECT s.IDSV, s.HoTen, COUNT(*) AS SoLop, AVG(d.Diem) AS DiemTB\nFROM SV s\nJOIN TCDANGKY d ON d.IDSV = s.IDSV\nGROUP BY s.IDSV, s.HoTen\nORDER BY DiemTB DESC;"], NHASACH: ["Cửa hàng sách ABC", null], NGANHANG: ["Tài khoản ngân hàng", "SELECT * FROM TAIKHOAN;"], TRONG: ["Bắt đầu từ trống", { ss: "CREATE DATABASE THUVIEN;\nGO\nUSE THUVIEN;\nGO\nCREATE TABLE SACH (\n  MaSach VARCHAR(10) PRIMARY KEY,\n  TenSach NVARCHAR(100) NOT NULL\n);\nINSERT INTO SACH VALUES ('S01', N'Nhập môn cơ sở dữ liệu');\nSELECT * FROM SACH;", my: "CREATE DATABASE THUVIEN;\nUSE THUVIEN;\nCREATE TABLE SACH (\n  MaSach VARCHAR(10) PRIMARY KEY,\n  TenSach VARCHAR(100) NOT NULL\n);\nINSERT INTO SACH VALUES ('S01', 'Nhập môn cơ sở dữ liệu');\nSELECT * FROM SACH;" }] };
  BO.NHASACH[1] = "SELECT * FROM SACH;";
  const h0 = location.hash.slice(1).toUpperCase(); let bo = BO[h0] ? h0 : kho.doc("phong-bo", "QLSV"); if (!BO[bo]) bo = "QLSV";
  let O = null; const cay = $("#cay"), dn = $("#dn"), ghi = $("#dn-g");
  $("#bo").innerHTML = Object.entries(BO).map(([k, v]) => `<option value="${k}"${k === bo ? " selected" : ""}>${v[0]}</option>`).join("");
  const kieu = (k) => k.ten.toLowerCase() + (k.a && k.a.length ? `(${k.a.join(",")})` : "");
  function veCay(m) {
    const mo = new Set($$("details[open]", cay).map((d) => d.dataset.k)), dau = !cay.dataset.co; cay.dataset.co = 1; const nut = (t, n) => `<button type="button" class="link" data-ten="${esc(t)}">${esc(n)}</button>`;
    cay.innerHTML = Object.entries(m.CS).filter(([k]) => k !== "master").map(([k, c]) => { const la = (o) => Object.values(o).map((x) => x.ten);
      return `<details data-k="c-${esc(k)}"${dau || mo.has("c-" + k) || m.cur.toLowerCase() === k ? " open" : ""}><summary><b>${esc(c.ten)}</b>${m.cur.toLowerCase() === k ? " (đang dùng)" : ""}</summary>${Object.values(c.bang).map((b) => `<details data-k="b-${esc(k + "." + b.ten)}"${mo.has("b-" + k + "." + b.ten) ? " open" : ""}><summary>${esc(b.ten)}</summary><ul>${b.cot.map((x) => { const pk = (b.pk || []).includes(x.ten), fk = (b.fk || []).some((f) => [].concat(f.cot || []).includes(x.ten)); return `<li>${pk ? "<u>" + esc(x.ten) + "</u>" : esc(x.ten)} <span>${esc(kieu(x.kieu))}${pk ? ", khóa chính" : ""}${fk ? ", khóa ngoại" : ""}</span></li>`; }).join("")}</ul><p>${nut(b.ten, "Xem dữ liệu")}</p></details>`).join("") || "<p>Chưa có bảng.</p>"}${[["View", la(c.view)], ["Thủ tục", la(c.tt)], ["Hàm", la(c.ham)], ["Trigger", la(c.kh)]].filter((x) => x[1].length).map(([n, L]) => `<p>${n}: ${L.map((t) => (n === "View" ? nut(t, t) : esc(t))).join(", ")}</p>`).join("")}</details>`; }).join("") || "<p>Chưa có cơ sở dữ liệu nào.</p>";
    $$("[data-ten]", cay).forEach((b) => (b.onclick = () => { const s = `SELECT * FROM ${b.dataset.ten};`; O.kq.innerHTML = `<p class="note"><code>${esc(s)}</code></p>` + SQLO.hien(m.chay(s), O.he); O.kq.scrollIntoView({ block: "nearest" }); }));
    dn.innerHTML = m.dsDangNhap().map((x) => `<option${x === m.dn ? " selected" : ""}>${esc(x)}</option>`).join(""); ghi.textContent = "";
  }
  function dung() {
    if (O) O.huy(); const k = $("#o"); k.innerHTML = "<div></div>";
    O = SQLO.o(k.firstChild, { s: BO[bo][1], db: bo === "TRONG" ? null : bo, luu: "phong-" + bo, moi: veCay, sau: (R, m) => veCay(m), doi: () => O.san().then(veCay) }); O.san().then(veCay).catch(() => { cay.innerHTML = "<p>Chưa tải được máy SQL. Kiểm tra mạng rồi tải lại trang.</p>"; });
  }
  $("#bo").onchange = (e) => { bo = e.target.value; kho.ghi("phong-bo", bo); delete cay.dataset.co; dung(); };
  dn.onchange = async () => { const m = await O.san(), c = m.cur; try { m.dangNhap(dn.value); m.cur = c; ghi.textContent = `Các lệnh tiếp theo chạy bằng quyền của ${dn.value}.`; } catch (e) { ghi.textContent = e.message; veCay(m); } };
  $("#luu").onclick = () => tai(`${bo.toLowerCase()}-${O.he === "ss" ? "sqlserver" : "mysql"}.sql`, "\ufeff" + O.gt, "text/plain;charset=utf-8");
  $("#mau").onclick = () => { if (bo !== "TRONG") tai(`tao-${bo.toLowerCase()}-${O.he === "ss" ? "sqlserver" : "mysql"}.sql`, (O.he === "ss" ? "\ufeff" : "") + DULIEU[bo](O.he), "text/plain;charset=utf-8"); else ghi.textContent = "Bộ trống không có lệnh tạo dữ liệu."; };
  dung();
});
UI.part(function () {
  "use strict";
  const { $ } = UI, K = window.KPDL, L = [["TH2. Tạo bảng", K[25].taobang], ["TH3. Nhập, sửa, xóa dữ liệu", K[25].dml], ["TH4. SELECT, WHERE", K[26].tim], ["TH5. ORDER BY, GROUP BY", K[26].gom], ["TH6. JOIN", K[26].ghep], ["TH7. View và CHECK", K[27].xem], ["TH8, 9. Thủ tục", K[27].thutuc], ["TH12, 13. Hàm", K[27].viethh], ["TH9 đến 11. Trigger", K[27].vietg], ["Bài tập. Giao dịch", K[27].chuyen], ["Chương 8. Phân quyền", K[28].phanquyen]].filter((x) => x[1]);
  const s = $("#th"), ve = () => { const k = $("#bai"); k.innerHTML = "<div></div>"; SQLO.luyen(k.firstChild, L[+s.value][1]); }; s.innerHTML = L.map((x, i) => `<option value="${i}">${x[0]} (${x[1].length} bài)</option>`).join(""); s.onchange = ve; ve();
});
