(function () {
  "use strict";
  const { $, $$, deck, chapter, draw, shuffle, part } = UI, { esc, say } = CNS, B = window.KPDL[21];
  chapter(21); part(SQLO.tuTrang);
  const phanloai = (act, N, k, intro) => part(() => deck($("#g-" + act), act, intro, () => shuffle(N.flatMap((n) => draw(act, B[act].filter((q) => q.a === n), k))), N));

  /* Mở đầu: sửa địa chỉ trong bảng lặp */
  part(function () {
    const el = $("#mo-dau"), D = [["SV04", "Phạm Hoài Dung", "Huế", "CSDL-N02"], ["SV04", "Phạm Hoài Dung", "Huế", "QTCSDL-N01"], ["SV01", "Nguyễn Minh An", "Huế", "CSDL-N01"], ["SV04", "Phạm Hoài Dung", "Huế", "KPDL-N01"]];
    el.innerHTML = `<p style="margin-top:0"><b>Việc cần làm:</b> Phạm Hoài Dung chuyển vào Đà Nẵng. Sửa địa chỉ trong bảng.</p><div class="scroll"><table class="nho"><tr><th>Họ tên</th><th>Địa chỉ</th><th>Lớp</th></tr>${D.map((d, i) => `<tr><td>${d[1]}</td><td><input type="text" value="${d[2]}" data-i="${i}" aria-label="Địa chỉ dòng ${i + 1}" style="min-width:7rem"></td><td>${d[3]}</td></tr>`).join("")}</table></div><div class="row"><button class="btn main" type="button">Tôi sửa xong rồi</button></div><div class="say" aria-live="polite"></div>`;
    $(".btn", el).onclick = () => { const v = $$("input", el).map((x) => x.value.trim().toLowerCase().normalize("NFC")), d = [0, 1, 3].map((i) => v[i]), k = new Set(d).size, dn = d.filter((x) => /^(tp\.? ?)?(đà nẵng|da nang)$/.test(x)).length; say($(".say", el), v[2] !== "huế" ? "Bạn đã sửa nhầm cả địa chỉ của Nguyễn Minh An." : !dn ? "Địa chỉ vẫn chưa thành Đà Nẵng." : dn < 3 || k > 1 ? `Bây giờ Dung có ${k} địa chỉ khác nhau. Người đọc bảng không biết tin dòng nào. Đây là lỗi không nhất quán do dữ liệu bị lặp.` : "Bạn đã sửa đủ ba dòng cho một thay đổi. Bảng thật có hàng nghìn dòng và nhiều người cùng sửa. Tách địa chỉ sang bảng sinh viên thì chỉ còn một chỗ phải sửa.", dn === 3 && k === 1 && v[2] === "huế" ? "ok" : "no"); };
  });
  phanloai("loaidl", B.N1, 3, "Mỗi lượt có 9 mục. Tự hỏi: có chia được thành các cột giống nhau cho mọi dòng không?");
  phanloai("nhuoc", B.N2, 2, "Mỗi lượt có 8 sự cố. Chọn nhược điểm gây ra sự cố đó.");
  phanloai("mucnao", B.N3, 3, "Mỗi lượt có 9 việc. Chọn mức mà việc đó tác động tới.");
  phanloai("luocdo", B.N4, 3, "Mỗi lượt có 9 thao tác. Bạn chưa cần thuộc cú pháp, chỉ cần đoán câu lệnh đụng tới thiết kế hay tới dữ liệu.");

  /* Một bảng lớn hay ba bảng nhỏ */
  part(function () {
    const S = { SV04: ["Phạm Hoài Dung", "Huế"], SV01: ["Nguyễn Minh An", "Huế"], SV07: ["Võ Thanh Hà", "Quảng Nam"] }, L = { L02: "CSDL-N02", L03: "QTCSDL-N01", L04: "KPDL-N01" }, K = [["SV04", "L02", "9,2"], ["SV04", "L03", "8,7"], ["SV04", "L04", "8,9"], ["SV01", "L03", "9,0"], ["SV07", "L02", "8,0"]];
    const V = [
      { t: "Dung đổi địa chỉ", a: (r) => (r[0] === "SV04" ? { 2: "Đà Nẵng" } : 0), b: { sv: { SV04: { 2: "Đà Nẵng" } } }, s: "Cách A phải sửa 3 ô, sót một ô là sai. Cách B sửa đúng 1 ô." },
      { t: "Hà hủy đăng ký duy nhất", a: (r) => (r[0] === "SV07" ? "xoa" : 0), b: { dk: { 4: "xoa" } }, s: "Cách A xóa dòng đăng ký là mất luôn họ tên và địa chỉ của Hà. Cách B chỉ mất dòng đăng ký, hồ sơ sinh viên còn nguyên." },
      { t: "Mở lớp mới chưa có ai học", a: () => 0, them: ["", "", "", "L07", "TMDT-N01", ""], b: { lopthem: ["L07", "TMDT-N01"] }, s: "Cách A phải thêm một dòng bỏ trống mã sinh viên, họ tên, địa chỉ. Cách B thêm một dòng vào bảng lớp." },
      { t: "Đổi tên lớp L03", a: (r) => (r[1] === "L03" ? { 4: "QTCSDL-N1" } : 0), b: { lop: { L03: { 1: "QTCSDL-N1" } } }, s: "Cách A sửa 2 ô, bằng số sinh viên của lớp. Lớp có 60 người thì sửa 60 ô. Cách B sửa 1 ô." },
    ];
    const o = (v, m) => `<td${m === "xoa" ? ' style="background:var(--no-bg);text-decoration:line-through"' : m ? ' style="background:#fdebd9;font-weight:600"' : ""}>${v}</td>`, T = (h, R) => `<table class="nho"><tr>${h.map((x) => `<th>${x}</th>`).join("")}</tr>${R.join("")}</table>`;
    const ve = (v) => {
      $("#tach-a").innerHTML = T(["Mã SV", "Họ tên", "Địa chỉ", "Mã lớp", "Tên lớp", "Điểm"], K.map((r) => { const d = [r[0], ...S[r[0]], r[1], L[r[1]], r[2]], m = v ? v.a(r) : 0; return `<tr>${d.map((x, i) => o(m && m !== "xoa" && m[i] ? m[i] : x, m === "xoa" ? "xoa" : m && m[i])).join("")}</tr>`; }).concat(v && v.them ? [`<tr>${v.them.map((x) => (x ? o(x, 1) : '<td style="background:var(--no-bg)">trống</td>')).join("")}</tr>`] : []));
      const b = (v && v.b) || {}; $("#tach-b").innerHTML = T(["Mã SV", "Họ tên", "Địa chỉ"], Object.entries(S).map(([k, d]) => { const m = (b.sv && b.sv[k]) || {}; return `<tr>${[k, ...d].map((x, i) => o(m[i] || x, m[i])).join("")}</tr>`; })) + T(["Mã lớp", "Tên lớp"], Object.entries(L).map(([k, d]) => { const m = (b.lop && b.lop[k]) || {}; return `<tr>${[k, d].map((x, i) => o(m[i] || x, m[i])).join("")}</tr>`; }).concat(b.lopthem ? [`<tr>${b.lopthem.map((x) => o(x, 1)).join("")}</tr>`] : [])) + T(["Mã SV", "Mã lớp", "Điểm"], K.map((r, i) => `<tr>${r.map((x) => o(x, b.dk && b.dk[i])).join("")}</tr>`));
      say($("#tach-s"), v ? v.s : "Cách A có 5 dòng, họ tên và địa chỉ của Dung lặp 3 lần.");
    };
    $("#tach-v").innerHTML = V.map((v) => `<button class="btn" type="button" aria-pressed="false">${v.t}</button>`).join(""); $$("#tach-v .btn").forEach((b, i) => (b.onclick = () => { $$("#tach-v .btn").forEach((x) => x.setAttribute("aria-pressed", x === b)); ve(V[i]); })); ve();
  });

  /* Ba mức */
  part(function () {
    const D = DULIEU.bang, k = $("#muc-k"), T = (h, R) => `<div class="scroll"><table class="nho"><tr>${h.map((x) => `<th>${x}</th>`).join("")}</tr>${R.map((r) => `<tr>${r.map((x) => `<td>${esc(x ?? "")}</td>`).join("")}</tr>`).join("")}</table></div>`, lop = (id) => D.LOP.find((l) => l[0] === id)[1], hex = (s) => [...new TextEncoder().encode(s)].map((x) => x.toString(16).padStart(2, "0")).join(" ");
    const M = [
      ["Mức ngoài: sinh viên An", () => "<p>An đăng nhập, chỉ thấy lớp và điểm của mình.</p>" + T(["Lớp", "Điểm"], D.DK.filter((d) => d[0] === "SV01").map((d) => [lop(d[1]), String(d[2]).replace(".", ",")]))],
      ["Mức ngoài: văn phòng khoa", () => "<p>Văn phòng khoa thấy sĩ số thật của từng lớp, không thấy điểm.</p>" + T(["Lớp", "Đã đăng ký", "Sĩ số tối đa"], D.LOP.map((l) => [l[1], D.DK.filter((d) => d[1] === l[0]).length, l[4]]))],
      ["Mức khái niệm", () => '<p>Năm bảng, khóa chính gạch chân, khóa ngoại màu cam. Đây là thứ người thiết kế và người viết truy vấn làm việc cùng.</p><div class="lds"><div>SV(<u>IDSV</u>, HoTen, NgaySinh, DiaChi, SDT)</div><div>GV(<u>IDGV</u>, HoTen, NgaySinh, DiaChi, SDT)</div><div>HOCPHAN(<u>IDHP</u>, TenHP)</div><div>LOPTC(<u>IDLopTC</u>, TenLopTC, TGBatDau, TGKetThuc, SiSo, <i>IDGV</i>, <i>IDHP</i>)</div><div>TCDANGKY(<i><u>IDSV</u></i>, <i><u>IDLopTC</u></i>, Diem)</div></div>'],
      ["Mức vật lý", () => `<p>Trên đĩa, dòng của SV01 là một dãy byte nằm trong một trang của tệp dữ liệu (SQL Server chia trang 8 KB). Hình dưới chỉ minh họa phần chữ, chưa có phần đầu trang và đầu bản ghi.</p><pre class="lenh">${["SV01", "Nguyễn Minh An", "2005-03-14", "Huế"].map((x) => `${hex(x)}   ${x}`).join("\n")}</pre>`],
    ];
    $("#muc-v").innerHTML = M.map((m) => `<button class="btn" type="button">${m[0]}</button>`).join(""); const bs = $$("#muc-v .btn"); bs.forEach((b, i) => (b.onclick = () => { bs.forEach((x) => x.setAttribute("aria-pressed", x === b)); k.innerHTML = M[i][1](); })); bs[0].click();
  });

  /* Lược đồ và thể hiện */
  part(function () {
    const N = ["INSERT INTO HOCPHAN VALUES ('HP07', N'Kinh tế lượng')", "ALTER TABLE HOCPHAN ADD SoTinChi INT", "UPDATE HOCPHAN SET SoTinChi = 3", "DELETE FROM HOCPHAN WHERE IDHP = 'HP07'", "SELECT * FROM HOCPHAN"]; let m = null, cu = ["", ""];
    const doc = () => { const r = m.chay("SELECT * FROM HOCPHAN").find((x) => x.k === "bang"); return [`HOCPHAN(<u>IDHP</u>${r.cot.slice(1).map((c) => ", " + c.ten).join("")})`, `<div class="scroll"><table class="nho"><tr>${r.cot.map((c) => `<th>${c.ten}</th>`).join("")}</tr>${r.dong.map((d) => `<tr>${d.map((x) => `<td>${x == null ? "NULL" : esc(x)}</td>`).join("")}</tr>`).join("")}</table></div>`]; }, ve = (v) => { $("#lds-a").innerHTML = v[0]; $("#lds-b").innerHTML = v[1]; };
    $("#lds-n").innerHTML = N.map((x) => `<button class="btn" type="button" style="font:400 .85rem var(--mono);text-align:left">${esc(x)}</button>`).join("") + '<button class="btn" type="button">Làm lại</button>'; const bs = $$("#lds-n .btn"), s = $("#lds-s");
    const mo = async () => { m = await SQLO.tao("ss", "QLSV"); cu = doc(); ve(cu); };
    bs.forEach((b, i) => (b.onclick = async () => { try { if (!m || i === N.length) { await mo(); if (i === N.length) return say(s, "Đã trở về ban đầu."); } const l = m.chay(N[i]).find((r) => r.k === "loi"); if (l) return say(s, /SoTinChi/.test(l.chu) ? (i === 2 ? "Bảng chưa có cột SoTinChi. Chạy lệnh ALTER TABLE trước." : "Cột SoTinChi đã có rồi. Lược đồ không cho hai cột trùng tên.") : /duplicate/i.test(l.chu) ? "Đã có HP07 rồi. Khóa chính không cho trùng." : i === 0 ? "Bảng nay có ba cột mà lệnh chỉ đưa hai giá trị. Lược đồ đổi thì câu lệnh cũ có thể hỏng. Nên ghi rõ tên cột: INSERT INTO HOCPHAN (IDHP, TenHP) VALUES ..." : l.chu, "no"); const moi = doc(), a = moi[0] !== cu[0], c = moi[1].replace(/<th>.*?<\/th>/g, "") !== cu[1].replace(/<th>.*?<\/th>/g, ""); cu = moi; ve(moi); say(s, a ? "Lược đồ đổi: bảng có thêm cột. Các dòng cũ nhận NULL ở cột mới." : c ? "Thể hiện đổi, lược đồ giữ nguyên." : "Không có gì đổi.", "ok"); } catch (e) { console.error(e); say(s, "Chưa tải được máy SQL. Kiểm tra mạng rồi thử lại.", "no"); } }));
    say(s, "Bấm một lệnh để bắt đầu."); new IntersectionObserver((e, ob) => { if (e.some((x) => x.isIntersecting) && !m) { ob.disconnect(); mo().catch(() => {}); } }, { rootMargin: "300px" }).observe($("#lds"));
  });
  part(() => deck($("#g-ontap"), "ontap", "Mười câu lấy ngẫu nhiên từ ngân hàng của chương.", () => draw("ontap", B.ontap, 10)));
})();
