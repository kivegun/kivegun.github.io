(function () {
  "use strict";
  const { $, $$, vn, deck, chapter, draw, shuffle, part } = UI, { esc, say, rand, pick } = CNS, B = window.KPDL[27];
  chapter(27); part(SQLO.tuTrang);

  /* Mất điện giữa hai lệnh */
  part(function () {
    const el = $("#dien"); let gd = false, b = 0, A, tat = "";
    const L = () => (gd ? ["BEGIN TRANSACTION;", "UPDATE TAIKHOAN SET SoDu = SoDu - 300 WHERE SoTK = 1234;", "UPDATE TAIKHOAN SET SoDu = SoDu + 300 WHERE SoTK = 5678;", "COMMIT;"] : ["UPDATE TAIKHOAN SET SoDu = SoDu - 300 WHERE SoTK = 1234;", "UPDATE TAIKHOAN SET SoDu = SoDu + 300 WHERE SoTK = 5678;"]);
    const lai = () => { b = 0; A = [1000, 500]; tat = ""; ve(); };
    const chay = () => { const s = L()[b++]; if (/- 300/.test(s)) A[0] -= 300; if (/\+ 300/.test(s)) A[1] += 300; ve(); };
    const dien = () => { const het = b >= L().length; if (gd && !het) { A = [1000, 500]; tat = b ? "Khởi động lại, hệ đọc nhật ký, thấy giao dịch chưa COMMIT nên hoàn tác. Cả hai tài khoản như ban đầu, tổng vẫn 1.500." : "Chưa có lệnh nào chạy. Không mất gì."; } else tat = het ? "Mọi lệnh đã chốt trước khi mất điện. Dữ liệu còn nguyên." : b ? "Khởi động lại: 1234 đã bị trừ 300 nhưng 5678 chưa nhận. 300 biến mất, tổng còn 1.200." : "Chưa có lệnh nào chạy. Không mất gì."; b = 99; ve(); };
    const ve = () => { const M = L(); el.innerHTML = `<label class="ck" style="margin-top:0"><input type="checkbox"${gd ? " checked" : ""}>Đặt trong giao dịch</label><pre class="lenh" style="font-size:.78rem">${M.map((x, i) => `<span style="display:block;padding:0 .3rem;border-radius:4px;${i === b ? "background:#0b6e6e" : i < b && b !== 99 ? "opacity:.5" : ""}">${SQLO.to(x)}</span>`).join("")}</pre><div class="stats"><span>TK 1234 <b>${vn(A[0])}</b></span><span>TK 5678 <b>${vn(A[1])}</b></span><span>Tổng <b>${vn(A[0] + A[1])}</b></span></div><div class="say${tat ? (A[0] + A[1] === 1500 ? " ok" : " no") : ""}" aria-live="polite"><p>${tat || (b >= M.length ? "Chuyển xong 300." : "Chạy từng lệnh, hoặc cho mất điện bất cứ lúc nào.")}</p></div><div class="row"><button class="btn main" type="button"${b >= M.length ? " disabled" : ""}>Chạy lệnh tiếp</button><button class="btn" type="button"${b === 99 ? " disabled" : ""}>Mất điện</button><button class="btn" type="button">Làm lại</button></div>`; const n = $$(".btn", el); n[0].onclick = chay; n[1].onclick = dien; n[2].onclick = lai; $("input", el).onchange = (e) => { gd = e.target.checked; lai(); }; }; lai();
  });
  const DE = "Mỗi lượt có 2 bài trên cơ sở dữ liệu QLSV.";
  for (const [a, k] of [["xem", "xem"], ["thutuc", "thutuc"], ["viethh", "viethh"], ["vietg", "vietg"]]) part(() => SQLO.viet($("#g-" + a), a, DE + (a === "thutuc" || a === "viethh" || a === "vietg" ? " Bạn chỉ cần viết phần CREATE, trang sẽ tự gọi thử." : ""), [[B[k], 2]]));

  /* Trong trigger có gì */
  part(function () {
    const O = [["SV01", "0905000101"], ["SV02", "0905000102"]], W = [["SV01", "0905999999"], ["SV02", "0905999999"]], V = [["INSERT hai dòng", [], [["SV31", "0905000131"], ["SV32", "0905000132"]]], ["UPDATE hai dòng", O, W], ["DELETE hai dòng", O, []]]; const T = (R) => (R.length ? `<table class="nho"><tr><th>IDSV</th><th>SDT</th></tr>${R.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join("")}</table>` : '<p class="note">rỗng</p>');
    $("#tg-v").innerHTML = V.map((x) => `<button class="btn" type="button">${x[0]}</button>`).join(""); const bs = $$("#tg-v .btn"); bs.forEach((b, i) => (b.onclick = () => { bs.forEach((x) => x.setAttribute("aria-pressed", x === b)); const [, d, n] = V[i], m = Math.max(d.length, n.length); $("#tg-k").innerHTML = `<div class="doi"><div><h3>SQL Server: chạy 1 lần</h3><p><code>deleted</code></p>${T(d)}<p><code>inserted</code></p>${T(n)}</div><div><h3>MySQL: chạy ${m} lần</h3>${Array.from({ length: m }, (_, k) => `<p>Lần ${k + 1}: <code>OLD</code> ${d[k] ? `= (${d[k].join(", ")})` : "không có"}; <code>NEW</code> ${n[k] ? `= (${n[k].join(", ")})` : "không có"}</p>`).join("")}</div></div>`; })); bs[1].click();
  });

  /* Tính số dư */
  part(() => deck($("#g-giaodich"), "giaodich", "Năm kịch bản sinh ngẫu nhiên. Mỗi lệnh UPDATE đều chạy thành công. Tính số dư tài khoản 1234 sau câu lệnh cuối.", () => shuffle([0, 1, 2, 3, 4]).map((k) => {
    const b = rand(8, 20) * 100, [x, y, z] = shuffle([100, 200, 300, 400, 500]).slice(0, 3), my = SQLO.He.cur === "my", BG = my ? "START TRANSACTION;" : "BEGIN TRANSACTION;", U = (d) => `UPDATE TAIKHOAN SET SoDu = SoDu ${d < 0 ? "-" : "+"} ${Math.abs(d)} WHERE SoTK = 1234;`;
    const [L, a, why] = [
      [[BG, U(-x), U(y), "ROLLBACK;", U(z)], b + z, "Hai lệnh đầu bị hoàn tác. Lệnh cuối nằm ngoài giao dịch, tự chốt ngay."],
      [[U(-x), BG, U(y), "ROLLBACK;"], b - x, "Lệnh đầu đã tự chốt trước khi giao dịch bắt đầu, ROLLBACK không đụng tới."],
      [[BG, U(-x), "COMMIT;", BG, U(y), "ROLLBACK;"], b - x, "Giao dịch thứ nhất đã COMMIT. Chỉ giao dịch thứ hai bị hủy."],
      [[BG, U(-x), my ? "SAVEPOINT A;" : "SAVE TRANSACTION A;", U(-y), my ? "ROLLBACK TO SAVEPOINT A;" : "ROLLBACK TRANSACTION A;", U(z), "COMMIT;"], b - x + z, "Quay về điểm lưu A chỉ hủy những lệnh sau A. Giao dịch vẫn mở và được COMMIT."],
      [[BG, U(-x), U(-y), "COMMIT;", U(z)], b - x - y + z, "Mọi lệnh đều có hiệu lực."],
    ][k]; const s = new Set([b, b - x + y + z, b - x + y, b - x - y, b + y, b + z, b - x + z, b - y].filter((v) => v !== a)); return { id: "d7-gd", q: `Số dư ban đầu của tài khoản 1234 là ${vn(b)}.<pre class="lenh">${SQLO.to(L.join("\n"))}</pre>Số dư cuối cùng?`, o: [vn(a), ...shuffle([...s]).slice(0, 3).map((v) => vn(v))], a: vn(a), why };
  })));
  part(() => SQLO.luyen($("#ct-k"), B.chuyen));
  part(() => deck($("#g-ontap"), "ontap", "Mười câu lấy ngẫu nhiên từ ngân hàng của chương.", () => draw("ontap", B.ontap, 10)));
})();
