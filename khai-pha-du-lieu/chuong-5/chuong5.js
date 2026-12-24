(function () {
  "use strict";
  const { $, $$, vn, Plot, lineChart, Score, game, deck, draw, shuffle, COLORS, NEUTRAL } = UI;
  const C = Cluster, B = window.KPDL[5], ACTS = B.acts;
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pickOne = (a) => a[rand(0, a.length - 1)];
  const seed = () => rand(1, 1e9);

  /* ===== Bảng điểm ===== */
  function board() {
    const p = Player.cur, d = Score.data;
    $("#board").innerHTML = "<tr><th>Hoạt động</th><th>Điểm cao nhất</th><th>Số lượt</th></tr>" +
      ACTS.map((a) => `<tr><td>${a.n}</td><td class="num">${d.n[a.id] ? vn(d.best[a.id], 1) : "–"}</td><td class="num">${d.n[a.id] || 0}</td></tr>`).join("") +
      `<tr><th>Trung bình (chưa chơi tính 0)</th><th class="num">${vn(Score.total(), 1)}/10</th><th class="num">${Object.values(d.n).reduce((s, n) => s + n, 0)}</th></tr>`;
    $("#board-who").textContent = p ? `${p.name}, ${p.sid}` : "Chưa có người chơi.";
    $("#again").hidden = $("#swap").hidden = !p;
  }
  function sync() {
    const n = Store.pending();
    $("#sync").textContent = n ? `Còn ${n} lượt chơi đang giữ trên máy này, trang sẽ tự gửi khi kết nối được. Đừng xóa dữ liệu trình duyệt.` : Store.ready ? "Mọi lượt chơi đã được gửi cho giảng viên." : "";
  }
  document.addEventListener("score", board);
  document.addEventListener("sync", sync);
  Score.init(5, ACTS); sync();
  $("#again").onclick = (e) => {
    const b = e.currentTarget;
    if (b.dataset.sure) { delete b.dataset.sure; b.textContent = "Chơi lại từ đầu"; Score.wipe(); window.scrollTo(0, 0); }
    else { b.dataset.sure = 1; b.textContent = "Bấm lần nữa để xóa bảng điểm và chơi lại"; }
  };
  $("#swap").onclick = () => { Player.clear(); UI.askPlayer(); };

  /* Lật và co giãn dữ liệu quanh tâm khung, để mỗi lượt chơi một hình khác */
  function vary(pts, lo, hi) {
    const fx = Math.random() < 0.5, fy = Math.random() < 0.5, k = lo + Math.random() * (hi - lo);
    return pts.map((p) => ({ x: 50 + (fx ? -1 : 1) * (p.x - 50) * k, y: 36 + (fy ? -1 : 1) * (p.y - 36) * k, t: p.t }));
  }

  /* ===== Trò chơi 1, 2 ===== */
  const half = (act, list, keys, n) => () => shuffle(keys.flatMap((k) => draw(act, list.filter((q) => q.a === k), n)));
  deck($("#g-nhan"), "nhan", `Mỗi lượt có 8 tình huống, rút ngẫu nhiên từ ${B.nhan.length} tình huống.`, half("nhan", B.nhan, [B.CO, B.KO], 4), [B.CO, B.KO]);
  deck($("#g-ungdung"), "ungdung", `Mỗi lượt có 8 tình huống, rút ngẫu nhiên từ ${B.ungdung.length} tình huống.`, half("ungdung", B.ungdung, [B.PC, B.GC, B.BT, B.KH], 2), [B.PC, B.GC, B.BT, B.KH]);

  /* Kéo thả tâm cụm, dùng chung cho hai khung vẽ. Trả về hành vi chạm vào chỗ trống qua onTap. */
  function dragging(plot, getCents, onMove, onTap) {
    const cv = plot.cv; let drag = -1;
    const hit = (p) => {
      const cs = getCents() || [], lim = 24 / plot.s; let b = -1, bd = lim;
      cs.forEach((c, i) => { const d = C.dist(c, p); if (d < bd) { bd = d; b = i; } });
      return b;
    };
    cv.addEventListener("touchstart", (e) => { if (hit(plot.pos(e.touches[0])) >= 0) e.preventDefault(); }, { passive: false });
    cv.addEventListener("pointerdown", (e) => { drag = hit(plot.pos(e)); if (drag >= 0) cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", (e) => {
      if (drag < 0) return;
      const p = plot.pos(e);
      onMove(drag, { x: Math.min(98, Math.max(2, p.x)), y: Math.min(C.H - 2, Math.max(2, p.y)) });
    });
    ["pointerup", "pointercancel"].forEach((t) => cv.addEventListener(t, () => setTimeout(() => (drag = -1), 0)));
    cv.addEventListener("click", (e) => { if (drag < 0 && onTap) onTap(plot.pos(e)); });
  }

  /* ===== Phòng thí nghiệm K-means ===== */
  const KM = { pts: C.DATA.blobs(), k: 3, cents: null, labels: null, phase: "init", it: 0, hist: [], seed: 1, timer: 0, adding: false, old: null };
  const kmPlot = new Plot($("#km-cv"), (p) => {
    if (KM.cents) p.regions(KM.cents);
    if (KM.old) KM.old.forEach((o, i) => p.line(o, KM.cents[i], COLORS[i], 2.5));
    KM.pts.forEach((q, i) => p.dot(q, KM.labels ? COLORS[KM.labels[i]] : NEUTRAL));
    if (KM.cents) KM.cents.forEach((c, i) => p.centroid(c, COLORS[i], i + 1));
  });
  const kmChart = lineChart($("#km-chart"), () => ({ ys: KM.hist, xs: KM.hist.map((_, i) => i + 1), xlab: "Lượt gán nhãn hoặc cập nhật", ylab: "SSE", dots: true, mark: KM.hist.length - 1 }));
  const kmSay = (t) => ($("#km-say").innerHTML = `<p>${t}</p>`);
  function kmPaint() {
    $("#km-step").textContent = { init: "Khởi tạo tâm", assign: "Gán nhãn", update: "Cập nhật tâm", done: "Đã hội tụ" }[KM.phase];
    $("#km-step").disabled = KM.phase === "done"; $("#km-run").disabled = KM.phase === "done";
    $("#km-run").textContent = KM.timer ? "Tạm dừng" : "Chạy đến hết";
    $("#km-it").textContent = KM.it;
    $("#km-sse").textContent = KM.hist.length ? vn(KM.hist[KM.hist.length - 1]) : "chưa có";
    $("#km-ko").textContent = KM.k; $("#km-k").value = KM.k;
    kmPlot.draw(); kmChart.draw();
  }
  function kmStop() { clearInterval(KM.timer); KM.timer = 0; }
  function kmReset(msg) {
    kmStop(); Object.assign(KM, { cents: null, labels: null, phase: "init", it: 0, hist: [], old: null });
    kmSay(msg || "Bấm Khởi tạo tâm để bắt đầu. Sau đó mỗi lần bấm là một bước của thuật toán."); kmPaint();
  }
  /* So nghiệm vừa tìm với nghiệm tốt nhất trong 30 lần chạy để chỉ ra cực tiểu cục bộ */
  function kmDone() {
    const now = KM.hist[KM.hist.length - 1], best = Math.min(now, C.bestKmeans(KM.pts, KM.k, 30).sse);
    kmSay(`Không điểm nào đổi cụm, thuật toán hội tụ sau ${KM.it} vòng lặp. ` + (now > best * 1.05
      ? `SSE là ${vn(now)}, trong khi nghiệm tốt nhất tìm được có SSE ${vn(best)}. Thuật toán đã kẹt ở một nghiệm kém do vị trí tâm ban đầu.`
      : "Đây cũng là nghiệm tốt nhất trong 30 lần chạy thử. Bấm Làm lại để thử bộ tâm ban đầu khác."));
  }
  function kmStep() {
    KM.old = null;
    if (KM.phase === "init") {
      if (KM.pts.length < KM.k) { kmStop(); return kmSay(`Cần ít nhất ${KM.k} điểm dữ liệu cho k = ${KM.k}.`); }
      KM.cents = C.initCentroids(KM.pts, KM.k, $("#km-init").value, C.rng(KM.seed++ * 7919));
      KM.phase = "assign"; kmSay(`Đã chọn ${KM.k} điểm dữ liệu làm tâm. Bạn có thể kéo các hình thoi sang chỗ khác trước khi gán nhãn.`);
    } else if (KM.phase === "assign") {
      const nx = C.assign(KM.pts, KM.cents);
      const ch = KM.labels ? nx.filter((v, i) => v !== KM.labels[i]).length : nx.length;
      const first = !KM.labels; KM.labels = nx; KM.hist.push(C.sse(KM.pts, nx, KM.cents));
      if (!first && ch === 0) { KM.phase = "done"; kmStop(); kmDone(); }
      else { KM.phase = "update"; kmSay(first ? `Gán ${nx.length} điểm về tâm gần nhất. Bước tiếp theo dời tâm về trung bình của cụm.` : `${ch} điểm đổi sang cụm khác vì tâm đã dời.`); }
    } else if (KM.phase === "update") {
      KM.old = KM.cents; KM.cents = C.update(KM.pts, KM.labels, KM.cents); KM.it++;
      KM.hist.push(C.sse(KM.pts, KM.labels, KM.cents));
      const mv = Math.max(...KM.cents.map((c, i) => C.dist(c, KM.old[i])));
      KM.phase = "assign"; kmSay(`Dời mỗi tâm về trung bình của cụm. Tâm đi xa nhất dời ${vn(mv, 1)} đơn vị. SSE giảm từ ${vn(KM.hist[KM.hist.length - 2])} còn ${vn(KM.hist[KM.hist.length - 1])}.`);
    }
    kmPaint();
  }
  $("#km-step").onclick = () => { kmStop(); kmStep(); };
  $("#km-run").onclick = () => {
    if (KM.timer) { kmStop(); return kmPaint(); }
    KM.timer = setInterval(kmStep, 650); kmStep();
  };
  $("#km-reset").onclick = () => kmReset();
  const kmLoad = (d, k) => { KM.pts = C.DATA[d](); $("#km-data").value = d; if (k) KM.k = k; };
  $("#km-data").onchange = (e) => { kmLoad(e.target.value, { blobs: 3, five: 5, uniform: 4 }[e.target.value] || 2); kmReset(); };
  $("#km-k").oninput = (e) => { KM.k = +e.target.value; kmReset(); };
  $("#km-init").onchange = () => kmReset();
  $("#km-add").onclick = (e) => { KM.adding = !KM.adding; e.target.setAttribute("aria-pressed", KM.adding); };
  dragging(kmPlot, () => KM.cents, (i, p) => {
    kmStop(); KM.cents = KM.cents.slice(); KM.cents[i] = p; KM.old = null; KM.labels = null; KM.hist = []; KM.it = 0; KM.phase = "assign";
    kmSay("Bạn vừa đặt lại tâm ban đầu. Bấm Gán nhãn để chạy từ vị trí này."); kmPaint();
  }, (p) => {
    if (!KM.adding) return kmSay("Muốn thêm điểm dữ liệu, bật nút Chạm để thêm điểm.");
    KM.pts = KM.pts.concat({ x: p.x, y: p.y }); kmReset(`Đã thêm một điểm, tổng cộng ${KM.pts.length} điểm.`);
  });
  const WEAK = {
    init() {
      kmLoad("five", 5); kmReset();
      KM.cents = C.initCentroids(KM.pts, 5, "random", C.rng(1)); KM.phase = "assign";
      kmSay("Năm cụm rõ ràng, k = 5, nhưng tâm ban đầu rơi không đều. Bạn đoán thuật toán có tìm đúng năm cụm không? Bấm Chạy đến hết.");
    },
    outlier() { kmLoad("noisy", 2); kmReset("Hai cụm và tám điểm nằm xa. Chạy đến hết rồi xem các điểm xa bị gán vào đâu, tâm có nằm giữa cụm không."); },
    shape() { kmLoad("moons", 2); kmReset("Mắt người thấy ngay hai vầng trăng. Chạy đến hết với k = 2 và xem ranh giới giữa hai màu: K-means chỉ cắt được bằng đường thẳng."); },
  };
  $$("[data-weak]").forEach((b) => (b.onclick = () => { WEAK[b.dataset.weak](); kmPaint(); $("#km-lab").scrollIntoView(); }));
  kmReset();

  $("#init-go").onclick = (e) => {
    const pts = C.DATA.five(), best = C.bestKmeans(pts, 5, 50).sse, bad = {};
    for (const m of ["random", "plus"]) {
      bad[m] = 0; const r = C.rng(Math.floor(Math.random() * 1e9));
      for (let i = 0; i < 200; i++) if (C.kmeans(pts, C.initCentroids(pts, 5, m, r)).sse > 1.5 * best) bad[m]++;
    }
    $("#init-say").innerHTML = `<p>Ngẫu nhiên: ${bad.random}/200 lần ra nghiệm kém. k-means++: ${bad.plus}/200 lần.</p>
      <p>Cách chữa thông dụng là chạy nhiều lần rồi giữ lần có SSE nhỏ nhất, tức tham số <span class="num">n_init</span> trong scikit-learn.</p>`;
    e.target.textContent = "Chạy lại 200 lần";
  };

  /* ===== Bài tính tay: mỗi lượt sinh một bộ điểm mới ===== */
  (function () {
    const el = $("#g-tinhtay"), N = "ABCDEF";
    let P, cents, prev, round, ok, tot, first;
    const f = (v) => vn(v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 2), pt = (p) => `(${f(p.x)}; ${f(p.y)})`;
    /* Chọn bộ điểm hội tụ sau đúng 3 lần gán, không có điểm nào nằm sát ranh giới */
    function make() {
      for (;;) {
        const near = (x, y) => ({ x: x + rand(0, 2), y: y + rand(0, 2) });
        const p = [near(1, 1), near(1, 1), near(1, 1), near(5, 5), near(6, 5), near(6, 6)];
        if (new Set(p.map((q) => q.x + "," + q.y)).size < 6) continue;
        const mix = shuffle(p), i = rand(0, 5), j = rand(0, 5);
        if (i === j) continue;
        let c = [mix[i], mix[j]], last = null, n = 0, good = true;
        for (; n < 6; n++) {
          const l = C.assign(mix, c);
          if (mix.some((q) => Math.abs(C.dist(q, c[0]) - C.dist(q, c[1])) < 0.15) || new Set(l).size < 2) { good = false; break; }
          if (last && l.every((v, k) => v === last[k])) break;
          last = l; c = C.update(mix, l, c);
        }
        if (good && n === 2) return { P: mix, i, j };
      }
    }
    function start() {
      const m = make(); P = m.P; first = [m.i, m.j]; cents = [P[m.i], P[m.j]]; prev = null; round = 1; ok = 0; tot = 0;
      $("#tt-de").textContent = `Sáu điểm ${P.map((p, i) => N[i] + pt(p)).join(", ")}, k = 2. Tâm ban đầu đặt tại ${N[m.i]} và ${N[m.j]}.`;
      assignStep();
    }
    function assignStep() {
      const truth = C.assign(P, cents), pick = [];
      el.innerHTML = `<p class="card-q">Vòng ${round}, bước gán nhãn. Tâm 1 ${pt(cents[0])}, tâm 2 ${pt(cents[1])}. Mỗi điểm gần tâm nào hơn?</p>
        <div class="scroll"><table>${P.map((p, i) => `<tr><td>${N[i]} ${pt(p)}</td><td><div class="row" style="margin:0" role="group" aria-label="Điểm ${N[i]}"><button class="btn" data-i="${i}" data-c="0" type="button">Tâm 1</button><button class="btn" data-i="${i}" data-c="1" type="button">Tâm 2</button></div></td><td class="num" data-r="${i}"></td></tr>`).join("")}</table></div>
        <div class="say" aria-live="polite"><p>Khoảng cách Euclid: căn bậc hai của (x₁ − x₂)² + (y₁ − y₂)².</p></div><div class="row"><button class="btn main go" type="button" disabled>Kiểm tra</button></div>`;
      $$("[data-i]", el).forEach((b) => (b.onclick = () => {
        pick[b.dataset.i] = +b.dataset.c;
        $$(`[data-i="${b.dataset.i}"]`, el).forEach((x) => x.setAttribute("aria-pressed", x === b));
        $(".go", el).disabled = P.some((_, i) => pick[i] == null);
      }));
      $(".go", el).onclick = () => {
        const hit = truth.filter((t, i) => t === pick[i]).length; ok += hit; tot += 6;
        P.forEach((p, i) => ($(`[data-r="${i}"]`, el).textContent = `d₁ = ${vn(C.dist(p, cents[0]), 2)}, d₂ = ${vn(C.dist(p, cents[1]), 2)}, tâm ${truth[i] + 1}${truth[i] === pick[i] ? "" : " (bạn chọn sai)"}`));
        $$("[data-i]", el).forEach((b) => (b.disabled = true));
        const same = prev && truth.every((t, i) => t === prev[i]); prev = truth;
        const g = [0, 1].map((k) => N.split("").filter((_, i) => truth[i] === k).join(", "));
        const s = $(".say", el); s.className = "say " + (hit === 6 ? "ok" : "no");
        s.innerHTML = `<p>Đúng ${hit}/6 điểm. Cụm 1 gồm ${g[0]}. Cụm 2 gồm ${g[1]}.${same ? " Không điểm nào đổi cụm so với vòng trước, thuật toán dừng." : ""}</p>`;
        const b = $(".go", el); b.textContent = same ? "Xem kết quả" : "Sang bước cập nhật tâm"; b.onclick = same ? end : updateStep;
      };
    }
    function updateStep() {
      const nx = C.update(P, prev, cents);
      const g = [0, 1].map((k) => N.split("").filter((_, i) => prev[i] === k).map((n) => `${n} ${pt(P[N.indexOf(n)])}`).join(", "));
      el.innerHTML = `<p class="card-q">Vòng ${round}, bước cập nhật. Tính tâm mới, làm tròn hai chữ số thập phân.</p>
        <div class="scroll"><table>${[0, 1].map((k) => `<tr><td>Cụm ${k + 1}: ${g[k]}</td><td><label>x <input type="number" step="0.01" data-k="${k}" data-a="x"></label></td><td><label>y <input type="number" step="0.01" data-k="${k}" data-a="y"></label></td></tr>`).join("")}</table></div>
        <div class="say" aria-live="polite"><p>Lấy trung bình các hoành độ, rồi trung bình các tung độ.</p></div><div class="row"><button class="btn main go" type="button">Kiểm tra</button></div>`;
      $(".go", el).onclick = () => {
        const ins = $$("input", el); let hit = 0;
        ins.forEach((n) => { const good = n.value !== "" && Math.abs(+n.value - nx[n.dataset.k][n.dataset.a]) <= 0.011; hit += good; n.disabled = true; n.style.borderColor = good ? "var(--ok)" : "var(--no)"; });
        ok += hit; tot += 4;
        const s = $(".say", el); s.className = "say " + (hit === 4 ? "ok" : "no");
        s.innerHTML = `<p>Đúng ${hit}/4 tọa độ. Tâm 1 mới là ${pt(nx[0])}, tâm 2 mới là ${pt(nx[1])}.</p>`;
        cents = nx; round++; const b = $(".go", el); b.textContent = "Sang vòng tiếp theo"; b.onclick = assignStep;
      };
    }
    function end() {
      const sc = (ok / tot) * 10;
      el.innerHTML = `<p class="card-q">Bạn đúng ${ok}/${tot} ý, đạt ${vn(sc, 1)}/10 điểm. Thuật toán xuất phát từ ${N[first[0]]} và ${N[first[1]]}, dừng ở hai tâm ${pt(cents[0])} và ${pt(cents[1])}.</p><button class="btn main" type="button">Chơi lại với bộ số khác</button>`;
      $(".btn", el).onclick = start;
      Score.done("tinhtay", { score: sc, ok, total: tot });
    }
    game("tinhtay", start);
  })();

  /* ===== Khuỷu tay ===== */
  (function () {
    const cache = {}; let d = "blobs", k = 2;
    const get = () => cache[d] || (cache[d] = { pts: C.DATA[d](), runs: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => C.bestKmeans(C.DATA[d](), n, 25)) });
    const chart = lineChart($("#el-chart"), () => ({ ys: get().runs.map((r) => r.sse), xs: [1, 2, 3, 4, 5, 6, 7, 8], xlab: "Số cụm k", ylab: "SSE tốt nhất", dots: true, mark: k - 1 }));
    const plot = new Plot($("#el-cv"), (p) => {
      const c = get(), r = c.runs[k - 1];
      c.pts.forEach((q, i) => p.dot(q, COLORS[r.labels[i]])); r.cents.forEach((q, i) => p.centroid(q, COLORS[i]));
    });
    function paint() {
      const r = get().runs; $("#el-ko").textContent = k;
      const drop = k > 1 ? `Thêm cụm thứ ${k} làm SSE giảm ${vn((1 - r[k - 1].sse / r[k - 2].sse) * 100)}%.` : "Với k = 1, SSE là độ phân tán của toàn bộ dữ liệu.";
      const note = { blobs: k === 3 ? " Đây là khuỷu tay: từ k = 4 trở đi SSE giảm chậm hẳn." : "", five: k === 5 ? " Đây là khuỷu tay, khớp với năm cụm đã tạo." : "", uniform: " Đường cong cong đều, không có khuỷu tay rõ. K-means vẫn trả về k cụm dù dữ liệu không có cụm nào." }[d];
      $("#el-say").innerHTML = `<p>${drop}${note}</p>`; chart.draw(); plot.draw();
    }
    $("#el-data").onchange = (e) => { d = e.target.value; paint(); };
    $("#el-k").oninput = (e) => { k = +e.target.value; paint(); };
    $("#el-chart").onclick = (e) => {
      const b = e.currentTarget.getBoundingClientRect(), n = Math.round(((e.clientX - b.left - 46) / (b.width - 60)) * 7) + 1;
      if (n >= 1 && n <= 8) { k = n; $("#el-k").value = n; paint(); }
    };
    paint();
  })();

  /* ===== Trò chơi 3: dữ liệu mới mỗi màn ===== */
  (function () {
    const KS = [3, 4, 5];
    function make(k) {
      for (;;) {
        const c = [];
        for (let t = 0; t < 400 && c.length < k; t++) {
          const q = { x: rand(15, 85), y: rand(14, 58) };
          if (c.every((o) => C.dist(o, q) > (k === 5 ? 27 : 31))) c.push(q);
        }
        if (c.length < k) continue;
        const r = C.rng(seed()), pts = [];
        c.forEach((q) => { let n = rand(16, 34); const s = 3.5 + Math.random() * 3.5; while (n > 0) { const p = { x: q.x + C.gauss(r) * s, y: q.y + C.gauss(r) * s }; if (p.x > 2 && p.x < 98 && p.y > 2 && p.y < 70) { pts.push(p); n--; } } });
        return { k, pts, best: C.bestKmeans(pts, k, 40, seed()) };
      }
    }
    let L, lv = 0, cs = [], shown = false, got = [];
    const plot = new Plot($("#g3-cv"), (p) => {
      if (!L) return;
      const lab = cs.length ? C.assign(L.pts, cs) : null;
      if (shown) p.regions(cs);
      L.pts.forEach((q, i) => p.dot(q, shown ? COLORS[lab[i]] : NEUTRAL));
      if (shown) L.best.cents.forEach((c) => { p.ring(c, 2.6, "#16233f"); p.cross(c, "#16233f"); });
      cs.forEach((c, i) => p.centroid(c, COLORS[i], i + 1));
    });
    const say = (t, c) => { $("#g3-say").className = "say " + (c || ""); $("#g3-say").innerHTML = `<p>${t}</p>`; };
    const go = $("#g3-go"), cl = $("#g3-clear");
    function paint() {
      go.disabled = !shown && cs.length < L.k; cl.hidden = shown; plot.draw();
      if (!shown) say(`Màn ${lv + 1}/3. Đặt ${L.k} tâm, đã đặt ${cs.length}.`);
    }
    function load(i) { lv = i; if (i === 0) got = []; L = make(KS[i]); cs = []; shown = false; go.textContent = "Chấm điểm"; paint(); }
    go.onclick = () => {
      if (shown) return load(lv < 2 ? lv + 1 : 0);
      const mine = C.sse(L.pts, C.assign(L.pts, cs), cs), pc = Math.min(100, (L.best.sse / mine) * 100);
      got.push(pc); shown = true; paint();
      let t = `Đạt ${vn(pc)}%. SSE của bạn ${vn(mine)}, tốt nhất ${vn(L.best.sse)}. Vòng tròn có dấu x là tâm tối ưu.`;
      if (lv === 2) { const s = got.reduce((a, b) => a + b, 0) / 30; Score.done("dattam", { score: s, ok: got.filter((v) => v >= 80).length, total: 3 }); t += ` Trung bình ba màn: ${vn(s, 1)}/10 điểm.`; }
      say(t, pc >= 80 ? "ok" : ""); go.textContent = lv < 2 ? "Màn tiếp" : "Chơi lại với dữ liệu khác";
    };
    cl.onclick = () => { cs = []; paint(); };
    dragging(plot, () => (shown ? [] : cs), (i, p) => { cs[i] = p; plot.draw(); }, (p) => { if (L && !shown && cs.length < L.k) { cs.push(p); paint(); } });
    game("dattam", () => load(0));
  })();

  /* ===== Phòng thí nghiệm DBSCAN ===== */
  (function () {
    let pts = C.DATA.moons(), eps = 5.5, mp = 4, res, at = -1, timer = 0, sel = -1, live;
    const plot = new Plot($("#db-cv"), (p) => {
      if (at < 0) p.dbscan(pts, res);
      else {
        pts.forEach((q, i) => (live[i] == null ? p.dot(q, NEUTRAL) : live[i] === -1 ? p.cross(q) : p.dot(q, COLORS[live[i] % 8], { hollow: res.type[i] === "border" })));
        const ev = res.log[at]; if (ev) { p.ring(pts[ev.i], eps, "#16233f", true); }
      }
      if (sel >= 0) { p.ring(pts[sel], eps, "#d9701a", true); res.nb[sel].forEach((j) => j !== sel && p.line(pts[sel], pts[j], "#d9701a", 1.2)); }
    });
    const kd = lineChart($("#kd-chart"), () => ({ ys: C.kDistance(pts, mp - 1), xlab: "Các điểm, xếp giảm dần", ylab: `Khoảng cách tới láng giềng thứ ${mp - 1}`, hline: eps }));
    const say = (t) => ($("#db-say").innerHTML = `<p>${t}</p>`);
    const T = { core: "điểm lõi", border: "điểm biên", noise: "nhiễu" };
    function stop() { clearInterval(timer); timer = 0; $("#db-play").textContent = "Xem cụm lan dần"; }
    function counts(show) {
      const n = (t) => res.type.filter((x) => x === t).length;
      $("#db-k").textContent = show ? res.k : "?"; $("#db-c").textContent = show ? n("core") : "?"; $("#db-b").textContent = show ? n("border") : "?"; $("#db-n").textContent = show ? n("noise") : "?";
    }
    function calc() {
      stop(); res = C.dbscan(pts, eps, mp, true); at = -1; sel = -1; counts(true);
      $("#db-eo").textContent = vn(eps, 2); $("#db-mo").textContent = mp;
      say(res.k === 0 ? "Không có điểm nào đủ đông xung quanh, tất cả thành nhiễu. Tăng ε hoặc giảm MinPts." : res.k === 1 && !res.noise ? "Tất cả nối thành một cụm. ε đang quá lớn." : `Tìm được ${res.k} cụm, ${res.noise} điểm nhiễu trong ${pts.length} điểm. Chạm vào một điểm để xem vì sao nó thuộc loại đó.`);
      plot.draw(); kd.draw();
    }
    function step() {
      sel = -1;
      if (at < 0) { live = new Array(pts.length).fill(null); counts(false); }
      if (++at >= res.log.length) { stop(); at = -1; counts(true); say(`Xong: ${res.k} cụm, ${res.noise} điểm nhiễu.`); return plot.draw(); }
      const e = res.log[at], nn = `có ${e.n} điểm trong bán kính ε`;
      if (e.t === "skip") { live[e.i] = -1; say(`Điểm này ${nn}, ít hơn MinPts = ${mp}. Tạm coi là nhiễu.`); }
      else if (e.t === "start") { live[e.i] = e.k; say(`Điểm này ${nn}, đủ MinPts = ${mp}. Mở cụm ${e.k + 1}.`); }
      else if (e.t === "expand") { e.added.forEach((j) => (live[j] = e.k)); say(`Điểm lõi, ${nn}. Kéo thêm ${e.added.length} điểm mới vào cụm ${e.k + 1}.`); }
      else say(`Điểm này chỉ ${nn}, nên là điểm biên. Cụm không lan tiếp từ đây.`);
      plot.draw();
    }
    $("#db-play").onclick = () => { if (timer) return stop(); timer = setInterval(step, 170); step(); $("#db-play").textContent = "Tạm dừng"; };
    $("#db-step").onclick = () => { stop(); step(); };
    $("#db-all").onclick = calc;
    $("#db-data").onchange = (e) => { pts = C.DATA[e.target.value](); calc(); };
    $("#db-e").oninput = (e) => { eps = +e.target.value; calc(); };
    $("#db-m").oninput = (e) => { mp = +e.target.value; calc(); };
    $("#db-cv").onclick = (e) => {
      const q = plot.pos(e), i = C.nearest(q, pts);
      stop(); if (at >= 0) { at = -1; counts(true); }
      sel = C.dist(q, pts[i]) < 6 ? i : -1;
      if (sel >= 0) {
        const n = res.nb[i].length;
        say(`Có ${n} điểm trong bán kính ε, tính cả chính nó. MinPts = ${mp}, vậy đây là ${T[res.type[i]]}${res.type[i] === "border" ? ", vì trong vùng ε của nó có một điểm lõi" : res.type[i] === "noise" ? ", vì trong vùng ε của nó không có điểm lõi nào" : ""}.`);
      }
      plot.draw();
    };
    calc();
  })();

  /* ===== Trò chơi 4 ===== */
  (function () {
    const L = "Điểm lõi", B = "Điểm biên", N = "Nhiễu", map = { core: L, border: B, noise: N };
    let cur, sel = -1, open = false;
    const plot = new Plot($("#g4-cv"), (p) => {
      if (!cur) return;
      if (open) p.dbscan(cur.pts, cur.res); else cur.pts.forEach((q) => p.dot(q, NEUTRAL));
      if (sel >= 0 && sel !== cur.i) p.ring(cur.pts[sel], cur.eps, "#4a5875", false, [6, 4]);
      p.ring(cur.pts[cur.i], cur.eps, COLORS[1], true);
      if (!open) p.dot(cur.pts[cur.i], COLORS[1], { r: p.r * 1.35 });
    });
    /* Sinh đề: bỏ các cấu hình có khoảng cách quá sát ε để nhìn bằng mắt là phân định được */
    function make(want, mp, r) {
      for (let tr = 0; tr < 4000; tr++) {
        const pts = [], eps = 13, cs = [0, 1, 2].map(() => ({ x: 18 + r() * 64, y: 16 + r() * 40 }));
        for (let i = 0; i < 400 && pts.length < 17; i++) {
          const c = cs[pts.length % 3], q = pts.length > 13 ? { x: 6 + r() * 88, y: 6 + r() * 60 } : { x: c.x + C.gauss(r) * 8, y: c.y + C.gauss(r) * 8 };
          if (q.x > 5 && q.x < 95 && q.y > 5 && q.y < 67 && pts.every((p) => C.dist(p, q) > 4.2)) pts.push(q);
        }
        const res = C.dbscan(pts, eps, mp);
        const i = res.type.findIndex((t, j) => t === want && pts[j].x > 14 && pts[j].x < 86 && pts[j].y > 14 && pts[j].y < 58 && (want !== "noise" || res.nb[j].length > 1));
        if (i < 0) continue;
        const clear = [i, ...res.nb[i]].every((a) => pts.every((p) => Math.abs(C.dist(pts[a], p) - eps) > 0.9));
        if (clear) return { pts, res, i, eps, mp };
      }
    }
    const r = C.rng(seed());
    function build() {
      return shuffle(["core", "border", "noise", "core", "border", "noise", "border", "noise"]).map((w, j) => {
        const mp = j < 4 ? 4 : 5, m = make(w, mp, r); if (!m) return null;
        const n = m.res.nb[m.i].length, base = `Vùng ε có ${n} điểm, MinPts = ${mp}.`;
        return { ...m, id: "loai-" + w, q: "Điểm màu cam thuộc loại nào?", a: map[w], why: w === "core" ? `${base} Đủ số điểm nên là điểm lõi.` : w === "border" ? `${base} Không đủ, nhưng một điểm lân cận là điểm lõi.` : `${base} Không đủ, và không có điểm lõi nào ở gần.` };
      }).filter(Boolean);
    }
    deck($("#g-loibien"), "loibien", "Mỗi lượt có 8 hình, sinh mới ngẫu nhiên.", build, [L, B, N], {
      show(it) { cur = it; sel = -1; open = false; $("#g4-par").textContent = `MinPts = ${it.mp}, tính cả điểm đang xét`; plot.draw(); },
      pick() { open = true; plot.draw(); },
      idle() { cur = null; $("#g4-par").textContent = ""; plot.draw(); },
    });
    $("#g4-cv").onclick = (e) => { if (!cur) return; const q = plot.pos(e), i = C.nearest(q, cur.pts); sel = C.dist(q, cur.pts[i]) < 6 ? i : -1; plot.draw(); };
  })();

  /* ===== Trò chơi 5: dữ liệu và tỉ lệ đổi mỗi lượt nên không có ε dùng chung ===== */
  (function () {
    const T = {
      moons: "Tách đúng hai vầng trăng.", rings: "Tách vòng ngoài khỏi cụm ở giữa.", noisy: "Giữ hai cụm và đưa các điểm xa về nhiễu.",
      blobs: "Tách đúng ba cụm tròn.", five: "Tách đúng năm cụm.",
    };
    const K = { moons: 2, rings: 2, noisy: 2, blobs: 3, five: 5 };
    const solved = (pts, e, m) => C.ari(C.dbscan(pts, e, m).labels, pts.map((p) => p.t)) >= 0.95;
    function make(d) {
      for (;;) {
        const pts = vary(C.DATA[d](seed()), 0.7, 1.12);
        for (let e = 2; e <= 16; e += 0.5) if (solved(pts, e, 4)) return { d, pts };
      }
    }
    let L, lv = 0, tries = 5, pass = false, res, total = 0, won = 0, plan = [];
    const E = $("#g5-e"), M = $("#g5-m"), go = $("#g5-go");
    const plot = new Plot($("#g5-cv"), (p) => { if (L) p.dbscan(L.pts, res); });
    const say = (t, c) => { $("#g5-say").className = "say " + (c || ""); $("#g5-say").innerHTML = `<p>${t}</p>`; };
    /* Hình chỉ đổi khi chốt, để sinh viên phải suy luận thay vì kéo thanh trượt cầu may */
    function nums() { $("#g5-eo").textContent = vn(+E.value, 2); $("#g5-mo").textContent = M.value; $("#g5-t").textContent = tries; }
    function calc() { res = C.dbscan(L.pts, +E.value, +M.value); $("#g5-k").textContent = res.k; $("#g5-n").textContent = res.noise; nums(); plot.draw(); }
    function load(i) {
      if (i === 0) { plan = shuffle(["moons", "rings", pickOne(["noisy", "blobs", "five"])]); total = won = 0; }
      lv = i; tries = 5; pass = false; L = make(plan[i]); E.value = 1.5; M.value = 2; E.disabled = M.disabled = false; go.textContent = "Chốt tham số"; calc();
      say(`Màn ${i + 1}/3. ${T[L.d]} Hình đang vẽ với ε = 1,5, MinPts = 2 và chỉ đổi khi bạn chốt. Có 5 lượt, qua ở lượt đầu được trọn điểm.`);
    }
    E.oninput = M.oninput = nums;
    go.onclick = () => {
      if (pass || tries === 0) return load(lv < 2 ? lv + 1 : 0);
      tries--; calc(); pass = solved(L.pts, +E.value, +M.value);
      if (pass) { total += (tries + 6) / 10; won++; }
      const over = pass || tries === 0, k = K[L.d];
      let t = pass ? `Qua màn, còn ${tries} lượt.` : res.k === 0 ? "Tất cả thành nhiễu. ε quá nhỏ hoặc MinPts quá lớn." : res.k < k ? `Chỉ còn ${res.k} cụm, cần ${k}. ε có thể quá lớn.` : res.k > k ? `Vỡ thành ${res.k} cụm, cần ${k}. Thử tăng ε để nối các mảnh lại.` : "Đúng số cụm nhưng còn điểm xếp sai chỗ. Chỉnh thêm một chút.";
      if (over && !pass) t += " Hết lượt.";
      if (over) {
        E.disabled = M.disabled = true; go.textContent = lv < 2 ? "Màn tiếp" : "Chơi lại với dữ liệu khác";
        if (lv === 2) { const s = (total / 3) * 10; Score.done("thamso", { score: s, ok: won, total: 3 }); t += ` Tổng kết ba màn: ${vn(s, 1)}/10 điểm.`; }
      }
      say(t, pass ? "ok" : over ? "no" : "");
    };
    game("thamso", () => load(0));
  })();

  /* ===== Trò chơi 6 ===== */
  (function () {
    const K = "K-means", D = "DBSCAN", BO = "Cả hai như nhau";
    /* d: dữ liệu, k, dải ε, MinPts, đáp án */
    const TYPES = {
      blobs: { k: 3, e: [7, 11], m: 4, a: BO, why: "Ba cụm tròn, tách rời, mật độ gần nhau: điều kiện thuận lợi cho cả hai." },
      five: { k: 5, e: [6, 10], m: 4, a: BO, why: "Năm cụm tròn, gọn và cách xa nhau nên cả hai đều tách đúng." },
      moons: { k: 2, e: [4.5, 7], m: 4, a: D, why: "K-means cắt mặt phẳng bằng đường thẳng nên chia đôi mỗi vầng trăng. DBSCAN lan theo hình dạng của cụm." },
      rings: { k: 2, e: [5, 9], m: 4, a: D, why: "K-means bổ đôi vòng tròn vì chỉ có ranh giới thẳng. DBSCAN đi men theo vòng ngoài và giữ riêng cụm ở giữa." },
      noisy: { k: 2, e: [6, 9], m: 4, a: D, why: "K-means buộc các điểm xa vào hai cụm và làm lệch tâm. DBSCAN đưa chúng về nhiễu." },
      density: { k: 3, e: [5, 6], m: 5, a: K, why: "Hai cụm dày dính làm một trong DBSCAN. Giảm ε để tách chúng thì phần lớn cụm thưa thành nhiễu. K-means tách đúng vì cả ba cụm đều gần tròn." },
    };
    const truth = (pts) => pts.map((p) => p.t);
    function make(d) {
      const T = TYPES[d];
      for (let t = 0; t < 300; t++) {
        const pts = vary(C.DATA[d](seed()), 0.9, 1.1), km = C.bestKmeans(pts, T.k, 15, seed()), ka = C.ari(km.labels, truth(pts));
        for (let e = T.e[0]; e <= T.e[1]; e += 0.5) {
          const db = C.dbscan(pts, e, T.m), da = C.ari(db.labels, truth(pts));
          const fine = T.a === BO ? ka > 0.97 && da > 0.93 : T.a === D ? da > 0.95 && da - ka > 0.12 : ka > 0.95 && db.k === 2 && da < 0.75;
          if (fine) return { id: "dd-" + d, pts, km, db, k: T.k, eps: e, mp: T.m, a: T.a, why: T.why, q: "Thuật toán nào tách dữ liệu này đúng hơn?" };
        }
      }
    }
    const plan = () => shuffle([pickOne(["blobs", "five"]), "density", ...shuffle(["moons", "rings", "noisy"]).slice(0, 2)]).map(make).filter(Boolean);
    let cur, open = false;
    const a = new Plot($("#g6-a"), (p) => { if (!cur) return; cur.pts.forEach((q, i) => p.dot(q, open ? COLORS[cur.km.labels[i]] : NEUTRAL)); if (open) cur.km.cents.forEach((c, i) => p.centroid(c, COLORS[i])); });
    const b = new Plot($("#g6-b"), (p) => { if (cur && open) p.dbscan(cur.pts, cur.db); });
    deck($("#g-dudoan"), "dudoan", "Mỗi lượt có 4 bộ dữ liệu sinh mới. Nhìn hình, đoán thuật toán nào tách tốt hơn, rồi xem kết quả thật.", plan, [K, D, BO], {
      show(x) { cur = x; open = false; $("#g6-al").textContent = "Dữ liệu"; $("#g6-bl").textContent = "Kết quả hiện sau khi trả lời"; a.draw(); b.draw(); },
      pick() { open = true; $("#g6-al").textContent = `K-means, k = ${cur.k}`; $("#g6-bl").textContent = `DBSCAN, ε = ${vn(cur.eps, cur.eps % 1 ? 1 : 0)}, MinPts = ${cur.mp}: ${cur.db.k} cụm, ${cur.db.noise} nhiễu`; a.draw(); b.draw(); },
      idle() { cur = null; $("#g6-al").textContent = $("#g6-bl").textContent = ""; a.draw(); b.draw(); },
    });
  })();

  /* ===== Phòng thí nghiệm đánh giá phân cụm ===== */
  const METRICS = {
    sil: { n: "Silhouette", up: true, d: 2, f: (p, l) => { const r = C.silhouette(p, l); return r && r.avg; } },
    dbi: { n: "Davies-Bouldin", up: false, d: 2, f: C.daviesBouldin },
    ch: { n: "Calinski-Harabasz", up: true, d: 0, f: C.calinskiHarabasz },
  };
  (function () {
    const cache = {}, DB = { blobs: 8.5, five: 8, moons: 5.5, uniform: 7 };
    let d = "blobs", k = 3, alg = "km", met = "sil", sel = -1, now;
    const get = () => cache[d] || (cache[d] = (() => {
      const pts = C.DATA[d](), runs = [2, 3, 4, 5, 6, 7, 8].map((n) => C.bestKmeans(pts, n, 25).labels);
      return { pts, runs, db: C.dbscan(pts, DB[d], 4), m: Object.fromEntries(Object.keys(METRICS).map((x) => [x, runs.map((l) => METRICS[x].f(pts, l))])) };
    })());
    const plot = new Plot($("#ev-cv"), (p) => {
      const c = get();
      if (alg === "km") c.pts.forEach((q, i) => p.dot(q, COLORS[now[i]])); else p.dbscan(c.pts, c.db);
      if (sel >= 0) { p.ring(c.pts[sel], 2.6, "#16233f"); }
    });
    /* Biểu đồ Silhouette: mỗi thanh ngang là một điểm, xếp theo cụm */
    const bars = new Plot($("#ev-bars"), (p) => {
      const g = p.g, s = C.silhouette(get().pts, now), L = 10, R = 10, T = 26, Bm = 26, w = p.w - L - R, h = p.h - T - Bm;
      g.font = '400 12px "Be Vietnam Pro",sans-serif'; g.fillStyle = "#4a5875"; g.textAlign = "left"; g.fillText("Silhouette của từng điểm, gom theo cụm", L, 15);
      if (!s) { g.fillText("Cần ít nhất 2 cụm.", L, T + 20); return; }
      const rows = s.each.map((e, i) => ({ e, i, c: now[i] })).filter((r) => r.e).sort((a, b) => a.c - b.c || b.e.s - a.e.s);
      const lo = Math.min(0, ...rows.map((r) => r.e.s)), X = (v) => L + (w * (v - lo)) / (1 - lo), n = rows.length + (new Set(rows.map((r) => r.c)).size - 1) * 3;
      let y = T, last = rows[0].c; const bh = h / n;
      rows.forEach((r) => {
        if (r.c !== last) { y += bh * 3; last = r.c; }
        g.fillStyle = r.i === sel ? "#16233f" : COLORS[r.c % 8]; g.fillRect(Math.min(X(0), X(r.e.s)), y, Math.max(1, Math.abs(X(r.e.s) - X(0))), Math.max(bh * 0.86, r.i === sel ? 2.5 : 0)); y += bh;
      });
      g.strokeStyle = "#16233f"; g.setLineDash([5, 4]); g.lineWidth = 1.6; g.beginPath(); g.moveTo(X(s.avg), T - 4); g.lineTo(X(s.avg), T + h); g.stroke(); g.setLineDash([]);
      g.fillStyle = "#4a5875"; g.textAlign = "center"; [0, 0.5, 1].forEach((v) => g.fillText(vn(v, v % 1 ? 1 : 0), Math.min(p.w - 12, Math.max(12, X(v))), p.h - 8));
    }, 0.6);
    const chart = lineChart($("#ev-chart"), () => ({ ys: get().m[met], xs: [2, 3, 4, 5, 6, 7, 8], xlab: "Số cụm k của K-means", ylab: METRICS[met].n + (METRICS[met].up ? ", cao là tốt" : ", thấp là tốt"), dots: true, mark: alg === "km" ? k - 2 : -1 }));
    const say = (t) => ($("#ev-say").innerHTML = `<p>${t}</p>`);
    function paint() {
      const c = get(); now = alg === "km" ? c.runs[k - 2] : c.db.labels; sel = -1;
      $("#ev-ko").textContent = k; $("#ev-k").disabled = alg !== "km";
      const v = Object.fromEntries(Object.keys(METRICS).map((x) => [x, METRICS[x].f(c.pts, now)]));
      Object.keys(METRICS).forEach((x) => ($("#ev-" + x).textContent = v[x] == null ? "–" : vn(v[x], METRICS[x].d)));
      const best = (x) => { const a = c.m[x]; return 2 + a.indexOf(METRICS[x].up ? Math.max(...a) : Math.min(...a)); };
      const bs = [best("sil"), best("dbi"), best("ch")], same = bs.every((b) => b === bs[0]);
      say(d === "moons"
        ? `Với hai vầng trăng, K-means (k = 2) có Silhouette ${vn(c.m.sil[0], 2)}, còn DBSCAN chia đúng lại chỉ có ${vn(METRICS.sil.f(c.pts, c.db.labels), 2)}. Chỉ số cao không đồng nghĩa với chia đúng khi cụm bị cong.`
        : d === "uniform" ? `Dữ liệu không có cụm. Silhouette của mọi k chỉ quanh ${vn(Math.min(...c.m.sil), 2)} đến ${vn(Math.max(...c.m.sil), 2)}, và ba chỉ số gợi ý k = ${bs.join(", ")}.`
        : same ? `Cả ba chỉ số cùng chọn k = ${bs[0]}. Kéo k sang giá trị khác để xem điểm nào có Silhouette thấp đi.` : `Silhouette chọn k = ${bs[0]}, Davies-Bouldin chọn k = ${bs[1]}, Calinski-Harabasz chọn k = ${bs[2]}.`);
      plot.draw(); bars.draw(); chart.draw();
    }
    $("#ev-data").onchange = (e) => { d = e.target.value; paint(); };
    $("#ev-alg").onchange = (e) => { alg = e.target.value; paint(); };
    $("#ev-k").oninput = (e) => { k = +e.target.value; paint(); };
    $("#ev-met").onchange = (e) => { met = e.target.value; chart.draw(); };
    $("#ev-cv").onclick = (e) => {
      const c = get(), q = plot.pos(e), i = C.nearest(q, c.pts), s = C.silhouette(c.pts, now);
      sel = C.dist(q, c.pts[i]) < 6 ? i : -1;
      if (sel >= 0) {
        const r = s && s.each[i];
        say(!r ? "Điểm này là nhiễu nên không tính Silhouette." : `a = ${vn(r.a, 1)} là khoảng cách trung bình đến các điểm cùng cụm. b = ${vn(r.b, 1)} là khoảng cách trung bình đến cụm khác gần nhất. s = (b − a) / max(a, b) = ${vn(r.s, 2)}${r.s < 0 ? ", điểm này gần cụm khác hơn cụm của nó." : r.s < 0.25 ? ", điểm này nằm gần ranh giới." : "."}`);
      }
      plot.draw(); bars.draw();
    };
    paint();
  })();

  /* ===== Trò chơi 7 ===== */
  (function () {
    const A = "Hình A", Bb = "Hình B";
    let cur, open = false;
    const show = (cv, k) => new Plot($(cv), (p) => { if (cur) cur.pts.forEach((q, i) => { const l = cur[k][i]; if (l < 0) p.cross(q); else p.dot(q, COLORS[l % 8]); }); });
    const pa = show("#g7-a", "la"), pb = show("#g7-b", "lb");
    const val = (m, l) => METRICS[m].f(cur.pts, l);
    /* Mỗi câu: cùng dữ liệu, hai cách chia khác nhau rõ rệt về chỉ số được hỏi */
    function make(met, high, trap) {
      const M = METRICS[met];
      for (;;) {
        const d = trap ? "moons" : pickOne(["blobs", "five"]), K = { blobs: 3, five: 5, moons: 2 }[d];
        const pts = vary(C.DATA[d](seed()), 0.85, 1.1), good = C.bestKmeans(pts, K, 20, seed()).labels;
        let other;
        if (trap) { const r = C.dbscan(pts, 5.5, 4); if (r.k !== 2) continue; other = r.labels; }
        else if (Math.random() < 0.4) other = C.kmeans(pts, C.initCentroids(pts, K, "random", C.rng(seed()))).labels;
        else other = C.bestKmeans(pts, K + pickOne(d === "blobs" ? [-1, 1, 2] : [-2, -1, 1, 2]), 10, seed()).labels;
        const g = M.f(pts, good), o = M.f(pts, other);
        if (g == null || o == null || Math.max(g, o) < 1.25 * Math.min(g, o)) continue;
        const swap = Math.random() < 0.5, la = swap ? other : good, lb = swap ? good : other, va = swap ? o : g, vb = swap ? g : o;
        const a = va > vb === high ? A : Bb, better = (M.up ? va > vb : va < vb) ? A : Bb;
        return { id: `cs-${met}-${high ? "cao" : "thap"}${trap ? "-bay" : ""}`, pts, la, lb, met, a, q: `Hình nào có ${M.n} ${high ? "cao" : "thấp"} hơn?`,
          why: `${M.n} của A là ${vn(va, M.d)}, của B là ${vn(vb, M.d)}. Chỉ số này càng ${M.up ? "cao" : "thấp"} càng tốt, nên xét theo nó thì ${better === A ? "A" : "B"} tốt hơn.${trap ? " Nhưng nhìn bằng mắt, cách chia theo từng vầng trăng mới đúng: chỉ số ưu ái cụm tròn." : ""}` };
      }
    }
    const plan = () => shuffle([make("sil", true), make("sil", false), make("dbi", false), make("dbi", true), make("ch", true), make("sil", true, true)]);
    deck($("#g-chiso"), "chiso", "Mỗi lượt có 6 cặp hình sinh mới. Cùng một dữ liệu, hai cách chia cụm. Hãy đọc kỹ câu hỏi: có câu hỏi chỉ số cao hơn, có câu hỏi chỉ số thấp hơn.", plan, [A, Bb], {
      show(x) { cur = x; $("#g7-pair").hidden = false; pa.draw(); pb.draw(); }, idle() { cur = null; $("#g7-pair").hidden = true; },
    });
  })();

  /* ===== Ôn tập: 11 câu rút từ ngân hàng, 3 câu tự sinh số liệu ===== */
  const GEN = (function () {
    const n2 = (v) => vn(v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : Math.abs(v * 10 - Math.round(v * 10)) < 1e-9 ? 1 : 2);
    const pt = (x, y) => `(${n2(x)}; ${n2(y)})`;
    /* Gộp đáp án đúng với các lựa chọn nhiễu khác nhau; thiếu thì trả về null để sinh lại */
    const q = (id, text, right, wrong, why) => { const o = [right, ...new Set(wrong.filter((w) => w !== right))].slice(0, 4); return o.length === 4 ? { id, q: text, a: right, o, why } : null; };
    return [
      () => {
        const x = [rand(0, 9), rand(0, 9), rand(0, 9)], y = [rand(0, 9), rand(0, 9), rand(0, 9)], sx = x[0] + x[1] + x[2], sy = y[0] + y[1] + y[2];
        if (sx % 3 || sy % 3) return null;
        const a = sx / 3, b = sy / 3;
        return q("s-tam", `Một cụm có ba điểm ${x.map((v, i) => pt(v, y[i])).join(", ")}. Tâm cụm ở đâu?`, pt(a, b), shuffle([pt(b, a), pt(a + 1, b), pt(a, b + 1), pt(sx / 2, sy / 2), pt(a - 1, b + 1)]), `Hoành độ (${x.join(" + ")})/3 = ${a}, tung độ (${y.join(" + ")})/3 = ${b}.`);
      },
      () => {
        const p = { x: rand(1, 9), y: rand(1, 9) }, c = [1, 2, 3].map(() => ({ x: rand(0, 10), y: rand(0, 10) })), d = c.map((o) => C.dist(o, p)), s = d.slice().sort((a, b) => a - b);
        if (s[1] - s[0] < 0.4 || s[0] < 0.5) return null;
        const i = d.indexOf(s[0]);
        return { id: "s-gan", q: `Ba tâm cụm: tâm 1 ${pt(c[0].x, c[0].y)}, tâm 2 ${pt(c[1].x, c[1].y)}, tâm 3 ${pt(c[2].x, c[2].y)}. Điểm ${pt(p.x, p.y)} được gán vào cụm nào?`, a: `Cụm ${i + 1}`, o: ["Cụm 1", "Cụm 2", "Cụm 3"], why: `Khoảng cách đến ba tâm lần lượt là ${d.map((v) => vn(v, 2)).join("; ")}.` };
      },
      () => {
        const v = [rand(1, 12), rand(1, 12), rand(1, 12)].sort((a, b) => a - b), s = v[0] + v[1] + v[2];
        if (s % 3 || v[0] === v[2]) return null;
        const m = s / 3, e = v.reduce((t, x) => t + (x - m) ** 2, 0), ab = v.reduce((t, x) => t + Math.abs(x - m), 0);
        return q("s-sse", `Cụm một chiều gồm các giá trị ${v.join(", ")}. SSE của cụm bằng bao nhiêu?`, n2(e), shuffle([n2(ab), n2(e / 3), n2(e + 3), n2(s), n2(e * 2)]), `Tâm là ${m}. SSE = ${v.map((x) => `(${x} − ${m})²`).join(" + ")} = ${n2(e)}.`);
      },
      () => {
        const m = rand(4, 7), n = rand(2, m + 2), c = Math.random() < 0.5, a = n >= m ? "Điểm lõi" : c ? "Điểm biên" : "Nhiễu";
        return { id: "s-loai", q: `MinPts = ${m}. Vùng ε của điểm P có ${n} điểm, tính cả P. ${c ? "Trong đó có một điểm lõi khác." : "Trong đó không có điểm lõi nào khác."} P là gì?`, a, o: ["Điểm lõi", "Điểm biên", "Nhiễu"], why: n >= m ? `${n} không nhỏ hơn MinPts = ${m} nên P là điểm lõi.` : `${n} nhỏ hơn ${m} nên P không phải điểm lõi. ${c ? "P nằm cạnh một điểm lõi nên là điểm biên." : "Không có điểm lõi ở gần nên P là nhiễu."}` };
      },
      () => {
        const a = rand(1, 9), b = rand(1, 10);
        if (a === b) return null;
        const s = (b - a) / Math.max(a, b);
        return q("s-sil", `Một điểm có a = ${a} (khoảng cách trung bình trong cụm) và b = ${b} (đến cụm khác gần nhất). Silhouette của điểm đó là bao nhiêu?`, vn(s, 2), shuffle([vn(-s, 2), vn((b - a) / Math.min(a, b), 2), vn((b - a) / (a + b), 2), vn(a / b, 2), vn(b - a, 2)]), `s = (${b} − ${a}) / max(${a}, ${b}) = ${vn(s, 2)}.`);
      },
      () => {
        const g = [rand(2, 4), rand(2, 4), rand(1, 3)], v = []; let x = rand(1, 4);
        g.forEach((n) => { for (let i = 0; i < n; i++) { v.push(x); x += 1; } x += rand(3, 7); });
        const r = C.dbscan(v.map((t) => ({ x: t, y: 0 })), 1, 3);
        return { id: "s-day", q: `Chạy DBSCAN trên dãy số ${v.join(", ")} với ε = 1, MinPts = 3 (tính cả chính nó). Có mấy cụm?`, a: `${r.k} cụm`, o: ["0 cụm", "1 cụm", "2 cụm", "3 cụm"], why: `Một nhóm cần ít nhất ba số liên tiếp để có điểm lõi. ${r.noise ? `${r.noise} số không vào cụm nào nên là nhiễu.` : "Không có nhiễu."}` };
      },
      () => {
        const k = rand(2, 4), t = [rand(700, 990)];
        for (let i = 2; i <= 6; i++) t.push(Math.round(t[i - 2] * (i <= k ? 0.3 + Math.random() * 0.12 : 0.88 + Math.random() * 0.06)));
        return { id: "s-khuyu", q: `SSE với k = 1 đến 6 lần lượt là ${t.join("; ")}. Theo phương pháp khuỷu tay, nên chọn k bằng mấy?`, a: `k = ${k}`, o: [`k = ${k}`, ...shuffle([1, 2, 3, 4, 5, 6].filter((i) => i !== k)).slice(0, 3).map((i) => `k = ${i}`)], why: `Đến k = ${k}, SSE còn giảm hơn một nửa mỗi lần thêm cụm. Từ k = ${k + 1}, SSE chỉ giảm khoảng một phần mười.` };
      },
      () => {
        const ks = shuffle([2, 3, 4, 5, 6]).slice(0, 3).sort(), w = rand(0, 2), S = ks.map((_, i) => (i === w ? 0.62 + Math.random() * 0.25 : 0.2 + Math.random() * 0.3)), D = ks.map((_, i) => (i === w ? 0.25 + Math.random() * 0.25 : 0.8 + Math.random() * 0.8));
        return { id: "s-bang", q: `Ba lần chạy K-means: ${ks.map((k, i) => `k = ${k} có Silhouette ${vn(S[i], 2)}, Davies-Bouldin ${vn(D[i], 2)}`).join("; ")}. Theo hai chỉ số này, nên chọn k nào?`, a: `k = ${ks[w]}`, o: ks.map((k) => `k = ${k}`), why: "Silhouette cao nhất và Davies-Bouldin thấp nhất cùng chỉ về một k." };
      },
      () => {
        const [u, v, h] = pickOne([[3, 4, 5], [6, 8, 10], [5, 12, 13], [4, 3, 5], [8, 6, 10]]), x = rand(0, 5), y = rand(0, 5);
        return q("s-kc", `Khoảng cách Euclid giữa hai điểm ${pt(x, y)} và ${pt(x + u, y + v)} là bao nhiêu?`, String(h), shuffle([String(u + v), String(h + 1), String(h * h), String(Math.abs(u - v)), String(h - 1)]), `√(${u}² + ${v}²) = √${h * h} = ${h}.`);
      },
      () => {
        const n = pickOne([3, 4]), x = rand(1, 6), y = rand(1, 6), a = rand(1, 3), b = rand(-1, 3), X = x + a * (n + 1), Y = y + b * (n + 1);
        if (Y < 0) return null;
        return q("s-them", `Cụm có ${n} điểm với tâm ${pt(x, y)}. Thêm điểm ${pt(X, Y)} vào cụm, tâm mới ở đâu?`, pt(x + a, y + b), shuffle([pt((x + X) / 2, (y + Y) / 2), pt(x, y), pt(x + a + 1, y + b), pt(x + a, y + b + 1)]), `Hoành độ (${n} × ${x} + ${X})/${n + 1} = ${x + a}, tung độ (${n} × ${y} + ${Y})/${n + 1} = ${y + b}.`);
      },
    ];
  })();
  const gen = (g) => { for (;;) { const r = g(); if (r) return r; } };
  const MIX = { A: 2, K: 3, D: 3, E: 3 };
  deck($("#g-ontap"), "ontap", `Mỗi lượt có 14 câu: 11 câu rút từ ${B.ontap.length} câu trong ngân hàng và 3 câu tính toán có số liệu sinh ngẫu nhiên. Lượt sau ưu tiên câu bạn chưa gặp.`,
    () => shuffle([...Object.keys(MIX).flatMap((s) => draw("ontap", B.ontap.filter((q) => q.sec === s), MIX[s])), ...shuffle(GEN).slice(0, 3).map(gen)]));
  window.KPDL_GEN = GEN.map((g) => () => gen(g)); /* dùng khi kiểm thử */
})();
