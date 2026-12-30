(function () {
  "use strict";
  const { $, $$, deck, chapter, draw, shuffle, part } = UI, { esc, say, vong, soi, xep, rand } = CNS, { svg, tt, quanhe, chuLD, lenhSQL, MAU } = ERD, B = window.KPDL[24];
  chapter(24); part(SQLO.tuTrang);
  const GD = (ka, kb, gop) => ({ te: [{ id: "e1", ten: "GIAOVIEN", x: 130, y: 110, tt: tt("MaGV*,HoTen") }, { id: "e2", ten: "LOPTINCHI", x: 540, y: 110, tt: tt("MaLopTC*,TenLopTC") }], mqh: [{ id: "m1", ten: "Giảng dạy", x: 335, y: 110, a: "e1", b: "e2", ka, kb, gop, bang: "GIANGDAY", tt: [] }] });

  /* Mở đầu: một câu đi qua sáu bước */
  part(function () {
    const M = GD("1", "n"), L = [["Lời kể", '<p class="card-q">"Mỗi thầy cô dạy vài lớp, còn lớp nào thì cũng có một thầy hoặc cô đứng lớp thôi."</p>'], ["Danh từ", '<p class="card-q">"Mỗi <b style="color:var(--c1)">thầy cô</b> dạy vài <b style="color:var(--c1)">lớp</b>, còn <b style="color:var(--c1)">lớp</b> nào thì cũng có một <b style="color:var(--c1)">thầy hoặc cô</b> đứng lớp thôi."</p><p>Hai danh từ: giáo viên và lớp.</p>'], ["Câu nghiệp vụ", "<p>Một giáo viên dạy nhiều lớp. Một lớp do một giáo viên dạy.</p>"], ["ERD", `<div class="erd">${svg(M)}</div>`], ["Bảng", `<div class="lds">${chuLD(quanhe(M))}</div><p>Khóa của phía 1 sang phía n.</p>`], ["Lệnh SQL", `<pre class="lenh">${esc(lenhSQL(M, "ss"))}</pre>`]]; let i = 0; const el = $("#di");
    const ve = () => { el.innerHTML = `<p class="num" style="margin-top:0">Bước ${i + 1}/6. ${L[i][0]}</p><div style="min-height:13rem">${L[i][1]}</div><div class="row"><button class="btn" type="button"${i ? "" : " disabled"}>Lùi</button><button class="btn main" type="button">${i < 5 ? "Bước tiếp" : "Xem lại"}</button></div>`; SQLO.tatTo(el); const b = $$(".btn", el); b[0].onclick = () => { i--; ve(); }; b[1].onclick = () => { i = (i + 1) % 6; ve(); $$(".btn", el)[1].focus({ preventScroll: true }); }; }; ve();
  });
  part(() => vong($("#g-sau"), "sau", "Hai lượt. Bấm mũi tên để chuyển từng việc lên hoặc xuống.", () => draw("sau", B.sau, 2).map(xep)));
  part(() => vong($("#g-danhtu"), "danhtu", "Hai đoạn mô tả. Bấm vào những cụm từ nên thành tập thực thể, bỏ qua thuộc tính và những thứ chỉ có một.", () => draw("danhtu", B.danhtu, 2).map((b) => soi({ ...b, d: b.d.map((p) => p.filter((x) => x !== "")) }))));

  /* Đổi tỉ số */
  part(function () {
    const V = [["1-n: một giáo viên, nhiều lớp", GD("1", "n")], ["n-1: một lớp, nhiều giáo viên", GD("n", "1")], ["n-n", GD("n", "n")], ["1-1, giữ hai bảng", GD("1", "1")], ["1-1, gộp", GD("1", "1", true)]]; let i = 0, he = "ss";
    $("#tn-v").innerHTML = V.map((x) => `<button class="btn" type="button">${x[0]}</button>`).join(""); $("#tn-h").innerHTML = '<div class="he"><button type="button">SQL Server</button><button type="button">MySQL</button></div>';
    const ve = () => { const M = V[i][1], R = quanhe(M); $$("#tn-v .btn").forEach((b, k) => b.setAttribute("aria-pressed", k === i)); $$("#tn-h button").forEach((b, k) => b.setAttribute("aria-pressed", (k ? "my" : "ss") === he)); $("#tn-e").innerHTML = svg(M); $("#tn-l").innerHTML = chuLD(R); $("#tn-g").innerHTML = R.giai.map((g) => `<li>${esc(g[0])}</li>`).join(""); const p = $("#tn-s"); delete p.dataset.to; p.textContent = lenhSQL(M, he); SQLO.tatTo($("#tn")); };
    $$("#tn-v .btn").forEach((b, k) => (b.onclick = () => { i = k; ve(); })); $$("#tn-h button").forEach((b, k) => (b.onclick = () => { he = k ? "my" : "ss"; ve(); })); ve();
  });
  part(() => deck($("#g-quytac"), "quytac", "Mỗi lượt có 10 tình huống, chọn quy tắc chuyển sang bảng.", () => shuffle(B.Q.flatMap((n) => draw("quytac", B.quytac.filter((q) => q.a === n), 2))), B.Q));

  /* Lược đồ nào đúng */
  part(function () {
    const C = [["KHACHHANG", "MaKH", "HOADON", "SoHD", "Có"], ["NXB", "MaNXB", "SACH", "MaSach", "Phát hành"], ["DUAN", "MaDA", "NHANVIEN", "MaNV", "Có"], ["BACSI", "MaBS", "BENHNHAN", "MaBN", "Khám"], ["PHONG", "SoPhong", "SINHVIEN", "MaSV", "Chứa"], ["TOUR", "MaTour", "DIEMDEN", "MaDD", "Ghé"], ["TACGIA", "MaTG", "BAIBAO", "MaBB", "Viết"]];
    const f = (a, ka, b, kb, r) => { const g = `<u>${ka}</u>`, h = `<u>${kb}</u>`, n = ERD.ten(r).toUpperCase(); return { "1n": `${a}(${g}); ${b}(${h}, <i>${ka}</i>)`, n1: `${a}(${g}, <i>${kb}</i>); ${b}(${h})`, nn: `${a}(${g}); ${b}(${h}); ${n}(<i>${g}</i>, <i>${h}</i>)`, hai: `${a}(${g}, <i>${kb}</i>); ${b}(${h}, <i>${ka}</i>)`, nk: `${a}(${g}); ${b}(${h}); ${n}(<i>${g}</i>, <i>${kb}</i>)` }; };
    deck($("#g-luocdo4"), "luocdo4", "Sáu sơ đồ sinh ngẫu nhiên. Chọn lược đồ đúng. Khóa chính gạch chân, khóa ngoại màu cam.", () => shuffle(C).slice(0, 6).map((c, i) => { const k = ["1n", "n1", "nn"][(i + rand(0, 2)) % 3], F = f(...c), M = { te: [{ id: "e1", ten: c[0], x: 110, y: 110, tt: tt(c[1] + "*") }, { id: "e2", ten: c[2], x: 510, y: 110, tt: tt(c[3] + "*") }], mqh: [{ id: "m1", ten: c[4], x: 310, y: 110, a: "e1", b: "e2", ka: k[0], kb: k[1], tt: [] }] }, w = (x) => x.replace(/<(\/?)u>/g, "<$1u>").replace(/<i>/g, '<span style="color:var(--c1)">').replace(/<\/i>/g, "</span>"), O = [k, ...["1n", "n1", "nn", "hai", "nk"].filter((x) => x !== k).sort((x, y) => (["hai", "nk"].includes(x) ? 1 : 0) - (["hai", "nk"].includes(y) ? 1 : 0)).slice(0, 2), k === "nn" ? "nk" : "hai"].map((x) => w(F[x])); return { id: "d4-ld", q: `<div class="erd" style="margin-bottom:.5rem">${svg(M)}</div>Lược đồ nào đúng?`, o: O, a: O[0], why: k === "nn" ? "Quan hệ n-n: bảng trung gian, khóa chính gồm cả hai khóa." : `Phía n là ${k === "1n" ? c[2] : c[0]}, khóa ngoại nằm ở đó.` }; }));
  });

  /* Cửa hàng sách ABC */
  part(function () {
    const M = MAU.sach(), R = quanhe(M); let he = "ss"; const el = $("#abc-k");
    const L = [["Danh từ", () => "<p>Nhà xuất bản, phiếu xuất, đầu sách, gian hàng, nhân viên là tập thực thể. Số phiếu, ngày xuất là thuộc tính của phiếu. Số lượng gắn với một đầu sách trong một phiếu, nên là thuộc tính của mối quan hệ. Cửa hàng ABC chỉ có một, bỏ qua.</p>"], ["Câu nghiệp vụ", () => "<ul><li>Một nhà xuất bản có nhiều phiếu xuất, mỗi phiếu của một nhà xuất bản.</li><li>Một nhà xuất bản phát hành nhiều sách, mỗi sách của một nhà xuất bản.</li><li>Một phiếu gồm nhiều sách, một sách có ở nhiều phiếu, kèm số lượng.</li><li>Một gian hàng bày nhiều sách, mỗi sách ở một gian hàng.</li><li>Một gian hàng nhiều nhân viên, một nhân viên nhiều gian hàng.</li><li>Một nhân viên quản lý nhiều nhân viên.</li></ul>"], ["ERD", () => `<div class="erd">${svg(M)}</div><p>Mở <a href="../xuong-erd/">xưởng ERD</a>, chọn mẫu Cửa hàng sách ABC để tự sửa sơ đồ này.</p>`], ["Lược đồ", () => `<div class="lds">${chuLD(R)}</div><ul>${R.giai.map((g) => `<li>${esc(g[0])}</li>`).join("")}</ul>`], ["Lệnh tạo bảng", () => `<div class="row"><div class="he">${["SQL Server", "MySQL"].map((x, i) => `<button type="button" aria-pressed="${(i ? "my" : "ss") === he}">${x}</button>`).join("")}</div></div><pre class="lenh">${esc(lenhSQL(M, he))}</pre><p class="note">Kiểu dữ liệu do trang đoán theo tên cột, bạn cần xem lại từng cột.</p>`]];
    $("#abc-v").innerHTML = L.map((x, i) => `<button class="btn" type="button">${i + 1}. ${x[0]}</button>`).join(""); const bs = $$("#abc-v .btn"), mo = (i) => { bs.forEach((x, k) => x.setAttribute("aria-pressed", k === i)); el.innerHTML = L[i][1](); SQLO.tatTo(el); $$(".he button", el).forEach((b, k) => (b.onclick = () => { he = k ? "my" : "ss"; mo(i); })); }; bs.forEach((b, i) => (b.onclick = () => mo(i)));
  });
  part(() => vong($("#g-soi4"), "soi4", "Hai lược đồ. Bấm vào những cột đặt sai chỗ. Chọn nhầm cột đúng bị trừ điểm.", () => draw("soi4", B.soi4, 2).map(soi)));
  part(() => deck($("#g-ontap"), "ontap", "Mười câu lấy ngẫu nhiên từ ngân hàng của chương.", () => draw("ontap", B.ontap, 10)));
})();
