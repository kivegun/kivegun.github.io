(function () {
  "use strict";
  const { $, $$, vn, chapter, draw, part } = UI, { rand, pick, say, hat, chuan, duong, thanh, nut, truot, phieu, bo, ontap, cauSo } = CNS;
  chapter(31);
  const ols = (D) => { const n = D.length, mx = D.reduce((s, d) => s + d[0], 0) / n, my = D.reduce((s, d) => s + d[1], 0) / n; let a = 0, b = 0; D.forEach((d) => { a += (d[0] - mx) * (d[1] - my); b += (d[0] - mx) ** 2; }); const w = b ? a / b : 0; return [w, my - w * mx]; };

  /* Khung đầu trang: đường thẳng học giá thuê phòng */
  part(function () {
    const r = hat(7), D = [...Array(12)].map((_, i) => { const x = 11 + i * 2.1 + r() * 1.4; return [x, 0.55 + 0.085 * x + chuan(r) * 0.18]; });
    const mx = 22.5, sx = 7.5; let w, b, n; const G = Math.sqrt(D.reduce((s, d) => s + (d[1] - ols(D)[0] * d[0] - ols(D)[1]) ** 2, 0) / 12);
    const buoc = () => { let gw = 0, gb = 0; D.forEach(([x, y]) => { const z = (x - mx) / sx, e = w * z + b - y; gw += 2 * e * z / 12; gb += 2 * e / 12; }); w -= 0.12 * gw; b -= 0.12 * gb; n++; };
    const ve = () => {
      const f = (x) => w * ((x - mx) / sx) + b, e = Math.sqrt(D.reduce((s, d) => s + (f(d[0]) - d[1]) ** 2, 0) / 12);
      duong($("#h-ve"), { cao: 270, x: [9, 38], y: [0, 4.5], xl: "Diện tích (m²)", yl: "Giá thuê (triệu đồng/tháng)", lop: [{ d: [[9, f(9)], [38, f(38)]], mau: "#5b4bc4", day: 3 }, { d: D, cham: 1, r: 5, mau: "#d9701a" }] });
      $("#h-s").textContent = n ? `Sau ${n} bước: giá = ${vn(w / sx, 3)} × diện tích ${b - w * mx / sx < 0 ? "−" : "+"} ${vn(Math.abs(b - (w * mx) / sx), 2)}. Sai số (RMSE) ${vn(e, 2)} triệu${e - G < 0.005 ? ", đã xuống tới đáy." : "."}` : `Chưa học. Sai số (RMSE) ${vn(e, 2)} triệu đồng.`;
    };
    const dau = () => { w = -0.7; b = 1.2; n = 0; ve(); };
    $("#h-1").onclick = () => { buoc(); ve(); }; $("#h-50").onclick = () => { for (let i = 0; i < 50; i++) buoc(); ve(); }; $("#h-0").onclick = dau; dau();
  });

  /* Thêm E thì P thay đổi ra sao */
  part(function () {
    const N = [2, 3, 5, 8, 15, 30, 80, 200, 500], that = (x) => 0.5 + 0.09 * x;
    const mau = (r, n, s) => [...Array(n)].map(() => { const x = 10 + r() * 28; return [x, that(x) + chuan(r) * s]; });
    const nho = {};
    const duongHoc = (s) => nho[s] || (nho[s] = N.map((n) => { let t = 0; for (let k = 0; k < 60; k++) { const r = hat(k * 31 + n), [w, b] = ols(mau(r, n, s)), T = mau(r, 300, s); t += T.reduce((a, d) => a + Math.abs(w * d[0] + b - d[1]), 0) / 300; } return t / 60; }));
    const n = truot("ep-n", (v) => N[v] + " phòng", () => ve()), e = truot("ep-e", (v) => "±" + vn(v / 10, 1) + " triệu", () => ve());
    function ve() {
      const s = e() / 10, P = duongHoc(s), i = n(), san = s * 0.798;
      duong($("#ep-ve"), { cao: 300, x: [0, 8], y: [0, Math.max(0.5, Math.min(2, P[0] * 1.1))], xt: N.map((_, k) => k), xv: (v) => N[v], xl: "E: số phòng đã xem", yl: "P: sai số trung bình (triệu đồng)", lop: [{ d: P.map((p, k) => [k, p]), cham: 1, net: "1 0" }, { d: [[i, P[i]]], cham: 1, r: 8, mau: "#d9701a" }], ngang: s ? [{ y: san, ten: "phần nhiễu, không học được", mau: "#64728f" }] : [] });
      say($("#ep-s"), s === 0 ? "Giá không có nhiễu: hai phòng là đủ vẽ đúng đường thẳng. Đời thật không có dữ liệu như thế." : i < 2 ? `Xem ${N[i]} phòng, trung bình đoán lệch ${vn(P[i], 2)} triệu. Ít ví dụ quá, vài phòng giá lạ là kéo lệch cả đường thẳng.` : i < 6 ? `Sai số còn ${vn(P[i], 2)} triệu. P tốt lên khi E tăng, tức là máy đang học.` : `Sai số ${vn(P[i], 2)} triệu, gần chạm phần nhiễu ${vn(san, 2)}. Thêm phòng nữa cũng không giúp được bao nhiêu. Muốn tốt hơn phải có thêm cột dữ liệu, chẳng hạn khoảng cách tới trường.`);
    } ve();
  });

  /* Tốc độ học trên một hàm sai số hai đáy */
  part(function () {
    const J = (w) => 0.05 * w ** 4 - 0.5 * w * w + 0.3 * w + 2, dJ = (w) => 0.2 * w ** 3 - w + 0.3; let V;
    const l = truot("gd-l", (v) => vn(v / 20, 2), () => 0);
    const ve = () => {
      const w = V[V.length - 1], n = V.length - 1, xa = !isFinite(w) || Math.abs(w) > 6;
      const C = []; for (let x = -4.6; x <= 4.61; x += 0.1) C.push([x, J(x)]);
      duong($("#gd-ve"), { cao: 300, x: [-4.6, 4.6], y: [-1, 8], xl: "w", yl: "Sai số J(w)", lop: [{ d: C }, { d: V.filter((v) => Math.abs(v) < 4.6).slice(-21).map((v) => [v, J(v)]), mau: "#d9701a", cham: 1, net: "3 4", day: 1.4 }, { d: xa ? [] : [[w, J(w)]], mau: "#16233f", cham: 1, r: 7 }] });
      $("#gd-k").innerHTML = `<span>Bước <b>${n}</b></span><span>w <b>${xa ? "văng ra ngoài" : vn(w, 3)}</b></span><span>J <b>${xa ? "–" : vn(J(w), 3)}</b></span><span>Độ dốc <b>${xa ? "–" : vn(dJ(w), 3)}</b></span>`;
      const d = xa ? 1 : Math.abs(dJ(w));
      say($("#gd-s"), xa ? "Bước quá dài, mỗi lần nhảy lại rơi vào chỗ dốc hơn. Giảm tốc độ học rồi về đầu." : !n ? "Chấm đen là chỗ đang đứng. Hàm này có hai đáy, đáy trái thấp hơn." : d < 0.01 ? (w < 0 ? `Tới đáy trái sau ${n} bước, đáy thấp nhất của hàm này.` : `Dừng ở đáy bên phải, J = ${vn(J(w), 2)}. Đáy trái thấp hơn (J ≈ ${vn(J(-2.38), 2)}) nhưng hạ gradient chỉ thấy độ dốc dưới chân nên không biết. Thử tốc độ học lớn hơn.`) : n >= 20 && V.slice(-4).every((v, i, a) => !i || (v - a[i - 1]) * (a[1] - a[0]) * (i % 2 ? 1 : -1) >= 0) ? "Nhảy qua nhảy lại hai bên đáy mà không vào được. Tốc độ học hơi lớn." : `Độ dốc còn ${vn(dJ(w), 2)}, chưa tới đáy.`, xa ? "no" : "");
      $("#gd-1").disabled = $("#gd-20").disabled = xa;
    };
    const b = (k) => { while (k-- && Math.abs(V[V.length - 1]) < 6) { const w = V[V.length - 1]; V.push(w - l() * 0.05 * dJ(w)); } ve(); };
    $("#gd-1").onclick = () => b(1); $("#gd-20").onclick = () => b(20); $("#gd-0").onclick = () => { V = [4.2]; ve(); }; $("#gd-0").onclick();
  });

  /* Viết luật tay và học luật */
  part(function () {
    const r = hat(11), kep = (v, m) => Math.max(0, Math.min(m, Math.round(v)));
    const sinh = (n, troi) => [...Array(n)].map(() => { const rac = r() < 0.4; return [rac ? kep((troi ? 4.5 : 10) + chuan(r) * 2.6, 16) : kep(3 + chuan(r) * 2.2, 16), rac ? kep((troi ? 7 : 4.6) + chuan(r) * 1.6, 10) : kep(1.4 + chuan(r) * 1.3, 10), rac]; });
    const dung = (D, a, b) => D.filter((d) => (d[0] >= a && d[1] >= b) === d[2]).length / D.length;
    const hoc = (D) => { let t = [0, 0, 0]; for (let a = 0; a <= 16; a++) for (let b = 0; b <= 10; b++) { const k = dung(D, a, b); if (k > t[0]) t = [k, a, b]; } return t; };
    const H1 = sinh(200, 0), T1 = sinh(400, 0), H2 = sinh(200, 1), T2 = sinh(400, 1); let may = hoc(H1), sau = false, lai = false;
    const a = truot("lu-a", (v) => vn(v), () => ve()), b = truot("lu-b", (v) => vn(v), () => ve());
    function ve() {
      const T = sau ? T2 : T1, tay = dung(T, a(), b()), m = dung(T, may[1], may[2]), rr = hat(3);
      duong($("#lu-ve"), { cao: 330, x: [-0.6, 16.6], y: [-0.6, 10.6], xl: "Số từ quảng bá", yl: "Số đường dẫn", nguyen: 1, nhan: "Thư thường và thư rác", lop: [[false, "#2563c9", "thư thường"], [true, "#d9701a", "thư rác"]].map(([k, mau, ten]) => ({ d: T.filter((d) => d[2] === k).slice(0, 130).map((d) => [d[0] + rr() * 0.6 - 0.3, d[1] + rr() * 0.6 - 0.3]), cham: 1, r: 3.4, mau, ten })), them: (X, Y) => `<rect x="${X(a() - 0.5)}" y="${Y(10.6)}" width="${X(16.6) - X(a() - 0.5)}" height="${Y(b() - 0.5) - Y(10.6)}" fill="#5b4bc4" opacity=".13"/><rect x="${X(may[1] - 0.5)}" y="${Y(10.6)}" width="${X(16.6) - X(may[1] - 0.5)}" height="${Y(may[2] - 0.5) - Y(10.6)}" fill="none" stroke="#178a66" stroke-width="2" stroke-dasharray="6 4"/>` });
      $("#lu-k").innerHTML = thanh([["Luật của bạn", tay], [`Máy (${may[1]}; ${may[2]})`, m]]);
      say($("#lu-s"), !sau ? (tay > m + 0.001 ? "Luật của bạn thắng máy ở 400 thư này. Giờ bấm nút để thời gian trôi đi." : tay > m - 0.01 ? "Ngang máy. Bạn mất mấy lần kéo? Máy thử hết 187 cặp trong chớp mắt." : "Vùng tô là luật của bạn, khung xanh nét đứt là luật máy học được. Kéo hai ngưỡng để thắng nó.") : !lai ? `Kẻ gửi bớt dùng từ quảng bá và chèn nhiều đường dẫn hơn. Cả hai luật cũ đều kém đi, máy còn ${vn(m * 100)}%. Không ai báo cho bạn biết chuyện này. Đây là dữ liệu trôi.` : `Máy học lại trên 200 thư mới và lên ${vn(m * 100)}%. Luật tay thì bạn phải tự ngồi chỉnh.`);
    }
    $("#lu-d").onclick = (e) => { sau = true; e.currentTarget.disabled = true; $("#lu-h").disabled = false; ve(); };
    $("#lu-h").onclick = (e) => { lai = true; may = hoc(H2); e.currentTarget.disabled = true; ve(); }; ve();
  });

  /* Thiên lệch qua biến đại diện */
  part(function () {
    const r = hat(21), D = [...Array(3000)].map(() => { const nam = r() < 0.5 ? 1 : 0, tn = chuan(r), nghe = r() < (nam ? 0.85 : 0.15) ? 1 : 0; return { x: [tn, nam, nghe], nam, y: r() < 1 / (1 + Math.exp(-(1.6 * tn + 1.5 * nam - 0.75))) ? 1 : 0 }; });
    const hoc = (c) => { const w = [0, 0, 0]; let b = 0; for (let k = 0; k < 120; k++) { const g = [0, 0, 0]; let gb = 0; D.forEach((d) => { let z = b; c.forEach((j) => (z += w[j] * d.x[j])); const e = 1 / (1 + Math.exp(-z)) - d.y; c.forEach((j) => (g[j] += e * d.x[j])); gb += e; }); c.forEach((j) => (w[j] -= (2 * g[j]) / 3000)); b -= (2 * gb) / 3000; } return (d) => { let z = b; c.forEach((j) => (z += w[j] * d.x[j])); return z > 0; }; };
    const ve = () => {
      const c = [0]; if ($("#le-1").checked) c.push(1); if ($("#le-2").checked) c.push(2);
      const f = hoc(c), t = (n) => { const A = D.filter((d) => d.nam === n); return A.filter(f).length / A.length; }, a = t(1), b = t(0), cu = (n) => { const A = D.filter((d) => d.nam === n); return A.filter((d) => d.y).length / A.length; };
      $("#le-k").innerHTML = `<h4>Mô hình duyệt</h4>${thanh([["Nam", a], ["Nữ", b]])}<h4>Cán bộ ngày trước duyệt</h4>${thanh([["Nam", cu(1), null, 1], ["Nữ", cu(0), null, 1]])}`;
      const ch = Math.round((a - b) * 100);
      say($("#le-s"), c.includes(1) ? `Chênh ${ch} điểm phần trăm, trong khi hai nhóm có thu nhập như nhau. Mô hình học lại thói quen của cán bộ cũ.` : c.includes(2) ? `Đã xóa giới tính mà vẫn chênh ${ch} điểm. Nghề nghiệp cho biết gián tiếp giới tính nên mô hình dùng nó thay thế. Cột như vậy gọi là biến đại diện (proxy).` : `Chỉ còn thu nhập, chênh ${Math.abs(ch)} điểm. Cái giá là mất luôn thông tin nghề nghiệp, có khi thật sự hữu ích. Vì vậy phải đo kết quả theo từng nhóm, không thể chỉ xóa cột.`);
    };
    $("#le-1").onchange = $("#le-2").onchange = ve; ve();
  });

  const bonO = ["Suy nghĩ giống người", "Suy nghĩ hợp lý", "Hành động giống người", "Hành động hợp lý"];
  part(() => bo("tugiac", "Sáu mô tả lấy ngẫu nhiên. Xếp mỗi mô tả vào một trong bốn ô của Russell và Norvig.", 6, bonO));
  part(() => bo("tpe", "Sáu tình huống. Xác định nhiệm vụ T, thước đo P và kinh nghiệm E.", 6));
  part(() => bo("comay", "Bảy việc. Với mỗi việc, chọn cách làm hợp lý nhất.", 7, ["Nên dùng học máy", "Viết luật là đủ", "Chưa nên làm"]));
  part(() => bo("nganhgi", "Sáu câu hỏi. Mỗi câu gần với mối quan tâm của ngành nào nhất?", 6, ["Thống kê", "Học máy", "Khai phá dữ liệu", "Học sâu"]));
  part(() => bo("ruiro", "Sáu tình huống đã gặp ngoài đời hoặc rất dễ gặp. Vấn đề chính là gì?", 6));
  part(() => phieu("gd1", () => {
    const w = rand(1, 3), X = [1, 2, 3], k = w + pick([-1, 1, 2]), Y = X.map((x) => k * x + pick([-1, 0, 1])), eta = pick([0.01, 0.02, 0.05]);
    const e = X.map((x, i) => w * x - Y[i]), J = e.reduce((s, v) => s + v * v, 0) / 3, g = (2 / 3) * e.reduce((s, v, i) => s + v * X[i], 0), w2 = w - eta * g, J2 = X.reduce((s, x, i) => s + (w2 * x - Y[i]) ** 2, 0) / 3;
    return { de: `<p>Mô hình ŷ = w·x, đang có w = ${w}. Dữ liệu (x; y): ${X.map((x, i) => `(${x}; ${Y[i]})`).join(", ")}. Tốc độ học η = ${vn(eta, 2)}.</p><p class="math">J = (1/n) Σ (w·x − y)²&nbsp;&nbsp;&nbsp; J′ = (2/n) Σ (w·x − y)·x</p>`,
      items: [{ id: "gd1-j", n: "Sai số J hiện tại", v: J }, { id: "gd1-g", n: "Gradient J′ tại w", v: g }, { id: "gd1-w", n: "w sau một bước", v: w2 }, { id: "gd1-j2", n: "Sai số J sau bước đó", v: J2 }],
      why: `<p>Sai lệch từng điểm: ${e.join("; ")}. J′ = (2/3)·(${e.map((v, i) => `${v}·${X[i]}`).join(" + ")}) = ${vn(g, 3)}. w mới = ${w} − ${vn(eta, 2)}·(${vn(g, 3)}) = ${vn(w2, 3)}. Sai số ${J2 < J ? "giảm" : "không giảm"} từ ${vn(J, 2)} xuống ${vn(J2, 2)}.</p>` };
  }));
  part(() => ontap(10, [
    () => { const w = rand(2, 9), g = pick([-4, -2, 3, 5]), e = pick([0.1, 0.2, 0.5]), d = w - e * g, f = (v) => vn(v, 1); return cauSo("ontap-s1", `w = ${w}, gradient = ${g}, tốc độ học ${f(e)}. Sau một bước, w bằng bao nhiêu?`, f(d), [f(w + e * g), f(w - g), f(w * (1 - e)), f(w + 1)], `w mới = ${w} − ${f(e)} × (${g}) = ${f(d)}.`); },
    () => { const n = pick([1000, 2000, 5000]), b = pick([10, 20, 50]), p = vn(100 - (b / n) * 100, 1) + "%"; return cauSo("ontap-s2", `Trong ${vn(n)} giao dịch có ${b} giao dịch gian lận. Mô hình luôn đoán "không gian lận" đạt tỉ lệ đúng bao nhiêu?`, p, [vn((b / n) * 100, 1) + "%", "50,0%", "100,0%", "0,0%"], `Đúng ${vn(n - b)}/${vn(n)} nhưng không bắt được ca gian lận nào.`); },
  ]));
})();
