(function () {
  "use strict";
  const { $, $$, deck, chapter, draw, shuffle, part } = UI, { esc, say, rand } = CNS, B = window.KPDL[28];
  chapter(28); part(SQLO.tuTrang);

  /* Trang tra điểm viết ẩu */
  part(function () {
    const el = $("#web"), M = ["SV04", "' OR '1'='1", "SV04'; DROP TABLE TCDANGKY; --"]; let ts = false, m = null;
    el.innerHTML = `<label class="f" style="margin-top:0">Tra điểm. Nhập mã sinh viên<input type="text" spellcheck="false" autocomplete="off" value="SV04"></label><div class="row">${M.map((x, i) => `<button class="btn" type="button" style="font:400 .82rem var(--mono)">${esc(x)}</button>`).join("")}</div><label class="ck"><input type="checkbox">Dùng truy vấn có tham số</label><p class="f">Câu lệnh gửi tới máy chủ</p><pre class="lenh" style="white-space:pre-wrap;overflow-wrap:anywhere"></pre><div class="row"><button class="btn main" type="button">Tra điểm</button></div><div class="kq" style="max-height:15rem;overflow:auto"></div><div class="say" aria-live="polite"></div>`;
    const i = $("input[type=text]", el), p = $("pre", el), k = $(".kq", el), s = $(".say", el), lenh = () => (ts ? "SELECT IDLopTC, Diem FROM TCDANGKY WHERE IDSV = @ma;" : `SELECT IDLopTC, Diem FROM TCDANGKY WHERE IDSV = '${i.value}';`), ve = () => { p.innerHTML = SQLO.to(lenh()) + (ts ? `\n<span class="h-c">-- @ma = ${esc(i.value)}</span>` : ""); };
    i.oninput = ve; $("input[type=checkbox]", el).onchange = (e) => { ts = e.target.checked; ve(); k.innerHTML = ""; say(s, "Bấm Tra điểm để thử lại."); }; $$(".row .btn", el).slice(0, 3).forEach((b, j) => (b.onclick = () => { i.value = M[j]; ve(); chay(); })); const chay = async () => { try { m = await SQLO.tao("ss", "QLSV"); const R = m.chay(ts ? `DECLARE @ma NVARCHAR(200) = N'${i.value.replace(/'/g, "''")}';\n${lenh()}` : lenh()); const b = R.find((r) => r.k === "bang"), l = R.find((r) => r.k === "loi"), con = m.chay("SELECT COUNT(*) FROM TCDANGKY").some((r) => r.k === "bang"); k.innerHTML = SQLO.hien(R, "ss"); const n = b ? b.dong.length : 0; say(s, !con ? "Bảng TCDANGKY vừa bị xóa. Người gõ đã thêm được cả một câu lệnh mới. Trang tự khôi phục dữ liệu cho lần thử sau." : n >= 30 ? "Lộ điểm của tất cả sinh viên. Điều kiện '1'='1' luôn đúng, và dấu nháy của người gõ đã đóng chuỗi sớm." : ts && /'/.test(i.value) ? "0 dòng. Cả chuỗi lạ được coi là một mã sinh viên, và không có ai mang mã đó." : l ? "Câu lệnh hỏng cú pháp vì dấu nháy người dùng gõ. Đây là dấu hiệu của lỗ hổng." : `${n} dòng, đúng như thiết kế.`, !con || n >= 30 || l ? "no" : "ok"); } catch (e) { console.error(e); say(s, "Chưa tải được máy SQL. Kiểm tra mạng rồi thử lại.", "no"); } }; $(".btn.main", el).onclick = chay; i.onkeydown = (e) => { if (e.key === "Enter") chay(); }; ve();
  });

  /* Đăng nhập với tài khoản khác */
  part(function () {
    const Q = ["SELECT COUNT(*) FROM SV;", "SELECT * FROM GV;", "UPDATE TCDANGKY SET Diem = 9 WHERE IDSV = 'SV01';"], t = $("#dn-t"), g = $("#dn-g");
    const S = { ss: `CREATE LOGIN an WITH PASSWORD = 'Matkhau@123';\nCREATE USER an FOR LOGIN an;\n\nCREATE ROLE GiaoVu;\nGRANT SELECT ON SV TO GiaoVu;\nGRANT SELECT, UPDATE ON TCDANGKY TO GiaoVu;\nALTER ROLE GiaoVu ADD MEMBER an;`, my: `CREATE USER 'an'@'localhost' IDENTIFIED BY 'Matkhau@123';\n\nCREATE ROLE 'GiaoVu';\nGRANT SELECT ON QLSV.SV TO 'GiaoVu';\nGRANT SELECT, UPDATE ON QLSV.TCDANGKY TO 'GiaoVu';\nGRANT 'GiaoVu' TO 'an'@'localhost';\nSET DEFAULT ROLE ALL TO 'an'@'localhost';` };
    const ds = (m) => { const L = m ? m.dsDangNhap() : [O && O.he === "my" ? "root" : "sa"], c = m ? m.dn : L[0]; t.innerHTML = L.map((x) => `<option${x === c ? " selected" : ""}>${esc(x)}</option>`).join(""); g.textContent = L.length > 1 ? "" : "Chạy đoạn lệnh để tạo thêm tài khoản."; };
    let O = null; O = SQLO.o($("#dn-o"), { s: S, db: "QLSV", sau: (R, m) => ds(m), moi: (m) => ds(m), doi: () => ds(null) }); ds(null);
    t.onchange = async () => { const m = await O.san(), c = m.cur; try { m.dangNhap(t.value); m.cur = c; g.textContent = `Đang là ${t.value}.`; } catch (e) { g.textContent = e.message; ds(m); } };
    $("#dn-n").innerHTML = Q.map((x) => `<button class="btn" type="button" style="font:400 .82rem var(--mono)">${esc(x)}</button>`).join(""); $$("#dn-n .btn").forEach((b, i) => (b.onclick = async () => { try { const m = await O.san(); O.kq.innerHTML = `<p class="note">Chạy bằng tài khoản ${esc(m.dn)}: <code>${esc(Q[i])}</code></p>` + SQLO.hien(m.chay(Q[i]), O.he); } catch (e) { O.kq.innerHTML = '<div class="loi"><p>Chưa tải được máy SQL. Kiểm tra mạng rồi thử lại.</p></div>'; } }));
  });
  part(() => deck($("#g-quyenn"), "quyenn", "Mỗi lượt có 8 tình huống trên SQL Server. Trả lời dựa vào quyền của tài khoản an.", () => shuffle([B.D, B.T].flatMap((k) => draw("quyenn", B.quyenn.filter((q) => q.a === k), 4))), [B.D, B.T]));
  part(() => SQLO.viet($("#g-phanquyen"), "phanquyen", "Hai bài. Trang chấm bằng cách đăng nhập với tài khoản bạn cấu hình rồi thử từng thao tác.", [[B.phanquyen, 2]]));
  part(() => deck($("#g-antoan"), "antoan", "Mỗi lượt có 8 đoạn mã. Tìm chỗ chữ của người dùng đi vào câu lệnh.", () => shuffle([B.AN, B.NG].flatMap((k) => draw("antoan", B.antoan.filter((q) => q.a === k), 4))), [B.AN, B.NG]));

  /* Sao lưu: t tính bằng giờ. Trả về chuỗi tệp cần phục hồi và mốc dữ liệu */
  const chuoi = (t, D, c) => { const o = ["F0"]; let m = 0; const d = D.filter((x) => x <= t).pop(); if (d) { o.push("D" + d); m = d; } if (c) for (let x = c; x <= t; x += c) if (x > m) { o.push("L" + x); } if (c) m = Math.max(m, Math.floor(t / c) * c); return [o, m]; };
  const gio = (t) => `${Math.floor(t)}:${t % 1 ? "30" : "00"}`, ten = (x) => ({ F: "toàn phần", D: "khác biệt", L: "nhật ký" }[x[0]] + " " + gio(+x.slice(1)));
  part(function () {
    const ve = () => {
      const t = +$("#sl-t").value / 2, c = +$("#sl-c").value, D = $("#sl-d").checked ? [12] : [], [o, m] = chuoi(t, D, c), X = (h) => 30 + h * 24.5, mat = Math.round((t - m) * 60); $("#sl-o").textContent = gio(t); let s = "";
      const v = (id, h, H, mau) => { const dung = o.includes(id); s += `<rect x="${X(h) - 4}" y="${96 - H}" width="8" height="${H}" fill="${dung ? mau : "#fff"}" stroke="${mau}" opacity="${h > t ? 0.25 : 1}"/>`; };
      v("F0", 0, 70, "#16233f"); D.forEach((h) => v("D" + h, h, 48, "#0b6e6e")); if (c) for (let h = c; h < 24; h += c) if (!(D.includes(h) && h === 12)) v("L" + h, h, 24, "#c25a10"); else s += `<rect x="${X(h) + 6}" y="72" width="8" height="24" fill="#fff" stroke="#c25a10" opacity="${h > t ? 0.25 : 1}"/>`;
      $("#sl-v").innerHTML = `<svg class="ve" viewBox="0 0 640 150" role="img" aria-label="Trục thời gian sao lưu trong ngày"><rect x="${X(m)}" y="20" width="${Math.max(0, X(t) - X(m))}" height="76" fill="#f6d5cf"/><path d="M${X(0)} 96H${X(24)}" stroke="#16233f"/>${s}<path d="M${X(t)} 14V104" stroke="#b3261e" stroke-width="2.5"/>${[0, 4, 8, 12, 16, 20, 24].map((h) => `<text x="${X(h)}" y="116" text-anchor="middle">${h}h</text>`).join("")}<text x="30" y="140">Tô đặc: tệp dùng để phục hồi. Vùng đỏ nhạt: dữ liệu mất.</text></svg>`;
      say($("#sl-s"), `Phục hồi theo thứ tự: ${o.length > 6 ? o.slice(0, 3).map(ten).join(", ") + `, ... tới ${ten(o[o.length - 1])} (${o.length} tệp)` : o.map(ten).join(", ")}. Dữ liệu trở về lúc ${gio(m)}, mất ${mat >= 60 ? `${Math.floor(mat / 60)} giờ${mat % 60 ? ` ${mat % 60} phút` : ""}` : `${mat} phút`} làm việc.`, mat <= 60 ? "ok" : mat > 240 ? "no" : "");
    }; ["sl-t", "sl-c", "sl-d"].forEach((x) => ($("#" + x).oninput = ve)); ve();
  });
  part(() => deck($("#g-phuchoi"), "phuchoi", "Sáu tình huống sinh ngẫu nhiên. Bản toàn phần lúc 0 giờ. Đĩa hỏng, phần nhật ký chưa sao lưu cũng mất.", () => Array.from({ length: 6 }, (_, k) => {
    const c = [2, 3, 4][rand(0, 2)], D = [[12], [8, 16], []][k % 3]; let t = rand(9, 22); if (t % c === 0 || D.includes(t)) t += 0.5; if (D.length) t = Math.max(t, D[0] + 1.5); const [o, m] = chuoi(t, D, c), KB = `Khác biệt ${D.length ? "lúc " + D.map(gio).join(" và ") : "không có"}. Nhật ký mỗi ${c} giờ, bắt đầu từ ${c}:00.`, liet = (L) => (L.length > 4 ? `${ten(L[0])}, nhật ký từ ${gio(+L[1].slice(1))} đến ${gio(+L[L.length - 1].slice(1))}` : L.map(ten).join(", ")).replace(/^t/, "T").replace(/^k/, "K").replace(/^n/, "N");
    if (k < 3) { const p = (x) => `${Math.floor(x)} giờ${x % 1 ? " 30 phút" : ""}`.replace(/^0 giờ /, ""), a = t - m, s = [...new Set([c, t, t - (D.filter((x) => x <= t).pop() || 0), a + 1, a + 2, a + c].filter((x) => x !== a))].slice(0, 3); return { id: "d8-mat", q: `${KB} Đĩa hỏng lúc ${gio(t)}. Mất bao nhiêu dữ liệu?`, o: [a, ...s].map(p), a: p(a), why: `Bản sao cuối cùng trước khi hỏng là lúc ${gio(m)}.` }; }
    const full = chuoi(t, [], c)[0], F = [o, o.slice(1), D.length ? ["F0", ...D.filter((x) => x <= t).map((x) => "D" + x)] : ["F0"], full, [o[0], ...o.slice(-1)], ["F0"]], S = [...new Set(F.map(liet))]; const G = S.slice(1, 4);
    return { id: "d8-ph", q: `${KB} Đĩa hỏng lúc ${gio(t)}. Muốn lấy lại nhiều dữ liệu nhất với ít tệp nhất, phục hồi lần lượt:`, o: [S[0], ...G], a: S[0], why: "Bắt đầu từ bản toàn phần, tới bản khác biệt cuối cùng nếu có, rồi mọi bản nhật ký sau đó theo thứ tự." };
  })));
  document.addEventListener("click", () => setTimeout(() => SQLO.tatTo($("#g-quyenn")), 0));
  part(() => deck($("#g-ontap"), "ontap", "Mười câu lấy ngẫu nhiên từ ngân hàng của chương.", () => draw("ontap", B.ontap, 10)));
})();
