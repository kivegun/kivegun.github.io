(function () {
  "use strict";
  const { $, $$, vn, chapter, draw, part, shuffle } = UI, { rand, pick, say, hat, chuan, duong, nut, truot, phieu, bo, ontap, cauSo } = CNS;
  chapter(33);
  const g0 = (v) => vn(v, 2);
  const gom = (P, k) => { const K = []; for (let i = 0; i < P.length; i += k) { const a = P.slice(i, i + k); K.push([a[0], Math.max(...a), Math.min(...a), a[a.length - 1]]); } return K; };
  const nen = (K, w) => (X, Y) => K.map(([o, h, l, c], i) => { const x = X(i), m = c >= o ? "#178a66" : "#a8321f", b = Math.max(2, (X(1) - X(0)) * w); return `<path d="M${x} ${Y(h)}V${Y(l)}" stroke="${m}" stroke-width="1.5"/><rect x="${x - b / 2}" y="${Math.min(Y(o), Y(c))}" width="${b}" height="${Math.max(1.5, Math.abs(Y(o) - Y(c)))}" fill="${m}"/>`; }).join("");

  part(function () {
    const r = hat(17), P = [50]; for (let i = 1; i < 240; i++) P.push(P[i - 1] * Math.exp(chuan(r) * 0.0016 + 0.0009 * Math.sin(i / 33))); const B = [1, 5, 15, 30, 60, 240], lo = Math.min(...P) - 0.15, hi = Math.max(...P) + 0.15;
    const k = truot("h-k", (v) => (B[v] === 240 ? "cả phiên" : B[v] + " phút"), () => ve());
    function ve() {
      const b = B[k()], K = gom(P, b);
      duong($("#h-a"), { cao: 170, y: [lo, hi], xl: "Phút", yl: "Giá từng phút (nghìn đồng)", lop: [{ d: P.map((v, i) => [i, v]), day: 1.6 }] });
      duong($("#h-b"), { cao: 200, x: [-0.7, Math.max(K.length, 4) - 0.3], y: [lo, hi], xv: (v) => (v % 1 || v >= K.length || v < 0 ? "" : vn(v + 1)), xl: "Nến", yl: "Sau khi gom", lop: [{ d: [] }], them: nen(K, 0.62) });
      $("#h-s").textContent = b === 240 ? `Cả phiên còn một dòng: mở ${g0(K[0][0])}, cao ${g0(K[0][1])}, thấp ${g0(K[0][2])}, đóng ${g0(K[0][3])}. Đây là thứ bạn nhận được khi tải dữ liệu ngày.` : `240 mức giá còn ${K.length} nến, mỗi nến 4 con số.`;
    } ve();
  });

  part(function () {
    const L = { gm: ["Giới hạn mua", 1, -1], gb: ["Giới hạn bán", 0, 1], dm: ["Dừng mua", 1, 1], db: ["Dừng bán", 0, -1] }; let l = "gm", P = null, kh = -1, dem = 0, dat = 0;
    const g = truot("lo-g", (v) => vn(v * 100) + " đồng", () => { P = null; ve(); });
    const ve = () => {
      if (!dat) return; const m = g() / 10, [ten, mua, chieu] = L[l], ngay = chieu < 0 ? m >= 50 : m <= 50;
      duong($("#lo-ve"), { cao: 290, x: [0, 80], y: [45, 55], xl: "Phút", yl: "Giá (nghìn đồng)", lop: [{ d: (P || [50]).map((v, i) => [i, v]) }, { d: kh >= 0 && P ? [[kh, P[kh]]] : [], cham: 1, r: 8, mau: "#178a66" }], ngang: [{ y: m, ten: ten.toLowerCase() }] });
      const s = $("#lo-s");
      if (!P) return say(s, ngay ? (l[0] === "g" ? `Đặt ${ten.toLowerCase()} ở ${vn(m, 1)} khi giá đang 50 thì lệnh khớp ngay, giống lệnh thị trường nhưng có chặn giá.` : `Lệnh dừng ở mức này sẽ kích hoạt ngay vì giá đã ở phía bên kia.`) : `${ten}: chờ giá ${chieu < 0 ? "xuống" : "lên"} tới ${vn(m, 1)} nghìn đồng.`);
      const c = P[P.length - 1];
      if (kh < 0) return say(s, `Giá không chạm ${vn(m, 1)}, lệnh không khớp. Cuối kỳ giá ${vn(c, 1)}. ${mua ? (c > 50 ? "Bạn lỡ một đợt tăng." : "Bạn chưa mất gì.") : "Bạn vẫn đang giữ cổ phiếu."}`, "no");
      say(s, `Khớp ở phút ${kh}, giá ${vn(P[kh], 1)}. Cuối kỳ giá ${vn(c, 1)}, tức là ${mua === (c > P[kh] ? 1 : 0) ? "quyết định này có lợi" : "chờ thêm thì tốt hơn"}${l === "db" && P[kh] < m - 0.05 ? `. Để ý giá khớp thấp hơn mức đặt ${vn(m - P[kh], 2)}: lệnh dừng kích hoạt rồi bán theo giá thị trường` : ""}.`, "ok");
    };
    $("#lo-c").onclick = () => { const r = hat(1000 + dem++ * 37); P = [50]; for (let i = 1; i <= 80; i++) P.push(Math.max(45.2, Math.min(54.8, P[i - 1] + chuan(r) * 0.42))); const m = g() / 10, c = L[l][2]; kh = P.findIndex((v) => (c < 0 ? v <= m : v >= m)); ve(); };
    nut($("#lo-l"), Object.entries(L).map(([k, v]) => [k, v[0]]), l, (v) => { l = v; P = null; kh = -1; if (dat) g.dat(L[v][2] < 0 ? 485 : 515); dat = 1; ve(); });
  });

  part(function () {
    const B = [[50.1, 800], [50.2, 1500], [50.3, 1200], [50.5, 2500], [50.8, 1800], [51.2, 2200]], M = [[49.9, 900], [49.8, 1600], [49.6, 2100]], n = truot("so-n", (v) => vn(v * 100) + " cổ phiếu", () => ve());
    function ve() {
      let c = n() * 100, t = 0; const A = B.map(([g, k]) => { const a = Math.min(c, k); c -= a; t += a * g; return a; }), tb = t / (n() * 100);
      $("#so-b").innerHTML = `<div class="scroll"><table class="so"><tr><th>Bên bán, giá</th><th>Đang chờ</th><th>Bạn lấy</th></tr>${B.map(([g, k], i) => `<tr${A[i] ? ' style="background:#fdebd9"' : ""}><td class="num">${vn(g, 1)}</td><td>${vn(k)}</td><td>${A[i] ? vn(A[i]) : ""}</td></tr>`).reverse().join("")}<tr><th colspan="3">Bên mua</th></tr>${M.map(([g, k]) => `<tr><td class="num">${vn(g, 1)}</td><td>${vn(k)}</td><td></td></tr>`).join("")}</table></div>`;
      $("#so-k").innerHTML = `<span>Giá trên bảng <b>50,1</b></span><span>Giá trung bình phải trả <b>${vn(tb, 3)}</b></span><span>Trượt giá <b>${vn((tb / 50.1 - 1) * 100, 2)}%</b></span>`;
      say($("#so-s"), A.filter(Boolean).length === 1 ? "Mức giá đầu đủ hàng, bạn mua đúng giá trên bảng." : `Lệnh ăn qua ${A.filter(Boolean).length} mức giá. So với giá trên bảng, bạn trả thêm ${vn((tb - 50.1) * n() * 100)} nghìn đồng. Chiến lược ở chương 2 chưa tính khoản này.`);
    } ve();
  });

  part(function () {
    const r = hat(31), T = [100]; for (let i = 1; i < 120; i++) T.push(T[i - 1] * Math.exp(chuan(r) * 0.012 + 0.0012)); let k = "tho", dat = 0;
    const t = truot("dc-t", (v) => v + " cổ phiếu mới", () => ve());
    function ve() {
      if (!dat) return; const a = t(), P = T.map((v, i) => (k === "tho" ? (i < 60 ? v : v / a) : v / a)), L = P.slice(1).map((v, i) => v / P[i] - 1), m = Math.min(...L), tb = L.reduce((x, y) => x + y, 0) / L.length, s = Math.sqrt(L.reduce((x, y) => x + (y - tb) ** 2, 0) / L.length);
      duong($("#dc-ve"), { cao: 280, y: [0, 125], xl: "Phiên", yl: "Giá (nghìn đồng)", lop: [{ d: P.map((v, i) => [i, v]) }], doc: [{ x: 60, ten: "ngày chia tách" }] });
      $("#dc-o").innerHTML = `<span>Lợi suất xấu nhất <b>${vn(m * 100, 1)}%</b></span><span>Độ lệch chuẩn ngày <b>${vn(s * 100, 2)}%</b></span>`;
      say($("#dc-s"), k === "tho" ? `Giá thô rơi ${vn(-m * 100)}% trong một đêm. Người giữ 100 cổ giờ có ${a * 100} cổ, tổng giá trị gần như không đổi. Mô hình rủi ro đọc dãy này sẽ thấy biến động ${vn(s * 100, 1)}% mỗi ngày.` : `Các phiên trước ngày chia được chia cho ${a}. Cú sập biến mất, độ lệch chuẩn về ${vn(s * 100, 2)}%. Lợi suất của mọi phiên khác giữ nguyên.`, k === "tho" ? "no" : "ok");
    }
    nut($("#dc-k"), [["tho", "Giá thô"], ["dc", "Giá điều chỉnh"]], k, (v) => { k = v; ve(); }); dat = 1; ve();
  });

  part(() => bo("lenh", "Bảy tình huống. Loại lệnh nào đúng với ý định của nhà đầu tư?", 7, ["Giới hạn mua", "Giới hạn bán", "Dừng mua", "Dừng bán", "Lệnh thị trường"]));
  part(() => bo("truongtap", "Sáu mô tả lấy ngẫu nhiên.", 6, ["Tập trung", "Phi tập trung"]));
  part(() => bo("thuvien", "Sáu đoạn code hoặc tình huống khi dùng thư viện.", 6));
  part(() => phieu("nen", () => {
    let P; do { P = [rand(400, 600) / 10]; for (let i = 1; i < 8; i++) P.push(Math.round((P[i - 1] + rand(-12, 12) / 10) * 10) / 10); } while (P[7] === P[0]);
    const q = Math.round((P[0] + pick([-0.8, -0.4, 0.5, 0.9])) * 10) / 10, h = Math.max(...P), l = Math.min(...P);
    return { de: `<p>Giá khớp trong phiên, theo thứ tự thời gian (nghìn đồng):</p><p class="math">${P.map((v) => vn(v, 1)).join(" → ")}</p><p>Giá đóng cửa phiên trước: ${vn(q, 1)}.</p>`,
      items: [{ id: "nen-o", n: "Open", v: P[0], d: 1 }, { id: "nen-h", n: "High", v: h, d: 1 }, { id: "nen-l", n: "Low", v: l, d: 1 }, { id: "nen-c", n: "Close", v: P[7], d: 1 }, { id: "nen-r", n: "Lợi suất ngày (%, 2 số lẻ)", v: (P[7] / q - 1) * 100, pct: 1 }],
      why: `<p>Lợi suất ngày so với giá đóng cửa phiên trước, không so với giá mở cửa: ${vn(P[7], 1)}/${vn(q, 1)} − 1 = ${vn((P[7] / q - 1) * 100, 2)}%. Nến ${P[7] > P[0] ? "xanh vì đóng cao hơn mở" : "đỏ vì đóng thấp hơn mở"}.</p>` };
  }));
  part(() => May.bai($("#g-python"), "python", () => draw("python", KPDL[33].python, 1)[0]));
  part(() => ontap(10, [
    () => { const k = pick([2, 4, 5]), p = pick([120, 200, 300]), f = (v) => vn(v, v % 1 ? 1 : 0) + " nghìn đồng"; return cauSo("ontap-s1", `Cổ phiếu giá ${p} nghìn đồng chia tách 1 thành ${k}. Giá điều chỉnh của phiên trước ngày chia là bao nhiêu?`, f(p / k), [f(p), f(p * k), f(p - k), f(p / (k + 1))], `Chia giá cũ cho ${k} để so được với giá sau ngày chia.`); },
    () => { const a = pick([500, 1000]), b = pick([1000, 1500, 2000]), g = pick([20, 30, 40]), m = a + 500, t = (a * g + 500 * (g + 0.3)) / m, f = (v) => vn(v, 2); return cauSo("ontap-s2", `Sổ lệnh bán: ${vn(a)} cổ giá ${vn(g, 1)} và ${vn(b)} cổ giá ${vn(g + 0.3, 1)}. Mua ngay ${vn(m)} cổ thì giá trung bình là bao nhiêu?`, f(t), [f(g), f(g + 0.3), f(g + 0.15 === t ? g + 0.05 : g + 0.15), f(g + 0.25)], `(${vn(a)}·${vn(g, 1)} + 500·${vn(g + 0.3, 1)}) / ${vn(m)} = ${f(t)}.`); },
  ]));
})();
