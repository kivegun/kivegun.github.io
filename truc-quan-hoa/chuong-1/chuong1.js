(function () {
  "use strict";
  const { $, $$, vn, deck, sheet, chapter, draw, shuffle, part, COLORS } = UI, { rand, pick, say, hinh, ve, dung } = Chung;
  const B = window.KPDL[11], INK = "#16233f";
  chapter(11);

  /* Đầu trang: cùng một dãy số, bảng chữ rồi thành hình */
  part(function () {
    const d = [14, 17, 16, 21, 19, 24, 38, 27, 30, 29, 34, 36], x = d.map((_, i) => "T" + (i + 1)); let b = 0;
    const go = () => ve($("#hero"), [{ type: "bar", x, y: b ? d : d.map(() => 0), marker: { color: d.map((v) => (v === 38 ? COLORS[1] : "#8fb8bc")) }, text: d.map(String), textposition: "outside", cliponaxis: false }], { yaxis: { range: [0, 44], visible: false }, xaxis: { showgrid: false }, margin: { l: 10, r: 10, t: 10, b: 30 } }, 0.6, false);
    b = 1; go();
  });

  /* 1.1 Anscombe */
  part(function () {
    const A = DuLieu.ANSCOMBE, st = (v) => { const m = v.reduce((a, c) => a + c) / v.length; return [m, v.reduce((a, c) => a + (c - m) ** 2, 0) / (v.length - 1)]; };
    $("#an-tb").innerHTML = "<tr><th>Bộ dữ liệu</th><th>Trung bình x</th><th>Trung bình y</th><th>Phương sai y</th><th>Tương quan</th><th>Đường hồi quy</th></tr>" + A.map(([x, y], i) => { const f = BieuDo.fit(x.map((v, k) => [v, y[k]])); return `<tr><td>Bộ ${i + 1}</td><td class="num">${vn(st(x)[0], 1)}</td><td class="num">${vn(st(y)[0], 1)}</td><td class="num">${vn(st(y)[1], 1)}</td><td class="num">${vn(f.r, 2)}</td><td class="num">y = ${vn(f.a, 1)} + ${vn(f.b, 1)}x</td></tr>`; }).join("");
    $("#an-go").onclick = (e) => {
      e.currentTarget.hidden = true; $("#an-h").hidden = false;
      A.forEach(([x, y], i) => { const d = document.createElement("div"); d.innerHTML = `<h4>Bộ ${i + 1}</h4><div></div>`; $("#an-h").append(d); ve(d.lastChild, [{ x, y, mode: "markers", marker: { size: 9, color: COLORS[i] } }, { x: [3, 20], y: [4.5, 13], mode: "lines", line: { color: "#8b99b3", dash: "dash" }, hoverinfo: "skip" }], { xaxis: { range: [2, 20] }, yaxis: { range: [2, 14] }, margin: { l: 30, r: 8, t: 8, b: 26 } }, 0.66); });
      say($("#an-s"), "Bộ 1 là quan hệ tuyến tính có nhiễu. Bộ 2 là một đường cong. Bộ 3 thẳng tắp nhưng có một điểm lệch kéo cả đường. Bộ 4 chỉ có một giá trị x khác, và riêng điểm đó quyết định đường hồi quy.");
    };
  });
  /* 1.1 Đếm số 7 */
  part(function () {
    let n, t0, mau = false; const kq = {};
    const moi = () => { const a = Array.from({ length: 170 }, () => { const d = rand(0, 8); return d >= 7 ? d + 1 : d; }), k = rand(9, 16); n = 0; while (n < k) { const i = rand(0, 169); if (a[i] !== 7) { a[i] = 7; n++; } } const p = $("#so-k"); p.className = "sokhoi" + (mau ? " mau" : ""); p.innerHTML = a.map((d) => (d === 7 ? "<b>7</b>" : d)).join(""); $("#so-n").value = ""; $("#so-n").focus({ preventScroll: true }); t0 = Date.now(); $("#so-f").hidden = false; };
    $$("#so [data-m]").forEach((b) => (b.onclick = () => { mau = b.dataset.m === "1"; moi(); say($("#so-s"), "Đang tính giờ. Đếm xong thì gõ số vào ô rồi nhấn Enter."); }));
    $("#so-f").onsubmit = (e) => { e.preventDefault(); const t = (Date.now() - t0) / 1000, v = +$("#so-n").value; if (!$("#so-n").value) return; const ok = v === n; if (ok) kq[mau ? 1 : 0] = t; $("#so-f").hidden = true; say($("#so-s"), `${ok ? "Đúng" : "Chưa đúng"}, có ${n} chữ số 7. Bạn mất ${vn(t, 1)} giây.` + (kq[0] && kq[1] ? ` Không màu ${vn(kq[0], 1)} giây, có màu ${vn(kq[1], 1)} giây.` : ok ? " Thử tiếp cách còn lại để so." : ""), ok ? "ok" : "no"); };
  });

  /* 1.2 Trò chơi 1 */
  part(function () {
    const L = { xh: "Xu hướng", mv: "Mẫu lặp theo mùa", tq: "Tương quan", nl: "Ngoại lệ", pn: "Phân nhóm" }, g = () => DuLieu.gauss(Math.random);
    const tao = {
      xh() { const s = pick([1, -1]) * (1 + Math.random()), n = 24; return [[{ x: [...Array(n).keys()].map((i) => i + 1), y: [...Array(n)].map((_, i) => 60 + s * (i - 12) * 1.4 + g() * 3), mode: "lines+markers", line: { color: COLORS[0], width: 2.5 } }], "Tháng", "Doanh thu", `Dãy số ${s > 0 ? "tăng" : "giảm"} dần từ đầu đến cuối, dao động nhỏ không đổi được chiều đó.`]; },
      mv() { const ph = rand(0, 5); return [[{ x: [...Array(36).keys()].map((i) => i + 1), y: [...Array(36)].map((_, i) => 50 + 14 * Math.sin(((i + ph) / 12) * 6.283) + g() * 2), mode: "lines+markers", line: { color: COLORS[0], width: 2.5 } }], "Tháng (3 năm)", "Lượt khách", "Cứ 12 tháng lại lên và xuống như nhau, tức là có mùa vụ. Mức chung không tăng cũng không giảm."]; },
      tq() { const s = pick([1, -1]), x = [...Array(45)].map(() => Math.random() * 10); return [[{ x, y: x.map((v) => 30 + s * v * 2.4 + g() * 3), mode: "markers", marker: { color: COLORS[0], size: 8 } }], "Giá bán", "Lượng bán", `Hai biến thay đổi cùng nhau: x tăng thì y ${s > 0 ? "tăng" : "giảm"}.`]; },
      nl() { const y = [...Array(24)].map(() => 40 + g() * 2.5); y[rand(4, 20)] = pick([85, 8]); return [[{ x: y.map((_, i) => i + 1), y, mode: "lines+markers", line: { color: COLORS[0], width: 2.5 } }], "Ngày", "Số đơn", "Dãy số gần như đi ngang, trừ một điểm tách hẳn ra."]; },
      pn() { const c = shuffle([[2.5, 25], [7.5, 30], [5, 62]]).slice(0, 3), p = c.flatMap(([a, b]) => [...Array(16)].map(() => [a + g() * 0.5, b + g() * 3.4])); return [[{ x: p.map((q) => q[0]), y: p.map((q) => q[1]), mode: "markers", marker: { color: COLORS[0], size: 8 } }], "Số lần mua mỗi tháng", "Tuổi", "Các điểm tụ thành ba đám tách nhau, tức là có ba nhóm khách."]; },
    };
    deck($("#g-dauhieu"), "dauhieu", "Mỗi lượt có 8 biểu đồ, số liệu sinh mới từng lần. Chọn điều nổi bật nhất mà hình cho thấy.", () => shuffle([...shuffle(Object.keys(L)), ...shuffle(Object.keys(L)).slice(0, 3)]).map((k) => { const r = tao[k](); return { id: "dh-" + k, q: "Điều nổi bật nhất ở đây là gì?", a: L[k], why: r[3], r }; }), Object.values(L), {
      show(it) { const h = $("#h-dauhieu"); h.hidden = false; ve(h, it.r[0], { xaxis: { title: { text: it.r[1] } }, yaxis: { title: { text: it.r[2] }, showticklabels: false } }, 0.5); }, idle() { $("#h-dauhieu").hidden = true; } });
  });

  /* 1.3 */
  deck($("#g-yeuto"), "yeuto", `Mỗi lượt có 8 việc, rút ngẫu nhiên từ ${B.yeuto.length} việc.`, () => shuffle([B.CL, B.CC, B.PC, B.NN].flatMap((k) => draw("yeuto", B.yeuto.filter((q) => q.a === k), 2))), [B.CL, B.CC, B.PC, B.NN]);
  part(function () {
    const b = DuLieu.BO.thang, base = { cols: b.cols, rows: b.rows }, sum = b.rows.map((r) => [r[0], r[3]]);
    const V = {
      gd: [{ type: "cot", cols: ["Tháng", "Khách"], rows: [["2024", 1136], ["2025", 1310], ["2026", 1475]].map((r, i) => [r[0], b.rows.reduce((s, x) => s + x[i + 1], 0)]), x: 0, ys: [1], o: { title: "Lượt khách tăng hai năm liền", yl: "Nghìn lượt", xl: "Năm", labels: true, grid: false, hl: "2026" } }, "Ban giám đốc cần biết đang tốt lên hay xấu đi. Ba cột và một tiêu đề là đủ, chi tiết từng tháng để ở phụ lục."],
      ql: [{ ...base, type: "duong", x: 0, ys: [1, 2, 3], o: { title: "Năm nào cũng đông tháng 6 đến 8, vắng tháng 9, 10", yl: "Nghìn lượt" } }, "Quản lý cửa hàng phải xếp ca và nhập hàng theo tháng, nên cần thấy mùa vụ lặp lại qua ba năm."],
      kh: [{ type: "cot", cols: ["Tháng", "Khách"], rows: sum, x: 0, ys: [1], o: { title: "Muốn vắng khách, hãy đến vào tháng 10", yl: "Nghìn lượt", hl: "T10", grid: false } }, "Du khách chỉ hỏi nên đi tháng nào. Một năm số liệu, một cột được nhấn, tiêu đề là lời khuyên."],
    };
    const go = (k) => { $$("#nn [data-k]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.k === k)); hinh($("#nn-h"), V[k][0], { fit: 0.5 }); say($("#nn-s"), V[k][1]); };
    $$("#nn [data-k]").forEach((x) => (x.onclick = () => go(x.dataset.k))); go("gd");
  });

  /* 1.4 Trục cắt gốc */
  part(function () {
    const a = 96, b = 102, r = $("#tr-r");
    const go = () => { const m = +r.value, so = (b - a) / a, h = (b - a) / (a - m), k = h / so; $("#tr-o").textContent = vn(m); ve($("#tr-h"), [{ type: "bar", x: ["Năm 2025", "Năm 2026"], y: [a, b], marker: { color: ["#8fb8bc", COLORS[1]] }, text: [String(a), String(b)], textposition: "outside", cliponaxis: false, width: 0.55 }], { yaxis: { range: [m, 104 + (104 - m) * 0.06], title: { text: "Tỉ đồng" } }, xaxis: { showgrid: false } }, 0.6, false);
      $("#tr-st").innerHTML = `<span>Số liệu tăng <b>${vn(so * 100, 1)}%</b></span><span>Cột cao thêm <b>${vn(h * 100, 0)}%</b></span><span>Hệ số phóng đại <b>${vn(k, 1)}</b></span>`; say($("#tr-s"), m === 0 ? "Trục từ 0: cột cao thêm đúng bằng mức tăng của số liệu." : `Trục bắt đầu từ ${m}: cột phải trông cao gấp ${vn(1 + h, 1)} lần cột trái, dù số liệu chỉ hơn ${vn(so * 100, 1)}%.`, m === 0 ? "ok" : m > 60 ? "no" : ""); };
    r.oninput = go; go();
  });
  /* Trò chơi 3: các biểu đồ có lỗi */
  part(function () {
    const CH = ["Đông Ba", "Kim Long", "Vỹ Dạ", "An Cựu", "Bến Ngự"], rs = (n, a, b) => Array.from({ length: n }, () => rand(a, b));
    const H = {
      cat: () => { const y = rs(4, 91, 98); return [[{ type: "bar", x: CH.slice(0, 4), y, marker: { color: COLORS[0] } }], { title: { text: "Mức hài lòng của khách" }, yaxis: { range: [90, 99], title: { text: "Điểm trên 100" } } }]; },
      nhieu: () => [[{ type: "pie", values: rs(14, 5, 9), labels: Array.from({ length: 14 }, (_, i) => "Mặt hàng " + (i + 1)), textinfo: "none", sort: false }], { title: { text: "Cơ cấu doanh thu" }, showlegend: true, legend: { font: { size: 10 } } }],
      tong: () => { const v = [rand(58, 70), rand(45, 57), rand(30, 42)], n = ["Giá rẻ", "Gần nhà", "Phục vụ tốt"]; return [[{ type: "pie", values: v, labels: n, text: v.map((x, i) => `${n[i]} ${x}%`), textinfo: "text", sort: false }], { title: { text: "Lý do chọn cửa hàng (được chọn nhiều lý do)" } }]; },
      noi: () => [[{ x: CH, y: rs(5, 40, 95), mode: "lines+markers", line: { color: COLORS[0], width: 3 } }], { title: { text: "Doanh thu tháng 6 của 5 cửa hàng" }, yaxis: { range: [0, 100], title: { text: "Triệu đồng" } } }],
      tg: () => [[{ x: ["2000", "2010", "2020", "2021", "2022", "2023"], y: [12, 30, 52, 56, 59, 64].map((v) => v + rand(-2, 2)), mode: "lines+markers", line: { color: COLORS[0], width: 3 } }], { title: { text: "Số cửa hàng qua các năm" }, xaxis: { type: "category", title: { text: "Năm" } }, yaxis: { range: [0, 70], title: { text: "Cửa hàng" } } }],
      roi: () => [Array.from({ length: 14 }, (_, i) => { let v = rand(30, 70); return { x: Array.from({ length: 12 }, (_, k) => "T" + (k + 1)), y: Array.from({ length: 12 }, () => (v = Math.max(5, Math.min(95, v + rand(-14, 14))))), mode: "lines", name: "Mặt hàng " + (i + 1), line: { width: 2.5, color: COLORS[i % 8] } }; }), { title: { text: "Lượng bán của 14 mặt hàng" }, yaxis: { title: { text: "Cái" } } }],
      mau: () => [[{ type: "bar", x: CH, y: rs(5, 40, 95), marker: { color: shuffle(["#ff0000", "#00e000", "#0000ff", "#ff00ff", "#e0e000"]) } }], { title: { text: "Doanh thu theo cửa hàng" }, yaxis: { range: [0, 100], title: { text: "Triệu đồng" } } }],
      dv: () => [[{ type: "bar", x: ["A", "B", "C", "D"], y: rs(4, 20, 90), marker: { color: COLORS[0] } }], { yaxis: { range: [0, 95] } }],
      hai: () => [[{ x: [1, 2, 3, 4, 5, 6], y: [210, 216, 223, 229, 236, 241], mode: "lines", line: { width: 3, color: COLORS[0] } }, { x: [1, 2, 3, 4, 5, 6], y: [3.1, 3.4, 3.6, 3.9, 4.3, 4.5], yaxis: "y2", mode: "lines", line: { width: 3, color: COLORS[1] } }], { title: { text: "Lượt xem fanpage và giá xăng" }, xaxis: { title: { text: "Tháng" } }, yaxis: { title: { text: "Lượt xem" }, range: [205, 245], color: COLORS[0] }, yaxis2: { overlaying: "y", side: "right", range: [2.8, 4.7], title: { text: "Chỉ số giá" }, color: COLORS[1], showgrid: false }, margin: { l: 52, r: 56, t: 38, b: 46 } }],
      bk: () => [[{ x: [1, 2.3, 4.2], y: [1, 1, 1], mode: "markers+text", text: ["10", "20", "30"], textfont: { color: "#fff", size: 16 }, marker: { size: [36, 72, 108], color: COLORS[0] } }], { title: { text: "Số khách mới: 10, 20 và 30" }, xaxis: { range: [0.4, 5.2], tickvals: [1, 2.3, 4.2], ticktext: CH.slice(0, 3), showgrid: false }, yaxis: { visible: false, range: [0, 2] } }],
    };
    deck($("#g-loi"), "loi", `Mỗi lượt có 7 biểu đồ, rút từ ${B.loi.length} kiểu lỗi. Có hình vi phạm nhiều hơn một điều, hãy chọn lỗi có trong danh sách.`, () => draw("loi", B.loi, 7), null, { show(it) { const h = $("#h-loi"), [d, l] = H[it.h](); h.hidden = false; l.title = { ...l.title, font: { size: 15 }, x: 0.02, xanchor: "left" }; ve(h, d, l, 0.55, false); }, idle() { $("#h-loi").hidden = true; } });
  });
  /* Bài tập 4 */
  sheet($("#g-phongdai"), "phongdai", () => {
    const a = rand(8, 18) * 10, p = pick([5, 10, 15, 20, 25]), b = a * (1 + p / 100), h1 = rand(2, 4), f = pick([1.5, 2, 2.5, 3]), h2 = h1 * f, s = p, h = (f - 1) * 100;
    return { de: `<p>Doanh thu tăng từ <b>${vn(a)}</b> lên <b>${vn(b, b % 1 ? 1 : 0)}</b> triệu đồng. Trên hình, cột thứ nhất cao <b>${h1} cm</b>, cột thứ hai cao <b>${vn(h2, h2 % 1 ? 1 : 0)} cm</b>.</p>`,
      items: [{ id: "pd-so", n: "Số liệu tăng bao nhiêu %", v: s, pct: 1 }, { id: "pd-hinh", n: "Chiều cao cột tăng bao nhiêu %", v: h, pct: 1 }, { id: "pd-hs", n: "Hệ số phóng đại", v: h / s }],
      why: `<p>Số liệu tăng (${vn(b, b % 1 ? 1 : 0)} − ${a}) / ${a} = ${p}%. Hình tăng (${vn(h2, h2 % 1 ? 1 : 0)} − ${h1}) / ${h1} = ${vn(h)}%. Hệ số = ${vn(h)} / ${p} = ${vn(h / s, 2)}.</p>` };
  });
  /* Trò chơi 5 */
  dung($("#g-sua"), "sua", () => pick([
    () => ({ id: "sua-truc", bo: "quy", de: "<p>Biểu đồ dưới đây so doanh thu quý 4 của 5 cửa hàng. Người vẽ đã cắt trục, dùng bảng màu sặc sỡ và quên đơn vị. Hãy sửa cả ba chỗ. Số liệu tính bằng triệu đồng.</p>", sua: (S) => { S.type = "cot"; S.ys = [4]; Object.assign(S.o, { zero: false, min: "100", pal: "chuoi", yl: "", title: "Doanh thu quý 4" }); },
      muc: [["Trục giá trị bắt đầu từ 0", (S) => (S.type === "cot" || S.type === "thanh") && S.o.zero && (S.o.min === "" || BieuDo.num(S.o.min) === 0)], ["Không dùng bảng màu sặc sỡ", (S) => S.o.pal !== "chuoi" || S.o.hl !== ""], ["Tên trục giá trị có ghi \"triệu\"", (S) => /triệu/i.test(S.type === "thanh" ? S.o.xl : S.o.yl)]] }),
    () => { const n = pick(["Bún bò", "Nem lụi", "Chè bưởi"]); return { id: "sua-tron", bo: "sanpham", de: `<p>Biểu đồ tròn 8 phần này khó so món nào bán chạy hơn. Hãy đổi sang <b>thanh ngang</b>, xếp theo giá trị <b>giảm dần</b> và chỉ <b>nhấn</b> món ${n}.</p>`, sua: (S) => { S.type = "tron"; S.x = 0; S.ys = [2]; S.size = null; Object.assign(S.o, { title: "Lượng bán từng món", xl: "", yl: "", sort: "khong" }); },
      muc: [["Dùng thanh ngang cho cột Lượng bán", (S) => S.type === "thanh" && S.ys.length === 1 && S.ys[0] === 2], ["Xếp giảm dần", (S) => S.o.sort === "giam"], [`Chỉ nhấn món ${n}`, (S) => S.o.hl === n]] }; },
    () => ({ id: "sua-noi", bo: "quy", de: "<p>Các cửa hàng không có thứ tự trước sau, vậy mà hình lại nối chúng bằng một đường. Hãy đổi sang loại biểu đồ hợp lý, <b>ghi số lên hình</b> và viết một <b>tiêu đề nêu kết luận</b> có tên cửa hàng cao nhất.</p>", sua: (S) => { S.type = "duong"; S.ys = [1]; Object.assign(S.o, { title: "Biểu đồ 1", yl: "Triệu đồng" }); },
      muc: [["Dùng cột hoặc thanh ngang", (S) => S.type === "cot" || S.type === "thanh"], ["Có ghi số lên hình", (S) => S.o.labels], ["Tiêu đề nhắc tới cửa hàng cao nhất", (S) => { const k = S.rows.reduce((a, r) => (BieuDo.num(r[S.ys[0]]) > BieuDo.num(a[S.ys[0]]) ? r : a)); return S.o.title.toLowerCase().includes(String(k[0]).toLowerCase()) && S.o.title.trim().split(/\s+/).length >= 4; }]] }),
  ])());
  deck($("#g-ontap"), "ontap", `Mỗi lượt có 10 câu, rút ngẫu nhiên từ ${B.ontap.length} câu.`, () => draw("ontap", B.ontap, 10));
})();
