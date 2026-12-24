(function () {
  "use strict";
  const { $, $$, vn, Plot, lineChart, Score, deck, COLORS, NEUTRAL } = UI;
  const C = Cluster;
  const ACTS = [
    { id: "nhan", n: "Trò chơi 1. Có nhãn hay không có nhãn?" }, { id: "ungdung", n: "Trò chơi 2. Bài toán này cần kỹ thuật nào?" },
    { id: "tinhtay", n: "Bài tập. K-means trên giấy" }, { id: "dattam", n: "Trò chơi 3. Đặt tâm cụm bằng mắt" },
    { id: "loibien", n: "Trò chơi 4. Lõi, biên hay nhiễu?" }, { id: "thamso", n: "Trò chơi 5. Dò tham số" },
    { id: "dudoan", n: "Trò chơi 6. Dự đoán trước, chạy sau" }, { id: "ontap", n: "12 câu hỏi ôn tập" }];

  /* ===== Bảng điểm ===== */
  document.addEventListener("score", () => {
    $("#board").innerHTML = "<tr><th>Hoạt động</th><th>Điểm</th></tr>" +
      ACTS.map((a) => `<tr><td>${a.n}</td><td class="num">${Score.data[a.id] == null ? "chưa làm" : vn(Score.data[a.id], 1)}</td></tr>`).join("") +
      `<tr><th>Trung bình (chưa làm tính 0)</th><th class="num">${vn(Score.total(), 1)}/10</th></tr>`;
  });
  Score.init("kpdl-chuong-6", ACTS);
  const nameEl = $("#name");
  nameEl.value = Score.data._name || "";
  nameEl.oninput = () => { Score.data._name = nameEl.value; Score.save(); };
  $("#wipe").onclick = (e) => {
    if (e.target.dataset.sure) { Score.data = { _name: nameEl.value }; Score.save(); delete e.target.dataset.sure; e.target.textContent = "Đã xóa"; }
    else { e.target.dataset.sure = 1; e.target.textContent = "Bấm lần nữa để xóa"; }
  };

  /* ===== Trò chơi 1, 2 ===== */
  const CO = "Có giám sát", KO = "Không giám sát";
  deck($("#g-nhan"), "nhan", [
    { q: "Dự đoán sinh viên có bỏ học hay không, dựa trên hồ sơ các khóa trước đã biết ai bỏ học.", a: CO, why: "Kết quả bỏ học hay không của khóa trước chính là nhãn." },
    { q: "Chia 5.000 khách của một siêu thị thành vài nhóm theo thói quen mua, chưa biết trước có những nhóm nào.", a: KO, why: "Không có nhãn nhóm, thuật toán tự tìm." },
    { q: "Ước lượng giá phòng khách sạn ở Huế từ diện tích, vị trí và giá đã niêm yết của 800 phòng.", a: CO, why: "Giá đã niêm yết là biến đích y, đây là bài toán hồi quy." },
    { q: "Tìm các món hàng hay được mua cùng nhau trong dữ liệu hóa đơn.", a: KO, why: "Đây là khai phá luật kết hợp, dựa trên tần suất đồng xuất hiện và không cần nhãn." },
    { q: "Lọc email spam từ 10.000 email đã được đánh dấu spam hoặc không spam.", a: CO, why: "Mỗi email đã có nhãn." },
    { q: "Nén 200 biến khảo sát còn 2 biến để vẽ lên mặt phẳng.", a: KO, why: "Giảm chiều (ví dụ PCA) chỉ dùng x, không dùng y." },
    { q: "Gom 3.000 bài báo thành các nhóm có nội dung gần nhau, không cho trước tên chủ đề.", a: KO, why: "Nếu có sẵn tên chủ đề cho từng bài thì mới là phân loại có giám sát." },
    { q: "Nhận dạng chữ số viết tay từ bộ ảnh đã ghi rõ mỗi ảnh là số mấy.", a: CO, why: "Con số ghi kèm mỗi ảnh là nhãn." },
  ], [CO, KO]);
  const PC = "Phân cụm", GC = "Giảm chiều", BT = "Phát hiện bất thường", KH = "Luật kết hợp";
  deck($("#g-ungdung"), "ungdung", [
    { q: "Ngân hàng muốn cảnh báo khi một thẻ thường chi 200 nghìn đồng ở Huế đột ngột chi 90 triệu đồng ở nước ngoài.", a: BT, why: "Cần tìm quan sát lệch hẳn so với phần còn lại." },
    { q: "Công ty du lịch muốn thiết kế 4 gói tour cho 4 nhóm khách có sở thích khác nhau.", a: PC, why: "Cần chia khách thành nhóm có đặc điểm giống nhau." },
    { q: "Bảng dữ liệu có 500 cột tương quan mạnh khiến huấn luyện rất chậm.", a: GC, why: "Các cột trùng thông tin có thể nén còn ít thành phần hơn." },
    { q: "Cửa hàng tiện lợi muốn biết nên xếp món gì cạnh kệ mì gói.", a: KH, why: "Cần biết món nào hay được mua cùng mì gói." },
    { q: "Bệnh viện muốn nhóm bệnh nhân theo biểu hiện lâm sàng để cá nhân hóa điều trị.", a: PC, why: "Các bệnh nhân giống nhau được gom vào cùng một nhóm." },
    { q: "Quản trị mạng muốn phát hiện một máy trong trường bỗng gửi lưu lượng gấp 100 lần bình thường.", a: BT, why: "Hoạt động khác thường trên mạng có thể là dấu hiệu tấn công." },
    { q: "Muốn vẽ dữ liệu 50 chiều lên một biểu đồ phân tán để quan sát.", a: GC, why: "Cần đưa 50 chiều về 2 chiều, ví dụ bằng PCA." },
    { q: "Tòa soạn muốn tự gom tin trong ngày thành các chủ đề, chưa có danh sách chủ đề.", a: PC, why: "Gom văn bản giống nhau khi chưa có nhãn chủ đề." },
  ], [PC, GC, BT, KH]);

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

  /* ===== Bài tính tay ===== */
  (function () {
    const el = $("#g-tinhtay"), N = "ABCDEF";
    const P = [[1, 1], [2, 1], [1, 3], [6, 5], [7, 7], [8, 6]].map(([x, y]) => ({ x, y }));
    let cents, prev, round, ok, tot;
    const f = (v) => vn(v, Number.isInteger(v) ? 0 : 2), pt = (p) => `(${f(p.x)}; ${f(p.y)})`;
    function start() { cents = [P[0], P[1]]; prev = null; round = 1; ok = 0; tot = 0; assignStep(); }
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
      Score.set("tinhtay", (ok / tot) * 10);
      el.innerHTML = `<p class="card-q">Bạn đúng ${ok}/${tot} ý, đạt ${vn((ok / tot) * 10, 1)}/10 điểm. Dù hai tâm ban đầu nằm sát nhau ở góc dưới, thuật toán vẫn tách được {A, B, C} và {D, E, F}, với tâm ${pt(cents[0])} và ${pt(cents[1])}.</p><button class="btn" type="button">Làm lại</button>`;
      $(".btn", el).onclick = start;
    }
    start();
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

  /* ===== Trò chơi 3 ===== */
  (function () {
    const mix = (seed, spec) => { const r = C.rng(seed), out = []; spec.forEach(([n, x, y, s]) => { while (n > 0) { const p = { x: x + C.gauss(r) * s, y: y + C.gauss(r) * s }; if (p.x > 2 && p.x < 98 && p.y > 2 && p.y < 70) { out.push(p); n--; } } }); return out; };
    const LV = [
      { k: 3, pts: mix(21, [[30, 25, 50, 6], [30, 50, 18, 6], [30, 78, 48, 6]]) },
      { k: 4, pts: mix(22, [[45, 24, 22, 7], [20, 24, 56, 5], [35, 62, 24, 7], [18, 80, 56, 5]]) },
      { k: 4, pts: mix(23, [[60, 30, 36, 11], [25, 62, 20, 6], [25, 66, 50, 6], [15, 88, 34, 4]]) },
    ];
    LV.forEach((l) => (l.best = C.bestKmeans(l.pts, l.k, 60)));
    let lv = 0, cs = [], shown = false, got = [];
    const plot = new Plot($("#g3-cv"), (p) => {
      const L = LV[lv], lab = cs.length ? C.assign(L.pts, cs) : null;
      if (shown) p.regions(cs);
      L.pts.forEach((q, i) => p.dot(q, shown ? COLORS[lab[i]] : NEUTRAL));
      if (shown) L.best.cents.forEach((c) => { p.ring(c, 2.6, "#16233f"); p.cross(c, "#16233f"); });
      cs.forEach((c, i) => p.centroid(c, COLORS[i], i + 1));
    });
    const say = (t, c) => { $("#g3-say").className = "say " + (c || ""); $("#g3-say").innerHTML = `<p>${t}</p>`; };
    const go = $("#g3-go"), cl = $("#g3-clear");
    function paint() {
      go.disabled = !shown && cs.length < LV[lv].k; cl.hidden = shown; plot.draw();
      if (!shown) say(`Màn ${lv + 1}/3. Đặt ${LV[lv].k} tâm, đã đặt ${cs.length}.`);
    }
    function load(i) { lv = i; cs = []; shown = false; go.textContent = "Chấm điểm"; paint(); }
    go.onclick = () => {
      if (shown) { if (lv < 2) return load(lv + 1); got = []; return load(0); }
      const L = LV[lv], mine = C.sse(L.pts, C.assign(L.pts, cs), cs), pc = Math.min(100, (L.best.sse / mine) * 100);
      got.push(pc); shown = true; paint();
      let t = `Đạt ${vn(pc)}%. SSE của bạn ${vn(mine)}, tốt nhất ${vn(L.best.sse)}. Vòng tròn có dấu x là tâm tối ưu.`;
      if (lv === 2) { const s = got.reduce((a, b) => a + b, 0) / 30; Score.set("dattam", s); t += ` Trung bình ba màn: ${vn(s, 1)}/10 điểm.`; }
      say(t, pc >= 80 ? "ok" : ""); go.textContent = lv < 2 ? "Màn tiếp" : "Chơi lại";
    };
    cl.onclick = () => load(lv);
    dragging(plot, () => (shown ? [] : cs), (i, p) => { cs[i] = p; plot.draw(); }, (p) => { if (!shown && cs.length < LV[lv].k) { cs.push(p); paint(); } });
    load(0);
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
    const r = C.rng(Math.floor(Math.random() * 1e9));
    function build() {
      return UI.shuffle(["core", "border", "noise", "core", "border", "noise", "border", "noise"]).map((w, j) => {
        const mp = j < 4 ? 4 : 5, m = make(w, mp, r); if (!m) return null;
        const n = m.res.nb[m.i].length, base = `Vùng ε có ${n} điểm, MinPts = ${mp}.`;
        return { ...m, q: "Điểm màu cam thuộc loại nào?", a: map[w], why: w === "core" ? `${base} Đủ số điểm nên là điểm lõi.` : w === "border" ? `${base} Không đủ, nhưng một điểm lân cận là điểm lõi.` : `${base} Không đủ, và không có điểm lõi nào ở gần.` };
      }).filter(Boolean);
    }
    const run = () => deck($("#g-loibien"), "loibien", build(), [L, B, N], {
      keep: true,
      show(it) { cur = it; sel = -1; open = false; $("#g4-par").textContent = `MinPts = ${it.mp}, tính cả điểm đang xét`; plot.draw(); },
      pick() { open = true; plot.draw(); },
      end() { $("#g-loibien .btn").onclick = run; },
    });
    $("#g4-cv").onclick = (e) => { const q = plot.pos(e), i = C.nearest(q, cur.pts); sel = C.dist(q, cur.pts[i]) < 6 ? i : -1; plot.draw(); };
    run();
  })();

  /* ===== Trò chơi 5 ===== */
  (function () {
    const LV = [
      { d: "moons", t: "Tách đúng hai vầng trăng." },
      { d: "rings", t: "Tách vòng ngoài khỏi cụm ở giữa." },
      { d: "noisy", t: "Giữ hai cụm và đưa cả tám điểm xa về nhiễu." },
    ];
    let lv = 0, tries = 5, pass = false, pts, res, total = 0;
    const E = $("#g5-e"), M = $("#g5-m"), go = $("#g5-go");
    const plot = new Plot($("#g5-cv"), (p) => p.dbscan(pts, res));
    const say = (t, c) => { $("#g5-say").className = "say " + (c || ""); $("#g5-say").innerHTML = `<p>${t}</p>`; };
    /* Khi còn đang dò, hình chỉ đổi lúc chốt; sinh viên phải suy luận thay vì kéo thanh trượt cầu may. */
    function nums() { $("#g5-eo").textContent = vn(+E.value, 2); $("#g5-mo").textContent = M.value; $("#g5-t").textContent = tries; }
    function calc() { res = C.dbscan(pts, +E.value, +M.value); $("#g5-k").textContent = res.k; $("#g5-n").textContent = res.noise; nums(); plot.draw(); }
    function load(i) {
      lv = i; tries = 5; pass = false; pts = C.DATA[LV[i].d](40 + i); E.value = 2; M.value = 2; E.disabled = M.disabled = false; go.textContent = "Chốt tham số"; calc();
      say(`Màn ${i + 1}/3. ${LV[i].t} Hình đang vẽ với ε = 2, MinPts = 2 và chỉ đổi khi bạn chốt. Có 5 lượt, qua ở lượt đầu được trọn điểm.`);
    }
    E.oninput = M.oninput = nums;
    go.onclick = () => {
      if (pass || tries === 0) { if (lv < 2) return load(lv + 1); total = 0; return load(0); }
      tries--; calc();
      const a = C.ari(res.labels, pts.map((p) => p.t)); pass = a >= 0.95;
      if (pass) total += (tries + 6) / 10;
      const over = pass || tries === 0;
      let t = pass ? `Qua màn, còn ${tries} lượt.` : res.k === 0 ? "Tất cả thành nhiễu. ε quá nhỏ hoặc MinPts quá lớn." : res.k === 1 ? "Chỉ còn một cụm. ε có thể quá lớn." : res.k > 2 ? `Vỡ thành ${res.k} cụm. Thử tăng ε để nối các mảnh lại.` : "Đúng hai cụm nhưng còn điểm xếp sai chỗ. Chỉnh thêm một chút.";
      if (over && !pass) t += " Hết lượt.";
      if (over) {
        E.disabled = M.disabled = true; go.textContent = lv < 2 ? "Màn tiếp" : "Chơi lại";
        if (lv === 2) { const s = (total / 3) * 10; Score.set("thamso", s); t += ` Tổng kết ba màn: ${vn(s, 1)}/10 điểm.`; }
      }
      say(t, pass ? "ok" : over ? "no" : "");
    };
    load(0);
  })();

  /* ===== Trò chơi 6 ===== */
  (function () {
    const K = "K-means", D = "DBSCAN", BO = "Cả hai như nhau";
    const mk = (d, k, eps, mp) => { const pts = C.DATA[d](); return { pts, km: C.bestKmeans(pts, k, 30), db: C.dbscan(pts, eps, mp), k, eps, mp }; };
    const it = [
      { ...mk("blobs", 3, 8.5, 4), a: BO, why: "Ba cụm tròn, tách rời, mật độ gần nhau: điều kiện thuận lợi cho cả hai." },
      { ...mk("moons", 2, 5.5, 4), a: D, why: "K-means cắt mặt phẳng bằng đường thẳng nên chia đôi mỗi vầng trăng. DBSCAN lan theo hình dạng của cụm." },
      { ...mk("density", 3, 5, 5), a: K, why: "Với ε = 5, hai cụm dày dính làm một. Giảm ε để tách chúng thì cụm thưa vỡ thành nhiễu. K-means tách đúng vì cả ba cụm đều gần tròn." },
      { ...mk("noisy", 2, 7, 4), a: D, why: "K-means buộc tám điểm xa vào hai cụm và làm lệch tâm. DBSCAN đưa cả tám điểm về nhiễu." },
    ].map((x) => ({ ...x, q: "Thuật toán nào tách dữ liệu này đúng hơn?" }));
    let cur, open = false;
    const a = new Plot($("#g6-a"), (p) => { if (!cur) return; cur.pts.forEach((q, i) => p.dot(q, open ? COLORS[cur.km.labels[i]] : NEUTRAL)); if (open) cur.km.cents.forEach((c, i) => p.centroid(c, COLORS[i])); });
    const b = new Plot($("#g6-b"), (p) => { if (cur && open) p.dbscan(cur.pts, cur.db); });
    deck($("#g-dudoan"), "dudoan", it, [K, D, BO], {
      show(x) { cur = x; open = false; $("#g6-al").textContent = "Dữ liệu"; $("#g6-bl").textContent = "Kết quả hiện sau khi trả lời"; a.draw(); b.draw(); },
      pick() { open = true; $("#g6-al").textContent = `K-means, k = ${cur.k}`; $("#g6-bl").textContent = `DBSCAN, ε = ${vn(cur.eps, cur.eps % 1 ? 1 : 0)}, MinPts = ${cur.mp}: ${cur.db.k} cụm, ${cur.db.noise} nhiễu`; a.draw(); b.draw(); },
    });
  })();

  /* ===== Ôn tập ===== */
  const q = (text, right, wrongs, why) => ({ q: text, a: right, o: [right, ...wrongs], why });
  deck($("#g-ontap"), "ontap", [
    q("Điểm phân biệt học không giám sát với học có giám sát là gì?", "Dữ liệu huấn luyện không có nhãn", ["Dữ liệu huấn luyện ít hơn", "Không cần dùng máy tính mạnh", "Không cần tiền xử lý dữ liệu"], "Thuật toán chỉ nhận x và tự tìm cấu trúc."),
    q("Tâm của một cụm trong K-means được tính thế nào?", "Trung bình cộng các điểm trong cụm", ["Điểm dữ liệu nằm giữa cụm", "Trung điểm của hai điểm xa nhau nhất", "Điểm có nhiều láng giềng nhất"], "Vì là trung bình nên tâm thường không trùng điểm dữ liệu nào."),
    q("Thứ tự đúng trong một vòng lặp K-means là gì?", "Gán nhãn, rồi cập nhật tâm", ["Cập nhật k, rồi gán nhãn", "Loại nhiễu, rồi cập nhật tâm", "Tính mật độ, rồi gán nhãn"], "k cố định trong suốt quá trình chạy và K-means không loại nhiễu."),
    q("Cụm có ba điểm (2; 1), (4; 3), (6; 8). Tâm cụm ở đâu?", "(4; 4)", ["(4; 3)", "(6; 6)", "(3; 4)"], "Hoành độ (2 + 4 + 6)/3 = 4, tung độ (1 + 3 + 8)/3 = 4."),
    q("Vì sao không chọn k có SSE nhỏ nhất?", "SSE tốt nhất luôn giảm khi tăng k", ["SSE không tính được khi k lớn", "SSE nhỏ nghĩa là cụm kém", "SSE chỉ dùng cho DBSCAN"], "Khi k bằng số điểm, SSE bằng 0 nhưng kết quả vô nghĩa. Ta tìm khuỷu tay."),
    q("Chạy K-means hai lần với cùng k, cùng dữ liệu, nhưng kết quả khác nhau. Nguyên nhân thường gặp nhất là gì?", "Tâm ban đầu khác nhau", ["Dữ liệu tự thay đổi", "Khoảng cách Euclid là số ngẫu nhiên", "SSE tăng sau mỗi vòng lặp"], "Mỗi bộ tâm ban đầu có thể dẫn đến một nghiệm cục bộ khác."),
    q("DBSCAN cần khai báo những gì?", "ε và MinPts", ["Số cụm k", "k và ε", "Tọa độ các tâm ban đầu"], "Số cụm là kết quả, không phải đầu vào."),
    q("MinPts = 5. Vùng ε của điểm P có 3 điểm tính cả P, trong đó một điểm là điểm lõi. P là gì?", "Điểm biên", ["Điểm lõi", "Nhiễu", "Tâm cụm"], "P không đủ 5 điểm nhưng nằm trong vùng ε của một điểm lõi."),
    q("Trong scikit-learn, DBSCAN gán nhãn nào cho điểm nhiễu?", "−1", ["0", "1", "None"], "Nhãn từ 0 trở lên là số thứ tự cụm."),
    q("Giữ nguyên MinPts và tăng ε thật lớn, DBSCAN sẽ cho kết quả gì?", "Các cụm nhập lại thành một", ["Mọi điểm thành nhiễu", "Mỗi điểm thành một cụm", "Kết quả không đổi"], "Khi ε đủ lớn, mọi điểm đều nối được với nhau."),
    q("Dữ liệu GPS có các tuyến đường uốn lượn và nhiều điểm lạc. Nên thử thuật toán nào trước?", "DBSCAN", ["K-means với k = 2", "Hồi quy tuyến tính", "KNN"], "Cụm dài, cong và có nhiễu là trường hợp hợp với phương pháp dựa trên mật độ."),
    q("Phân cụm khách hàng theo tuổi và thu nhập (đồng). Việc nên làm trước là gì?", "Chuẩn hóa hai biến về cùng thang đo", ["Xóa biến tuổi", "Đặt k bằng số khách hàng", "Gán nhãn cho từng khách"], "Thu nhập có giá trị lớn gấp hàng triệu lần tuổi nên sẽ quyết định toàn bộ khoảng cách."),
  ]);
})();
