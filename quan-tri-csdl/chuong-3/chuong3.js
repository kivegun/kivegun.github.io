(function () {
  "use strict";
  const { $, $$, vn, deck, chapter, draw, shuffle, part } = UI, { esc, say, pick, rand, vong } = CNS, { svg, tt, soan, MAU } = ERD, B = window.KPDL[23];
  chapter(23);
  const phanloai = (act, N, k, intro) => part(() => deck($("#g-" + act), act, intro, () => shuffle(N.flatMap((n) => draw(act, B[act].filter((q) => q.a === n), k))), N));
  const hai = (a, b, r, ka, kb, o) => ({ te: [{ id: "e1", ten: a, x: 110, y: 110, tt: tt((o && o.ta) || "") .filter((x) => x.ten) }, { id: "e2", ten: b, x: 510, y: 110, tt: tt((o && o.tb) || "").filter((x) => x.ten) }], mqh: [{ id: "m1", ten: r, x: 310, y: 110, a: "e1", b: "e2", ka, kb, tt: tt((o && o.tr) || "").filter((x) => x.ten) }] });

  /* Mở đầu */
  part(function () {
    const M = MAU.sinhvien(); M.te = M.te.slice(0, 2); M.mqh = M.mqh.slice(0, 1); M.te[1].x = 560; M.mqh[0].x = 372; const el = $("#hinh"); let c = null;
    const loi = (id) => { const [i, j] = id.split("."), n = [...M.te, ...M.mqh].find((x) => x.id === i); if (j != null) { const t = n.tt[+j]; return t.khoa ? `<b>${t.ten}</b> gạch chân: thuộc tính khóa, phân biệt từng ${n.ten === "SINHVIEN" ? "sinh viên" : "lớp"}.` : n.id === "m1" ? "<b>Diem</b> nối với hình thoi: thuộc tính của mối quan hệ. Phải biết ai học lớp nào mới có điểm." : `<b>${t.ten}</b>: thuộc tính, một đặc điểm cần lưu.`; } return n.id === "m1" ? "<b>Đăng ký</b>: mối quan hệ. Hai cung không có mũi tên, một sinh viên học nhiều lớp và một lớp có nhiều sinh viên." : `<b>${n.ten}</b>: tập thực thể, sau này thành một bảng.`; };
    const ve = () => { el.innerHTML = `<div class="erd">${svg(M, { chon: c })}</div><div class="say" aria-live="polite"></div>`; say($(".say", el), c ? loi(c) : "Bấm vào một hình bất kỳ."); $$(".dt", el).forEach((g) => { g.style.cursor = "pointer"; g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); const f = () => { c = g.dataset.id; ve(); }; g.onclick = f; g.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); $(`[data-id="${c}"]`, el).focus(); } }; }); }; ve();
  });
  part(function () {
    $("#vd-dk").innerHTML = svg(hai("SINHVIEN", "LOPTINCHI", "Đăng ký", "n", "n", { ta: "MaSV*,HoTen", tb: "MaLopTC*,TenLopTC", tr: "Diem" }));
    $("#vd-px").innerHTML = svg({ te: [{ id: "e1", ten: "NHANVIEN", x: 120, y: 120, tt: tt("MaNV*,HoTen") }], mqh: [{ id: "m1", ten: "Quản lý", x: 350, y: 120, a: "e1", b: "e1", ka: "1", kb: "n", tt: [] }] });
    $("#vd-isa").innerHTML = svg({ te: [{ id: "e1", ten: "NHANVIEN", x: 210, y: 90, tt: tt("MaNV*,HoTen") }, { id: "e2", ten: "GIAMDOC", x: 100, y: 290, tt: tt("PhuCap") }, { id: "e3", ten: "GIAMSAT", x: 320, y: 290, tt: tt("CaTruc") }], mqh: [{ id: "m1", ten: "ISA", x: 130, y: 190, a: "e1", b: "e2", isa: true, tt: [] }, { id: "m2", ten: "ISA", x: 290, y: 190, a: "e1", b: "e3", isa: true, tt: [] }] });
  });

  /* Thực thể hay thuộc tính */
  part(function () {
    const C = [["Chỉ cần in địa chỉ lên phiếu giao hàng", { te: [{ id: "e1", ten: "KHACHHANG", x: 200, y: 120, tt: tt("MaKH*,HoTen,DiaChi") }], mqh: [] }, "Địa chỉ là thuộc tính của khách hàng. Đơn giản nhất và đủ dùng."], ["Thống kê khách theo từng phường, tỉnh", { te: [{ id: "e1", ten: "KHACHHANG", x: 230, y: 120, tt: tt("MaKH*,HoTen,SoNhaDuong,Phuong,Tinh") }], mqh: [] }, "Tách thuộc tính gộp thành các phần nhỏ. Để cả chuỗi thì không nhóm theo tỉnh được, vì mỗi người gõ một kiểu."], ["Một khách có nhiều địa chỉ nhận hàng, mỗi địa chỉ có người nhận riêng", hai("KHACHHANG", "DIACHI", "Nhận tại", "1", "n", { ta: "MaKH*,HoTen", tb: "MaDC*,NguoiNhan,ChiTiet" }), "Địa chỉ có đặc điểm riêng và lặp nhiều lần cho một khách, nên trở thành tập thực thể."]];
    $("#thuc-v").innerHTML = C.map((x) => `<button class="btn" type="button">${x[0]}</button>`).join(""); const bs = $$("#thuc-v .btn"); bs.forEach((b, i) => (b.onclick = () => { bs.forEach((x) => x.setAttribute("aria-pressed", x === b)); $("#thuc-k").innerHTML = svg(C[i][1]); say($("#thuc-s"), C[i][2]); })); bs[0].click();
  });
  phanloai("kyhieu", B.N1, 2, "Mỗi lượt có 8 mục. Chọn hình dùng để vẽ mục đó.");

  /* Suy ra tỉ số */
  part(function () {
    const el = $("#tiso-k"); let i = 0, v = ["", ""];
    const ve = () => { const [a, b, r, ta, tb] = B.cap[i], ok = v[0] && v[1]; el.innerHTML = `<label class="f">Cặp thực thể<select>${B.cap.map((c, k) => `<option value="${k}"${k === i ? " selected" : ""}>${c[0]} và ${c[1]}</option>`).join("")}</select></label><div class="two">${[[ta, tb], [tb, ta]].map(([x, y], k) => `<fieldset style="border:0;padding:0;margin:.6rem 0"><legend class="f">Một ${x} đi với tối đa mấy ${y}?</legend>${["1", "n"].map((z) => `<label class="ck" style="display:inline-flex;margin-right:1.2rem"><input type="radio" name="ts${k}" value="${z}"${v[k] === z ? " checked" : ""}>${z === "1" ? "Một" : "Nhiều"}</label>`).join("")}</fieldset>`).join("")}</div>${ok ? `<div class="erd">${svg(hai(a, b, r, v[1], v[0]))}</div><p>Quan hệ ${v[1] === v[0] ? (v[0] === "1" ? "1-1" : "n-n") : "1-n"}. Chữ ghi cạnh ${b} là câu trả lời cho câu hỏi về một ${ta}, tức là đọc từ bên này rồi ghi ở bên kia.</p><p class="note">Đáp án tùy quy định của nơi bạn khảo sát. Phải hỏi người dùng, không tự đoán.</p>` : '<p class="note">Trả lời cả hai câu để thấy sơ đồ.</p>'}`; $("select", el).onchange = (e) => { i = +e.target.value; v = ["", ""]; ve(); }; $$("input", el).forEach((x) => (x.onchange = () => { v[+x.name[2]] = x.value; ve(); $(`input[name=${x.name}][value="${x.value}"]`, el).focus(); })); }; ve();
  });
  phanloai("tiso2", B.N2, 3, "Mỗi lượt có 9 mô tả. Hỏi từ cả hai phía rồi mới chọn.");

  /* Đọc sơ đồ */
  part(() => deck($("#g-docsd"), "docsd", "Sáu sơ đồ được sinh ngẫu nhiên. Chọn câu mô tả đúng quy tắc mà sơ đồ thể hiện, kể cả khi quy tắc đó lạ so với đời thật.", () => shuffle(B.cap).slice(0, 6).map(([a, b, r, ta, tb], i) => {
    const [ka, kb] = [["1", "n"], ["n", "1"], ["n", "n"], ["1", "1"]][(i + rand(0, 1)) % 4], c = (x, y) => `Một ${ta} có tối đa ${y === "1" ? "một" : "nhiều"} ${tb}, một ${tb} có tối đa ${x === "1" ? "một" : "nhiều"} ${ta}`.replace(/tối đa nhiều/g, "nhiều"), T = [["1", "n"], ["n", "1"], ["n", "n"], ["1", "1"]];
    return { id: "d3-doc", q: `<div class="erd" style="margin-bottom:.5rem">${svg(hai(a, b, r, ka, kb)).replace(/<text x="[\d.]+" y="[\d.]+">[1n]<\/text>/g, "")}</div>Sơ đồ nói gì?`, o: [c(ka, kb), ...T.filter((t) => t[0] !== ka || t[1] !== kb).map((t) => c(...t))], a: c(ka, kb), why: "Mũi tên chỉ về phía 1. Cung không mũi tên là phía n." };
  })));

  /* Tìm lỗi sơ đồ */
  part(function () {
    const L = [
      () => { const m = hai("SINHVIEN", "LOPTINCHI", "Đăng ký", "n", "n", { ta: "MaSV*,HoTen,Diem", tb: "MaLopTC*,TenLopTC" }); return [m, "Điểm đặt sai chỗ, phải gắn vào mối quan hệ Đăng ký", ["Thiếu khóa của SINHVIEN", "Đăng ký phải là quan hệ 1-1", "LOPTINCHI phải vẽ bằng hình thoi"], "Một sinh viên có nhiều điểm, mỗi lớp một điểm."]; },
      () => { const m = hai("KHACHHANG", "HOADON", "Có", "n", "1", { ta: "MaKH*,HoTen", tb: "SoHD*,NgayLap" }); return [m, "Mũi tên ngược, phải chỉ về KHACHHANG", ["HOADON không cần khóa", "Thiếu thuộc tính của mối quan hệ", "Phải là quan hệ n-n"], "Một khách có nhiều hóa đơn, mỗi hóa đơn của một khách. Phía 1 là KHACHHANG."]; },
      () => { const m = hai("SACH", "NXB", "Xuất bản", "n", "1", { ta: "TenSach,DonGia", tb: "MaNXB*,TenNXB" }); return [m, "SACH chưa có thuộc tính khóa", ["Mũi tên phải chỉ về SACH", "Xuất bản phải là tập thực thể", "TenNXB phải nằm ở SACH"], "Cần thêm MaSach. Tên sách có thể trùng."]; },
      () => { const m = hai("SINHVIEN", "DangKy", "LOPTINCHI", "n", "n", { ta: "MaSV*,HoTen", tb: "NgayDK" }); return [m, "Tập thực thể và mối quan hệ vẽ đổi chỗ cho nhau", ["HoTen phải là khóa của SINHVIEN", "Thiếu mũi tên về phía SINHVIEN", "NgayDK phải là thuộc tính khóa"], "LOPTINCHI là danh từ, cần hình chữ nhật. Đăng ký là động từ, cần hình thoi."]; },
      () => { const m = hai("NHANVIEN", "PHONGBAN", "Thuộc", "n", "1", { ta: "MaNV*,HoTen,TenPB,DiaDiemPB", tb: "MaPB*,TenPB,DiaDiemPB" }); return [m, "Tên và địa điểm phòng ban bị lặp ở NHANVIEN", ["Mũi tên phải chỉ về NHANVIEN", "MaNV và MaPB phải đổi chỗ", "Thuộc phải là quan hệ n-n"], "Đã có mối quan hệ Thuộc, từ nhân viên tìm được phòng ban. Lặp lại sẽ sinh dư thừa."]; },
      () => { const m = hai("GIANGVIEN", "GIANGVIEN2", "Hướng dẫn", "1", "n", { ta: "MaGV*,HoTen", tb: "MaGV*,HoTen" }); return [m, "Phải dùng quan hệ phản xạ, không nhân đôi tập thực thể", ["Hướng dẫn không được có hai cung", "Mũi tên phải ở cả hai phía", "MaGV không được làm khóa"], "Cùng là giảng viên, cùng thuộc tính. Vẽ một GIANGVIEN, hai cung nối về nó."]; },
      () => { const m = hai("BANDOC", "SACH", "Mượn", "n", "n", { ta: "MaBD*,HoTen,NgayMuon", tb: "MaSach*,TenSach" }); return [m, "NgayMuon phải là thuộc tính của mối quan hệ Mượn", ["TenSach phải là khóa của SACH", "Mượn phải có mũi tên về SACH", "MaBD phải nằm ở mối quan hệ"], "Một bạn đọc mượn nhiều lần, mỗi lần một ngày."]; },
      () => { const m = hai("SANPHAM", "DANHMUC", "Thuộc", "n", "1", { ta: "MaSP*,TenSP,DonGia*", tb: "MaDM*,TenDM" }); return [m, "DonGia không được là khóa của SANPHAM", ["DANHMUC phải thuộc về SANPHAM", "Phải bỏ hẳn mối quan hệ Thuộc", "TenSP phải vẽ bằng hình thoi"], "Nhiều sản phẩm cùng giá. MaSP một mình đã đủ phân biệt."]; },
    ];
    deck($("#g-loisd"), "loisd", "Mỗi lượt có 5 sơ đồ, mỗi sơ đồ có một lỗi thiết kế. Đọc mọi hình trước khi chọn.", () => shuffle(L).slice(0, 5).map((f) => { const [m, a, o, why] = f(); return { id: "d3-loi", q: `<div class="erd" style="margin-bottom:.5rem">${svg(m)}</div>Lỗi nằm ở đâu?`, o: [a, ...o], a, why }; }));
  });

  /* Vẽ theo mô tả */
  function chamERD(M, b) {
    const L = [], ch = (s) => ERD.ten(s).toUpperCase(), tim = (t) => M.te.find((e) => ch(e.ten) === t);
    for (const t of b.te) { const e = tim(t); L.push([`Có tập thực thể ${t}`, !!e]); L.push([`${t} có thuộc tính khóa`, !!e && e.tt.some((x) => x.khoa)]); }
    for (const [x, y, kx, ky, tr] of b.qh) { const a = tim(x), c = tim(y), m = a && c && M.mqh.filter((q) => !q.isa && ((q.a === a.id && q.b === c.id) || (q.a === c.id && q.b === a.id))), k = m && m.find((q) => (q.a === a.id ? q.ka === kx && q.kb === ky : q.kb === kx && q.ka === ky)); L.push([`Có mối quan hệ nối ${x} với ${y}`, !!(m && m.length)]); L.push([`Tỉ số ${x} ${kx}, ${y} ${ky}`, !!k]); if (tr) L.push([`${tr} gắn vào mối quan hệ đó`, !!(m && m.some((q) => q.tt.some((z) => ch(z.ten) === tr.toUpperCase())))]); }
    const thua = M.te.filter((e) => !b.te.includes(ch(e.ten))); if (thua.length) L.push([`Không có tập thực thể thừa (${thua.map((e) => esc(e.ten)).join(", ")})`, false]); return L;
  }
  part(() => vong($("#g-veerd"), "veerd", "Mỗi lượt một đề. Vẽ các tập thực thể với tên đã cho trong ngoặc, mỗi tập có thuộc tính khóa, rồi nối bằng mối quan hệ. Trang chấm theo từng tiêu chí.", () => draw("veerd", B.ve, 1).map((b) => ({ ve(k, xong) {
    k.innerHTML = `<p class="card-q">${b.de}</p><div class="x"></div><div class="row"><button class="btn main" type="button">Nộp sơ đồ</button></div><div class="say" hidden></div>`; const S = soan($(".x", k), { mau: "trong", cao: 440 });
    let nho = 0; const nut = $$(":scope > .row .btn", k)[0]; nut.onclick = () => { if (S.M.te.length < 2 && !nho++) { const s = $(":scope > .say", k); s.hidden = false; return say(s, "Sơ đồ còn trống. Bấm Thêm thực thể để bắt đầu. Bấm Nộp lần nữa nếu muốn dừng."); } const L = chamERD(S.M, b), d = L.filter((x) => x[1]).length; nut.parentElement.remove(); $(":scope > .say", k).remove(); xong(d / L.length, `<p>Đạt ${d}/${L.length} tiêu chí.</p>${CNS.muc(L)}`, b.id); };
  } }))));
  part(() => deck($("#g-ontap"), "ontap", "Mười câu lấy ngẫu nhiên từ ngân hàng của chương.", () => draw("ontap", B.ontap, 10)));
})();
