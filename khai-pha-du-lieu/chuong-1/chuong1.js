(function () {
  "use strict";
  const { $, $$, vn, Plot, axes, lineChart, Score, game, deck, chapter, draw, shuffle, COLORS, part } = UI;
  const C = Cluster, B = window.KPDL[1];
  const INK = "#16233f";
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pickOne = (a) => a[rand(0, a.length - 1)];
  const say = (id, t, c) => { const e = $(id); e.className = "say " + (c || ""); e.innerHTML = `<p>${t}</p>`; };
  chapter(1);

  const each = (act, list, keys, n) => () => shuffle(keys.flatMap((k) => draw(act, list.filter((q) => q.a === k), n)));
  deck($("#g-loai"), "loai", `Mỗi lượt có 8 việc, rút ngẫu nhiên từ ${B.loai.length} việc.`, each("loai", B.loai, [B.DM, B.TC], 4), [B.DM, B.TC]);
  deck($("#g-tpe"), "tpe", `Mỗi lượt có 9 câu, rút ngẫu nhiên từ ${B.tpe.length} câu về 9 hệ thống.`, each("tpe", B.tpe, [B.T, B.P, B.E], 3), [B.T, B.P, B.E]);
  deck($("#g-buoc"), "buoc", `Mỗi lượt có 8 tình huống, rút ngẫu nhiên từ ${B.buoc.length} tình huống. Cho biết việc đó thuộc bước nào.`, () => draw("buoc", B.buoc, 8), B.B);
  deck($("#g-kieu"), "kieu", `Mỗi lượt có 9 tình huống, rút ngẫu nhiên từ ${B.kieu.length} tình huống.`, each("kieu", B.kieu, [B.S, B.U, B.R], 3), [B.S, B.U, B.R]);

  /* ===== Hình đầu trang: càng nhiều dữ liệu, quy luật hiện ra càng rõ ===== */
  part(function () {
    const f = (x) => 36 - 17 * Math.sin((x - 8) / 13.4), r = C.rng(12);
    let pts;
    const fit = (x) => { let a = 0, b = 0; pts.forEach((q) => { const w = Math.exp(-(((q.x - x) / 6) ** 2) / 2); a += w * q.y; b += w; }); return b > 1e-6 ? a / b : 36; };
    const add = (n) => { for (let i = 0; i < n; i++) { const x = 3 + r() * 94; pts.push({ x, y: Math.max(3, Math.min(69, f(x) + C.gauss(r) * 7)) }); } };
    const plot = new Plot($("#hero"), (p) => {
      pts.forEach((q) => p.dot(q, "#9fb0cc", { r: p.r * 0.8 }));
      if (pts.length < 8) return;
      const g = p.g; g.beginPath(); for (let x = 2; x <= 98; x++) g[x > 2 ? "lineTo" : "moveTo"](x * p.s, fit(x) * p.s);
      g.strokeStyle = COLORS[1]; g.lineWidth = 4; g.lineJoin = "round"; g.stroke();
    });
    pts = []; add(6);
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) add(150);
    else setInterval(() => { if (document.hidden) return; if (pts.length > 200) pts = []; add(pts.length < 40 ? 2 : 4); plot.draw(); }, 260);
    plot.draw();
  });

  /* ===== 1.2 Viết luật tay hay để máy học ===== */
  part(function () {
    /* 1: rác, 0: không rác. Tin nhắn do giảng viên soạn để minh họa. */
    const HOC = [
      [1, "chúc mừng bạn đã trúng thưởng xe máy bấm link nhận ngay"], [1, "vay nhanh không thế chấp giải ngân trong ngày"], [1, "nhận quà miễn phí tại link này"], [1, "bạn trúng thưởng 100 triệu gọi ngay để nhận"],
      [1, "vay tiền online duyệt trong 5 phút"], [1, "khuyến mãi sốc giảm 90% bấm link đặt ngay"], [1, "việc nhẹ lương cao tại nhà nhắn tin nhận việc"], [1, "tài khoản của bạn bị khóa bấm link để xác minh"],
      [1, "quà tặng miễn phí cho 100 khách đầu tiên gọi ngay"], [1, "đầu tư lãi 30% mỗi tháng cam kết hoàn vốn"], [1, "thẻ tín dụng miễn phí trọn đời duyệt nhanh"], [1, "nhận ngay 500 nghìn khi mở tài khoản tại link"],
      [0, "chiều nay lớp mình họp nhóm lúc 3 giờ nhé"], [0, "thầy ơi em gửi bài tập chương 4 ạ"], [0, "mai nghỉ học do bão các bạn lưu ý"], [0, "con nhớ ăn tối rồi mới học bài nghe"],
      [0, "phòng đào tạo gửi lịch thi học kỳ này"], [0, "nhóm mình gửi link tài liệu trong nhóm lớp rồi nhé"], [0, "thư viện miễn phí in 20 trang cho sinh viên"], [0, "cuối tuần này về quê không"],
      [0, "bạn cho mình mượn vở môn cơ sở dữ liệu với"], [0, "cảm ơn cô em đã nhận được điểm"], [0, "tối nay ăn bún bò không"], [0, "mẹ chuyển tiền trọ tháng này cho con rồi"]];
    const MOI = [
      [1, "trúng thưởng điện thoại bấm link nhận quà"], [1, "vay tiền nhanh duyệt trong ngày gọi ngay"], [1, "việc nhẹ lương cao nhận tiền mỗi tháng"], [1, "miễn phí giao hàng khuyến mãi 90% đặt ngay"],
      [1, "tài khoản sẽ bị khóa xác minh ngay"], [1, "đầu tư online cam kết lãi cao"], [1, "nhận ngay quà tặng cho khách mở thẻ"], [1, "bạn được duyệt vay 100 triệu không thế chấp"],
      [0, "nhóm mình họp chiều mai nhé"], [0, "cô gửi link bài tập môn học máy trong nhóm lớp"], [0, "mai thi rồi các bạn nhớ ăn sáng"], [0, "em gửi thầy bài nhóm ạ"],
      [0, "tối nay về quê không con"], [0, "thư viện nghỉ cuối tuần này"], [0, "cho mình mượn tài liệu chương 5 với"], [0, "phòng đào tạo gửi điểm học kỳ rồi nhé"]];
    const DOI = [
      [1, "tr.úng th.ưởng 1oo triệu b.ấm l!nk"], [1, "v@y ti.ền nh@nh d.uyệt 5 phút"], [1, "qu@ t.ặng m!ễn ph! b.ấm l!nk"], [1, "l@i 3o% m.ỗi th@ng đ@u tư ngay"],
      [1, "v@y kh0ng th.ế ch@p d.uyệt ngay"], [1, "tr.úng th.ưởng xe m@y b.ấm l!nk"], [1, "khuy.ến m@i m!ễn ph! 9o%"], [1, "v!ệc nh.ẹ l@i cao m.ỗi th@ng"]];
    const DOITHI = [
      [1, "v@y ti.ền d.uyệt 1oo triệu"], [1, "tr.úng th.ưởng qu@ t.ặng b.ấm l!nk"], [1, "đ@u tư l@i 9o% m.ỗi th@ng"], [1, "m!ễn ph! khuy.ến m@i b.ấm l!nk"],
      [1, "v@y nh@nh kh0ng th.ế ch@p"], [1, "v!ệc nh.ẹ ti.ền m.ỗi th@ng"], ...MOI.filter((m) => !m[0]).slice(0, 6)];
    const KW = ["trúng thưởng", "miễn phí", "vay", "link", "khuyến mãi", "gọi ngay", "quà", "tiền", "nhận", "gửi"];
    const on = new Set(); let more = false;
    const rule = (t) => ([...on].some((k) => ` ${t} `.includes(` ${k} `)) ? 1 : 0);
    function learn(set) {
      const n = [0, 0], w = [{}, {}], tot = [0, 0], voc = new Set();
      set.forEach(([y, t]) => { n[y]++; t.split(" ").forEach((x) => { w[y][x] = (w[y][x] || 0) + 1; tot[y]++; voc.add(x); }); });
      const f = (t) => t.split(" ").reduce((s, x) => (voc.has(x) ? s + Math.log(((w[1][x] || 0) + 1) / (tot[1] + voc.size)) - Math.log(((w[0][x] || 0) + 1) / (tot[0] + voc.size)) : s), Math.log(n[1] / n[0]));
      const top = [...voc].map((x) => [x, Math.log(((w[1][x] || 0) + 1) / (tot[1] + voc.size)) - Math.log(((w[0][x] || 0) + 1) / (tot[0] + voc.size))]).sort((a, b) => b[1] - a[1]).slice(0, 6).map((x) => x[0]);
      return { pick: (t) => (f(t) > 0 ? 1 : 0), top };
    }
    const acc = (set, f) => set.filter(([y, t]) => f(t) === y).length + "/" + set.length;
    const kws = $("#sp-kw");
    kws.innerHTML = KW.map((k) => `<button class="btn" type="button" aria-pressed="false">${k}</button>`).join("");
    $$(".btn", kws).forEach((b, i) => (b.onclick = () => { const k = KW[i]; on.has(k) ? on.delete(k) : on.add(k); b.setAttribute("aria-pressed", on.has(k)); paint(); }));
    function paint() {
      const m = learn(more ? HOC.concat(DOI) : HOC), rows = [["24 tin dùng để học", HOC], ["16 tin mới, viết kiểu cũ", MOI], ["12 tin sau khi kẻ gửi đổi cách viết", DOITHI]];
      $("#sp-tb").innerHTML = "<tr><th>Số tin đoán đúng</th><th>Luật của bạn</th><th>Máy học</th></tr>" + rows.map(([n, s]) => `<tr><td>${n}</td><td class="num">${on.size ? acc(s, rule) : "–"}</td><td class="num">${acc(s, m.pick)}</td></tr>`).join("");
      const bad = HOC.find(([y, t]) => on.size && rule(t) !== y);
      say("#sp-say", (!on.size ? "Chọn vài từ khóa. Tin nào chứa một trong các từ đó sẽ bị coi là tin rác." : bad ? `Luật của bạn còn sai, ví dụ tin "${bad[1]}" ${bad[0] ? "là tin rác mà bị bỏ lọt" : "là tin thường mà bị chặn nhầm"}.` : "Luật của bạn đúng hết trên 24 tin đã thấy. Nhìn tiếp hai dòng dưới.") + ` Những từ máy tự học được là dấu hiệu tin rác: ${m.top.map((x) => `"${x}"`).join(", ")}.`);
    }
    $("#sp-more").onclick = (e) => { more = !more; e.currentTarget.setAttribute("aria-pressed", more); paint(); };
    paint();
  });

  /* ===== 1.5 Học củng cố: tác tử tìm đường (Q-learning) ===== */
  part(function () {
    const NX = 7, NY = 5, WALL = new Set(["2,1", "2,2", "2,3", "4,0", "4,1", "4,3"]), PIT = "5,3", GOAL = "6,2", START = [0, 2], DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const W = 100 / NX, H = 72 / NY, key = (x, y) => x + "," + y, mid = (x, y) => ({ x: (x + 0.5) * W, y: (y + 0.5) * H });
    let Q, hist, me, trail, busy = 0;
    const row = (x, y) => Q[key(x, y)] || (Q[key(x, y)] = [0, 0, 0, 0]);
    const best = (q) => { const m = Math.max(...q), a = [0, 1, 2, 3].filter((i) => q[i] === m); return pickOne(a); };
    function step(s, a) {
      const x = s[0] + DIR[a][0], y = s[1] + DIR[a][1], k = key(x, y);
      if (x < 0 || y < 0 || x >= NX || y >= NY || WALL.has(k)) return { s, r: -1, end: false };
      return { s: [x, y], r: k === GOAL ? 20 : k === PIT ? -20 : -1, end: k === GOAL || k === PIT };
    }
    function episode(eps, learn, max) {
      let s = START, path = [s], sum = 0, n = 0, won = false;
      for (; n < (max || 100);) {
        const q = row(...s), a = Math.random() < eps ? rand(0, 3) : best(q), o = step(s, a); n++; sum += o.r;
        if (learn) q[a] += 0.5 * (o.r + (o.end ? 0 : 0.95 * Math.max(...row(...o.s))) - q[a]);
        s = o.s; path.push(s); if (o.end) { won = key(...s) === GOAL; break; }
      }
      return { path, sum, n, won };
    }
    const plot = new Plot($("#rl-cv"), (p) => {
      const g = p.g;
      for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) {
        const k = key(x, y), q = Q[k], v = q ? Math.max(...q) : 0, wall = WALL.has(k);
        g.fillStyle = wall ? "#5a6b8c" : k === GOAL ? "#bfe5d5" : k === PIT ? "#f3c5bd" : q && q.some((z) => z) ? (v > 0 ? `rgba(23,138,102,${Math.min(0.5, v / 30)})` : `rgba(217,112,26,${Math.min(0.32, -v / 24)})`) : "#fff";
        g.fillRect(x * W * p.s + 1, y * H * p.s + 1, W * p.s - 2, H * p.s - 2);
        const c = mid(x, y);
        if (k === GOAL) p.text("Đích +20", c, { bold: true, color: INK, size: p.r * 2.1 }); else if (k === PIT) p.text("Hố −20", c, { bold: true, color: INK, size: p.r * 2.1 });
        else if (!wall && q && q.some((z) => z)) { const a = q.indexOf(Math.max(...q)), d = DIR[a], e = { x: c.x + d[0] * 3.4, y: c.y + d[1] * 3.4 }; p.line({ x: c.x - d[0] * 3, y: c.y - d[1] * 3 }, e, INK, 2); p.line(e, { x: e.x - d[0] * 2 + d[1] * 1.6, y: e.y - d[1] * 2 + d[0] * 1.6 }, INK, 2); p.line(e, { x: e.x - d[0] * 2 - d[1] * 1.6, y: e.y - d[1] * 2 - d[0] * 1.6 }, INK, 2); }
      }
      if (trail) for (let i = 1; i < trail.length; i++) p.line(mid(...trail[i - 1]), mid(...trail[i]), COLORS[0], 2.4);
      p.dot(mid(...me), COLORS[0], { r: p.r * 2.2 });
    });
    let ys = [], xs = [];
    const chart = lineChart($("#rl-ch"), () => ({ ys, xs, xlab: "Số lượt học", ylab: "Số bước mỗi lượt" }));
    function paint(t) {
      const n = hist.length, last = hist.slice(-20), w = last.filter((h) => h.won).length;
      $("#rl-n").textContent = n; $("#rl-w").textContent = n ? `${w}/${last.length}` : "–";
      const k = Math.max(1, Math.ceil(n / 40));
      ys = []; xs = []; for (let i = 0; i < n; i += k) { const b = hist.slice(i, i + k); ys.push(b.reduce((s, h) => s + h.n, 0) / b.length); xs.push(i + 1); }
      chart.draw();
      say("#rl-say", t || "Tác tử chưa biết gì về bản đồ. Mỗi bước tốn 1 điểm, tới đích được 20, rơi hố mất 20."); plot.draw();
    }
    function reset() { busy++; Q = {}; hist = []; me = START; trail = null; paint(); }
    $("#rl-one").onclick = () => {
      const e = episode(+$("#rl-e").value, true), id = ++busy; hist.push(e); let i = 0;
      const tick = () => { if (id !== busy) return; me = e.path[i]; trail = e.path.slice(Math.max(0, i - 12), i + 1); if (++i < e.path.length) { plot.draw(); setTimeout(tick, e.path.length > 40 ? 35 : 90); } else paint(`Lượt ${hist.length}: ${e.won ? "tới đích" : e.n >= 100 ? "hết 100 bước mà chưa tới" : "rơi hố"} sau ${e.n} bước, tổng điểm ${vn(e.sum)}.`); };
      tick();
    };
    $("#rl-many").onclick = () => { busy++; for (let i = 0; i < 50; i++) hist.push(episode(+$("#rl-e").value, true)); me = START; trail = null; const w = hist.slice(-20).filter((h) => h.won).length; paint(`Đã học ${hist.length} lượt. Trong 20 lượt gần nhất có ${w} lượt tới đích. Mũi tên là hành động đang được đánh giá cao nhất ở mỗi ô.`); };
    $("#rl-test").onclick = () => { busy++; const e = episode(0, false, 40); trail = e.path; me = e.path[e.path.length - 1]; paint(e.won ? `Đi theo mũi tên, không thử nữa: tới đích sau ${e.n} bước. Đường ngắn nhất có thể là 10 bước.` : "Đi theo mũi tên mà chưa tới được đích. Tác tử cần học thêm."); };
    $("#rl-reset").onclick = reset;
    $("#rl-e").oninput = (e) => { $("#rl-eo").textContent = vn(+e.target.value * 100) + "%"; }; $("#rl-eo").textContent = "20%";
    reset();
    window.KPDL_RL = { episode, reset, row };
  });

  /* ===== Trò chơi 5: ba quán bún bò ===== */
  part(function () {
    const N = 20, TEN = ["Quán đầu hẻm", "Quán gần chợ", "Quán bên sông"], el = $("#g-bunbo");
    let p, log;
    /* Chiến lược của máy: ăn thử mỗi quán 3 lần rồi theo quán có tỉ lệ ngon cao nhất, tính trung bình 1.000 lần chơi */
    function robot() {
      let s = 0;
      for (let k = 0; k < 1000; k++) { const a = p.map((v) => [0, 1, 2].reduce((t) => t + (Math.random() < v), 0)), b = a.indexOf(Math.max(...a)); s += 3 * (p[0] + p[1] + p[2]) + (N - 9) * p[b]; }
      return s / 1000;
    }
    const pt = (sum) => { const hi = Math.max(...p) * N, lo = Math.min(...p) * N; return Math.max(0, Math.min(10, ((sum - lo) / (hi - lo)) * 10)); };
    function paint() {
      const left = N - log.length;
      el.innerHTML = `<p>${left ? `Còn ${left} bữa trưa. Hôm nay ăn quán nào?` : "Hết 20 bữa."}</p>
        <div class="stalls">${TEN.map((t, i) => { const h = log.filter((x) => x.i === i), g = h.filter((x) => x.ok).length; return `<div><button class="btn" type="button" ${left ? "" : "disabled"}>${t}</button><p class="num">${h.length ? `${g}/${h.length} bữa ngon` : "chưa ăn"}</p><p class="dots" aria-hidden="true">${h.map((x) => `<i class="${x.ok ? "r" : "w"}"></i>`).join("")}</p></div>`; }).join("")}</div>
        <div class="say" aria-live="polite"></div>${left ? "" : '<button class="btn main again" type="button">Chơi lại với ba quán khác</button>'}`;
      const s = $(".say", el), z = log[log.length - 1];
      if (left) { s.innerHTML = `<p>${z ? `${TEN[z.i]}: ${z.ok ? "ngon" : "dở"}.` : "Mỗi quán có một tỉ lệ nấu ngon riêng mà bạn không biết. Chỉ có cách ăn thử."}</p>`; $$(".stalls .btn", el).forEach((b, i) => (b.onclick = () => { log.push({ i, ok: Math.random() < p[i] }); paint(); })); }
      else {
        const sum = log.reduce((t, x) => t + p[x.i], 0), sc = pt(sum), top = p.indexOf(Math.max(...p)), hit = log.filter((x) => x.i === top).length;
        s.className = "say " + (sc >= 7 ? "ok" : ""); s.innerHTML = `<p>Tỉ lệ ngon thật: ${TEN.map((t, i) => `${t.toLowerCase()} ${vn(p[i] * 100)}%`).join(", ")}. Bạn chọn quán ngon nhất ${hit}/20 bữa, đạt ${vn(sc, 1)}/10 điểm.</p><p>Máy ăn thử mỗi quán 3 bữa rồi theo quán tốt nhất, trung bình đạt ${vn(pt(robot()), 1)}/10 điểm. Điểm tính theo tỉ lệ ngon thật của quán bạn chọn, nên ít phụ thuộc may rủi.</p>`;
        $(".again", el).onclick = start; Score.done("bunbo", { score: sc, ok: hit, total: N });
      }
    }
    function start() { const a = rand(70, 88) / 100, b = a - rand(15, 28) / 100, c = b - rand(8, 20) / 100; p = shuffle([a, b, c]); log = []; paint(); }
    game("bunbo", start);
  });

  /* ===== Ôn tập ===== */
  const q = (id, text, a, wrong, why) => { const o = [a, ...new Set(wrong.filter((w) => w !== a))].slice(0, 4); return o.length < 4 ? null : { id, q: text, a, o, why }; };
  const GEN = [
    () => { const n = pickOne([40, 50, 80, 120, 200, 250]), k = rand(Math.ceil(n * 0.55), n - 3), v = (k / n) * 100; if (v % 1) return null; return q("t-dung", `Bộ lọc thư rác đoán đúng ${k} trong ${n} thư kiểm tra. Phép đo P (tỉ lệ đúng) bằng bao nhiêu?`, `${vn(v)}%`, shuffle([100 - v, k, v + 4, v - 5, v - 9].filter((w) => w > 0 && w <= 100).map((w) => `${vn(w)}%`)), `${k}/${n} = ${vn(v)}%.`); },
    () => { const n = rand(3, 40) * 100, t = pickOne([10, 20, 25, 30]), a = (n * t) / 100; return q("t-chia", `Bộ dữ liệu có ${vn(n)} mẫu, dành ${t}% làm tập kiểm tra. Tập huấn luyện còn bao nhiêu mẫu?`, vn(n - a), shuffle([vn(a), vn(n), vn(n - a / 2), vn(n - t)]), `Tập kiểm tra ${vn(a)} mẫu, còn lại ${vn(n - a)} mẫu để huấn luyện.`); },
    () => { const c = rand(6, 30), n = rand(2, 90) * 100, bo = rand(1, 3); return q("t-cot", `Bảng có ${vn(n)} dòng và ${c} cột, trong đó một cột là nhãn và ${bo} cột mã định danh bị bỏ đi. Mô hình dùng bao nhiêu đặc trưng?`, String(c - 1 - bo), shuffle([String(c), String(c - 1), String(c - bo), String(c + 1)]), `${c} − 1 cột nhãn − ${bo} cột định danh = ${c - 1 - bo}.`); },
    () => { const a = rand(60, 75), up = Math.random() < 0.5, d = rand(6, 12), y = up ? [a, a + d, a + 2 * d - 2] : [a, a + pickOne([-1, 0, 1]), a - rand(0, 1)]; return { id: "t-hoc", q: `Sau khi học 1.000, 5.000 và 20.000 mẫu, chương trình đoán đúng lần lượt ${y[0]}%, ${y[1]}% và ${y[2]}% trên cùng tập kiểm tra. Theo định nghĩa của Mitchell, chương trình có đang học không?`, a: up ? "Có, P tăng theo E" : "Không, P gần như không đổi", o: ["Có, P tăng theo E", "Không, P gần như không đổi", "Không xác định được T"], why: up ? "Hiệu năng P tăng khi kinh nghiệm E tăng." : "Thêm kinh nghiệm E mà hiệu năng P không cải thiện." }; },
    () => { const n = pickOne([50, 80, 100, 200, 400]), a = rand(Math.ceil(n * 0.3), Math.floor(n * 0.6)), b = rand(Math.ceil(a * 0.3), a - 2), v = (b / n) * 100; if (v % 1) return null; return q("t-mua", `Trong ${n} hóa đơn có ${a} hóa đơn mua sữa, ${b} hóa đơn mua cả sữa và bánh mì. Tỉ lệ hóa đơn mua cả hai là bao nhiêu?`, `${vn(v)}%`, shuffle([`${vn((a / n) * 100, (a / n) * 100 % 1 ? 1 : 0)}%`, `${vn((b / a) * 100)}%`, `${b > 100 ? vn(v + 11) : b}%`, `${vn(((a - b) / n) * 100, ((a - b) / n) * 100 % 1 ? 1 : 0)}%`, `${vn(v + 7)}%`]), `${b}/${n} = ${vn(v)}%. Đại lượng này gọi là độ hỗ trợ (support) của cặp hàng.`); },
  ];
  const gen = (g) => { for (;;) { const r = g(); if (r) return r; } };
  deck($("#g-ontap"), "ontap", `Mỗi lượt có 15 câu: 12 câu rút từ ${B.ontap.length} câu trong ngân hàng và 3 câu có số liệu sinh ngẫu nhiên. Lượt sau ưu tiên câu bạn chưa gặp.`,
    () => shuffle([..."AKNUPD".split("").flatMap((s) => draw("ontap", B.ontap.filter((x) => x.sec === s), 2)), ...shuffle(GEN).slice(0, 3).map(gen)]));
  window.KPDL_GEN = GEN.map((g) => () => gen(g)); /* dùng khi kiểm thử */
})();
