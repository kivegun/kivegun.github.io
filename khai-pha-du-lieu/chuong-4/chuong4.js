(function () {
  "use strict";
  const { $, $$, vn, Plot, axes, dragging, Score, game, deck, sheet, chapter, draw, shuffle, COLORS, NEUTRAL } = UI;
  const C = Cluster, S = Sup, B = window.KPDL[4];
  const INK = "#16233f";
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pickOne = (a) => a[rand(0, a.length - 1)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const sayTo = (id) => (t, c) => { const e = $(id); e.className = "say " + (c || ""); e.innerHTML = `<p>${t}</p>`; };
  chapter(4);

  const half = (act, list, keys, n) => () => shuffle(keys.flatMap((k) => draw(act, list.filter((q) => q.a === k), n)));
  deck($("#g-loai"), "loai", `Mỗi lượt có 8 tình huống, rút ngẫu nhiên từ ${B.loai.length} tình huống.`, half("loai", B.loai, [B.PL, B.HQ], 4), [B.PL, B.HQ]);
  deck($("#g-chiso"), "chiso", `Mỗi lượt có 8 tình huống, rút ngẫu nhiên từ ${B.chiso.length} tình huống.`, half("chiso", B.chiso, [B.PR, B.RE, B.MA, B.RM], 2), [B.PR, B.RE, B.MA, B.RM]);

  /* ===== Hình đầu trang: hồi quy logistic học ranh giới bằng hạ gradient ===== */
  (function () {
    const r = C.rng(4), pts = Array.from({ length: 80 }, (_, i) => { const t = i % 2; return { x: clamp((t ? 66 : 34) + C.gauss(r) * 11, 3, 97), y: clamp((t ? 24 : 48) + C.gauss(r) * 10, 3, 69), t }; });
    const u = pts.map((q) => [(q.x - 50) / 20, (q.y - 36) / 20]);
    let w, n;
    const f = (q) => w[0] * ((q.x - 50) / 20) + w[1] * ((q.y - 36) / 20) + w[2];
    const init = () => { const a = Math.random() * 6.283; w = [Math.cos(a), Math.sin(a), Math.random() - 0.5]; n = 0; };
    const step = () => { const g = [0, 0, 0]; u.forEach(([a, b], i) => { const e = S.sigmoid(w[0] * a + w[1] * b + w[2]) - pts[i].t; g[0] += e * a; g[1] += e * b; g[2] += e; }); w = w.map((v, i) => v - (0.35 * g[i]) / u.length); n++; };
    const plot = new Plot($("#hero"), (p) => { p.paintBy((q) => (f(q) >= 0 ? 1 : 0), 64); pts.forEach((q) => p.mark(q, q.t)); });
    init();
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) for (let i = 0; i < 400; i++) step();
    else setInterval(() => { if (document.hidden) return; n > 150 ? init() : step(); plot.draw(); }, 90);
    plot.draw();
  })();

  /* ===== 4.3 Hồi quy tuyến tính ===== */
  (function () {
    const H = [147, 150, 153, 158, 163, 165, 168, 170, 173, 175, 178, 180, 183], W = [49, 50, 51, 54, 58, 59, 60, 62, 63, 64, 66, 67, 68];
    const ax = axes({ x: [140, 190], y: [40, 90], xt: [140, 150, 160, 170, 180, 190], yt: [40, 50, 60, 70, 80, 90], xl: "Chiều cao (cm)", yl: "Cân nặng (kg)" });
    let d, sticks = true, m;
    const plot = new Plot($("#lr-cv"), (p) => {
      ax.draw(p);
      const q = +$("#lr-x").value, y = (x) => m.w * x + m.b;
      if (sticks) d.forEach((o) => p.line(ax.at(o.x, o.y), ax.at(o.x, y(o.x)), "#d9701a", 2));
      p.line(ax.at(140, y(140)), ax.at(190, y(190)), COLORS[0], 3);
      d.forEach((o) => p.dot(ax.at(o.x, o.y), INK));
      p.dot(ax.at(q, y(q)), COLORS[1], { r: p.r * 1.4 });
    });
    function paint() {
      m = S.ols(d.map((o) => o.x), d.map((o) => o.y));
      const r = S.regMetrics(d.map((o) => o.y), d.map((o) => m.w * o.x + m.b)), q = +$("#lr-x").value;
      $("#lr-w").textContent = vn(m.w, 2); $("#lr-b").textContent = vn(m.b, 1); $("#lr-sse").textContent = vn(r.sse, 1); $("#lr-xo").textContent = `${q} cm`;
      sayTo("#lr-say")(`Người cao ${q} cm được dự đoán nặng ${vn(m.w * q + m.b, 1)} kg. Cao thêm 1 cm thì dự đoán ${m.w >= 0 ? "tăng" : "giảm"} ${vn(Math.abs(m.w), 2)} kg.`);
      plot.draw();
    }
    const reset = () => { d = H.map((x, i) => ({ x, y: W[i] })); paint(); };
    dragging(plot, () => d.map((o) => ax.at(o.x, o.y)), (i, p) => { d[i] = { x: clamp(ax.ix(p.x), 140, 190), y: clamp(ax.iy(p.y), 40, 90) }; paint(); },
      (p) => { const x = ax.ix(p.x), y = ax.iy(p.y); if (x >= 140 && x <= 190 && y >= 40 && y <= 90 && d.length < 40) { d.push({ x, y }); paint(); } });
    $("#lr-x").oninput = paint; $("#lr-reset").onclick = reset;
    $("#lr-res").onclick = (e) => { sticks = !sticks; e.currentTarget.setAttribute("aria-pressed", sticks); plot.draw(); };
    reset();
  })();

  /* ===== Trò chơi 2: kẻ đường thẳng ===== */
  (function () {
    let L, lv = 0, h, shown = false, got = [];
    const yAt = (x) => h[0].y + ((x - h[0].x) / (h[1].x - h[0].x)) * (h[1].y - h[0].y);
    const best = (x) => L.m.w * x + L.m.b;
    function make(i) {
      for (;;) {
        const a = 36 + rand(-8, 8), k = (Math.random() < 0.5 ? -1 : 1) * (0.2 + Math.random() * 0.35), s = [3, 6, 4][i], r = C.rng(rand(1, 1e9));
        const pts = Array.from({ length: rand(14, 20) }, () => { const x = 8 + r() * 84; return { x, y: a + k * (x - 50) + C.gauss(r) * s }; });
        if (i === 2) pts.push({ x: k > 0 ? 88 + r() * 6 : 6 + r() * 6, y: 5 + r() * 4 });
        if (pts.every((p) => p.y > 3 && p.y < 69)) return { pts, m: S.ols(pts.map((p) => p.x), pts.map((p) => p.y)) };
      }
    }
    const plot = new Plot($("#g2-cv"), (p) => {
      if (!L) return;
      if (shown) L.pts.forEach((q) => p.line(q, { x: q.x, y: yAt(q.x) }, "#d9b89a", 1.5));
      L.pts.forEach((q) => p.dot(q, INK));
      if (shown) p.line({ x: 0, y: best(0) }, { x: 100, y: best(100) }, COLORS[2], 3);
      p.line({ x: 0, y: yAt(0) }, { x: 100, y: yAt(100) }, COLORS[0], 3);
      if (!shown) h.forEach((q) => p.centroid(q, COLORS[0]));
    });
    const say = sayTo("#g2-say"), go = $("#g2-go");
    function load(i) {
      lv = i; if (!i) got = []; L = make(i); h = [{ x: 8, y: 36 }, { x: 92, y: 36 }]; shown = false; go.textContent = "Chấm điểm";
      say(`Màn ${i + 1}/3. Kéo hai hình thoi để đường thẳng khớp các điểm nhất có thể.${i === 2 ? " Màn này có một điểm ngoại lai." : ""}`); plot.draw();
    }
    go.onclick = () => {
      if (shown) return load(lv < 2 ? lv + 1 : 0);
      const e = (f) => L.pts.reduce((s, q) => s + (q.y - f(q.x)) ** 2, 0), mine = e(yAt), opt = e(best), pc = Math.min(100, (opt / mine) * 100);
      got.push(pc); shown = true;
      let t = `Đạt ${vn(pc)}%. Tổng bình phương phần dư của bạn là ${vn(mine)}, nhỏ nhất có thể là ${vn(opt)} (đường màu lục).${lv === 2 ? " Đường tốt nhất bị điểm ngoại lai kéo về phía nó." : ""}`;
      if (lv === 2) { const s = got.reduce((a, b) => a + b, 0) / 30; Score.done("duong", { score: s, ok: got.filter((v) => v >= 80).length, total: 3 }); t += ` Trung bình ba màn: ${vn(s, 1)}/10 điểm.`; }
      say(t, pc >= 80 ? "ok" : ""); go.textContent = lv < 2 ? "Màn tiếp" : "Chơi lại với dữ liệu khác"; plot.draw();
    };
    dragging(plot, () => (shown ? [] : h), (i, p) => { h[i] = { x: i ? 92 : 8, y: p.y }; plot.draw(); });
    game("duong", () => load(0));
  })();

  /* ===== 4.4 Hồi quy logistic ===== */
  (function () {
    const r = C.rng(5), xs = Array.from({ length: 36 }, () => Math.round((0.6 + r() * 8.8) * 10) / 10), ys = xs.map((x) => (r() < S.sigmoid(1.2 * (x - 5)) ? 1 : 0)), jit = xs.map(() => r());
    const fit = S.logistic(xs, ys), ax = axes({ x: [0, 10], y: [-0.12, 1.12], xt: [0, 2, 4, 6, 8, 10], yt: [0, 0.5, 1], xl: "Số giờ học", yl: "Xác suất đỗ" });
    const W = $("#lg-w"), X0 = $("#lg-c"), T = $("#lg-t");
    const plot = new Plot($("#lg-cv"), (p) => {
      const w = +W.value, c = +X0.value, t = +T.value, f = (x) => S.sigmoid(w * (x - c)), cut = w > 0 ? c + Math.log(t / (1 - t)) / w : t <= 0.5 ? -1 : 11;
      const g = p.g, a = ax.X(clamp(cut, 0, 10)) * p.s; g.fillStyle = "rgba(37,99,201,.08)"; g.fillRect(a, ax.Y(1.12) * p.s, ax.X(10) * p.s - a, (ax.Y(-0.12) - ax.Y(1.12)) * p.s);
      ax.draw(p);
      g.save(); g.setLineDash([6, 4]); p.line(ax.at(0, t), ax.at(10, t), "#8b99b3", 1.6); g.restore();
      g.beginPath(); for (let i = 0; i <= 100; i++) { const q = ax.at(i / 10, f(i / 10)); i ? g.lineTo(q.x * p.s, q.y * p.s) : g.moveTo(q.x * p.s, q.y * p.s); }
      g.strokeStyle = COLORS[0]; g.lineWidth = 3; g.stroke();
      xs.forEach((x, i) => { const ok = (f(x) >= t ? 1 : 0) === ys[i]; p.mark(ax.at(x, ys[i] + (jit[i] - 0.5) * 0.09), ys[i], { color: ok ? COLORS[ys[i] ? 2 : 0] : COLORS[1] }); });
    });
    function paint(note) {
      const w = +W.value, c = +X0.value, t = +T.value, ps = xs.map((x) => S.sigmoid(w * (x - c))), m = S.clsMetrics(S.confusion(ys, ps.map((v) => v >= t)));
      $("#lg-wo").textContent = vn(w, 2); $("#lg-co").textContent = vn(c, 1); $("#lg-to").textContent = vn(t, 2);
      $("#lg-ll").textContent = vn(S.logLoss(ys, ps), 3); $("#lg-ac").textContent = vn(m.acc * 100) + "%";
      sayTo("#lg-say")(typeof note === "string" ? note : `z = ${vn(w, 2)} × giờ học ${w * c >= 0 ? "−" : "+"} ${vn(Math.abs(w * c), 2)}. ${w ? `Người học ${vn(c, 1)} giờ có xác suất đỗ đúng 0,5.` : "w = 0 thì học bao nhiêu giờ xác suất đỗ cũng là 0,5."} ${t !== 0.5 ? `Với ngưỡng ${vn(t, 2)}, ranh giới dời đi nhưng đường cong giữ nguyên.` : "Vùng nền xanh là nơi mô hình dự đoán đỗ."}`);
      plot.draw();
    }
    W.oninput = X0.oninput = T.oninput = paint;
    $("#lg-fit").onclick = () => { W.value = fit.w; X0.value = -fit.b / fit.w; paint(`Nghiệm có log loss nhỏ nhất: w ≈ ${vn(fit.w, 2)}, b ≈ ${vn(fit.b, 2)}, ranh giới ở ${vn(-fit.b / fit.w, 1)} giờ. Vẫn còn điểm sai vì hai lớp chồng lên nhau.`); };
    paint();
  })();

  /* ===== 4.5 KNN ===== */
  const cloud = (r, n, cs, s) => Array.from({ length: n }, (_, i) => { const k = i % cs.length; return { x: clamp(cs[k][0] + C.gauss(r) * s, 3, 97), y: clamp(cs[k][1] + C.gauss(r) * s, 3, 69), t: k }; });
  const MAKE = {
    two: (r, n) => cloud(r, n, [[34, 42], [64, 30]], 12),
    three: (r, n) => cloud(r, n, [[28, 24], [70, 24], [50, 54]], 10.5),
    moons: (r, n) => Array.from({ length: n }, (_, i) => { const t = i % 2, a = r() * Math.PI; return { x: (t ? 61 - 26 * Math.cos(a) : 39 + 26 * Math.cos(a)) + C.gauss(r) * 4.5, y: (t ? 29 + 24 * Math.sin(a) : 43 - 24 * Math.sin(a)) + C.gauss(r) * 4.5, t }; }),
  };
  const NAME = ["Tròn xanh", "Vuông cam", "Tam giác lục"];
  (function () {
    let tr, te, q = null, mk = "l2";
    const K = $("#kn-k");
    const plot = new Plot($("#kn-cv"), (p) => {
      const k = +K.value, lab = tr.map((o) => o.t);
      p.paintBy((o) => S.knn(tr, lab, o, k, mk), 56);
      if (q) S.neighbors(tr, q, k, mk).forEach((o) => p.line(q, tr[o.i], INK, 1.3));
      tr.forEach((o) => p.mark(o, o.t));
      if (q) { p.dot(q, "#fff", { r: p.r * 1.6 }); p.mark(q, S.knn(tr, lab, q, k, mk), { r: p.r * 1.15 }); p.ring(q, (p.r * 2) / p.s, INK); }
    });
    function paint() {
      const k = +K.value, lab = tr.map((o) => o.t), acc = (a) => a.filter((o) => S.knn(tr, lab, o, k, mk) === o.t).length / a.length;
      $("#kn-ko").textContent = k; $("#kn-tr").textContent = vn(acc(tr) * 100) + "%"; $("#kn-te").textContent = vn(acc(te) * 100) + "%";
      let t = k === 1 ? "Với K = 1, mỗi điểm huấn luyện là láng giềng gần nhất của chính nó nên điểm huấn luyện đạt 100%. Các đảo nhỏ trên nền là dấu hiệu học thuộc nhiễu." : k >= 45 ? ($("#kn-data").value === "moons" ? "K quá lớn: mỗi lần bỏ phiếu lấy tới quá nửa dữ liệu, ranh giới cong bị san phẳng và điểm kiểm tra tụt hẳn." : "K rất lớn mà điểm kiểm tra không tụt, vì ranh giới thật của dữ liệu này gần như thẳng. Đổi sang hai vầng trăng để thấy K lớn gây hại.") : "Chạm vào chỗ trống để đặt một điểm mới và xem láng giềng nào bỏ phiếu.";
      if (q) { const v = [0, 0, 0]; S.neighbors(tr, q, k, mk).forEach((o) => v[tr[o.i].t]++); t = `${k} láng giềng bỏ phiếu: ${v.map((n, i) => (n ? `${NAME[i].toLowerCase()} ${n}` : "")).filter(Boolean).join(", ")}. Điểm mới được gán vào lớp ${NAME[S.knn(tr, lab, q, k, mk)].toLowerCase()}.`; }
      sayTo("#kn-say")(t); plot.draw();
    }
    function load() { const r = C.rng(11), f = MAKE[$("#kn-data").value]; tr = f(r, 90); te = f(r, 300); q = null; paint(); }
    K.oninput = paint; $("#kn-data").onchange = load; $("#kn-m").onchange = (e) => { mk = e.target.value; paint(); };
    $("#kn-cv").onclick = (e) => { q = plot.pos(e); paint(); };
    load();
  })();

  /* ===== Trò chơi 3: láng giềng bỏ phiếu ===== */
  (function () {
    let cur, sel = -1, open = false;
    const plot = new Plot($("#g3-cv"), (p) => {
      if (!cur) return;
      if (open) { cur.nb.forEach((o) => p.line(cur.q, cur.pts[o.i], INK, 1.6)); p.ring(cur.q, cur.nb[cur.k - 1].d + 1.2, INK, false, [6, 4]); }
      else if (sel >= 0) p.ring(cur.q, S.D.l2(cur.q, cur.pts[sel]), "#4a5875", false, [6, 4]);
      cur.pts.forEach((o) => p.mark(o, o.t, { r: p.r * 1.15 }));
      p.dot(cur.q, "#fff", { r: p.r * 1.9 }); p.ring(cur.q, (p.r * 1.9) / p.s, INK); p.text("?", cur.q, { bold: true, color: INK, size: p.r * 2.6 });
    });
    /* Bỏ các đề có láng giềng thứ K và K+1 cách gần bằng nhau, và các đề hòa phiếu. bay: láng giềng gần nhất thuộc lớp khác lớp thắng */
    function make(k, bay) {
      for (;;) {
        const q = { x: rand(30, 70), y: rand(24, 48) }, pts = [];
        for (let i = 0; i < 300 && pts.length < 17; i++) {
          const o = { x: 5 + Math.random() * 90, y: 5 + Math.random() * 62, t: rand(0, 2) };
          if (S.D.l2(o, q) > 6 && pts.every((z) => S.D.l2(o, z) > 6)) pts.push(o);
        }
        const all = S.neighbors(pts, q, pts.length), v = [0, 0, 0]; all.slice(0, k).forEach((o) => v[pts[o.i].t]++);
        const s = v.slice().sort((a, b) => b - a), win = v.indexOf(s[0]);
        if (all[k].d - all[k - 1].d < 2 || s[0] === s[1] || all[k - 1].d > 34 || (k > 1 && bay !== (pts[all[0].i].t !== win))) continue;
        return { k, q, pts, nb: all.slice(0, k), v, id: "p-knn", win };
      }
    }
    const build = () => shuffle([[1, false], [3, true], [3, false], [3, true], [5, true], [5, false], [5, true], [7, false]]).map(([k, b]) => {
      const m = make(k, b);
      return { ...m, q0: m.q, q: `K = ${k}. Dấu hỏi được gán vào lớp nào?`, a: NAME[m.win], why: `${k === 1 ? "Láng giềng gần nhất" : `${k} láng giềng gần nhất`}: ${m.v.map((n, i) => (n ? `${NAME[i].toLowerCase()} ${n}` : "")).filter(Boolean).join(", ")}.${m.win !== m.pts[m.nb[0].i].t ? " Điểm gần nhất thuộc lớp khác nhưng thua phiếu." : ""}` };
    });
    deck($("#g-langgieng"), "langgieng", "Mỗi lượt có 8 hình, sinh mới ngẫu nhiên. Chạm vào một điểm để vẽ vòng tròn đi qua nó, dễ so khoảng cách.", build, NAME, {
      show(it) { cur = { ...it, q: it.q0 }; sel = -1; open = false; plot.draw(); },
      pick() { open = true; plot.draw(); }, idle() { cur = null; plot.draw(); },
    });
    $("#g3-cv").onclick = (e) => { if (!cur || open) return; const p = plot.pos(e), n = S.neighbors(cur.pts, p, 1)[0]; sel = n.d < 6 ? n.i : -1; plot.draw(); };
  })();

  /* Vẽ đường mức của hàm f trên khung (marching squares) */
  function contour(p, val, nx, ny, level, color, width, dash) {
    const g = p.g, dx = C.W / nx, dy = C.H / ny;
    g.save(); g.setLineDash(dash || []); g.strokeStyle = color; g.lineWidth = width; g.beginPath();
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], v = c.map(([a, b]) => val[a][b] - level), cut = [];
      for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; if (v[k] < 0 !== v[n] < 0) { const t = v[k] / (v[k] - v[n]); cut.push([(c[k][0] + t * (c[n][0] - c[k][0])) * dx * p.s, (c[k][1] + t * (c[n][1] - c[k][1])) * dy * p.s]); } }
      for (let k = 0; k + 1 < cut.length; k += 2) { g.moveTo(...cut[k]); g.lineTo(...cut[k + 1]); }
    }
    g.stroke(); g.restore();
  }

  /* ===== 4.6 SVM ===== */
  (function () {
    const D = {
      sep: (r) => { const o = []; while (o.length < 40) { const t = o.length % 2, x = 50 + (t ? 1 : -1) * 20 + C.gauss(r) * 9, y = 36 + (t ? -1 : 1) * 9 + C.gauss(r) * 9; const d = (x - 50) * 0.9 - (y - 36) * 0.44; if (x > 4 && x < 96 && y > 4 && y < 68 && (t ? d > 6 : d < -6)) o.push({ x, y, t }); } return o; },
      mix: (r) => MAKE.two(r, 60), moons: (r) => MAKE.moons(r, 60),
      ring: (r) => Array.from({ length: 60 }, (_, i) => { const t = i % 2, a = r() * 6.283, R = t ? r() * 9 : 22 + r() * 7; return { x: 50 + R * Math.cos(a), y: 36 + R * Math.sin(a), t }; }),
    };
    const CS = [0.1, 0.3, 1, 3, 10, 30, 100], GS = [0.1, 0.3, 1, 3, 10, 30], sc = (q) => ({ x: (q.x - 50) / 20, y: (q.y - 36) / 20 }), NX = 72, NY = 52;
    let pts, m, val;
    const plot = new Plot($("#sv-cv"), (p) => {
      p.paintBy((q) => (val[Math.min(NX, Math.round((q.x / C.W) * NX))][Math.min(NY, Math.round((q.y / C.H) * NY))] >= 0 ? 1 : 0), 72);
      contour(p, val, NX, NY, 0, INK, 2.6); contour(p, val, NX, NY, 1, INK, 1.2, [6, 4]); contour(p, val, NX, NY, -1, INK, 1.2, [6, 4]);
      pts.forEach((q) => p.mark(q, q.t)); m.sv.forEach((i) => p.ring(pts[i], (p.r * 1.9) / p.s, INK));
    });
    function paint() {
      const ker = $("#sv-ker").value, c = CS[$("#sv-c").value], g = GS[$("#sv-g").value];
      m = S.svm(pts.map(sc), pts.map((q) => (q.t ? 1 : -1)), { kernel: ker, C: c, gamma: g });
      val = Array.from({ length: NX + 1 }, (_, i) => Array.from({ length: NY + 1 }, (_, j) => m.f(sc({ x: (i / NX) * C.W, y: (j / NY) * C.H }))));
      const ok = pts.filter((q) => (m.f(sc(q)) >= 0 ? 1 : 0) === q.t).length;
      $("#sv-co").textContent = vn(c, c < 1 ? 1 : 0); $("#sv-go").textContent = ker === "rbf" ? vn(g, g < 1 ? 1 : 0) : "không dùng"; $("#sv-g").disabled = ker !== "rbf";
      $("#sv-n").textContent = m.sv.length; $("#sv-ac").textContent = `${vn((ok / pts.length) * 100)}%`;
      const d = $("#sv-data").value;
      sayTo("#sv-say")(ker === "linear" && d === "ring" ? "Không đường thẳng nào tách được một cụm nằm giữa vòng tròn. Đổi sang kernel RBF." : ker === "rbf" && g >= 10 ? "Gamma lớn: ranh giới ôm sát từng điểm. Độ chính xác trên tập huấn luyện cao, nhưng dữ liệu mới dễ rơi ra ngoài." :
        ker === "linear" && c <= 0.3 ? "C nhỏ: SVM chấp nhận nhiều điểm lọt vào lề để đổi lấy lề rộng." : `Đường liền là ranh giới, hai đường đứt là mép lề. ${m.sv.length} điểm được khoanh là vectơ hỗ trợ, chỉ chúng quyết định ranh giới.`);
      plot.draw();
    }
    const load = () => { pts = D[$("#sv-data").value](C.rng(8)); paint(); };
    $("#sv-data").onchange = load; $("#sv-ker").onchange = $("#sv-c").oninput = $("#sv-g").oninput = paint; load();
  })();

  /* ===== Trò chơi 4: ranh giới rộng nhất ===== */
  (function () {
    let L, lv = 0, h, shown = false, got = [];
    const far = (a, b) => { const d = Math.hypot(b.x - a.x, b.y - a.y) || 1, u = { x: ((b.x - a.x) / d) * 200, y: ((b.y - a.y) / d) * 200 }; return [{ x: a.x - u.x, y: a.y - u.y }, { x: a.x + u.x, y: a.y + u.y }]; };
    function make(i) {
      for (;;) {
        const a = Math.random() * Math.PI, n = { x: Math.cos(a), y: Math.sin(a) }, gap = [7, 5, 3.6][i], pts = [];
        for (let k = 0; k < 500 && pts.length < 16; k++) {
          const q = { x: 5 + Math.random() * 90, y: 5 + Math.random() * 62 }, d = (q.x - 50) * n.x + (q.y - 36) * n.y, t = pts.length % 2;
          if ((t ? d > gap : d < -gap) && Math.abs(d) < 30 && pts.every((o) => S.D.l2(o, q) > 6)) pts.push({ ...q, t });
        }
        if (pts.length < 16) continue;
        const b = S.maxMargin(pts, pts.map((q) => q.t));
        if (b.m >= gap) return { pts, b };
      }
    }
    function band(p, a, b, m, color) {
      const [u, v] = far(a, b), L2 = Math.hypot(v.x - u.x, v.y - u.y), w = { x: (-(v.y - u.y) / L2) * m, y: ((v.x - u.x) / L2) * m }, g = p.g;
      g.save(); g.globalAlpha = 0.14; g.fillStyle = color; g.beginPath(); [[u, 1], [v, 1], [v, -1], [u, -1]].forEach(([q, s], i) => g[i ? "lineTo" : "moveTo"]((q.x + s * w.x) * p.s, (q.y + s * w.y) * p.s)); g.fill(); g.restore();
      p.line(u, v, color, 3);
    }
    const plot = new Plot($("#g4-cv"), (p) => {
      if (!L) return;
      if (shown) { band(p, L.b.p, L.b.q, L.b.m, COLORS[2]); }
      band(p, h[0], h[1], shown ? S.halfMargin(L.pts, L.pts.map((q) => q.t), h[0], h[1]) : 0, INK);
      L.pts.forEach((q) => p.mark(q, q.t, { r: p.r * 1.15 }));
      if (!shown) h.forEach((q) => p.centroid(q, INK));
    });
    const say = sayTo("#g4-say"), go = $("#g4-go");
    function load(i) {
      lv = i; if (!i) got = []; L = make(i); h = [{ x: 12, y: 36 }, { x: 88, y: 36 }]; shown = false; go.textContent = "Chấm điểm";
      say(`Màn ${i + 1}/3. Kéo hai hình thoi để đường thẳng tách hai lớp và cách điểm gần nhất càng xa càng tốt.`); plot.draw();
    }
    go.onclick = () => {
      if (shown) return load(lv < 2 ? lv + 1 : 0);
      const m = S.halfMargin(L.pts, L.pts.map((q) => q.t), h[0], h[1]), pc = Math.min(100, (m / L.b.m) * 100); got.push(pc); shown = true;
      let t = m ? `Đạt ${vn(pc)}%. Điểm gần nhất cách đường của bạn ${vn(m, 1)}, của SVM là ${vn(L.b.m, 1)} (dải màu lục).` : "Đường của bạn chưa tách được hai lớp nên màn này 0 điểm. Dải màu lục là lề của SVM.";
      if (lv === 2) { const s = got.reduce((a, b) => a + b, 0) / 30; Score.done("le", { score: s, ok: got.filter((v) => v >= 80).length, total: 3 }); t += ` Trung bình ba màn: ${vn(s, 1)}/10 điểm.`; }
      say(t, pc >= 80 ? "ok" : m ? "" : "no"); go.textContent = lv < 2 ? "Màn tiếp" : "Chơi lại với dữ liệu khác"; plot.draw();
    };
    dragging(plot, () => (shown ? [] : h), (i, p) => { h[i] = p; plot.draw(); });
    game("le", () => load(0));
  })();

  /* ===== 4.8 Ngưỡng, ma trận nhầm lẫn, ROC trên 154 mẫu Pima ===== */
  (function () {
    const { y, s } = window.PIMA, R = S.roc(y, s), r = C.rng(3), jit = y.map(() => r()), T = $("#ng-t");
    const ax = axes({ x: [0, 1], y: [0, 2], xt: [0, 0.2, 0.4, 0.6, 0.8, 1], yt: [], xl: "Xác suất mô hình dự đoán bị bệnh", yl: "" });
    const strip = new Plot($("#ng-cv"), (p) => {
      const t = +T.value; ax.draw(p);
      p.text("Thật sự bị bệnh", { x: 11, y: 5 }, { align: "left", bold: true }); p.text("Thật sự không bị", { x: 11, y: 35 }, { align: "left", bold: true });
      y.forEach((v, i) => { const pos = s[i] >= t; p.mark({ x: ax.X(s[i]), y: (v ? 9 : 39) + jit[i] * 21 }, v, { color: pos === !!v ? COLORS[2] : COLORS[1], r: p.r * 0.85 }); });
      p.line({ x: ax.X(t), y: 2 }, { x: ax.X(t), y: 62 }, INK, 2.4); p.centroid({ x: ax.X(t), y: 33 }, INK);
    });
    const ar = axes({ x: [0, 1], y: [0, 1], xt: [0, 0.5, 1], yt: [0, 0.5, 1], xl: "FPR", yl: "TPR (Recall)" });
    const rocp = new Plot($("#ng-roc"), (p) => {
      ar.draw(p); const g = p.g; g.save(); g.setLineDash([5, 5]); p.line(ar.at(0, 0), ar.at(1, 1), "#8b99b3", 1.4); g.restore();
      g.beginPath(); R.pts.forEach((q, i) => { const z = ar.at(q.x, q.y); i ? g.lineTo(z.x * p.s, z.y * p.s) : g.moveTo(z.x * p.s, z.y * p.s); }); g.strokeStyle = COLORS[0]; g.lineWidth = 2.6; g.stroke();
      const m = S.clsMetrics(S.confusion(y, s.map((v) => v >= +T.value))); p.dot(ar.at(m.fpr, m.re), COLORS[1], { r: p.r * 1.5 });
      p.text(`AUC = ${vn(R.auc, 2)}`, ar.at(0.72, 0.22), { bold: true, color: INK });
    });
    function paint() {
      const t = +T.value, c = S.confusion(y, s.map((v) => v >= t)), m = S.clsMetrics(c), f = (v) => (v == null ? "không tính được" : vn(v, 2));
      $("#ng-to").textContent = vn(t, 2); ["tp", "fp", "fn", "tn"].forEach((k) => ($("#ng-" + k).textContent = c[k]));
      $("#ng-acc").textContent = f(m.acc); $("#ng-pr").textContent = f(m.pr); $("#ng-re").textContent = f(m.re); $("#ng-f1").textContent = f(m.f1); $("#ng-mcc").textContent = f(m.mcc);
      sayTo("#ng-say")(t <= 0.25 ? `Ngưỡng thấp: chỉ bỏ sót ${c.fn} người bệnh, nhưng báo nhầm ${c.fp} người khỏe.` : t >= 0.75 ? `Ngưỡng cao: báo nhầm ${c.fp} người, đổi lại bỏ sót ${c.fn} trong ${c.fn + c.tp} người bệnh.` : `Mô hình báo bệnh cho ${c.tp + c.fp} người, đúng ${c.tp}. Trong ${c.tp + c.fn} người bệnh thật, còn sót ${c.fn}.`);
      strip.draw(); rocp.draw();
    }
    T.oninput = paint;
    dragging(strip, () => [{ x: ax.X(+T.value), y: 33 }], (_, p) => { T.value = ax.ix(p.x); paint(); }, (p) => { T.value = ax.ix(p.x); paint(); });
    paint();
  })();

  /* ===== Bài tập 1: ma trận nhầm lẫn ===== */
  sheet($("#g-matran"), "matran", () => {
    for (;;) {
      const [thing, pos] = pickOne([["email", "spam"], ["giao dịch", "gian lận"], ["bệnh nhân", "mắc bệnh"], ["sản phẩm", "bị lỗi"], ["bình luận", "xúc phạm"], ["khách hàng", "rời mạng"]]);
      const tp = rand(12, 60), fp = rand(3, 30), fn = rand(3, 30), tn = rand(6, 20) * 10 - ((tp + fp + fn) % 10), n = tp + fp + fn + tn, m = S.clsMetrics({ tp, fp, fn, tn });
      if (tp === fp || fp === fn) continue;
      return {
        de: `<p>Tập kiểm tra có ${n} ${thing}, trong đó ${tp + fn} ${thing} thật sự ${pos === "spam" ? "là spam" : pos}. Mô hình báo dương ${tp + fp} ${thing} và đúng ${tp}. Lớp dương là "${pos}".</p>`,
        items: [{ id: "m-fp", n: "FP", v: fp, d: 0 }, { id: "m-fn", n: "FN", v: fn, d: 0 }, { id: "m-tn", n: "TN", v: tn, d: 0 }, { id: "m-acc", n: "Accuracy", v: m.acc }, { id: "m-pr", n: "Precision", v: m.pr }, { id: "m-re", n: "Recall", v: m.re }, { id: "m-f1", n: "F1", v: m.f1 }],
        why: `<p>TP = ${tp}. FP = ${tp + fp} − ${tp} = ${fp}. FN = ${tp + fn} − ${tp} = ${fn}. TN = ${n} − ${tp} − ${fp} − ${fn} = ${tn}.</p><p>Accuracy = (${tp} + ${tn})/${n}, Precision = ${tp}/${tp + fp}, Recall = ${tp}/${tp + fn}, F1 = 2 × ${tp}/(2 × ${tp} + ${fp} + ${fn}).</p>`,
      };
    }
  });

  /* ===== 4.9 Ngoại lai và các chỉ số hồi quy ===== */
  (function () {
    const r = C.rng(21), xs = Array.from({ length: 14 }, (_, i) => 0.8 + i * 0.65), base = xs.map((x) => 10 + 3 * x + C.gauss(r) * 1.6), pred = xs.map((x) => 10 + 3 * x), at = 9, O = $("#oi-d");
    const ax = axes({ x: [0, 10], y: [0, 80], xt: [0, 2, 4, 6, 8, 10], yt: [0, 20, 40, 60, 80], xl: "x", yl: "y" }), m0 = S.regMetrics(base, pred);
    const val = () => base.map((v, i) => (i === at ? v + +O.value : v));
    const plot = new Plot($("#oi-cv"), (p) => { const y = val(); ax.draw(p); y.forEach((v, i) => p.line(ax.at(xs[i], v), ax.at(xs[i], pred[i]), COLORS[1], 2)); p.line(ax.at(0, 10), ax.at(10, 40), COLORS[0], 3); y.forEach((v, i) => p.dot(ax.at(xs[i], v), i === at ? COLORS[1] : INK, { r: i === at ? p.r * 1.4 : p.r })); });
    function paint() {
      const m = S.regMetrics(val(), pred), d = +O.value; $("#oi-do").textContent = vn(d);
      [["mae", 2], ["mse", 1], ["rmse", 2], ["r2", 2], ["mape", 1]].forEach(([k, n]) => { $("#oi-" + k).textContent = vn(m[k], n) + (k === "mape" ? "%" : ""); $("#oi-" + k + "0").textContent = k === "r2" ? vn(m0.r2, 2) + " lúc đầu" : `gấp ${vn(m[k] / m0[k], 1)} lần`; });
      sayTo("#oi-say")(!d ? "Lúc này sai số các điểm xấp xỉ nhau nên RMSE chỉ lớn hơn MAE một chút. Kéo thanh trượt để đẩy một điểm ra xa." : `Chỉ một điểm lệch mà RMSE gấp ${vn(m.rmse / m0.rmse, 1)} lần, còn MAE gấp ${vn(m.mae / m0.mae, 1)} lần.${m.r2 < 0 ? " R² đã âm: trên dữ liệu này mô hình kém hơn việc luôn đoán bằng trung bình của y." : ""}`);
      plot.draw();
    }
    O.oninput = paint;
    dragging(plot, () => [ax.at(xs[at], val()[at])], (_, p) => { O.value = ax.iy(p.y) - base[at]; paint(); });
    paint();
  })();

  /* ===== Bài tập 2: sai số hồi quy ===== */
  sheet($("#g-saiso"), "saiso", () => {
    for (;;) {
      const y = Array.from({ length: 5 }, () => rand(4, 40)), e = Array.from({ length: 5 }, () => pickOne([-6, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5])), sum = y.reduce((a, b) => a + b, 0);
      if (sum % 5 || new Set(y).size < 5 || e.filter((v) => v).length < 4 || y.some((v, i) => v - e[i] < 1)) continue;
      const p = y.map((v, i) => v - e[i]), m = S.regMetrics(y, p); if (m.r2 < 0.5) continue;
      const what = pickOne(["Doanh thu (triệu đồng)", "Giá phòng trọ (trăm nghìn đồng)", "Sản lượng (tấn)", "Thời gian giao hàng (giờ)"]);
      return {
        de: `<p>${what} thật và dự đoán của năm mẫu kiểm tra:</p><div class="scroll"><table><tr><th>Mẫu</th>${y.map((_, i) => `<th>${i + 1}</th>`).join("")}</tr><tr><td>Thật y</td>${y.map((v) => `<td class="num">${v}</td>`).join("")}</tr><tr><td>Dự đoán ŷ</td>${p.map((v) => `<td class="num">${v}</td>`).join("")}</tr></table></div>`,
        items: [{ id: "e-mae", n: "MAE", v: m.mae }, { id: "e-mse", n: "MSE", v: m.mse }, { id: "e-rmse", n: "RMSE", v: m.rmse }, { id: "e-r2", n: "R²", v: m.r2 }, { id: "e-mape", n: "MAPE (%), làm tròn một chữ số", v: m.mape, d: 1, pct: true }],
        why: `<p>Sai số y − ŷ: ${e.map((v) => vn(v)).join("; ")}. Tổng trị tuyệt đối ${vn(m.mae * 5)}, tổng bình phương (SSE) ${vn(m.sse)}.</p><p>Trung bình của y là ${sum / 5}, SST = ${vn(m.sst)}, nên R² = 1 − ${vn(m.sse)}/${vn(m.sst)} = ${vn(m.r2, 2)}.</p>`,
      };
    }
  });

  /* ===== Ôn tập ===== */
  const GEN = (function () {
    const q = (id, text, a, wrong, why) => { const o = [a, ...new Set(wrong.filter((w) => w !== a))].slice(0, 4); return o.length < 4 ? null : { id, q: text, a, o, why }; };
    const cm = () => ({ tp: rand(10, 60), fp: rand(2, 40), fn: rand(2, 40), tn: rand(50, 150) }), txt = (c) => `TP = ${c.tp}, FP = ${c.fp}, FN = ${c.fn}, TN = ${c.tn}`;
    const four = (c) => { const m = S.clsMetrics(c); return [m.pr, m.re, m.acc, m.f1, c.tn / (c.tn + c.fp)].map((v) => vn(v, 2)); };
    return [
      () => { const c = cm(), w = four(c); return new Set(w).size < 5 ? null : q("t-precision", `Ma trận nhầm lẫn có ${txt(c)}. Precision bằng bao nhiêu?`, w[0], shuffle(w.slice(1)), `Precision = ${c.tp}/(${c.tp} + ${c.fp}) = ${w[0]}.`); },
      () => { const c = cm(), w = four(c); return new Set(w).size < 5 ? null : q("t-recall", `Ma trận nhầm lẫn có ${txt(c)}. Recall bằng bao nhiêu?`, w[1], shuffle([w[0], w[2], w[3], w[4]]), `Recall = ${c.tp}/(${c.tp} + ${c.fn}) = ${w[1]}.`); },
      () => { const c = cm(), w = four(c), n = c.tp + c.fp + c.fn + c.tn; return new Set(w).size < 5 ? null : q("t-acc", `Ma trận nhầm lẫn có ${txt(c)}. Accuracy bằng bao nhiêu?`, w[2], shuffle([w[0], w[1], w[3], w[4]]), `Accuracy = (${c.tp} + ${c.tn})/${n} = ${w[2]}.`); },
      () => { const p = rand(3, 9) / 10, r = rand(1, 9) / 10; if (Math.abs(p - r) < 0.3) return null; const f = (2 * p * r) / (p + r); return q("t-f1", `Precision = ${vn(p, 1)}, Recall = ${vn(r, 1)}. F1 bằng bao nhiêu?`, vn(f, 2), shuffle([vn((p + r) / 2, 2), vn(p * r, 2), vn(Math.max(p, r), 2), vn(Math.abs(p - r), 2)]), `F1 = 2 × ${vn(p, 1)} × ${vn(r, 1)}/(${vn(p, 1)} + ${vn(r, 1)}) = ${vn(f, 2)}, nhỏ hơn trung bình cộng.`); },
      () => { const w = rand(2, 9), b = rand(1, 20), x = rand(3, 12); return q("t-duong", `Mô hình ŷ = ${w}x + ${b}. Với x = ${x}, giá trị dự đoán là bao nhiêu?`, vn(w * x + b), shuffle([vn(w * x), vn(w * (x + b)), vn(w + x + b), vn(w * x - b), vn(b * x + w)]), `${w} × ${x} + ${b} = ${w * x + b}.`); },
      () => { const w = rand(2, 9), b = rand(1, 20), x = rand(3, 12), e = pickOne([-7, -5, -4, -3, 3, 4, 5, 7]), y = w * x + b + e; return q("t-du", `Mô hình ŷ = ${w}x + ${b}. Một mẫu có x = ${x}, y thật = ${y}. Phần dư y − ŷ bằng bao nhiêu?`, vn(e), shuffle([vn(-e), vn(e + 2), vn(y - w * x), vn(e * e)]), `ŷ = ${w * x + b}, phần dư = ${y} − ${w * x + b} = ${vn(e)}.`); },
      () => { const e = [0, 0, 0, 0].map(() => rand(-9, 9)), s = e.reduce((a, b) => a + Math.abs(b), 0); if (s % 4 || !e.some((v) => v < 0) || !e.some((v) => v > 0)) return null; const v = s / 4, t = e.reduce((a, b) => a + b, 0); return q("t-mae", `Bốn sai số là ${e.map((x) => vn(x)).join("; ")}. MAE bằng bao nhiêu?`, vn(v, 2), shuffle([vn(t / 4, 2), vn(s, 2), vn(Math.sqrt(e.reduce((a, b) => a + b * b, 0) / 4), 2), vn(v + 1, 2)]), `(${e.map((x) => Math.abs(x)).join(" + ")})/4 = ${vn(v, 2)}.`); },
      () => { const e = [0, 0, 0, 0].map(() => rand(-8, 8)), s = e.reduce((a, b) => a + b * b, 0), r = Math.sqrt(s / 4); if (r % 1 || r < 2) return null; return q("t-rmse", `Bốn sai số là ${e.map((x) => vn(x)).join("; ")}. RMSE bằng bao nhiêu?`, vn(r, 2), shuffle([vn(s / 4, 2), vn(e.reduce((a, b) => a + Math.abs(b), 0) / 4, 2), vn(Math.sqrt(s), 2), vn(r + 1, 2)]), `Tổng bình phương ${s}, chia 4 được ${s / 4}, lấy căn được ${r}.`); },
      () => { const t = rand(4, 20) * 50, k = rand(1, 9), s = (t * k) / 10; if (k === 5) return null; return q("t-r2", `Trên tập kiểm tra, SSE = ${vn(s)} và SST = ${vn(t)}. R² bằng bao nhiêu?`, vn(1 - k / 10, 2), shuffle([vn(k / 10, 2), vn(Math.abs(1 - k / 10 - 0.15), 2), vn(1 + k / 10, 2), vn(10 / k, 2)]), `R² = 1 − ${vn(s)}/${vn(t)} = ${vn(1 - k / 10, 2)}.`); },
      () => { const w = rand(1, 4), x0 = rand(3, 8), x = rand(1, 10), z = w * (x - x0); if (!z) return null; return { id: "t-logit", q: `Hồi quy logistic có z = ${w}x − ${w * x0}, ngưỡng 0,5. Mẫu có x = ${x} được dự đoán thế nào?`, a: z > 0 ? "Lớp 1" : "Lớp 0", o: ["Lớp 1", "Lớp 0", "Nằm đúng ranh giới"], why: `z = ${vn(z)}, ${z > 0 ? "dương nên xác suất lớn hơn 0,5" : "âm nên xác suất nhỏ hơn 0,5"}.` }; },
      () => {
        const k = pickOne([3, 5]), d = shuffle([1.2, 1.7, 2.1, 2.6, 3.3, 3.9, 4.4]), l = d.map(() => pickOne(["A", "B"])), o = d.map((v, i) => [v, l[i]]).sort((a, b) => a[0] - b[0]), top = o.slice(0, k), na = top.filter((t) => t[1] === "A").length, a = na > k / 2 ? "A" : "B", all = l.filter((t) => t === "A").length > 3 ? "A" : "B";
        if (a === all) return null;
        return { id: "t-phieu", q: `Khoảng cách từ điểm mới tới bảy mẫu (kèm nhãn): ${d.map((v, i) => `${vn(v, 1)} (${l[i]})`).join("; ")}. KNN với K = ${k} trả về nhãn nào?`, a: `Nhãn ${a}`, o: ["Nhãn A", "Nhãn B", "Hòa phiếu"], why: `${k} mẫu gần nhất: ${top.map((t) => `${vn(t[0], 1)} (${t[1]})`).join("; ")}. Các mẫu còn lại không được bỏ phiếu.` };
      },
      () => { const d = shuffle([1, 2, 3, 4, 5]), y = d.map(() => rand(10, 60)), o = d.map((v, i) => [v, y[i]]).sort((a, b) => a[0] - b[0]), s = o[0][1] + o[1][1] + o[2][1], all = y.reduce((a, b) => a + b, 0); if (s % 3) return null; return q("t-knnhq", `KNN hồi quy với K = 3. Năm mẫu có (khoảng cách; y): ${d.map((v, i) => `(${v}; ${y[i]})`).join(", ")}. Dự đoán bằng bao nhiêu?`, vn(s / 3, 1), shuffle([vn(all / 5, 1), vn(s, 1), vn(o[0][1], 1), vn((o[2][1] + o[3][1] + o[4][1]) / 3, 1)]), `Ba mẫu gần nhất có y = ${o[0][1]}, ${o[1][1]}, ${o[2][1]}, trung bình ${s / 3}.`); },
      () => { const [u, v, h] = pickOne([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5]]), x = rand(0, 5), y = rand(0, 5); return q("t-manhattan", `Khoảng cách Manhattan giữa (${x}; ${y}) và (${x + u}; ${y + v}) là bao nhiêu?`, String(u + v), shuffle([String(h), String(u * v), String(Math.abs(u - v)), String(u + v + 2)]), `|${u}| + |${v}| = ${u + v}. Còn ${h} là khoảng cách Euclid.`); },
      () => { const a = rand(1, 4), b = rand(1, 4), c = rand(6, 20), x = rand(0, 6), y = rand(0, 6), f = a * x + b * y - c; if (!f) return null; return { id: "t-phia", q: `SVM có f(x₁, x₂) = ${a === 1 ? "" : a}x₁ + ${b === 1 ? "" : b}x₂ − ${c}, lớp dương khi f > 0. Điểm (${x}; ${y}) thuộc phía nào?`, a: f > 0 ? "Lớp dương" : "Lớp âm", o: ["Lớp dương", "Lớp âm", "Nằm trên ranh giới"], why: `f = ${a * x} + ${b * y} − ${c} = ${vn(f)}.` }; },
    ];
  })();
  const gen = (g) => { for (;;) { const r = g(); if (r) return r; } };
  deck($("#g-ontap"), "ontap", `Mỗi lượt có 15 câu: 12 câu rút từ ${B.ontap.length} câu trong ngân hàng và 3 câu tính toán có số liệu sinh ngẫu nhiên. Lượt sau ưu tiên câu bạn chưa gặp.`,
    () => shuffle([..."AHNSPR".split("").flatMap((s) => draw("ontap", B.ontap.filter((q) => q.sec === s), 2)), ...shuffle(GEN).slice(0, 3).map(gen)]));
  window.KPDL_GEN = GEN.map((g) => () => gen(g)); /* dùng khi kiểm thử */
})();
