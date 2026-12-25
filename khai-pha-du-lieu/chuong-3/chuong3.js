(function () {
  "use strict";
  const { $, $$, vn, Plot, axes, dragging, Score, game, deck, sheet, chapter, draw, shuffle, COLORS, NEUTRAL, part } = UI;
  const C = Cluster, S = Sup, B = window.KPDL[3];
  const INK = "#16233f", OUT = "#c0321c";
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pickOne = (a) => a[rand(0, a.length - 1)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const sayTo = (id) => (t, c) => { const e = $(id); e.className = "say " + (c || ""); e.innerHTML = `<p>${t}</p>`; };
  /* Thống kê: sd chia cho n (như StandardScaler), sds chia cho n − 1 (như pandas); quantile nội suy tuyến tính (như numpy) */
  const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
  const ss = (a) => { const m = mean(a); return a.reduce((s, v) => s + (v - m) ** 2, 0); };
  const sd = (a) => Math.sqrt(ss(a) / a.length), sds = (a) => Math.sqrt(ss(a) / (a.length - 1));
  const quantile = (a, q) => { const s = [...a].sort((x, y) => x - y), i = (s.length - 1) * q, l = Math.floor(i); return s[l] + (i - l) * ((s[l + 1] ?? s[l]) - s[l]); };
  const median = (a) => quantile(a, 0.5);
  chapter(3);

  const each = (act, list, keys, n) => () => shuffle(keys.flatMap((k) => draw(act, list.filter((q) => q.a === k), n)));
  const KINDS = [B.TH, B.NH, B.KN, B.TR];
  deck($("#g-kieuloi"), "kieuloi", `Mỗi lượt có 8 tình huống, rút ngẫu nhiên từ ${B.kieuloi.length} tình huống.`, each("kieuloi", B.kieuloi, KINDS, 2), KINDS);
  deck($("#g-xuly"), "xuly", `Mỗi lượt có 8 tình huống, rút ngẫu nhiên từ ${B.xuly.length} tình huống. Chọn cách làm hợp lý nhất.`, () => draw("xuly", B.xuly, 8));

  deck($("#g-thang"), "thang", `Mỗi lượt có 10 cột, rút ngẫu nhiên từ ${B.thang.length} cột. Chọn cách nên thử trước theo bảng ở trên.`, each("thang", B.thang, B.THANG, 2), B.THANG);
  deck($("#g-rori"), "rori", `Mỗi lượt có 8 tình huống, rút ngẫu nhiên từ ${B.rori.length} tình huống. Chỉ ra chỗ rò rỉ, nếu có.`, each("rori", B.rori, B.RORI, 2), B.RORI);

  /* ===== Hình đầu trang: dữ liệu thô được sửa qua bốn bước ===== */
  part(function () {
    const r = C.rng(11), N = 46, pts = [];
    for (let i = 0; i < N; i++) { const u = C.gauss(r), v = 0.75 * u + 0.5 * C.gauss(r); pts.push({ u: clamp(u, -2.1, 2.1), v: clamp(v, -2, 2), miss: i % 9 === 4, bad: false }); }
    [[-1.6, 10], [0.4, -9.5], [1.8, 11]].forEach(([u, v]) => pts.push({ u, v, bad: true }));
    const NAME = ["Dữ liệu thô", "Bỏ giá trị vô lý", "Điền ô thiếu", "Đưa về cùng thang đo"], LEN = 70;
    let t = 0;
    const ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
    const plot = new Plot($("#hero"), (p) => {
      const st = Math.min(3, Math.floor(t / LEN)), f = (k) => ease((t - k * LEN) / 28);
      const sy = 2.6 + 11.4 * f(3);
      p.line({ x: 6, y: 38 }, { x: 94, y: 38 }, "#d3dbe8", 1.2); p.line({ x: 50, y: 12 }, { x: 50, y: 66 }, "#d3dbe8", 1.2);
      pts.forEach((q) => {
        const pos = { x: 50 + q.u * 19, y: 38 - q.v * (q.bad ? 2.4 : sy) };
        if (q.bad) { p.g.globalAlpha = 1 - f(1); p.mark(pos, 2, { color: OUT, r: p.r * 1.3 }); p.g.globalAlpha = 1; }
        else if (q.miss) { const k = f(2), on = { x: pos.x, y: 64 + (pos.y - 64) * k }; k < 1 ? p.dot(on, COLORS[1], { hollow: true }) : p.dot(pos, COLORS[1]); }
        else p.dot(pos, COLORS[0]);
      });
      p.text(`${st + 1}. ${NAME[st]}`, { x: 4, y: 6 }, { align: "left", bold: true, color: INK, size: 3.9 * p.s });
    });
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) t = 4 * LEN;
    else setInterval(() => { if (document.hidden) return; if (++t > 4 * LEN + 40) t = 0; plot.draw(); }, 40);
    plot.draw();
  });

  /* ===== Trò chơi 2: săn lỗi trong bảng =====
     Mỗi ô của bảng: {t: chữ hiện ra, e: mã lỗi hoặc undefined}. */
  part(function () {
    const el = $("#g-san"), TINH = ["Huế", "Đà Nẵng", "Quảng Trị", "Hà Nội"], KHAC = { "Huế": ["TP. Huế", "hue"], "Đà Nẵng": ["ĐN", "da nang"], "Quảng Trị": ["Q. Trị", "quang tri"], "Hà Nội": ["HN", "ha noi"] };
    const COT = ["Mã đơn", "Ngày mua", "Tuổi khách", "Tỉnh, thành", "Số lượng", "Đơn giá", "Thành tiền"], CHU = { 2: "hai", 3: "ba", 4: "bốn", 5: "năm" };
    const two = (n) => String(n).padStart(2, "0");
    function table() {
      const k0 = rand(100, 800), R = Array.from({ length: 9 }, (_, i) => { const q = rand(2, 5), g = rand(3, 24) * 5; return { ma: "D" + (k0 + i), ngay: `${two(rand(1, 28))}/${two(rand(1, 12))}/2026`, tuoi: rand(18, 62), tinh: TINH[(i + k0) % 4], sl: q, gia: g }; });
      const row = shuffle(R.map((_, i) => i)), kinds = shuffle(["trong", "tuoi", "ngay", "tinh", "gia", "tien", "chu", "trung"]).slice(0, 5);
      R[row[5]].tuoi = rand(82, 91); const big = R[row[6]]; big.sl = rand(30, 45); /* hiếm nhưng có thể đúng */
      const T = R.map((r) => [r.ma, r.ngay, vn(r.tuoi), r.tinh, vn(r.sl), vn(r.gia), vn(r.sl * r.gia)].map((t) => ({ t })));
      const why = [];
      kinds.forEach((k, n) => {
        const i = row[n], r = R[i], c = T[i], set = (j, t, w) => { c[j] = { t, e: k }; why.push({ k, w: `Đơn ${r.ma}: ${w}` }); };
        if (k === "trong") { const j = pickOne([1, 2, 3, 5]); set(j, "", `cột ${COT[j]} bị bỏ trống.`); }
        if (k === "tuoi") { const v = pickOne([-rand(18, 60), rand(150, 260)]); set(2, vn(v), `không ai ${v < 0 ? "có tuổi âm" : `${v} tuổi`}.`); }
        if (k === "ngay") { const d = pickOne(["30/02", "31/02", "31/04", "31/06", "31/11", "12/15"]); set(1, d + "/2026", `ngày ${d} không có thật.`); }
        if (k === "tinh") { const t = pickOne(KHAC[r.tinh]); set(3, t, `"${t}" phải viết thống nhất là ${r.tinh}.`); }
        if (k === "gia") set(5, vn(r.gia * 1000), `đơn giá ghi bằng đồng, trong khi cả cột tính bằng nghìn đồng.`);
        if (k === "tien") { const v = r.sl * r.gia + pickOne([r.gia, 10 * r.gia, -r.gia]); set(6, vn(v), `${r.sl} × ${r.gia} = ${vn(r.sl * r.gia)}, không phải ${vn(v)}.`); }
        if (k === "chu") set(4, CHU[r.sl], `số lượng ghi bằng chữ, máy không cộng được.`);
        if (k === "trung") { c.forEach((x) => (x.e = k)); c.dup = true; why.push({ k, w: `Đơn ${r.ma} xuất hiện hai lần, hai dòng giống hệt nhau.` }); }
      });
      const d = T.findIndex((c) => c.dup); if (d >= 0) T.splice(rand(d + 1, T.length), 0, T[d].map((x) => ({ ...x })));
      return { T, kinds, why };
    }
    function idle() {
      el.innerHTML = `<p>Mỗi lượt là một bảng đơn hàng mới có đúng 5 lỗi. Bấm vào ô bạn cho là sai, với dòng bị lặp thì bấm vào một ô bất kỳ của dòng đó. Mỗi lỗi tìm được 2 điểm, mỗi ô bấm nhầm trừ 1 điểm.</p><button class="btn main" type="button">Bắt đầu</button>`;
      $(".btn", el).onclick = start;
    }
    function start() {
      const m = table(), on = new Set(), id = (i, j) => `${i}-${j}`;
      el.innerHTML = `<p>Đơn giá và thành tiền tính bằng nghìn đồng. Tỉnh, thành phố viết thống nhất là ${TINH.join(", ")}. Giá trị lạ nhưng vẫn có thể xảy ra thì không tính là lỗi.<span class="only-m"> Vuốt bảng sang ngang để xem hết 7 cột.</span></p><div class="scroll"><table class="hunt"><tr>${COT.map((c) => `<th>${c}</th>`).join("")}</tr>${m.T.map((r, i) => `<tr>${r.map((c, j) => `<td><button type="button" data-c="${id(i, j)}" aria-pressed="false" aria-label="${c.t || "ô trống"}, ${COT[j]}">${c.t || "&nbsp;"}</button></td>`).join("")}</tr>`).join("")}</table></div><div class="say" aria-live="polite"><p>Chưa đánh dấu ô nào.</p></div><div class="row"><button class="btn main" type="button" data-go>Nộp</button></div>`;
      const say = $(".say", el), go = $("[data-go]", el), cell = (c) => { const [i, j] = c.split("-"); return m.T[i][j]; };
      $(".hunt", el).onclick = (e) => {
        const b = e.target.closest("[data-c]"); if (!b || go.dataset.done) return;
        const c = b.dataset.c, v = !on.has(c); v ? on.add(c) : on.delete(c); b.setAttribute("aria-pressed", v);
        say.innerHTML = `<p>Đã đánh dấu ${on.size} ô. Bấm lại để bỏ đánh dấu.</p>`;
      };
      go.onclick = () => {
        if (go.dataset.done) return start();
        go.dataset.done = 1; const got = new Set(), wrong = [];
        on.forEach((c) => (cell(c).e ? got.add(cell(c).e) : wrong.push(c)));
        $$("[data-c]", el).forEach((b) => { const e = cell(b.dataset.c).e, p = on.has(b.dataset.c); b.className = e ? (got.has(e) ? "r" : "m") : p ? "w" : ""; });
        const s = clamp(got.size * 2 - wrong.length, 0, 10);
        say.className = "say " + (got.size === 5 && !wrong.length ? "ok" : "no");
        say.innerHTML = `<p>Tìm được ${got.size}/5 lỗi${wrong.length ? `, bấm nhầm ${wrong.length} ô` : ""}, đạt ${vn(s, 1)}/10 điểm.</p><ul>${m.why.map((w) => `<li>${got.has(w.k) ? "Đã tìm ra" : "Bỏ sót"}. ${w.w}</li>`).join("")}</ul>`;
        go.textContent = "Bảng khác";
        Score.done("san", { score: s, ok: got.size, total: 5, miss: m.kinds.filter((k) => !got.has(k)).map((k) => "s-" + k).concat(wrong.length ? ["s-oan"] : []) });
      };
    }
    game("san", idle);
    window.KPDL_SAN = table; /* dùng khi kiểm thử */
  });

  /* ===== 3.2 Điền giá trị thiếu ===== */
  part(function () {
    const ax = axes({ x: [0, 20], y: [0, 10], xt: [0, 5, 10, 15, 20], yt: [0, 2, 4, 6, 8, 10], xl: "Số giờ tự học mỗi tuần", yl: "Điểm" });
    let D, seed = 3, F;
    const NOTE = {
      xoa: (o) => `Còn ${o.left}/${D.length} dòng để học. ${o.bias ? "Nhóm điểm thấp bị mất nhiều nên trung bình cao hơn thực tế." : "Vì thiếu ngẫu nhiên nên trung bình gần với giá trị thật, cái giá phải trả là ít dữ liệu hơn."}`,
      hang: () => "Điền số 0 kéo trung bình xuống và tạo ra một dải điểm giả ở đáy hình. Chỉ dùng hằng số khi nó có ý nghĩa thật.",
      tb: () => "Mọi ô thiếu nhận cùng một số, nên độ lệch chuẩn nhỏ hơn thực tế và mối liên hệ với số giờ học bị mờ đi.",
      tv: () => "Gần giống điền trung bình, nhưng ít bị vài giá trị rất lớn hoặc rất nhỏ chi phối.",
      hq: () => "Đoán điểm từ số giờ học bằng đường thẳng. Sai số thường nhỏ hơn hẳn, nhưng các điểm điền vào nằm thẳng tắp trên đường, đều hơn dữ liệu thật.",
      knn: () => "Lấy trung bình của 5 sinh viên có số giờ học gần nhất và có điểm. Cách này theo được cả quan hệ cong.",
    };
    const plot = new Plot($("#mv-cv"), (p) => {
      ax.draw(p);
      D.forEach((d) => { if (!d.miss) p.dot(ax.at(d.x, d.y), COLORS[0]); });
      D.forEach((d, i) => { if (!d.miss) return; const a = ax.at(d.x, d.y); if (F[i] != null) p.line(a, ax.at(d.x, F[i]), "#d3a27c", 1.4); p.dot(a, NEUTRAL, { hollow: true, r: p.r * 0.85 }); if (F[i] != null) p.dot(ax.at(d.x, F[i]), COLORS[1]); });
    });
    function make() {
      const r = C.rng(seed); D = Array.from({ length: 60 }, () => { const x = clamp(9.5 + 4.6 * C.gauss(r), 0.5, 19.5); return { x, y: clamp(2.3 + 0.34 * x + 0.9 * C.gauss(r), 0.3, 9.9), u: r() }; }); paint();
    }
    function paint() {
      const k = Math.round((+$("#mv-p").value / 100) * D.length), mnar = $("#mv-kind").value === "thap", me = $("#mv-m").value;
      const key = (d) => (mnar ? d.y / 10 + 0.35 * d.u : d.u), set = new Set([...D].sort((a, b) => key(a) - key(b)).slice(0, k)); D.forEach((d) => (d.miss = set.has(d)));
      const ob = D.filter((d) => !d.miss), ys = ob.map((d) => d.y), L = S.ols(ob.map((d) => d.x), ys);
      const fill = { xoa: () => null, hang: () => 0, tb: () => mean(ys), tv: () => median(ys), hq: (d) => clamp(L.w * d.x + L.b, 0, 10), knn: (d) => mean([...ob].sort((a, b) => Math.abs(a.x - d.x) - Math.abs(b.x - d.x)).slice(0, 5).map((o) => o.y)) }[me];
      F = D.map((d) => (d.miss ? fill(d) : null));
      const all = D.map((d) => d.y), now = me === "xoa" ? ys : D.map((d, i) => (d.miss ? F[i] : d.y)), er = D.map((d, i) => (d.miss && F[i] != null ? Math.abs(F[i] - d.y) : null)).filter((v) => v != null);
      $("#mv-po").textContent = `${k}/${D.length} dòng`;
      $("#mv-tb").textContent = `${vn(mean(now), 2)} (thật ${vn(mean(all), 2)})`; $("#mv-sd").textContent = `${vn(sds(now), 2)} (thật ${vn(sds(all), 2)})`; $("#mv-mae").textContent = er.length ? vn(mean(er), 2) : "–";
      sayTo("#mv-say")(NOTE[me]({ left: ob.length, bias: mnar }) + (mnar && me !== "xoa" && me !== "hang" && mean(now) - mean(all) > 0.1 ? " Ở đây người điểm thấp hay bị thiếu, nên giá trị điền vào vẫn cao hơn thực tế." : "")); plot.draw();
    }
    $("#mv-p").oninput = $("#mv-kind").onchange = $("#mv-m").onchange = paint; $("#mv-new").onclick = () => { seed = rand(1, 1e6); make(); };
    make();
  });

  /* ===== 3.2 Ngoại lai: z-score và IQR ===== */
  part(function () {
    const BASE = [92, 97, 101, 104, 106, 109, 113, 118, 121, 126], X0 = 0, X1 = 400, X = (v) => 6 + (88 * (v - X0)) / (X1 - X0), V = (u) => X0 + ((u - 6) / 88) * (X1 - X0);
    let d;
    const Y = (i, k) => (k ? 53 : 21) + (i % 2 ? 2.2 : -2.2);
    const calc = () => { const m = mean(d), s = sds(d), k = +$("#ol-k").value, q1 = quantile(d, 0.25), q3 = quantile(d, 0.75), w = 1.5 * (q3 - q1); return { m, s, k, a: m - k * s, b: m + k * s, q1, q3, md: median(d), c: q1 - w, e: q3 + w }; };
    const plot = new Plot($("#ol-cv"), (p) => {
      const o = calc(), g = p.g, box = (a, b, y, h, f) => { a = clamp(X(a), 1, 99); b = clamp(X(b), 1, 99); g.fillStyle = f; g.fillRect(a * p.s, y * p.s, (b - a) * p.s, h * p.s); };
      box(o.a, o.b, 13, 16, "#dfe9fb"); box(o.c, o.e, 45, 16, "#e2f3ec"); box(o.q1, o.q3, 47, 12, "#b9e0d0");
      p.line({ x: X(o.m), y: 13 }, { x: X(o.m), y: 29 }, COLORS[0], 2); p.line({ x: X(o.md), y: 47 }, { x: X(o.md), y: 59 }, COLORS[2], 2);
      [0, 100, 200, 300, 400].forEach((v) => p.text(vn(v), { x: X(v), y: 67 })); p.line({ x: 6, y: 63.5 }, { x: 94, y: 63.5 }, "#8b99b3", 1.4);
      p.text(`z-score, ngưỡng ${vn(o.k, 1)}`, { x: 6, y: 8 }, { align: "left", bold: true, color: INK }); p.text("IQR, ngưỡng 1,5", { x: 6, y: 40 }, { align: "left", bold: true, color: INK });
      d.forEach((v, i) => { const z = v < o.a || v > o.b, q = v < o.c || v > o.e; p.mark({ x: X(v), y: Y(i, 0) }, z ? 2 : 0, { color: z ? OUT : COLORS[0], r: p.r * (z ? 1.35 : 1) }); p.mark({ x: X(v), y: Y(i, 1) }, q ? 2 : 0, { color: q ? OUT : COLORS[2], r: p.r * (q ? 1.35 : 1) }); });
    });
    function paint() {
      const o = calc(), z = d.filter((v) => v < o.a || v > o.b), q = d.filter((v) => v < o.c || v > o.e), n = d.length, zmax = Math.max(...d.map((v) => Math.abs(v - o.m) / o.s)), list = (a) => (a.length ? a.map((v) => vn(v)).join(", ") : "không điểm nào");
      $("#ol-ko").textContent = vn(o.k, 1); $("#ol-m").textContent = vn(o.m, 1); $("#ol-s").textContent = vn(o.s, 1); $("#ol-zx").textContent = vn(zmax, 2);
      const lim = (n - 1) / Math.sqrt(n);
      sayTo("#ol-say")(`z-score bắt: ${list(z)}. IQR bắt: ${list(q)}.${q.length && !z.length ? ` Giá trị lạ đã kéo trung bình và độ lệch chuẩn về phía nó, nên z lớn nhất chỉ là ${vn(zmax, 2)}. Với ${n} giá trị, z không thể vượt ${vn(lim, 2)}.` : ""}`); plot.draw();
    }
    const reset = () => { d = [...BASE]; paint(); };
    dragging(plot, () => [0, 1].flatMap((k) => d.map((v, i) => ({ x: X(v), y: Y(i, k) }))), (i, p) => { d[i % d.length] = Math.round(clamp(V(p.x), X0, X1)); paint(); });
    $("#ol-k").oninput = paint; $("#ol-one").onclick = () => { d = [...BASE]; d[9] = 380; paint(); }; $("#ol-two").onclick = () => { d = [...BASE]; d[8] = 340; d[9] = 380; paint(); }; $("#ol-reset").onclick = reset; reset();
    window.KPDL_OL = { set: (a) => { d = a; paint(); }, calc }; /* dùng khi kiểm thử */
  });

  /* ===== Bài tập 1: làm trơn theo giỏ ===== */
  const gio = () => {
    for (;;) {
      const k = rand(3, 4), a = [...new Set(Array.from({ length: 40 }, () => rand(3, 60)))].slice(0, 3 * k).sort((x, y) => x - y), b = [0, 1, 2].map((i) => a.slice(i * k, i * k + k));
      const i = rand(0, 2), v = b[i][rand(1, k - 2)], lo = b[i][0], hi = b[i][k - 1]; if (v - lo === hi - v) continue;
      return { k, a, b, i, v, lo, hi };
    }
  };
  sheet($("#g-gio"), "gio", () => {
    const m = gio(), [x, y, z] = m.b, w = (m.a[m.a.length - 1] - m.a[0]) / 3, near = m.v - m.lo < m.hi - m.v ? m.lo : m.hi;
    return {
      de: `<p>Giá ${m.a.length} món hàng (nghìn đồng): <span class="num">${shuffle(m.a).join("; ")}</span>.</p><p>Sắp xếp tăng dần rồi chia thành 3 giỏ, mỗi giỏ ${m.k} giá trị.</p>`,
      items: [[x, 1], [y, 2], [z, 3]].map(([g, n]) => ({ id: "b-tb", n: `Trung bình của giỏ ${n}`, v: mean(g) })).concat([
        { id: "b-tv", n: "Trung vị của giỏ 2", v: median(y) }, { id: "b-bien", n: `Giá trị ${m.v} biến thành bao nhiêu khi làm trơn theo biên giỏ?`, v: near }, { id: "b-rong", n: "Nếu chia miền giá trị thành 3 khoảng rộng bằng nhau thì mỗi khoảng rộng bao nhiêu?", v: w }]),
      why: `<p>Ba giỏ: <span class="num">[${x.join("; ")}], [${y.join("; ")}], [${z.join("; ")}]</span>.</p><p>Giá trị ${m.v} nằm giữa hai biên ${m.lo} và ${m.hi}, gần ${near} hơn. Độ rộng mỗi khoảng là (${m.a[m.a.length - 1]} − ${m.a[0]}) / 3 = ${vn(w, 2)}.</p>`,
    };
  });

  /* ===== 3.3 Nối hai bảng ===== */
  part(function () {
    const K = [["KH01", "Huế"], ["KH02", "Đà Nẵng"], ["KH03", "Quảng Trị"], ["KH04", "Huế"]], D = [["KH01", 120], ["KH01", 80], ["kh02", 200], ["KH05", 150]];
    const tb = (h, r, mark) => `<tr>${h.map((c) => `<th>${c}</th>`).join("")}</tr>${r.map((x) => `<tr>${x.map((v) => `<td${v == null || (mark && mark(v)) ? ' class="na"' : ""}>${v == null ? "NaN" : v}</td>`).join("")}</tr>`).join("")}`;
    function paint() {
      const fix = $("#jn-fix").getAttribute("aria-pressed") === "true", how = $("#jn-how").value, Q = D.map(([m, t]) => [fix ? m.toUpperCase() : m, t]);
      const out = [], used = new Set();
      K.forEach(([m, t]) => { const h = Q.filter((q, i) => q[0] === m && used.add(i)); h.forEach((q) => out.push([m, t, q[1]])); if (!h.length && (how === "left" || how === "outer")) out.push([m, t, null]); });
      if (how === "right" || how === "outer") Q.forEach(([m, t], i) => { if (!used.has(i)) out.push([m, null, t]); });
      $("#jn-k").innerHTML = tb(["Mã", "Tỉnh"], K); $("#jn-d").innerHTML = tb(["Mã", "Số tiền"], Q, (v) => v === "kh02"); $("#jn-o").innerHTML = tb(["Mã", "Tỉnh", "Số tiền"], out);
      const lost = K.filter(([m]) => !out.some((o) => o[0] === m)).map((x) => x[0]), T = { inner: "chỉ giữ mã có ở cả hai bảng", left: "giữ mọi khách, khách chưa mua thì số tiền là NaN", right: "giữ mọi đơn, đơn không rõ khách thì tỉnh là NaN", outer: "giữ tất cả, chỗ nào không khớp thì điền NaN" }[how];
      sayTo("#jn-say")(`Kết quả có ${out.length} dòng: ${T}. KH01 có hai đơn nên thành hai dòng.${!fix ? " Đơn của KH02 ghi là kh02 nên không khớp với khách nào." : ""}${lost.length ? ` Khách bị mất khỏi kết quả: ${lost.join(", ")}.` : ""}`);
      window.KPDL_JN = out.length;
    }
    $("#jn-how").onchange = paint; $("#jn-fix").onclick = (e) => { const b = e.currentTarget; b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); paint(); }; paint();
  });

  /* ===== 3.4 Đổi đơn vị, đổi láng giềng ===== */
  part(function () {
    const P = [["A", 24, 9], ["B", 27, 24], ["C", 31, 14], ["D", 38, 33], ["E", 42, 19], ["F", 47, 11], ["G", 53, 27], ["H", 58, 17], ["I", 62, 36]].map(([n, x, y]) => ({ n, x, y }));
    const ax = axes({ x: [18, 68], y: [0, 40], xt: [20, 30, 40, 50, 60], yt: [0, 10, 20, 30, 40], xl: "Tuổi", yl: "Thu nhập (triệu đồng)" });
    let q = { x: 40, y: 13 }, nb = [];
    const plot = new Plot($("#sc-cv"), (p) => {
      ax.draw(p); nb.forEach((o) => p.line(ax.at(q.x, q.y), ax.at(o.x, o.y), COLORS[1], 2.4));
      P.forEach((o) => { p.dot(ax.at(o.x, o.y), nb.includes(o) ? COLORS[1] : COLORS[0], { r: p.r * 1.3 }); const a = ax.at(o.x, o.y); p.text(o.n, { x: a.x, y: a.y - 4 }, { bold: true, color: INK }); });
      p.centroid(ax.at(q.x, q.y), INK);
    });
    function near(u, m) {
      const k = u === "trieu" ? 1 : u === "nghin" ? 1000 : 1e6, xs = P.map((o) => o.x), ys = P.map((o) => o.y * k);
      const f = m === "mm" ? (a) => { const l = Math.min(...a), h = Math.max(...a); return (v) => (v - l) / (h - l); } : m === "z" ? (a) => { const c = mean(a), s = sd(a); return (v) => (v - c) / s; } : () => (v) => v;
      const fx = f(xs), fy = f(ys), t = P.map((o) => { const a = (fx(o.x) - fx(q.x)) ** 2, b = (fy(o.y * k) - fy(q.y * k)) ** 2; return { o, d: a + b, a, b }; }).sort((a, b) => a.d - b.d);
      return { nb: t.slice(0, 3).map((e) => e.o), share: t.reduce((s, e) => s + e.b, 0) / t.reduce((s, e) => s + e.d, 0) };
    }
    function paint() {
      const u = $("#sc-u").value, m = $("#sc-m").value, r = near(u, m); nb = r.nb;
      const pc = r.share > 0.99 ? "hơn 99" : vn(r.share * 100);
      sayTo("#sc-say")(`Ba khách giống nhất: ${nb.map((o) => o.n).join(", ")}. Thu nhập chiếm ${pc}% tổng bình phương khoảng cách. ${m !== "khong" ? "Đã đưa về cùng thang đo nên đổi đơn vị không làm kết quả thay đổi." : u === "trieu" ? "Hai biến đang có độ lớn gần nhau, một phần nhờ may mắn khi chọn đơn vị." : "Tuổi gần như không còn tác dụng, dù dữ liệu vẫn y nguyên, chỉ khác đơn vị ghi."}`); plot.draw();
    }
    dragging(plot, () => [ax.at(q.x, q.y)], (i, p) => { q = { x: clamp(ax.ix(p.x), 18, 68), y: clamp(ax.iy(p.y), 0, 40) }; paint(); });
    $("#sc-u").onchange = $("#sc-m").onchange = paint; paint();
    window.KPDL_SC = near; /* dùng khi kiểm thử */
  });

  /* ===== Bài tập 2: chuẩn hóa bằng tay ===== */
  sheet($("#g-chuan"), "chuan", () => {
    let a; do a = Array.from({ length: 5 }, () => rand(11, 97)); while (new Set(a).size < 5 || sd(a) < 12);
    const s = [...a].sort((p, q) => p - q), x = s[rand(1, 3)], lo = s[0], hi = s[4], m = mean(a), d = sd(a);
    return {
      de: `<p>Cột Điểm có 5 giá trị: <span class="num">${a.join("; ")}</span>. Xét giá trị x = ${x}.</p><p>Độ lệch chuẩn chia cho n = 5, như StandardScaler của scikit-learn.</p>`,
      items: [{ id: "c-mm", n: `Min-max của ${x}`, v: (x - lo) / (hi - lo) }, { id: "c-tb", n: "Trung bình của cột", v: m }, { id: "c-sd", n: "Độ lệch chuẩn của cột", v: d }, { id: "c-z", n: `z-score của ${x}`, v: (x - m) / d }, { id: "c-dec", n: `Decimal scaling của ${x}`, v: x / 100 }],
      why: `<p>Min-max: (${x} − ${lo}) / (${hi} − ${lo}). Trung bình ${vn(m, 2)}, độ lệch chuẩn √(${vn(ss(a), 2)} / 5) = ${vn(d, 2)}.</p><p>z = (${x} − ${vn(m, 2)}) / ${vn(d, 2)}. Giá trị lớn nhất là ${hi}, nhỏ hơn 100, nên decimal scaling chia cho 10² = 100.</p>`,
    };
  });

  /* ===== 3.4 Một cột, năm cách chuẩn hóa ===== */
  part(function () {
    const r = C.rng(8), N = 400, G = () => C.gauss(r), D = {
      tuoi: Array.from({ length: N }, () => clamp(40 + 9 * G(), 16, 66)), thu: Array.from({ length: N }, () => Math.exp(Math.log(12) + 0.62 * G())),
      diem: Array.from({ length: N }, () => clamp(7.4 + 1.6 * G(), 1, 10)), lai: Array.from({ length: N }, (_, i) => (i < 5 ? [310, 262, -145, 395, 224][i] : 6 + 14 * G())) };
    const UN = { tuoi: "tuổi", thu: "triệu đồng", diem: "điểm", lai: "triệu đồng" }, TEN = { mm: "Min-max", z: "z-score", dec: "Decimal scaling", rb: "Robust", log: "Log rồi z-score" };
    const skew = (a) => { const m = mean(a), s = sd(a); return mean(a.map((v) => ((v - m) / s) ** 3)); };
    function scale(a, m, fix) {
      if (m === "log") { if (Math.min(...a) <= 0) return null; a = a.map(Math.log); m = "z"; }
      if (m === "mm") { const [l, h] = fix || [Math.min(...a), Math.max(...a)]; return a.map((v) => (v - l) / (h - l)); }
      if (m === "z") { const c = mean(a), s = sd(a); return a.map((v) => (v - c) / s); }
      if (m === "rb") { const c = median(a), w = quantile(a, 0.75) - quantile(a, 0.25); return a.map((v) => (v - c) / w); }
      let j = 0; while (Math.max(...a.map(Math.abs)) / 10 ** j >= 1) j++; return a.map((v) => v / 10 ** j);
    }
    const SAY = {
      tuoi: { mm: "Dùng được, nhưng 0 và 1 ở đây là khách trẻ nhất và già nhất trong mẫu. Khách mới già hơn sẽ vượt quá 1.", z: "Hợp với cột này. Phần lớn khách nằm trong khoảng từ −2 đến 2, đọc ngay được ai trẻ hay già hơn mức chung.", dec: "Chỉ chia cho 100. Hình dạng giữ nguyên, độ lệch chuẩn chưa đưa về mức chung với cột khác.", rb: "Gần giống z-score, chỉ khác tỉ lệ, vì cột không có ngoại lai.", log: "Không cần. Cột vốn cân đối, lấy log lại làm nó lệch sang trái." },
      thu: { mm: "Vài khách giàu chiếm phần lớn thang đo, 90% số khách còn lại bị dồn về phía trái.", z: "Cùng thang với cột khác, nhưng vẫn lệch y như cũ. Khách giàu nhất có z rất lớn.", dec: "Chỉ dời dấu phẩy, độ lệch còn nguyên.", rb: "Phần đông khách được trải ra hợp lý, đuôi phải vẫn dài.", log: "Hợp với cột này. Log co đuôi lại, histogram trở nên cân đối rồi z-score đưa về cùng thang." },
      diem: { mm: "Hợp với cột này. Lấy min = 1 và max = 10 của thang điểm, không lấy của mẫu, nên khách mới không bao giờ vượt ra ngoài.", z: "Dùng được, nhưng mất ý nghĩa của hai đầu thang điểm.", dec: "Chia cho 100 vì có điểm 10, nên mọi giá trị nằm dưới 0,1 và quá nhỏ so với cột khác.", rb: "Dùng được, nhưng mất ý nghĩa của hai đầu thang điểm.", log: "Không hợp. Điểm hơi lệch trái, lấy log làm lệch thêm." },
      lai: { mm: "Năm khoản rất lớn chiếm gần hết thang đo. 90% số tháng bị ép vào một dải rất hẹp.", z: "Năm khoản lớn làm độ lệch chuẩn phình ra, nên các tháng bình thường nằm sát nhau quanh 0.", dec: "Chia cho 1.000 vì có khoản 395 triệu cần nhỏ hơn 1 và số mũ nhỏ nhất đủ dùng là 3.", rb: "Hợp với cột này. Các tháng bình thường trải quanh 0, năm khoản lớn vẫn nằm xa để còn nhận ra.", log: "Không làm được. Cột có số âm nên không lấy logarit được." } };
    let A, Z, unit;
    const plot = new Plot($("#cg-cv"), (p) => {
      const pane = (a, y0, h, title, col) => {
        const g = p.g, lo = Math.min(...a), hi = Math.max(...a), n = 40, w = (hi - lo) / n, b = Array(n).fill(0), X = (v) => 5 + (90 * (v - lo)) / (hi - lo); a.forEach((v) => b[Math.min(n - 1, Math.floor((v - lo) / w))]++);
        const top = Math.max(...b), q1 = quantile(a, 0.05), q2 = quantile(a, 0.95);
        g.fillStyle = col + "22"; g.fillRect(X(q1) * p.s, y0 * p.s, (X(q2) - X(q1)) * p.s, h * p.s);
        b.forEach((c, i) => { if (!c) return; const H = Math.max(0.5, (h * c) / top); g.fillStyle = col; g.fillRect(X(lo + i * w) * p.s + 0.5, (y0 + h - H) * p.s, (90 / n) * p.s - 1, H * p.s); });
        p.line({ x: 4, y: y0 + h }, { x: 96, y: y0 + h }, "#8b99b3", 1.4); p.text(title, { x: 4, y: y0 - 3.4 }, { align: "left", bold: true, color: INK });
        const raw = (hi - lo) / 6, mag = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 5, 10].map((k) => k * mag).find((v) => v >= raw), dg = Math.max(0, -Math.floor(Math.log10(st) + 1e-9));
        for (let v = Math.ceil(lo / st - 1e-9) * st; v <= hi + 1e-9; v += st) { p.line({ x: X(v), y: y0 + h }, { x: X(v), y: y0 + h + 1 }, "#8b99b3", 1.2); p.text(vn(Math.abs(v) < 1e-9 ? 0 : v, dg), { x: X(v), y: y0 + h + 3.4 }); }
      };
      pane(A, 7, 20, `Giá trị gốc (${unit})`, NEUTRAL);
      if (Z) pane(Z, 42, 20, TEN[$("#cg-m").value], COLORS[0]); else p.text("Không tính được vì cột có số âm", { x: 50, y: 52 }, { color: OUT });
    });
    function paint() {
      const c = $("#cg-c").value, m = $("#cg-m").value; A = D[c]; unit = UN[c]; Z = scale(A, m, c === "diem" ? [1, 10] : null);
      const set = (id, v) => ($("#cg-" + id).textContent = Z ? v() : "–"); set("lo", () => vn(Math.min(...Z), 2)); set("hi", () => vn(Math.max(...Z), 2)); set("sd", () => vn(sd(Z), 2)); set("mid", () => `${vn(quantile(Z, 0.05), 2)} đến ${vn(quantile(Z, 0.95), 2)}`);
      const best = { tuoi: "z", thu: "log", diem: "mm", lai: "rb" }[c] === m;
      sayTo("#cg-say")(`${SAY[c][m]}${c === "thu" && m === "log" ? ` Độ lệch (skewness) giảm từ ${vn(skew(A), 2)} còn ${vn(Math.abs(skew(Z)), 2)}.` : ""}`, best ? "ok" : Z ? "" : "no"); plot.draw();
    }
    $("#cg-c").onchange = $("#cg-m").onchange = paint; paint();
    window.KPDL_CG = { D, scale, sd, skew }; /* dùng khi kiểm thử */
  });

  /* ===== 3.6 Chia tập: 120 khách, 12 người rời mạng ===== */
  part(function () {
    const N = 120, K = 12, lab = Array.from({ length: N }, (_, i) => (i < K ? 1 : 0)); let strat = false, S0, H;
    function split(ratio) {
      const nt = Math.round(N * ratio), ids = lab.map((_, i) => i);
      if (!strat) { const o = shuffle(ids); return { test: o.slice(0, nt), train: o.slice(nt) }; }
      const k = Math.round(nt * (K / N)), a = shuffle(ids.slice(0, K)), b = shuffle(ids.slice(K)); return { test: a.slice(0, k).concat(b.slice(0, nt - k)), train: a.slice(k).concat(b.slice(nt - k)) };
    }
    const cnt = (a) => a.filter((i) => lab[i]).length;
    const plot = new Plot($("#tt-cv"), (p) => {
      const rows = 10, cw = 6.6, ch = 5.6, put = (a, x0, t) => { p.text(t, { x: x0, y: 5 }, { align: "left", bold: true, color: INK }); a.forEach((i, k) => p.mark({ x: x0 + 2.2 + Math.floor(k / rows) * cw, y: 12.5 + (k % rows) * ch }, lab[i] ? 1 : 0, { color: lab[i] ? COLORS[1] : COLORS[0] })); };
      const c = Math.ceil(S0.train.length / rows), xs = 5 + c * cw + 4; put(S0.train, 5, `Huấn luyện: ${S0.train.length}`); p.line({ x: xs - 3, y: 3 }, { x: xs - 3, y: 69 }, "#8b99b3", 1.4); put(S0.test, xs, `Kiểm tra: ${S0.test.length}`);
    });
    const hist = new Plot($("#tt-h"), (p) => {
      const top = Math.max(...H), n = K + 1, w = 90 / n, cur = cnt(S0.test); p.text("Số khách rời mạng rơi vào tập kiểm tra, 500 lần chia", { x: 3, y: 4 }, { align: "left" });
      H.forEach((c, i) => { const h = (25 * c) / top; p.g.fillStyle = i === cur ? COLORS[1] : "#9db7e0"; p.g.fillRect((5 + i * w + 0.7) * p.s, (37 - h) * p.s, (w - 1.4) * p.s, h * p.s); if (c) p.text(vn(c), { x: 5 + (i + 0.5) * w, y: 37 - h - 2.4 }); p.text(String(i), { x: 5 + (i + 0.5) * w, y: 40.4 }); });
      p.line({ x: 4, y: 37 }, { x: 96, y: 37 }, "#8b99b3", 1.4);
    }, 0.44);
    function paint(keep) {
      const r = +$("#tt-r").value / 100; if (!keep) S0 = split(r); H = Array(K + 1).fill(0); for (let i = 0; i < 500; i++) H[cnt(split(r).test)]++;
      const a = cnt(S0.test), b = cnt(S0.train), ideal = Math.round(N * r * (K / N) * 10) / 10, far = H.reduce((s, c, i) => s + (Math.abs(i - ideal) >= 2 ? c : 0), 0); $("#tt-ro").textContent = vn(r * 100) + "%";
      const pc = (x, n) => `${x}/${n}, ${vn((x / n) * 100, 1)}%`; $("#tt-a").textContent = pc(a, S0.test.length); $("#tt-b").textContent = pc(b, S0.train.length);
      sayTo("#tt-say")(strat ? `Bật phân tầng thì lần nào cũng có đúng ${a} khách rời mạng trong tập kiểm tra. Tỉ lệ ở hai tập gần bằng 10% của cả bảng.` : `Chia hoàn toàn ngẫu nhiên. Trung bình phải có ${vn(ideal, ideal % 1 ? 1 : 0)} khách rời mạng trong tập kiểm tra, nhưng ${far} trong 500 lần chia lệch từ 2 người trở lên${H[0] ? `, trong đó ${H[0]} lần không có ai` : ""}.${a === 0 ? " Lần này không có ai, nên không thể đo mô hình bắt được khách rời mạng hay không." : ""}`, strat ? "ok" : a === 0 ? "no" : ""); plot.draw(); hist.draw();
    }
    $("#tt-r").oninput = () => paint(); $("#tt-new").onclick = () => paint(); $("#tt-s").onclick = (e) => { strat = !strat; e.currentTarget.setAttribute("aria-pressed", strat); paint(); }; paint();
    window.KPDL_TT = { get s() { return S0; }, get h() { return H; }, cnt }; /* dùng khi kiểm thử */
  });

  /* ===== 3.6 Rò rỉ khi chọn biến: dữ liệu và nhãn đều ngẫu nhiên ===== */
  part(function () {
    const PS = [20, 100, 500, 2000, 5000], N = 60, KEEP = 20, SETS = 20; let res = null, base = 1;
    /* Chọn KEEP biến có chênh lệch trung bình giữa hai lớp lớn nhất so với độ lệch chuẩn, chỉ dựa vào các dòng trong rows */
    function pick(X, y, p, rows) {
      const m0 = new Float64Array(p), m1 = new Float64Array(p), q = new Float64Array(p); let n1 = 0;
      rows.forEach((i) => { const o = i * p, m = y[i] ? m1 : m0; n1 += y[i]; for (let j = 0; j < p; j++) { const v = X[o + j]; m[j] += v; q[j] += v * v; } });
      const n = rows.length, n0 = n - n1, sc = Array.from({ length: p }, (_, j) => { const a = m0[j] / n0, b = m1[j] / n1, w = q[j] - n0 * a * a - n1 * b * b; return [Math.abs(a - b) / Math.sqrt(w), j]; });
      return sc.sort((a, b) => b[0] - a[0]).slice(0, KEEP).map((e) => e[1]);
    }
    function one(seed, p) {
      const r = C.rng(seed), X = new Float32Array(N * p), y = shuffleBy(Array.from({ length: N }, (_, i) => i % 2), r); for (let i = 0; i < X.length; i++) X[i] = C.gauss(r);
      const all = y.map((_, i) => i), pre = pick(X, y, p, all); let a = 0, b = 0;
      for (let f = 0; f < 5; f++) {
        const te = all.filter((i) => i % 5 === f), tr = all.filter((i) => i % 5 !== f);
        [pre, pick(X, y, p, tr)].forEach((cols, w) => {
          const c = [0, 1].map((k) => { const g = tr.filter((i) => y[i] === k); return cols.map((j) => mean(g.map((i) => X[i * p + j]))); });
          const hit = te.filter((i) => { const d = c.map((m) => cols.reduce((s, j, t) => s + (X[i * p + j] - m[t]) ** 2, 0)); return (d[1] < d[0] ? 1 : 0) === y[i]; }).length; w ? (b += hit) : (a += hit);
        });
      }
      return [a / N, b / N];
    }
    const shuffleBy = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const Y = (v) => 60 - 52 * v, plot = new Plot($("#rr-cv"), (p) => {
      [0, 0.25, 0.5, 0.75, 1].forEach((v) => { p.line({ x: 12, y: Y(v) }, { x: 97, y: Y(v) }, "#d3dbe8"); p.text(vn(v * 100) + "%", { x: 10.6, y: Y(v) }, { align: "right" }); });
      const g = p.g; g.save(); g.setLineDash([6, 4]); p.line({ x: 12, y: Y(0.5) }, { x: 97, y: Y(0.5) }, INK, 1.6); g.restore();
      [["Chọn trước khi chia", 33], ["Chọn sau khi chia", 76]].forEach(([t, x], k) => {
        p.text(t, { x, y: 66 }, { bold: true, color: k ? COLORS[2] : OUT }); if (!res) return;
        res.forEach((e, i) => p.mark({ x: x - 13 + (26 * ((i * 7) % SETS)) / (SETS - 1), y: Y(e[k]) }, k ? 0 : 2, { color: k ? COLORS[2] : OUT })); const m = mean(res.map((e) => e[k])); p.line({ x: x - 16, y: Y(m) }, { x: x + 16, y: Y(m) }, k ? COLORS[2] : OUT, 3);
      });
    });
    function paint() {
      const p = PS[+$("#rr-p").value]; $("#rr-po").textContent = vn(p); res = Array.from({ length: SETS }, (_, i) => one(base * 1000 + i, p));
      const a = mean(res.map((e) => e[0])), b = mean(res.map((e) => e[1])); $("#rr-a").textContent = vn(a * 100) + "%"; $("#rr-b").textContent = vn(b * 100) + "%";
      sayTo("#rr-say")(p === KEEP ? "Có 20 biến và giữ cả 20 nên không phải chọn gì, hai cách cho kết quả như nhau." : `Có ${vn(p)} biến ngẫu nhiên, giữ 20 biến trông liên quan nhất với nhãn. Chọn trên cả 60 dòng thì mô hình đúng ${vn(a * 100)}%, chọn lại trong từng lần chia thì chỉ đúng ${vn(b * 100)}%. Càng nhiều biến, càng dễ có biến trùng khớp do may rủi.`, a - b > 0.15 ? "no" : ""); plot.draw();
    }
    $("#rr-p").oninput = () => ($("#rr-po").textContent = vn(PS[+$("#rr-p").value])); $("#rr-p").onchange = paint; $("#rr-new").onclick = () => { base++; paint(); };
    $("#rr-po").textContent = vn(PS[3]); sayTo("#rr-say")("Đang tính.");
    const ob = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { ob.disconnect(); setTimeout(paint, 30); } }, { rootMargin: "300px" }); ob.observe($("#rr-lab"));
  });

  /* ===== 3.7 Cùng một kết quả, hai cách báo cáo ===== */
  part(function () {
    const M = window.KHACH, n = M.thu.length, st = [M.thu, M.chi].map((a) => ({ m: mean(a), s: sd(a) })), Zp = M.thu.map((v, i) => ({ x: (v - st[0].m) / st[0].s, y: (M.chi[i] - st[1].m) / st[1].s }));
    const km = C.bestKmeans(Zp, 5, 20, 7), REF = [[55, 50], [87, 82], [26, 79], [88, 17], [26, 21]], back = (c) => [c.x * st[0].s + st[0].m, c.y * st[1].s + st[1].m];
    const cents = km.cents || km.centroids, map = REF.map((q) => cents.map((c, i) => [Math.hypot(back(c)[0] - q[0], back(c)[1] - q[1]), i]).sort((a, b) => a[0] - b[0])[0][1]), lab = km.labels.map((l) => map.indexOf(l));
    const G = REF.map((_, k) => { const ix = lab.map((l, i) => (l === k ? i : -1)).filter((i) => i >= 0), f = (a) => mean(ix.map((i) => a[i])); return { n: ix.length, z: [f(Zp.map((p) => p.x)), f(Zp.map((p) => p.y))], r: [f(M.thu), f(M.chi)], t: f(M.tuoi) }; });
    let real = false, sel = -1;
    const raw = { x: [0, 150], y: [0, 105] }, zr = { x: raw.x.map((v) => (v - st[0].m) / st[0].s), y: raw.y.map((v) => (v - st[1].m) / st[1].s) };
    const AR = axes({ ...raw, xt: [0, 30, 60, 90, 120, 150], yt: [0, 20, 40, 60, 80, 100], xl: "Thu nhập (nghìn USD một năm)", yl: "Điểm chi tiêu (1 đến 100)" }), AZ = axes({ ...zr, xt: [-2, -1, 0, 1, 2, 3], yt: [-1, 0, 1, 2], xl: "Thu nhập (z-score)", yl: "Điểm chi tiêu (z-score)" });
    const plot = new Plot($("#gt-cv"), (p) => {
      (real ? AR : AZ).draw(p); M.thu.forEach((v, i) => p.dot(AR.at(v, M.chi[i]), COLORS[lab[i]], i === sel ? { r: p.r * 1.7, hollow: true } : {})); G.forEach((g, k) => p.centroid(AR.at(...g.r), COLORS[k], k + 1));
    });
    const NOTE = ["Thu nhập và chi tiêu đều ở mức giữa", "Thu nhập cao, chi nhiều", "Thu nhập thấp nhưng chi nhiều", "Thu nhập cao nhưng chi ít", "Thu nhập thấp, chi ít"];
    function paint() {
      $("#gt-z").setAttribute("aria-pressed", !real); $("#gt-r").setAttribute("aria-pressed", real);
      $("#gt-t").innerHTML = `<tr><th>Nhóm</th><th>Số khách</th><th>Thu nhập</th><th>Chi tiêu</th>${real ? "<th>Tuổi</th>" : ""}</tr>` + G.map((g, k) => `<tr><td>${k + 1}</td><td class="num">${g.n}</td><td class="num">${vn((real ? g.r : g.z)[0], real ? 1 : 2)}</td><td class="num">${vn((real ? g.r : g.z)[1], real ? 1 : 2)}</td>${real ? `<td class="num">${vn(g.t, 1)}</td>` : ""}</tr>`).join("");
      let t = real ? `Nhóm 2 gồm ${G[1].n} khách, thu nhập trung bình ${vn(G[1].r[0], 1)} nghìn USD một năm, điểm chi tiêu ${vn(G[1].r[1], 1)}, tuổi trung bình ${vn(G[1].t, 1)}. Bộ phận bán hàng hiểu ngay.` : `Nhóm 2 có thu nhập ${vn(G[1].z[0], 2)} và chi tiêu ${vn(G[1].z[1], 2)}. Đọc xong vẫn chưa biết họ kiếm bao nhiêu.`;
      if (sel >= 0) { const k = lab[sel]; t = real ? `Khách này ${M.tuoi[sel]} tuổi, thu nhập ${M.thu[sel]} nghìn USD, điểm chi tiêu ${M.chi[sel]}, thuộc nhóm ${k + 1}. ${NOTE[k]}.` : `Khách này có thu nhập z = ${vn(Zp[sel].x, 2)}, chi tiêu z = ${vn(Zp[sel].y, 2)}, thuộc nhóm ${k + 1}. Bấm Đơn vị thật để xem đó là ai.`; }
      sayTo("#gt-say")(t, real ? "ok" : ""); plot.draw();
    }
    $("#gt-z").onclick = () => { real = false; paint(); }; $("#gt-r").onclick = () => { real = true; paint(); };
    plot.cv.addEventListener("click", (e) => { const q = plot.pos(e); let b = -1, bd = 24 / plot.s; M.thu.forEach((v, i) => { const a = AR.at(v, M.chi[i]), d = Math.hypot(a.x - q.x, a.y - q.y); if (d < bd) { bd = d; b = i; } }); sel = b; paint(); });
    paint(); window.KPDL_GT = G; /* dùng khi kiểm thử */
  });

  /* ===== Bài tập 3: đổi về giá trị thật ===== */
  sheet($("#g-veth"), "veth", () => {
    const m = rand(24, 60) / 2, s = rand(6, 20) / 2, z = pickOne([-1.4, -0.8, -0.6, 0.6, 0.8, 1.2, 1.5, 1.8]), a = rand(18, 24), b = a + pickOne([40, 45, 50, 55]), u = pickOne([0.2, 0.3, 0.4, 0.6, 0.7]), M2 = rand(8, 24) * 10, S2 = rand(4, 12) * 5, z2 = pickOne([-1.2, -0.7, 0.4, 0.9, 1.3]), e = pickOne([0.3, 0.35, 0.4, 0.45, 0.5]), h = pickOne([0.4, 0.5, 0.6, 0.7]), sg = (v) => (v < 0 ? "−" : "+");
    return {
      de: `<p>Mọi cột đã được chuẩn hóa trước khi chạy mô hình. Những con số học từ tập huấn luyện:</p><div class="scroll"><table><tr><th>Cột</th><th>Cách chuẩn hóa</th><th>Con số đã học</th></tr><tr><td>Thu nhập (triệu đồng một tháng)</td><td>z-score</td><td>trung bình ${vn(m, 1)}, độ lệch chuẩn ${vn(s, 1)}</td></tr><tr><td>Tuổi</td><td>Min-max</td><td>nhỏ nhất ${a}, lớn nhất ${b}</td></tr><tr><td>Chi tiêu (triệu đồng một năm)</td><td>z-score</td><td>trung bình ${M2}, độ lệch chuẩn ${S2}</td></tr></table></div>`,
      items: [{ id: "v-z", n: `Tâm cụm có Thu nhập z = ${vn(z, 1)}. Thu nhập thật là bao nhiêu triệu?`, v: m + z * s }, { id: "v-mm", n: `Tâm cụm có Tuổi min-max = ${vn(u, 1)}. Tuổi thật là bao nhiêu?`, v: a + u * (b - a) }, { id: "v-du", n: `Mô hình đoán Chi tiêu z = ${vn(z2, 1)}. Chi tiêu thật là bao nhiêu triệu?`, v: M2 + z2 * S2 }, { id: "v-rmse", n: `RMSE của Chi tiêu trên thang z là ${vn(e, 2)}. RMSE thật là bao nhiêu triệu?`, v: e * S2 }, { id: "v-he", n: `Hệ số của Thu nhập trên thang z là ${vn(h, 1)}. Thu nhập tăng 1 triệu thì Chi tiêu tăng bao nhiêu triệu?`, v: (h * S2) / s }],
      why: `<p>Thu nhập: ${vn(m, 1)} ${sg(z)} ${vn(Math.abs(z), 1)} × ${vn(s, 1)} = ${vn(m + z * s, 2)}. Tuổi: ${a} + ${vn(u, 1)} × (${b} − ${a}) = ${vn(a + u * (b - a), 2)}. Chi tiêu: ${M2} ${sg(z2)} ${vn(Math.abs(z2), 1)} × ${S2} = ${vn(M2 + z2 * S2, 2)}.</p><p>RMSE chỉ nhân độ lệch chuẩn: ${vn(e, 2)} × ${S2} = ${vn(e * S2, 2)}. Hệ số nhân độ lệch chuẩn của Chi tiêu rồi chia độ lệch chuẩn của Thu nhập: ${vn(h, 1)} × ${S2} / ${vn(s, 1)} = ${vn((h * S2) / s, 2)}.</p>`,
    };
  });

  /* ===== Trò chơi 4: xoay trục tìm hướng có phương sai lớn nhất ===== */
  part(function () {
    const el = $("#g-pca"), O = { x: 50, y: 36 }, LV = [[17, 3.2], [15, 6], [13, 7.5]], NOTE = ["Màn 1: các điểm nằm gần một đường thẳng.", "Màn 2: các điểm tản rộng hơn.", "Màn 3: hai hướng gần bằng nhau, khó thấy hơn."];
    const pca = (P) => { const mx = mean(P.map((p) => p.x)), my = mean(P.map((p) => p.y)); let a = 0, b = 0, c = 0; P.forEach((p) => { a += (p.x - mx) ** 2; b += (p.x - mx) * (p.y - my); c += (p.y - my) ** 2; }); const n = P.length; a /= n; b /= n; c /= n; const th = 0.5 * Math.atan2(2 * b, a - c), v = (t) => a * Math.cos(t) ** 2 + 2 * b * Math.cos(t) * Math.sin(t) + c * Math.sin(t) ** 2; return { th, v, all: a + c, mx, my }; };
    /* Góc theo kiểu quen thuộc: ngược chiều kim đồng hồ, còn trục y của khung vẽ hướng xuống */
    function cloud(l) {
      const [s1, s2] = LV[l], t = ((pickOne([20, 110]) + rand(0, 50)) * Math.PI) / 180;
      for (;;) {
        const P = Array.from({ length: 36 }, () => { const u = C.gauss(Math.random) * s1, v = C.gauss(Math.random) * s2; return { x: u * Math.cos(t) - v * Math.sin(t), y: -(u * Math.sin(t) + v * Math.cos(t)) }; });
        const m = pca(P), Q = P.map((p) => ({ x: O.x + p.x - m.mx, y: O.y + p.y - m.my })), keep = m.v(m.th) / m.all;
        if (Q.every((q) => q.x > 3 && q.x < 97 && q.y > 3 && q.y < 69) && keep > 0.7) return Q;
      }
    }
    let lv, P, m, a, done, got, miss, plot;
    const dir = (t) => ({ x: Math.cos(t), y: -Math.sin(t) }), end = (t, r) => { const d = dir(t); return { x: O.x + d.x * r, y: O.y + d.y * r }; };
    function idle() {
      el.innerHTML = `<p>Có 3 màn. Xoay trục sao cho khi chiếu các điểm xuống trục, bóng của chúng trải rộng nhất. Lệch tối đa 2 độ so với thành phần chính thứ nhất thì trọn điểm, lệch 27 độ trở lên thì không có điểm.</p><button class="btn main" type="button">Bắt đầu</button>`;
      $(".btn", el).onclick = () => { lv = 0; got = []; miss = []; build(); };
    }
    function build() {
      el.innerHTML = `<p class="num" data-lv></p><div class="two"><div><canvas class="plot tap" aria-label="Đám điểm và trục có thể xoay"></canvas></div><div><label class="f" for="pc-a">Góc của trục <output id="pc-ao"></output></label><input type="range" id="pc-a" min="0" max="179" step="1" value="0"><div class="say" aria-live="polite"></div><div class="row"><button class="btn main" type="button">Chốt góc này</button></div></div></div>`;
      plot = new Plot($("canvas", el), (p) => {
        if (!P) return; const t = (a * Math.PI) / 180, d = dir(t);
        P.forEach((q) => { const k = (q.x - O.x) * d.x + (q.y - O.y) * d.y, h = { x: O.x + d.x * k, y: O.y + d.y * k }; p.line(q, h, "#c9d4e6", 1.2); });
        p.line(end(t, 46), end(t + Math.PI, 46), INK, 2.4);
        if (done) p.line(end(-m.th, 44), end(-m.th + Math.PI, 44), COLORS[2], 4);
        P.forEach((q) => { const k = (q.x - O.x) * d.x + (q.y - O.y) * d.y; p.dot({ x: O.x + d.x * k, y: O.y + d.y * k }, COLORS[1], { r: p.r * 0.8 }); });
        P.forEach((q) => p.dot(q, COLORS[0])); p.centroid(end(t, 30), COLORS[1]);
      });
      dragging(plot, () => (done ? [] : [end((a * Math.PI) / 180, 30)]), (i, p) => turn((Math.atan2(O.y - p.y, p.x - O.x) * 180) / Math.PI), (p) => { if (!done) turn((Math.atan2(O.y - p.y, p.x - O.x) * 180) / Math.PI); });
      $("#pc-a", el).oninput = (e) => { a = +e.target.value; paint(); }; $(".btn", el).onclick = go; next();
    }
    const turn = (d) => { a = ((d % 360) + 360) % 360; if (!done) paint(); };
    const paint = () => { const s = Math.round(a) % 180; $("#pc-a", el).value = s; $("#pc-ao", el).textContent = `${s}°`; plot.draw(); };
    const say = (t, c) => { const s = $(".say", el); s.className = "say " + (c || ""); s.innerHTML = `<p>${t}</p>`; };
    function next() { P = cloud(lv); m = pca(P); a = 0; done = false; $("[data-lv]", el).textContent = NOTE[lv]; $("#pc-a", el).disabled = false; say("Kéo hình thoi màu cam, bấm lên hình hoặc dùng thanh trượt."); $(".btn", el).textContent = "Chốt góc này"; paint(); }
    function go() {
      if (!done) {
        const t = -(a * Math.PI) / 180, best = (((-m.th * 180) / Math.PI) % 180 + 180) % 180, raw = Math.abs((a % 180) - best), dev = Math.min(raw, 180 - raw), s = clamp(1 - (dev - 2) / 25, 0, 1);
        done = true; got.push(s); if (s < 1) miss.push("p-" + (lv + 1)); $("#pc-a", el).disabled = true;
        say(`Bạn lệch ${vn(dev, 0)} độ, được ${vn(s * 10, 1)}/10 điểm cho màn này. Trục của bạn giữ ${vn((m.v(t) / m.all) * 100, 0)}% phương sai, thành phần chính thứ nhất (màu xanh lá) giữ ${vn((m.v(m.th) / m.all) * 100, 0)}%.`, dev <= 2 ? "ok" : "");
        $(".btn", el).textContent = lv < 2 ? "Màn tiếp" : "Xem kết quả"; plot.draw(); return;
      }
      if (++lv < 3) return next();
      const s = mean(got) * 10, k = got.filter((v) => v === 1).length;
      el.innerHTML = `<p class="card-q">Bạn đạt ${vn(s, 1)}/10 điểm, ${k}/3 màn lệch không quá 2 độ.</p><button class="btn main" type="button">Chơi lại với dữ liệu khác</button>`;
      $(".btn", el).onclick = () => { lv = 0; got = []; miss = []; build(); };
      Score.done("pca", { score: s, ok: k, total: 3, miss });
    }
    game("pca", idle);
    window.KPDL_PCA = { best: () => (((-m.th * 180) / Math.PI) % 180 + 180) % 180, get pts() { return P; }, keep: () => m.v(m.th) / m.all }; /* dùng khi kiểm thử */
  });

  /* ===== Ôn tập ===== */
  const q = (id, text, a, wrong, why) => { const o = [a, ...new Set(wrong.filter((w) => w !== a))].slice(0, 4); return o.length < 4 ? null : { id, q: text, a, o, why }; };
  const GEN = [
    () => { const lo = rand(1, 12) * 5, w = pickOne([20, 40, 50, 80, 100, 200]), k = rand(1, 19), x = lo + (w * k) / 20, hi = lo + w; if (!Number.isInteger(x) || k === 10) return null; return q("t-mm", `Một cột có nhỏ nhất ${lo}, lớn nhất ${hi}. Giá trị ${x} sau chuẩn hóa min-max là bao nhiêu?`, vn(k / 20, 2), shuffle([x / hi, (hi - x) / w, (x - lo) / hi, x / w].map((v) => vn(v, 2))), `(${x} − ${lo}) / (${hi} − ${lo}) = ${vn(k / 20, 2)}.`); },
    () => { const m = rand(8, 40) * 5, s = pickOne([2, 4, 6, 8, 10, 20]), k = pickOne([-2.5, -2, -1.5, -0.5, 0.5, 1.5, 2, 2.5]), x = m + k * s; return q("t-z", `Cột có trung bình ${m}, độ lệch chuẩn ${s}. z-score của ${x} là bao nhiêu?`, vn(k, 1), shuffle([vn(-k, 1), vn(k * s, 1), vn(k / 2, 1), vn(k + 1, 1), vn(x / s, 1)]), `(${x} − ${m}) / ${s} = ${vn(k, 1)}.`); },
    () => { const m = rand(10, 60) * 5, s = rand(2, 15) * 2, k = pickOne([-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2]); return q("t-nguoc", `Cột có trung bình ${m}, độ lệch chuẩn ${s}. Một giá trị có z = ${vn(k, 1)}. Giá trị gốc là bao nhiêu?`, vn(m + k * s, 0), shuffle([m - k * s, k * s, m + 2 * k * s, m + s * (k + 1)].map((v) => vn(v, 0))), `x = trung bình + z × độ lệch chuẩn = ${m} ${k < 0 ? "−" : "+"} ${vn(Math.abs(k * s), 0)}.`); },
    () => { const e = rand(2, 4), hi = rand(2 * 10 ** (e - 1), 10 ** e - 1), lo = -rand(1, 9) * 10 ** (e - 2) * (Math.random() < 0.5 ? 1 : 0) || 0; if (hi % 10 === 0) return null; return q("t-dec", `Cột có giá trị từ ${vn(lo)} đến ${vn(hi)}. Decimal scaling biến ${vn(hi)} thành bao nhiêu?`, vn(hi / 10 ** e, e), [vn(hi / 10 ** (e - 1), e - 1), vn(hi / 10 ** (e + 1), e + 1), vn(1, 0), vn(hi / 10 ** (e - 2), Math.max(0, e - 2))], `Số mũ nhỏ nhất để mọi giá trị tuyệt đối nhỏ hơn 1 là ${e}, nên chia cho ${vn(10 ** e)}.`); },
    () => { const a = rand(2, 20), b = a + rand(1, 4), c = b + rand(5, 14); if ((a + b + c) % 3) return null; const m = (a + b + c) / 3; return q("t-gio", `Giỏ gồm ${a}; ${b}; ${c}. Làm trơn theo trung bình giỏ thì ba giá trị này thành gì?`, `${m}; ${m}; ${m}`, shuffle([`${b}; ${b}; ${b}`, `${a}; ${a}; ${c}`, `${a}; ${m}; ${c}`, `${c}; ${c}; ${c}`]), `Trung bình của giỏ là (${a} + ${b} + ${c}) / 3 = ${m}.`); },
    () => { const q1 = rand(8, 30) * 2, w = rand(2, 10) * 2, q3 = q1 + w, up = Math.random() < 0.5, u = q3 + 1.5 * w, l = q1 - 1.5 * w; return q("t-iqr", `Q1 = ${q1}, Q3 = ${q3}. Theo quy tắc 1,5 IQR, giá trị ${up ? "lớn hơn" : "nhỏ hơn"} bao nhiêu bị coi là ngoại lai?`, vn(up ? u : l), shuffle((up ? [q3 + w, q1 + 1.5 * w, q3 + 3 * w, 1.5 * q3] : [q1 - w, q3 - 1.5 * w, q1 - 3 * w, q1 / 1.5]).map((v) => vn(v, v % 1 ? 1 : 0))), `IQR = ${w}. ${up ? `${q3} + 1,5 × ${w} = ${u}` : `${q1} − 1,5 × ${w} = ${vn(l)}`}.`); },
    () => { const s = [rand(4, 8), rand(9, 12), rand(13, 16), rand(17, 20), rand(12, 24) * 10], m = mean(s); return q("t-dien", `Cột Thu nhập (triệu đồng): ${shuffle(s.map(String).concat("?")).join("; ")}. Điền ô ? bằng trung vị thì được bao nhiêu?`, vn(s[2]), shuffle([vn(m, m % 1 ? 1 : 0), vn(s[4]), "0", vn((s[2] + s[3]) / 2, (s[2] + s[3]) % 2 ? 1 : 0)]), `Sắp xếp năm giá trị đã biết: ${s.join("; ")}. Số đứng giữa là ${s[2]}, còn trung bình là ${vn(m, 1)} vì bị ${s[4]} kéo lên.`); },
    () => { const L = "ABCDE".slice(0, rand(3, 5)).split(""), hit = shuffle(L).slice(0, L.length - 1 - rand(0, 1)), R = shuffle([...hit, pickOne(hit), "X", ...(Math.random() < 0.5 ? ["Y"] : [])]), inner = R.filter((r) => L.includes(r)).length, ext = R.length - inner, left = inner + L.filter((l) => !R.includes(l)).length, how = pickOne([["trong (inner)", inner, "chỉ giữ mã có ở cả hai bảng"], ["trái từ bảng khách", left, "giữ thêm khách chưa có đơn"], ["ngoài (outer)", left + ext, "giữ mọi mã của cả hai bảng"]]); return q("t-noi", `Bảng khách có mã ${L.join(", ")}. Bảng đơn hàng có mã ${R.join(", ")}. Nối ${how[0]} cho bao nhiêu dòng?`, vn(how[1]), shuffle([inner, left, left + ext, L.length + R.length, L.length * R.length].map((v) => vn(v))), `Có ${inner} đơn khớp với khách. Kiểu nối này ${how[2]}, nên được ${how[1]} dòng.`); },
    () => { const c = rand(38, 58), d = rand(16, 24), e = rand(8, 13), f = rand(4, 7), g = 100 - c - d - e - f; if (g < 1 || g >= f) return null; const r = [c, d, e, f, g], p = pickOne([70, 80, 90, 95]); let s = 0, k = 0; while (s < p) s += r[k++]; const o = [1, 2, 3, 4, 5].filter((v) => v !== k); return q("t-pca", `Năm thành phần chính giữ lần lượt ${r.join("%, ")}% phương sai. Cần ít nhất mấy thành phần để giữ từ ${p}% trở lên?`, String(k), shuffle(o).map(String), `Cộng dồn ${k} thành phần đầu được ${s}%.`); },
    () => { const k = rand(3, 8), g = rand(2, 4), n = rand(2, 6); return q("t-hot", `Bảng có ${n} biến số, cột Tỉnh có ${k} giá trị khác nhau và cột Hạng thẻ có ${g} giá trị khác nhau. One-hot đầy đủ hai cột chữ thì bảng có bao nhiêu cột?`, vn(n + k + g), shuffle([n + 2, n + k * g, k + g, n + k + g + 2, n + k + g - 2].map((v) => vn(v))), `${n} cột số, thêm ${k} cột cho Tỉnh và ${g} cột cho Hạng thẻ.`); },
    () => { const lo = rand(2, 12) * 5, w = pickOne([20, 40, 60, 80, 100]), k = pickOne([0.2, 0.25, 0.3, 0.4, 0.6, 0.7, 0.75, 0.8]), x = lo + w * k, d = k * 100 % 10 ? 2 : 1; return q("t-mmng", `Cột Tuổi thiết bị (tháng) có nhỏ nhất ${lo}, lớn nhất ${lo + w}. Một thiết bị có giá trị min-max ${vn(k, d)}. Tuổi thật là bao nhiêu tháng?`, vn(x), shuffle([k * w, k * (lo + w), lo + w - k * w, lo + w * k + lo].map((v) => vn(v, v % 1 ? 1 : 0))), `x = ${lo} + ${vn(k, d)} × (${lo + w} − ${lo}) = ${vn(x)}.`); },
    () => { const n = pickOne([200, 400, 500, 1000, 2000]), p = pickOne([2, 5, 10, 20]), t = pickOne([20, 25, 30]), k = (n * p * t) / 1e4; if (!Number.isInteger(k) || k < 2) return null; return q("t-tang", `Bảng có ${vn(n)} khách, ${p}% rời mạng. Chia phân tầng với ${t}% để kiểm tra thì tập kiểm tra có bao nhiêu khách rời mạng?`, vn(k), shuffle([(n * p) / 100, (n * t) / 100, (n * p) / 100 - k, k * 2, Math.round(k / 2)].map((v) => vn(v))), `${vn(n)} × ${p}% = ${vn((n * p) / 100)} khách rời mạng, lấy ${t}% của số đó là ${vn(k)}.`); },
  ];
  const gen = (g) => { for (;;) { const r = g(); if (r) return r; } };
  deck($("#g-ontap"), "ontap", `Mỗi lượt có 15 câu: 12 câu rút từ ${B.ontap.length} câu trong ngân hàng và 3 câu sinh số liệu ngẫu nhiên. Lượt sau ưu tiên câu bạn chưa gặp.`,
    () => shuffle([...Object.entries({ G: 1, S: 2, T: 1, C: 3, R: 1, L: 2, P: 2 }).flatMap(([s, n]) => draw("ontap", B.ontap.filter((x) => x.sec === s), n)), ...shuffle(GEN).slice(0, 3).map(gen)]));
  window.KPDL_GEN = GEN; window.KPDL_GIO = gio; /* dùng khi kiểm thử */
})();
