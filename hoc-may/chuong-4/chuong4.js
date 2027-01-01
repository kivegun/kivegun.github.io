(function () {
  "use strict";
  const { $, $$, vn, chapter, draw, part } = UI, { rand, pick, say, hat, duong, nut, truot, thanh, phieu, bo, ontap, cauSo } = CNS, { Mang, rng } = HoiQuy;
  chapter(34);
  /* 144 tháng mô phỏng, cùng dãy số với sổ thực hành PyTorch (nghìn lượt khách) */
  const KHACH = [135,159.6,173,176.5,187.3,200.9,230.8,250.2,221.8,183.8,154.3,137.8,146.5,161.8,185.5,198.4,191.9,215.5,227.9,242.6,223.2,197.3,152.8,148,157.7,177.8,178.9,200.5,211.8,230.3,241.3,259.1,240,204,179.9,151.3,167.2,196.1,203.2,214.3,223.7,240.7,254.2,273.8,267.2,209.7,189.3,168.6,173.7,214.7,223.4,217.5,234.2,255.1,272.3,288.8,268,236,204.2,173.8,190.4,208.3,229.8,228.4,240.5,260.5,290.7,302.9,270,236.5,209.4,175.4,196.6,221.6,248.5,252.3,253,270.1,293.4,316.3,287.1,250.8,218.2,199.3,209.2,225.3,250.4,255.2,274.3,288.1,305.8,321.1,298.5,271.1,226.5,215,212.4,246.3,249.5,254.9,274.8,288,317.9,343,305.9,270.1,238.7,225.2,231,253.3,277,283.5,280.5,304.5,327.8,330.7,324.3,279.3,254.9,233.9,243.6,261.4,282.1,276.7,290.6,318.4,323.5,354.8,321.1,301.4,253,248.8,254.7,265.6,302.4,311.6,308.9,324.8,348.1,352.8,351.8,303.1,269.4,248.6];
  const sig = (z) => 1 / (1 + Math.exp(-z)), n2 = (v) => vn(v, 2);

  part(function () {
    const w = truot("h-w", (v) => vn(v / 10, 1), () => ve());
    function ve() {
      const k = w() / 10, H = []; let h = 0; for (let t = 0; t < 15; t++) { h = Math.tanh((t ? 0 : 1.5) + k * h); H.push([t + 1, h]); }
      duong($("#h-ve"), { cao: 250, x: [0.5, 15.5], y: [0, 1.05], nguyen: 0, xt: [1, 5, 10, 15], xl: "Bước", yl: "Trạng thái ẩn h", lop: [{ d: [] }], them: (X, Y) => H.map(([t, v]) => `<rect x="${X(t - 0.35)}" y="${Y(v)}" width="${X(0.7) - X(0)}" height="${Y(0) - Y(v)}" fill="${t === 1 ? "#d9701a" : "#5b4bc4"}"/>`).join("") });
      const i = H.findIndex((d) => d[1] < H[0][1] * 0.1);
      $("#h-s").textContent = i > 0 ? `Tới bước ${i + 1}, dấu vết chỉ còn dưới một phần mười.` : k > 1 ? `Với w lớn hơn 1, trạng thái bị kẹt ở ${n2(H[14][1])}. Mạng nhớ là đã có tín hiệu, nhưng tín hiệu mạnh hay yếu thì không còn phân biệt được.` : `Sau 15 bước còn ${n2(H[14][1])}, chưa về dưới một phần mười.`;
    } ve();
  });

  part(function () {
    const D = [12, 15, 14, 18, 21, 19, 24, 27, 25, 30, 33, 31], L = truot("cs-l", (v) => v, () => ve()), I = truot("cs-i", (v) => v, () => ve());
    function ve() {
      const l = L(), n = D.length - l, e = $("#cs-i"); e.max = n; if (I() > n) I.dat(n); I.dat(I()); const i = I() - 1;
      $("#cs-d").innerHTML = `<div class="luoi" style="grid-template-columns:repeat(12,auto);margin:.3rem 0">${D.map((v, k) => `<span style="background:${k >= i && k < i + l ? "#dcd7f6" : k === i + l ? "#fbd3b0" : "#fff"}">${v}</span>`).join("")}</div>`;
      $("#cs-b").innerHTML = `<div class="ban"><table class="so"><tr><th>Mẫu</th><th>X, ${l} số</th><th>y</th></tr>${[...Array(n)].map((_, k) => `<tr${k === i ? ' style="background:#ebe8fa"' : ""}><td>${k + 1}</td><td class="num">${D.slice(k, k + l).join(", ")}</td><td class="num">${D[k + l]}</td></tr>`).join("")}</table></div>`;
      say($("#cs-s"), `Doanh số 12 tháng, cửa sổ ${l}: được 12 − ${l} = ${n} mẫu. ${l >= 7 ? "Cửa sổ dài thì mỗi mẫu có nhiều thông tin hơn, nhưng còn rất ít mẫu để học." : "Tím là đầu vào, cam là đáp án."}`);
    } ve();
  });

  part(function () {
    const wx = truot("mr-x", (v) => vn(v / 10, 1), () => ve()), wh = truot("mr-h", (v) => vn(v / 10, 1), () => ve()), b = truot("mr-c", (v) => vn(v / 10, 1), () => ve()); let X, k;
    const moi = () => { X = [...Array(8)].map(() => rand(-10, 10) / 10); k = 1; ve(); };
    function ve() {
      const [p, q, c] = [wx() / 10, wh() / 10, b() / 10], H = [0]; X.forEach((x, i) => H.push(Math.tanh(p * x + q * H[i] + c)));
      $("#mr-b").innerHTML = `<table class="so nho"><tr><th>Bước</th>${X.map((_, i) => `<th>${i + 1}</th>`).join("")}</tr><tr><td>x</td>${X.map((x, i) => `<td class="num" style="${i < k ? "" : "opacity:.35"}">${vn(x, 1)}</td>`).join("")}</tr><tr><td>h</td>${X.map((_, i) => `<td class="num">${i < k ? n2(H[i + 1]) : ""}</td>`).join("")}</tr></table>`;
      duong($("#mr-ve"), { cao: 210, x: [0.6, 8.4], y: [-1.1, 1.1], nguyen: 0, xt: [1, 2, 3, 4, 5, 6, 7, 8], yl: "Giá trị", xl: "Bước", lop: [{ d: X.slice(0, k).map((v, i) => [i + 1, v]), mau: "#8b9ab8", ten: "đầu vào x", cham: 1, net: "1 0" }, { d: H.slice(1, k + 1).map((v, i) => [i + 1, v]), mau: "#5b4bc4", ten: "trạng thái ẩn h", cham: 1, net: "1 0" }] });
      $("#mr-1").disabled = k >= 8;
      say($("#mr-s"), `<p class="num">h<sub>${k}</sub> = tanh(${vn(p, 1)}·${vn(X[k - 1], 1)} + ${vn(q, 1)}·${n2(H[k - 1])} + ${vn(c, 1)}) = ${n2(H[k])}</p><p>${q === 0 ? "w<sub>h</sub> bằng 0: mạng không có trí nhớ, h chỉ phụ thuộc vào x hiện tại." : q < 0 ? "w<sub>h</sub> âm: trạng thái có xu hướng đổi dấu qua mỗi bước." : "h trộn đầu vào hiện tại với trạng thái cũ, nên đường tím trơn hơn đường xám khi w<sub>h</sub> lớn."}</p>`);
    }
    $("#mr-1").onclick = () => { k++; ve(); }; $("#mr-0").onclick = moi; moi();
  });

  part(function () {
    const K = truot("tb-k", (v) => vn(v / 100, 2), () => ve()), N = truot("tb-n", (v) => v + " bước", () => ve());
    function ve() {
      const k = K() / 100, n = N(), D = [...Array(n + 1)].map((_, i) => [i, k ** i]), c = k ** n;
      duong($("#tb-ve"), { cao: 280, x: [0, n], y: [0, Math.max(1.05, Math.min(c, 12) * 1.05)], xl: "Số bước lùi từ cuối chuỗi", yl: "Độ lớn gradient (ban đầu = 1)", lop: [{ d: D }], ngang: [{ y: 1, ten: "" }] });
      say($("#tb-s"), c < 0.01 ? `Về tới bước đầu chỉ còn ${c < 1e-6 ? "dưới một phần triệu" : vn(c, c < 0.001 ? 6 : 4)}. Trọng số gần như không nhận được tín hiệu nào từ đầu chuỗi: gradient tiêu biến.` : c > 3 ? `Gradient phình lên ${vn(c, 1)} lần. Trọng số sẽ nhảy lung tung: gradient bùng nổ. Cách xử lý thường dùng là cắt gradient (clipping) khi vượt ngưỡng.` : `Còn ${n2(c)}, vẫn học được. Nhưng hệ số phải nằm rất sát 1, mà mạng RNN thường không giữ được như vậy.`, c < 0.01 || c > 3 ? "no" : "ok");
    } ve();
  });

  part(function () {
    const X = [7, 3, 9, 2, 8, 4, 5]; let f, i, o;
    const ve = () => {
      let c = 0; const C = [], H = []; X.forEach((x, t) => { c = f[t] * c + i[t] * x; C.push(c); H.push(o[t] * c); });
      const hang = (ten, a, k) => `<tr><td>${ten}</td>${a.map((v, t) => `<td><button class="btn" type="button" style="min-height:2.2rem;padding:.2rem .8rem" data-k="${k}" data-t="${t}" aria-label="${ten}, ngày ${t + 1}: ${v ? "mở" : "đóng"}" aria-pressed="${!!v}">${v}</button></td>`).join("")}</tr>`;
      $("#cg-b").innerHTML = `<table class="so"><tr><th>Ngày</th>${X.map((_, t) => `<th>${t + 1}</th>`).join("")}</tr><tr><td>Số đi qua</td>${X.map((x) => `<td class="num">${x}</td>`).join("")}</tr>${hang("Cổng quên f", f, "f")}${hang("Cổng vào i", i, "i")}<tr><td>Trạng thái ô C</td>${C.map((v) => `<td class="num" style="background:#ebe8fa">${v}</td>`).join("")}</tr>${hang("Cổng ra o", o, "o")}<tr><td>Cho thấy h</td>${H.map((v) => `<td class="num">${v}</td>`).join("")}</tr></table>`;
      $$("#cg-b .btn").forEach((b) => (b.onclick = () => { const a = { f, i, o }[b.dataset.k]; a[b.dataset.t] ^= 1; const [k, t] = [b.dataset.k, b.dataset.t]; ve(); $(`#cg-b [data-k="${k}"][data-t="${t}"]`).focus(); }));
      const g = C.findIndex((v) => v !== 7), kin = H.slice(0, 6).every((v) => !v);
      say($("#cg-s"), g < 0 ? (H[6] === 7 && kin ? "Xong. Cổng vào chỉ mở ngày 1, cổng quên bằng 1 các ngày sau, cổng ra chỉ mở ngày 7. Ở ngày 1, cổng quên bằng mấy cũng được vì C đang là 0." : H[6] !== 7 ? "C đã giữ được số 7. Còn cổng ra ở ngày 7 chưa mở nên chưa ai thấy nó." : "Giữ được rồi, nhưng bạn để lộ con số trước ngày 7.") : `Ngày ${g + 1}, C = ${C[g]} thay vì 7. ${i[g] && g ? "Cổng vào đang mở nên số mới bị cộng vào." : g && !f[g] ? "Cổng quên bằng 0 nên trí nhớ bị xóa." : "Ngày đầu phải mở cổng vào để ghi số 7."}`, g < 0 && H[6] === 7 && kin ? "ok" : "");
    };
    const dat = () => { f = [0, 0, 1, 1, 0, 1, 1]; i = [1, 0, 1, 0, 0, 1, 0]; o = [1, 1, 1, 1, 1, 1, 1]; ve(); };
    $("#cg-0").onclick = dat; $("#cg-x").onclick = () => { f = [1, 1, 1, 1, 1, 1, 1]; i = [1, 0, 0, 0, 0, 0, 0]; o = [0, 0, 0, 0, 0, 0, 1]; ve(); }; dat();
  });

  /* Chạy việc nặng theo từng khúc 20 ms để trang không đứng; việc trả về false thì dừng */
  function chay(viec, ve, xong) { const b = () => { const t = performance.now(); let c = true; while (c && performance.now() - t < 20) c = viec(); ve(); c ? requestAnimationFrame(b) : xong(); }; requestAnimationFrame(b); }

  part(function () {
    let T = 15, hg = 1; nut($("#nh-t"), [[5, "Dãy 5 số"], [15, "Dãy 15 số"], [30, "Dãy 30 số"]], T, (v) => { T = v; say($("#nh-s"), `Đoán bừa bằng 0 thì sai số khoảng 0,58. Mạng phải kéo thông tin từ bước 1 qua ${v - 1} bước nhiễu.`); });
    const c = $("#nh-c"), N = 600;
    c.onclick = () => {
      c.disabled = true; $$("#nh-t .btn").forEach((b) => (b.disabled = true)); hg++; const t0 = T, r = rng(hg * 101), M = { rnn: new Mang("rnn", 8, hg), lstm: new Mang("lstm", 8, hg) }, K = { rnn: [], lstm: [] }; let e = 0;
      const lo = (n) => { const X = [], Y = []; for (let k = 0; k < n; k++) { const x = [...Array(t0)].map((_, j) => (j ? r() - 0.5 : r() * 2 - 1)); X.push(x); Y.push(x[0]); } return [X, Y]; }, P = lo(80);
      const do_ = (m) => Math.sqrt(P[0].reduce((s, x, i) => s + (m.tien(x) - P[1][i]) ** 2, 0) / 80);
      const ve = () => duong($("#nh-ve"), { cao: 260, x: [0, N], y: [0, 0.75], xl: "Lượt học", yl: "Sai số (RMSE) trên dãy mới", lop: [{ d: K.rnn, mau: "#d9701a", ten: "RNN" }, { d: K.lstm, mau: "#5b4bc4", ten: "LSTM" }], ngang: [{ y: 0.577, ten: "đoán bừa", mau: "#64728f" }] });
      chay(() => { if (e % 15 === 0) for (const k in M) K[k].push([e, do_(M[k])]); if (e >= N) return false; const [X, Y] = lo(24); M.rnn.hoc(X, Y, 0.015); M.lstm.hoc(X, Y, 0.015); e++; return true; }, () => { ve(); say($("#nh-s"), `Lượt ${e}/${N}.`); }, () => {
        c.disabled = false; $$("#nh-t .btn").forEach((b) => (b.disabled = false)); const a = K.rnn.at(-1)[1], b = K.lstm.at(-1)[1];
        say($("#nh-s"), `Dãy ${t0} số: RNN ${n2(a)}, LSTM ${n2(b)}. ` + (t0 <= 5 ? "Chuỗi ngắn thì cả hai đều nhớ được, RNN còn học nhanh hơn." : a > b * 1.6 ? "LSTM nhớ tốt hơn hẳn, nhờ trạng thái ô không bị nén qua tanh ở mỗi bước." : b > a * 1.6 ? "Lần này RNN lại tốt hơn. LSTM cần lâu hơn để học cách mở cổng. Bấm lại vài lần để thấy kết quả thay đổi theo khởi tạo." : "Hai mạng gần nhau. Thử dãy dài hơn, hoặc bấm lại để đổi khởi tạo."));
      });
    };
  });

  part(function () {
    const hoc = 108, mn = Math.min(...KHACH.slice(0, hoc)), mx = Math.max(...KHACH.slice(0, hoc)), C = KHACH.map((v) => (v - mn) / (mx - mn)), rm = (f) => Math.sqrt(f.reduce((s, v, i) => s + (v - KHACH[hoc + i]) ** 2, 0) / 36);
    const L = truot("db-l", (v) => v + " tháng", () => 0), H = truot("db-h", (v) => v, () => 0), A = rm(KHACH.slice(hoc - 1, -1)), B = rm(KHACH.slice(hoc - 12, -12)), c = $("#db-c"); let loai = "rnn", hg = 0; const G = [];
    nut($("#db-m"), [["rnn", "RNN"], ["lstm", "LSTM"]], loai, (v) => (loai = v));
    const ve = (F) => duong($("#db-ve"), { cao: 320, x: [1, 144], y: [110, 380], xl: "Tháng", yl: "Nghìn lượt khách", vung: [{ a: 109, b: 144, mau: "#d9701a" }], lop: [{ d: KHACH.map((v, i) => [i + 1, v]), mau: "#64728f", ten: "thực tế", day: 1.6 }, { d: F || [], mau: "#5b4bc4", ten: "mô hình" }] });
    const bang = () => { $("#db-k").innerHTML = thanh([["Bằng tháng trước", A / 30, vn(A, 1), 1], ["Cùng tháng năm trước", B / 30, vn(B, 1), 1], ...G.slice(-4).map((g) => [g[0], g[1] / 30, vn(g[1], 1)])]) + '<p class="note">RMSE trên 36 tháng cuối, nghìn lượt. Ngắn hơn là tốt hơn.</p>'; };
    c.onclick = () => {
      c.disabled = true; hg++; const l = L(), h = H(), lo = loai, X = [], Y = []; for (let i = 0; i < 144 - l; i++) { X.push(C.slice(i, i + l)); Y.push(C[i + l]); } const n = hoc - l, m = new Mang(lo, h, hg * 7); let e = 0, sai = 0;
      const F = () => X.map((x, i) => [i + l + 1, m.tien(x) * (mx - mn) + mn]);
      chay(() => { sai = m.hoc(X.slice(0, n), Y.slice(0, n), 0.012); return ++e < 300; }, () => { ve(F()); say($("#db-s"), `Lượt ${e}/300, sai số trên phần học ${vn(Math.sqrt(sai) * (mx - mn), 1)} nghìn lượt.`); }, () => {
        c.disabled = false; const f = F().slice(n).map((d) => d[1]), r = rm(f); G.push([`${lo.toUpperCase()}, L=${l}, ${h} ẩn`, r]); bang();
        say($("#db-s"), `RMSE ${vn(r, 1)} nghìn lượt. ` + (r > B ? "Chưa bằng cách lấy cùng tháng năm trước. " + (l < 12 ? "Cửa sổ ngắn hơn 12 nên mạng không thấy được một vòng mùa." : "Bấm lại để thử khởi tạo khác, hoặc đổi số nơ-ron.") : `Giảm ${vn((1 - r / B) * 100)}% so với cách đoán đơn giản tốt nhất. Bấm thêm vài lần để xem kết quả có ổn định không.`), r > B ? "no" : "ok");
      });
    }; ve(); bang(); say($("#db-s"), "Hai thanh xám là hai cách đoán không cần học. Mô hình phải ngắn hơn cả hai.");
  });

  part(() => bo("chon", "Sáu bài toán. Đầu vào và đầu ra là một giá trị hay cả chuỗi?", 6, ["Nhiều vào, một ra", "Một vào, nhiều ra", "Nhiều vào, nhiều ra"]));
  part(() => bo("cong", "Sáu việc mà LSTM phải làm. Việc này do cổng nào quyết định?", 6, ["Cổng quên", "Cổng vào", "Cổng ra"]));
  part(() => phieu("cuaso", () => {
    const n = rand(20, 60) * 5, L = pick([5, 7, 10, 12, 20]), tl = pick([70, 75, 80]), H = pick([8, 16, 32]), m = n - L, tr = Math.floor((m * tl) / 100);
    return { de: `<p>Chuỗi ${n} giá trị, cửa sổ L = ${L}, mỗi bước một đặc trưng. Lấy ${tl}% số mẫu đầu để học (làm tròn xuống). Lớp <code>nn.RNN(1, ${H})</code> của PyTorch có các bộ trọng số: vào đến ẩn, ẩn đến ẩn, và hai vector bias.</p>`,
      items: [{ id: "cuaso-m", n: "Số mẫu tạo được", v: m, d: 0 }, { id: "cuaso-t", n: "Số mẫu để học", v: tr, d: 0 }, { id: "cuaso-k", n: "Số mẫu để kiểm tra", v: m - tr, d: 0 }, { id: "cuaso-h", n: "Tổng số ô trong tensor X của tập học", v: tr * L, d: 0 }, { id: "cuaso-p", n: `Số tham số của nn.RNN(1, ${H})`, v: H + H * H + 2 * H, d: 0 }],
      why: `<p>${n} − ${L} = ${m} mẫu; ${m} × ${tl}% = ${tr} mẫu học. X có hình dạng (${tr}, ${L}, 1). Tham số: ${H}·1 + ${H}·${H} + ${H} + ${H} = ${H + H * H + 2 * H}, không phụ thuộc vào L.</p>` };
  }));
  part(() => phieu("rnntay", () => {
    const wx = pick([0.5, 0.8, 1]), wh = pick([0.5, 0.9, -0.6]), b = pick([0, 0.1]), x1 = pick([0.4, 1, -0.5]), x2 = pick([0.2, -1, 0.6]), wy = pick([2, 3]), h1 = Math.tanh(wx * x1 + b), h2 = Math.tanh(wx * x2 + wh * h1 + b);
    return { de: `<p>w<sub>x</sub> = ${vn(wx, 1)}, w<sub>h</sub> = ${vn(wh, 1)}, b = ${vn(b, 1)}, h₀ = 0. Chuỗi vào: x₁ = ${vn(x1, 1)}, x₂ = ${vn(x2, 1)}. Đầu ra ŷ = ${wy}·h₂. Dùng máy tính có hàm tanh.</p>`,
      items: [{ id: "rnntay-z", n: "Tổng trong tanh ở bước 1", v: wx * x1 + b }, { id: "rnntay-1", n: "h₁", v: h1 }, { id: "rnntay-2", n: "h₂", v: h2 }, { id: "rnntay-y", n: "ŷ", v: wy * h2 }],
      why: `<p>h₁ = tanh(${n2(wx * x1 + b)}) = ${vn(h1, 3)}. h₂ = tanh(${vn(wx, 1)}·${vn(x2, 1)} + ${vn(wh, 1)}·${vn(h1, 3)} + ${vn(b, 1)}) = ${vn(h2, 3)}. ŷ = ${vn(wy * h2, 3)}.</p>` };
  }));
  part(() => phieu("lstmtay", () => {
    const c = pick([0.8, -0.5, 1.2]), zf = pick([2, 0, -1]), zi = pick([1, 0, -2]), u = pick([0.6, -0.4, 0.9]), zo = pick([1, 2, 0]), f = sig(zf), i = sig(zi), o = sig(zo), C = f * c + i * u, h = o * Math.tanh(C);
    return { de: `<p>C<sub>t−1</sub> = ${vn(c, 1)}. Các tổng đã tính sẵn: z<sub>f</sub> = ${zf}, z<sub>i</sub> = ${zi}, z<sub>o</sub> = ${zo}. Ứng viên C̃ = ${vn(u, 1)}.</p><p class="math">σ(z) = 1/(1 + e^(−z))</p>`,
      items: [{ id: "lstmtay-f", n: "Cổng quên f", v: f }, { id: "lstmtay-i", n: "Cổng vào i", v: i }, { id: "lstmtay-c", n: "C mới", v: C }, { id: "lstmtay-o", n: "Cổng ra o", v: o }, { id: "lstmtay-h", n: "h mới", v: h }],
      why: `<p>C = ${vn(f, 3)}·${vn(c, 1)} + ${vn(i, 3)}·${vn(u, 1)} = ${vn(C, 3)}. h = ${vn(o, 3)}·tanh(${vn(C, 3)}) = ${vn(h, 3)}. ${f > 0.8 ? "Cổng quên mở lớn nên phần cũ còn nhiều." : f < 0.4 ? "Cổng quên gần đóng nên phần cũ mất nhiều." : "Giữ lại một nửa phần cũ."}</p>` };
  }));
  part(() => May.bai($("#g-pyrnn"), "pyrnn", () => draw("pyrnn", KPDL[34].pyrnn, 1)[0]));
  part(() => ontap(10, [
    () => { const H = pick([8, 16, 32]), p = 4 * (H + H * H + 2 * H); return cauSo("ontap-s1", `Lớp nn.LSTM(1, ${H}) của PyTorch có bao nhiêu tham số? (Mỗi cổng có ${H}·1 + ${H}·${H} + 2·${H})`, vn(p), [vn(p / 4), vn(p / 2), vn(p + 4), vn(H * H)], `4 × (${H} + ${H * H} + ${2 * H}) = ${vn(p)}.`); },
    () => { const k = pick([0.5, 0.8, 0.9]), n = pick([10, 20]), v = (x) => vn(x, 4); return cauSo("ontap-s2", `Mỗi bước lùi gradient nhân với ${vn(k, 1)}. Sau ${n} bước còn bao nhiêu phần?`, v(k ** n), [v(k ** (n / 2)), v(k / n), v(1 - k), v(k)], `${vn(k, 1)}^${n} = ${v(k ** n)}.`); },
  ]));
})();
