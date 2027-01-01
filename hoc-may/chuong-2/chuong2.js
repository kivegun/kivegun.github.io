(function () {
  "use strict";
  const { $, $$, vn, chapter, part } = UI, { rand, pick, esc, say, hat, chuan, duong, nut, truot, phieu, bo, ontap, cauSo } = CNS;
  chapter(32);
  const buocNN = (hg, n, s, p0) => { const r = hat(hg), P = [p0 || 50]; for (let i = 1; i < n; i++) P.push(P[i - 1] * Math.exp(chuan(r) * s)); return P; };
  const pt = (v, d) => (v > 0 ? "+" : "") + vn(v * 100, d == null ? 1 : d) + "%";

  part(function () {
    let hg, P, i, ok, n;
    const ve = (k) => { const a = P.slice(i - 60, i + (k ? 1 : 0)); duong($("#h-ve"), { cao: 260, yl: "Giá (nghìn đồng)", xl: "60 phiên gần nhất", xv: () => "", lop: [{ d: a.slice(0, 60).map((v, j) => [j, v]) }, { d: k ? [[59, a[59]], [60, a[60]]] : [], mau: a[60] >= a[59] ? "#178a66" : "#a8321f", cham: 1, net: "1 0" }], x: [0, 61] }); };
    const moi = () => { hg = rand(1, 1e6); P = buocNN(hg, 75, 0.018, 50); i = 60; ok = n = 0; ve(); $("#h-s").textContent = "Mười lượt. Chưa đoán lượt nào."; $("#h-l").disabled = $("#h-x").disabled = false; };
    const doan = (len) => { const t = P[i] >= P[i - 1]; n++; ok += t === len; ve(1); i++; $("#h-s").textContent = `Phiên vừa rồi ${t ? "tăng" : "giảm"}. Bạn đúng ${ok}/${n}.` + (n === 10 ? " Chuỗi này sinh bằng số ngẫu nhiên, không ai đoán hơn được tung đồng xu. Đúng 7/10 cũng chỉ là may." : ""); if (n === 10) $("#h-l").disabled = $("#h-x").disabled = true; };
    $("#h-l").onclick = () => doan(true); $("#h-x").onclick = () => doan(false); $("#h-m").onclick = moi; moi();
  });

  part(function () {
    const P = buocNN(23, 400, 0.016, 60), T = 280; let m = "hn", c = "gia";
    const fit = (X, y) => { const k = X[0].length, A = Array.from({ length: k }, (_, i) => Array.from({ length: k + 1 }, (_, j) => X.reduce((s, r, n) => s + r[i] * (j < k ? r[j] : y[n]), 0))); for (let i = 0; i < k; i++) { let p = i; for (let j = i; j < k; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; for (let j = 0; j < k; j++) if (j !== i) { const f = A[j][i] / A[i][i]; for (let q = i; q <= k; q++) A[j][q] -= f * A[i][q]; } } return A.map((r, i) => r[k] / r[i]); };
    const hang = (t) => [1, P[t - 1], P[t - 2], P[t - 3], P[t - 4], P[t - 5]], w = fit([...Array(T - 5)].map((_, i) => hang(i + 5)), P.slice(5, T));
    const M = { hn: ["Bằng giá hôm nay", (t) => P[t - 1]], tb: ["Trung bình 10 phiên", (t) => P.slice(t - 10, t).reduce((a, b) => a + b) / 10], hq: ["Hồi quy trên 5 phiên", (t) => hang(t).reduce((s, x, i) => s + x * w[i], 0)] };
    const r2 = (y, f) => { const m = y.reduce((a, b) => a + b) / y.length; return 1 - y.reduce((s, v, i) => s + (v - f[i]) ** 2, 0) / y.reduce((s, v) => s + (v - m) ** 2, 0); };
    let san = 0; const ve = () => {
      if (!san) return; const I = [...Array(400 - T)].map((_, i) => i + T), F = I.map(M[m][1]), Y = I.map((t) => P[t]), ls = (a) => a.map((v, i) => (v / P[I[i] - 1] - 1) * 100), y = c === "gia" ? Y : ls(Y), f = c === "gia" ? F : ls(F), R = r2(y, f), R0 = r2(y, c === "gia" ? I.map((t) => P[t - 1]) : I.map(() => 0));
      const dau = I.filter((t, i) => (F[i] > P[t - 1]) === (P[t] > P[t - 1])).length / I.length;
      duong($("#gi-ve"), { cao: 300, xl: "Phiên", yl: c === "gia" ? "Giá (nghìn đồng)" : "Lợi suất ngày (%)", lop: [{ d: I.map((t, i) => [t, y[i]]), mau: "#64728f", ten: "thực tế", day: 1.8 }, { d: I.map((t, i) => [t, f[i]]), mau: "#d9701a", ten: "dự báo", day: 1.8 }] });
      $("#gi-k").innerHTML = `<span>R² <b>${vn(R, 3)}</b></span><span>R² của "bằng hôm nay" <b>${vn(R0, 3)}</b></span>` + (m === "hn" ? "" : `<span>Đoán đúng chiều <b>${vn(dau * 100)}%</b></span>`);
      say($("#gi-s"), c === "gia" ? `${M[m][0]}: R² = ${vn(R, 3)}. ${m === "hn" ? "Nhìn hai đường gần trùng nhau. Nhưng mô hình này không biết gì, nó chỉ chép lại giá hôm trước, lệch đúng một phiên." : m === "hq" ? "Con số đẹp, mà vẫn chỉ ngang mô hình chép giá hôm trước." : "Kém hơn cả chép giá hôm trước, vì trung bình luôn chạy sau giá."}` : `Cùng mô hình, cùng dữ liệu, chấm bằng lợi suất thì R² còn ${vn(R, 3)}. ${m === "hn" ? "Dự báo lúc nào cũng là 0%." : "Phần đoán được gần như không có."}`, c === "gia" ? "" : "no");
    };
    nut($("#gi-m"), Object.entries(M).map(([k, v]) => [k, v[0]]), m, (v) => { m = v; ve(); }); nut($("#gi-c"), [["gia", "Chấm theo giá"], ["ls", "Chấm theo lợi suất"]], c, (v) => { c = v; ve(); }); san = 1; ve();
  });

  part(function () {
    const r = hat(9), A = [...Array(480)].map(() => 0.0006 + chuan(r) * 0.013), K = [...Array(22)].map(() => -0.012 + chuan(r) * 0.045); let kh = false;
    const t = truot("va-t", (v) => v + "%", () => ve()), v = truot("va-v", (x) => vn(x * 100) + " triệu đồng", () => ve());
    const tinh = (D, p) => { const s = D.slice().sort((a, b) => a - b), i = (1 - p) * (s.length - 1), k = Math.floor(i), q = s[k] + (i - k) * (s[k + 1] - s[k]), d = s.filter((x) => x <= q); return [-q, -d.reduce((a, b) => a + b, 0) / d.length]; };
    function ve() {
      const D = kh ? A.concat(K) : A, p = t() / 100, [q, es] = tinh(D, p), [q0] = tinh(A, p), V = v() * 100, H = {}; D.forEach((x) => { const k = Math.floor(x / 0.005); H[k] = (H[k] || 0) + 1; });
      const mx = Math.max(...Object.values(H));
      duong($("#va-ve"), { cao: 300, x: [-11, 11], y: [0, mx * 1.12], nguyen: 1, xl: "Lợi suất ngày (%)", yl: "Số ngày", lop: [{ d: [] }], doc: [{ x: -q * 100, ten: `VaR ${t()}%` }], them: (X, Y) => Object.entries(H).map(([k, n]) => `<rect x="${X(k * 0.5) + 0.5}" y="${Y(n)}" width="${X(0.5) - X(0) - 1}" height="${Y(0) - Y(n)}" fill="${k * 0.005 < -q ? "#a8321f" : "#8f84db"}"/>`).join("") });
      $("#va-o").innerHTML = `<span>VaR một ngày <b>${vn(q * V, 1)} triệu</b></span><span>Lỗ trung bình khi vượt VaR <b>${vn(es * V, 1)} triệu</b></span>`;
      say($("#va-s"), kh ? `Chỉ 22 ngày khủng hoảng trong ${D.length} ngày mà VaR tăng từ ${vn(q0 * V, 1)} lên ${vn(q * V, 1)} triệu. Nếu dữ liệu cũ không có khủng hoảng, VaR sẽ thấp và tạo cảm giác an toàn giả.` : `Với ${vn(V)} triệu đồng, khoảng ${100 - t()} trong 100 ngày có thể lỗ hơn ${vn(q * V, 1)} triệu. Những ngày đó trung bình lỗ ${vn(es * V, 1)} triệu.`);
    }
    $("#va-k").onclick = (e) => { kh = !kh; e.currentTarget.setAttribute("aria-pressed", kh); ve(); }; ve();
  });

  part(function () {
    let P, hg = 3, chon = 0;
    const a = truot("ma-a", (v) => v + " phiên", () => { chon = 0; ve(); }), b = truot("ma-b", (v) => v + " phiên", () => { chon = 0; ve(); }), ph = truot("ma-p", (v) => vn(v * 0.05, 2) + "%", () => ve());
    let S; const tao = () => { P = buocNN(hg * 77, 561, 0.014, 50); S = [0]; P.forEach((v, i) => S.push(S[i] + v)); };
    /* vốn theo luật giao cắt từ phiên u tới v, tín hiệu lấy ở phiên trước để không nhìn trước tương lai */
    const chay = (x, y, u, v, p, ghi) => { let k = 1, giu = 0, n = 0; const G = [[u, 1]]; for (let t = u + 1; t <= v; t++) { const s = (S[t] - S[t - x]) / x > (S[t] - S[t - y]) / y ? 1 : 0; if (s !== giu) { k *= 1 - p; giu = s; n++; } if (giu) k *= P[t] / P[t - 1]; if (ghi) G.push([t, k]); } return ghi ? [k, G, n] : k; };
    function ve() {
      const p = ph() * 0.0005, [k1, G1, n1] = chay(a(), b(), 60, 310, p, 1), [k2, G2, n2] = chay(a(), b(), 310, 560, p, 1), g = (u) => (d) => [d[0] - 60, (d[1] - 1) * 100], giu = (u, v) => [...Array(v - u + 1)].map((_, i) => [u + i - 60, (P[u + i] / P[u] - 1) * 100]);
      duong($("#ma-ve"), { cao: 310, x: [0, 500], xl: "Phiên", yl: "Lãi, lỗ cộng dồn (%)", vung: [{ a: 250, b: 500, mau: "#d9701a" }], doc: [{ x: 250, ten: "dữ liệu mới, vốn tính lại từ đầu" }], lop: [{ d: giu(60, 310), mau: "#b9c3d6", ten: "mua rồi giữ", day: 1.6 }, { d: giu(310, 560), mau: "#b9c3d6", day: 1.6 }, { d: G1.map(g()), mau: "#5b4bc4", ten: "theo luật giao cắt" }, { d: G2.map(g()), mau: "#5b4bc4" }] });
      say($("#ma-s"), chon ? `Cặp ${a()} và ${b()} lãi nhất trên 250 phiên đầu: ${pt(k1 - 1)}. Trên 250 phiên sau: ${pt(k2 - 1)}. Trung bình 760 cặp ở đoạn sau là ${pt(chon.tb - 1)}. Cặp đứng đầu đoạn trước xếp thứ ${chon.hang} ở đoạn sau.` : `Đoạn đầu ${pt(k1 - 1)} sau ${n1} lần mua bán, đoạn sau ${pt(k2 - 1)} sau ${n2} lần. ${p ? `Phí ${vn(p * 100, 2)}% mỗi lần đã trừ.` : "Chưa trừ phí."}`);
    }
    $("#ma-t").onclick = () => { const p = ph() * 0.0005, K = []; for (let x = 2; x <= 20; x++) for (let y = 21; y <= 60; y++) K.push([chay(x, y, 60, 310, p), x, y, chay(x, y, 310, 560, p)]); const t = K.reduce((u, v) => (v[0] > u[0] ? v : u)); a.dat(t[1]); b.dat(t[2]); chon = { tb: K.reduce((s, k) => s + k[3], 0) / K.length, hang: K.filter((k) => k[3] > t[3]).length + 1 }; ve(); };
    $("#ma-m").onclick = () => { hg++; chon = 0; tao(); ve(); }; tao(); ve();
  });

  part(function () {
    const r = hat(13), kep = (v) => Math.max(0, Math.min(100, v)), X = [...Array(10000)].map((_, i) => (i < 100 ? [kep(66 + chuan(r) * 17), 1] : [kep(24 + chuan(r) * 13), 0]));
    const TP = Array(101).fill(0), FP = Array(101).fill(0); X.forEach(([d, g]) => { for (let k = 0; k <= d; k++) (g ? TP : FP)[k]++; });
    const n = truot("gl-n", (v) => v + " điểm", () => ve()), l = truot("gl-l", (v) => v + " triệu đồng", () => ve()), c = truot("gl-c", (v) => vn(v * 50) + " nghìn đồng", () => ve());
    const cp = (k) => (100 - TP[k]) * l() + FP[k] * c() * 0.05;
    function ve() {
      const k = n(), C = [...Array(101)].map((_, i) => cp(i)), t = C.indexOf(Math.min(...C));
      duong($("#gl-ve"), { cao: 260, x: [0, 100], y: [0, Math.min(Math.max(C[100], 200) * 1.6, Math.max(...C)) * 1.05], xl: "Ngưỡng chặn", yl: "Tổng chi phí (triệu đồng)", lop: [{ d: C.map((v, i) => [i, v]) }, { d: [[k, C[k]]], cham: 1, r: 7, mau: "#d9701a" }] });
      $("#gl-b").innerHTML = `<div class="scroll"><table class="cm"><tr><th></th><th>Chặn</th><th>Cho qua</th></tr><tr><th>Gian lận</th><td class="t"><b>${TP[k]}</b>bắt được</td><td class="f"><b>${100 - TP[k]}</b>để lọt</td></tr><tr><th>Khách thật</th><td class="f"><b>${vn(FP[k])}</b>chặn nhầm</td><td class="t"><b>${vn(9900 - FP[k])}</b>bình thường</td></tr></table></div>`;
      const pr = TP[k] / (TP[k] + FP[k] || 1);
      say($("#gl-s"), Math.abs(C[k] - C[t]) < C[t] * 0.02 + 1 ? `Đã ở đáy chi phí: ${vn(C[k])} triệu đồng. Recall ${TP[k]}%, precision ${vn(pr * 100)}%. Giờ đổi chi phí mỗi loại sai xem đáy chạy đi đâu.` : `Chi phí ${vn(C[k])} triệu đồng. ${k > t ? "Ngưỡng đang cao, để lọt nhiều." : "Ngưỡng đang thấp, chặn nhầm nhiều khách."} Tỉ lệ đúng chung vẫn là ${vn((TP[k] + 9900 - FP[k]) / 100, 1)}%, nên đừng chọn ngưỡng theo con số này.`, Math.abs(C[k] - C[t]) < C[t] * 0.02 + 1 ? "ok" : "");
    } ve();
  });

  part(function () {
    const w = truot("dm-w", (v) => v + "%", () => ve()), q = truot("dm-r", (v) => vn(v / 10, 1), () => ve());
    const rr = (x, p) => [Math.sqrt(Math.max(0, (x * 20) ** 2 + ((1 - x) * 8) ** 2 + 2 * x * (1 - x) * 160 * p)), x * 12 + (1 - x) * 6];
    function ve() {
      const p = q() / 10, x = w() / 100, C = [...Array(101)].map((_, i) => rr(i / 100, p)), [s, m] = rr(x, p), t = C.reduce((a, d, i) => (d[0] < C[a][0] ? i : a), 0);
      duong($("#dm-ve"), { cao: 310, x: [0, 22], y: [5, 13], xl: "Rủi ro: độ lệch chuẩn (%)", yl: "Lợi suất kỳ vọng (%)", lop: [{ d: C }, { d: [[20, 12], [8, 6]], cham: 1, r: 5, mau: "#64728f" }, { d: [C[t]], cham: 1, r: 6, mau: "#178a66", ten: "ít rủi ro nhất" }, { d: [[s, m]], cham: 1, r: 8, mau: "#d9701a", ten: "danh mục của bạn" }], them: (X, Y) => `<text x="${X(20)}" y="${Y(12) - 10}" text-anchor="middle">cổ phiếu</text><text x="${X(8) + 9}" y="${Y(6) + 14}">trái phiếu</text>` });
      $("#dm-k").innerHTML = `<span>Lợi suất <b>${vn(m, 1)}%</b></span><span>Rủi ro <b>${vn(s, 1)}%</b></span><span>Trung bình hai rủi ro <b>${vn(x * 20 + (1 - x) * 8, 1)}%</b></span>`;
      say($("#dm-s"), p >= 1 ? "Hai tài sản luôn lên xuống cùng nhau: rủi ro bằng đúng trung bình có trọng số, trộn không giúp được gì." : t > 0 && Math.abs(w() - t) <= 1 ? `Điểm ít rủi ro nhất: ${t}% cổ phiếu, rủi ro ${vn(C[t][0], 1)}%, thấp hơn cả trái phiếu (8%), mà lợi suất lại cao hơn.` : t > 0 ? `Trộn ${t}% cổ phiếu thì rủi ro thấp nhất, ${vn(C[t][0], 1)}%. Kéo thử tới đó.` : "Tương quan cao quá, thêm cổ phiếu là rủi ro tăng ngay. Kéo tương quan xuống để thấy đường cong gập lại.");
    } ve();
  });

  part(function () {
    const T = { "tăng mạnh": 2, "tăng": 1, "lãi": 1, "kỷ lục": 1, "vượt kế hoạch": 2, "khả quan": 1, "phục hồi": 1, "lợi nhuận": 1, "giảm": -1, "lỗ": -2, "nợ xấu": -2, "vi phạm": -2, "đình chỉ": -2, "thua": -1, "rủi ro": -1, "suy thoái": -2, "sa thải": -1 }, K = Object.keys(T).sort((a, b) => b.length - a.length), i = $("#tt-i"), pd = $("#tt-p");
    const M = [["Lợi nhuận quý 3 tăng mạnh, nợ xấu giảm", 1], ["Công ty hết lỗ sau ba năm", 1], ["Lỗ tăng mạnh vì tỉ giá", -1], ["Doanh thu không tăng như kỳ vọng", -1], ["Ngân hàng giảm nợ xấu xuống mức thấp nhất 5 năm", 1]];
    const cham = (s) => { let t = s, d = 0, o = ""; const B = (c) => c && /[\p{L}]/u.test(c); for (let p = 0; p < s.length; ) { const k = K.find((w) => s.toLowerCase().startsWith(w, p) && !B(s[p - 1]) && !B(s[p + w.length])); if (k) { const am = pd.checked && /(không|chưa|hết)\s+$/i.test(s.slice(0, p)); const v = am ? -T[k] : T[k]; d += v; o += `<mark style="background:${v > 0 ? "var(--ok-bg)" : "var(--no-bg)"};color:inherit;border-radius:4px;padding:0 .2rem">${esc(s.slice(p, p + k.length))} <small class="num">${v > 0 ? "+" : "−"}${Math.abs(v)}</small></mark>`; p += k.length; } else o += esc(s[p++]); } return [d, o]; };
    const ve = () => { const [d, o] = cham(i.value), m = M.find((x) => x[0] === i.value); $("#tt-k").innerHTML = o || "&nbsp;"; const k = Math.sign(d), chu = ["tiêu cực", "trung tính", "tích cực"][k + 1]; say($("#tt-s"), `Tổng điểm ${d > 0 ? "+" : ""}${vn(d)}: ${chu}.` + (m ? (k === m[1] ? " Khớp với cách người đọc hiểu." : ` Người đọc thì thấy tin này ${m[1] > 0 ? "tích cực" : "tiêu cực"}. ${/giảm nợ xấu|nợ xấu giảm/i.test(m[0]) ? "Từ điển cộng hai điều xấu lại, không hiểu rằng giảm một thứ xấu là tốt." : /hết|không/.test(m[0]) ? "Thử bật ô đảo dấu." : "Từ điển không biết cái gì đang tăng."}`) : " Đổi vài chữ để tìm câu làm nó chấm sai."), m ? (k === m[1] ? "ok" : "no") : ""); };
    $("#tt-m").innerHTML = M.map((x, k) => `<button class="btn" type="button" data-i="${k}">${x[0]}</button>`).join(""); $$("#tt-m .btn").forEach((b) => (b.onclick = () => { i.value = M[b.dataset.i][0]; ve(); })); i.oninput = pd.onchange = ve; ve();
  });

  part(() => bo("ungdung", "Sáu tình huống. Mỗi việc thuộc ứng dụng nào trong chương?", 6));
  part(() => bo("bay", "Sáu kết quả nghe rất hay. Chỗ nào khiến bạn phải hỏi lại?", 6));
  part(() => phieu("chiphi", () => {
    const g = pick([50, 80, 100]), l = pick([4, 5, 8, 10]), c = pick([0.1, 0.2, 0.3]), b1 = Math.round(g * pick([0.9, 0.85, 0.95])), f1 = rand(8, 20) * 50, b2 = Math.round(g * pick([0.6, 0.7])), f2 = rand(1, 5) * 20;
    const c1 = (g - b1) * l + f1 * c, c2 = (g - b2) * l + f2 * c;
    return { de: `<p>Có ${g} vụ gian lận thật. Lọt một vụ mất ${l} triệu đồng, chặn nhầm một khách mất ${vn(c, 1)} triệu đồng.</p><ul><li>Ngưỡng 0,3: bắt được ${b1} vụ, chặn nhầm ${vn(f1)} khách.</li><li>Ngưỡng 0,7: bắt được ${b2} vụ, chặn nhầm ${vn(f2)} khách.</li></ul>`,
      items: [{ id: "chiphi-1", n: "Chi phí ở ngưỡng 0,3 (triệu đồng)", v: c1, d: 1 }, { id: "chiphi-2", n: "Chi phí ở ngưỡng 0,7 (triệu đồng)", v: c2, d: 1 }, { id: "chiphi-3", n: "Recall ở ngưỡng 0,3", v: b1 / g }, { id: "chiphi-4", n: "Precision ở ngưỡng 0,3", v: b1 / (b1 + f1) }, { id: "chiphi-5", n: "Ngưỡng nên chọn (gõ 0,3 hoặc 0,7)", v: c1 < c2 ? 0.3 : 0.7, d: 1 }],
      why: `<p>Ngưỡng 0,3: ${g - b1}·${l} + ${vn(f1)}·${vn(c, 1)} = ${vn(c1, 1)}. Ngưỡng 0,7: ${g - b2}·${l} + ${vn(f2)}·${vn(c, 1)} = ${vn(c2, 1)}. Chọn ngưỡng có tổng chi phí thấp hơn, dù precision của nó có thể kém.</p>` };
  }));
  part(() => phieu("tindung", () => {
    const b0 = pick([-3, -2.5, -2]), b1 = pick([0.6, 0.8, 1]), b2 = pick([-0.1, -0.05]), x1 = rand(0, 4), x2 = rand(5, 20), ead = rand(5, 30) * 10, lgd = pick([0.4, 0.5, 0.6]), z = b0 + b1 * x1 + b2 * x2, p = 1 / (1 + Math.exp(-z));
    return { de: `<p>Mô hình: z = ${vn(b0, 1)} + ${vn(b1, 1)}·(số lần trả chậm) ${vn(b2, 2).replace("−", "− ")}·(thu nhập, triệu đồng/tháng). Khách có ${x1} lần trả chậm, thu nhập ${x2} triệu, xin vay ${ead} triệu đồng. Nếu vỡ nợ, ngân hàng mất ${vn(lgd * 100)}% dư nợ.</p>`,
      items: [{ id: "tindung-z", n: "Điểm z", v: z }, { id: "tindung-p", n: "Xác suất vỡ nợ P", v: p }, { id: "tindung-el", n: "Tổn thất kỳ vọng (triệu đồng, 1 số lẻ)", v: p * lgd * ead, d: 1 }],
      why: `<p>z = ${vn(z, 2)}. P = 1/(1 + e^${vn(-z, 2)}) = ${vn(p, 3)}. Tổn thất kỳ vọng = ${vn(p, 3)} × ${vn(lgd, 1)} × ${ead} = ${vn(p * lgd * ead, 2)} triệu đồng. Lãi thu được phải lớn hơn con số này thì mới nên cho vay.</p>` };
  }));
  part(() => phieu("danhmuc", () => {
    const w = pick([0.3, 0.4, 0.5, 0.6, 0.7]), ra = rand(10, 16), rb = rand(4, 8), sa = rand(16, 28), sb = rand(5, 12), p = pick([-0.5, -0.2, 0, 0.3, 0.5]), v = (w * sa) ** 2 + ((1 - w) * sb) ** 2 + 2 * w * (1 - w) * sa * sb * p;
    return { de: `<p>Danh mục gồm ${vn(w * 100)}% tài sản A (lợi suất ${ra}%, độ lệch chuẩn ${sa}%) và ${vn(100 - w * 100)}% tài sản B (lợi suất ${rb}%, độ lệch chuẩn ${sb}%). Tương quan ρ = ${vn(p, 1)}. Ghi kết quả theo %, không cần gõ dấu %.</p><p class="math">σ² = (wA·σA)² + (wB·σB)² + 2·wA·wB·σA·σB·ρ</p>`,
      items: [{ id: "danhmuc-r", n: "Lợi suất kỳ vọng (%)", v: w * ra + (1 - w) * rb, d: 1 }, { id: "danhmuc-v", n: "Phương sai σ² (1 số lẻ)", v, d: 1 }, { id: "danhmuc-s", n: "Độ lệch chuẩn σ (%, 1 số lẻ)", v: Math.sqrt(v), d: 1 }, { id: "danhmuc-t", n: "Trung bình có trọng số của hai độ lệch chuẩn", v: w * sa + (1 - w) * sb, d: 1 }],
      why: `<p>σ² = ${vn((w * sa) ** 2, 1)} + ${vn(((1 - w) * sb) ** 2, 1)} + (${vn(2 * w * (1 - w) * sa * sb * p, 1)}) = ${vn(v, 1)}, σ = ${vn(Math.sqrt(v), 1)}%. Nhỏ hơn trung bình ${vn(w * sa + (1 - w) * sb, 1)}% vì hai tài sản không luôn đi cùng nhau.</p>` };
  }));
  part(() => ontap(10, [
    () => { const pd = pick([2, 3, 4, 5]), l = pick([40, 50, 60]), e = pick([100, 200, 500]), v = (pd * l * e) / 1e4, f = (x) => vn(x, 1) + " triệu đồng"; return cauSo("ontap-s1", `PD = ${pd}%, LGD = ${l}%, dư nợ ${e} triệu đồng. Tổn thất kỳ vọng là bao nhiêu?`, f(v), [f((pd * e) / 100), f((l * e) / 100), f(v * 2), f(v / 2)], `${vn(pd / 100, 2)} × ${vn(l / 100, 1)} × ${e} = ${f(v)}.`); },
    () => { const a = pick([40, 50, 80]), b = pick([2, 3, -2, -4]), m = (a * (100 + b)) / 100, f = (x) => (x > 0 ? "+" : "") + vn(x, 1) + "%"; return cauSo("ontap-s2", `Giá đóng cửa hôm qua ${a} nghìn đồng, hôm nay ${vn(m, 1)} nghìn đồng. Lợi suất ngày là bao nhiêu?`, f(b), [f(-b), f(m - a), f(b * 2), f(b / 2)], `${vn(m, 1)}/${a} − 1 = ${f(b)}.`); },
  ]));
})();
