/* Phần dùng chung cho mọi chương: vẽ dữ liệu, lưu điểm, thẻ câu hỏi. */
(function () {
  "use strict";
  const COLORS = ["#2563c9", "#d9701a", "#178a66", "#b23a8e", "#7a6200", "#5b4bc4", "#0c8599", "#c2255c"];
  const NEUTRAL = "#64728f";
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => [...(el || document).querySelectorAll(s)];
  const vn = (x, d) => Number(x).toLocaleString("vi-VN", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }).replace("-", "−");

  /* Thiếu tệp (trình chặn quảng cáo, mạng chập chờn) hoặc mã lỗi thì báo cho người xem, không để khung trống.
     Bỏ qua lỗi của tiện ích trình duyệt và cảnh báo ResizeObserver. */
  function broken() {
    if ($("#broken") || !document.body) return;
    const d = document.createElement("div"); d.id = "broken"; d.setAttribute("role", "alert");
    d.innerHTML = '<p>Trang chưa tải đủ nên một số mô phỏng không chạy. Hãy tải lại trang. Nếu vẫn vậy, tắt trình chặn quảng cáo cho trang này rồi thử lại.</p><button class="btn" type="button">Tải lại trang</button>';
    $("button", d).onclick = () => location.reload();
    document.body.append(d);
  }
  window.addEventListener("error", (e) => {
    const file = e.target && e.target.tagName === "SCRIPT" ? e.target.src : e.error ? e.filename : "";
    if (file && file.startsWith(location.origin)) broken();
  }, true);

  /* Chạy từng mô phỏng, trò chơi riêng biệt: một phần hỏng thì các phần sau vẫn chạy */
  function part(run) { try { run(); } catch (e) { console.error(e); broken(); } }

  /* ---------- Khung vẽ ---------- */
  class Plot {
    constructor(canvas, draw, ratio) {
      this.cv = canvas; this.g = canvas.getContext("2d"); this.fn = draw;
      this.ratio = ratio || Cluster.H / Cluster.W;
      new ResizeObserver(() => this.draw()).observe(canvas);
    }
    draw() {
      const w = this.cv.clientWidth;
      if (!w) return;
      const h = w * this.ratio, dpr = window.devicePixelRatio || 1;
      if (this.cv.width !== Math.round(w * dpr)) {
        this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
        this.cv.style.height = h + "px";
      }
      this.w = w; this.h = h; this.s = w / Cluster.W;
      this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.g.clearRect(0, 0, w, h);
      this.r = Math.max(3.6, Math.min(6.5, w / 105));
      this.fn(this);
    }
    pos(e) {
      const b = this.cv.getBoundingClientRect();
      return { x: ((e.clientX - b.left) / b.width) * Cluster.W, y: ((e.clientY - b.top) / b.height) * Cluster.H };
    }
    dot(p, color, o) {
      o = o || {}; const g = this.g, r = o.r || this.r;
      g.beginPath(); g.arc(p.x * this.s, p.y * this.s, r, 0, 7);
      if (o.hollow) { g.fillStyle = "#fff"; g.fill(); g.lineWidth = 2.2; g.strokeStyle = color; g.stroke(); }
      else { g.fillStyle = color; g.fill(); g.lineWidth = 1; g.strokeStyle = "#fff"; g.stroke(); }
    }
    cross(p, color) {
      const g = this.g, r = this.r * 0.85, x = p.x * this.s, y = p.y * this.s;
      g.strokeStyle = color || NEUTRAL; g.lineWidth = 2.2; g.beginPath();
      g.moveTo(x - r, y - r); g.lineTo(x + r, y + r); g.moveTo(x + r, y - r); g.lineTo(x - r, y + r); g.stroke();
    }
    centroid(p, color, label) {
      const g = this.g, r = this.r * 2.1, x = p.x * this.s, y = p.y * this.s;
      g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath();
      g.fillStyle = color; g.fill(); g.lineWidth = 3; g.strokeStyle = "#16233f"; g.stroke();
      if (label != null) {
        g.fillStyle = "#fff"; g.font = `600 ${r}px "Be Vietnam Pro",sans-serif`;
        g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, x, y + 1);
      }
    }
    /* Dấu theo lớp: 0 tròn, 1 vuông, 2 tam giác, để không chỉ dựa vào màu */
    mark(p, cls, o) {
      o = o || {}; const g = this.g, r = (o.r || this.r) * (cls ? 1.05 : 1), x = p.x * this.s, y = p.y * this.s;
      g.beginPath();
      if (cls === 1) g.rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8);
      else if (cls === 2) { g.moveTo(x, y - r * 1.2); g.lineTo(x + r * 1.15, y + r * 0.85); g.lineTo(x - r * 1.15, y + r * 0.85); g.closePath(); }
      else g.arc(x, y, r, 0, 7);
      g.fillStyle = o.color || COLORS[cls]; g.fill(); g.lineWidth = 1; g.strokeStyle = "#fff"; g.stroke();
    }
    /* Tô nền theo lớp mà hàm f trả về tại từng ô */
    paintBy(f, n) {
      n = n || 60; const m = Math.round(n * this.ratio), o = this.off || (this.off = document.createElement("canvas"));
      o.width = n; o.height = m; const g = o.getContext("2d");
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { g.fillStyle = COLORS[f({ x: ((i + 0.5) / n) * Cluster.W, y: ((j + 0.5) / m) * Cluster.H })]; g.fillRect(i, j, 1, 1); }
      this.g.save(); this.g.globalAlpha = 0.14; this.g.imageSmoothingEnabled = false; this.g.drawImage(o, 0, 0, this.w, this.h); this.g.restore();
    }
    text(t, p, o) {
      o = o || {}; const g = this.g;
      g.font = `${o.bold ? 600 : 400} ${o.size || Math.min(13, Math.max(11, this.w / 42))}px "Be Vietnam Pro",sans-serif`;
      g.fillStyle = o.color || "#4a5875"; g.textAlign = o.align || "center"; g.textBaseline = o.base || "middle"; g.fillText(t, p.x * this.s, p.y * this.s);
    }
    ring(p, rad, color, fill, dash) {
      const g = this.g;
      g.save(); g.beginPath(); g.arc(p.x * this.s, p.y * this.s, rad * this.s, 0, 7);
      if (fill) { g.globalAlpha = 0.12; g.fillStyle = color; g.fill(); g.globalAlpha = 1; }
      g.setLineDash(dash || []); g.lineWidth = 1.8; g.strokeStyle = color; g.stroke(); g.restore();
    }
    line(a, b, color, width) {
      const g = this.g; g.beginPath(); g.moveTo(a.x * this.s, a.y * this.s); g.lineTo(b.x * this.s, b.y * this.s);
      g.strokeStyle = color; g.lineWidth = width || 1; g.stroke();
    }
    /* Tô nền theo tâm gần nhất */
    regions(cents) {
      const n = 120, m = Math.round(n * this.ratio), o = this.off || (this.off = document.createElement("canvas"));
      o.width = n; o.height = m;
      const g = o.getContext("2d");
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
        const k = Cluster.nearest({ x: ((i + 0.5) / n) * Cluster.W, y: ((j + 0.5) / m) * Cluster.H }, cents);
        g.fillStyle = COLORS[k % 8]; g.fillRect(i, j, 1, 1);
      }
      this.g.save(); this.g.globalAlpha = 0.1; this.g.imageSmoothingEnabled = false;
      this.g.drawImage(o, 0, 0, this.w, this.h); this.g.restore();
    }
    dbscan(pts, r) {
      pts.forEach((p, i) => {
        const l = r.labels[i];
        if (l < 0) this.cross(p); else this.dot(p, COLORS[l % 8], { hollow: r.type[i] === "border" });
      });
    }
  }

  /* Hệ trục cho Plot: đổi giữa đơn vị dữ liệu và tọa độ khung vẽ.
     o: {x:[min,max], y:[min,max], xt, yt: các vạch, xl, yl: tên trục} */
  function axes(o) {
    const L = 10, R = 97, T = 7, B = 62, [x0, x1] = o.x, [y0, y1] = o.y;
    const X = (v) => L + ((v - x0) / (x1 - x0)) * (R - L), Y = (v) => B - ((v - y0) / (y1 - y0)) * (B - T);
    return {
      X, Y, at: (x, y) => ({ x: X(x), y: Y(y) }), ix: (u) => x0 + ((u - L) / (R - L)) * (x1 - x0), iy: (u) => y0 + ((B - u) / (B - T)) * (y1 - y0),
      draw(p) {
        o.yt.forEach((v) => { p.line({ x: L, y: Y(v) }, { x: R, y: Y(v) }, "#d3dbe8"); p.text(vn(v, v % 1 ? 1 : 0), { x: L - 1.4, y: Y(v) }, { align: "right" }); });
        o.xt.forEach((v) => p.text(vn(v, v % 1 ? 1 : 0), { x: X(v), y: B + 3.2 }));
        p.line({ x: L, y: B }, { x: R, y: B }, "#8b99b3", 1.4);
        p.text(o.xl, { x: R, y: B + 7.6 }, { align: "right" }); p.text(o.yl, { x: 1, y: 2.8 }, { align: "left" });
      },
    };
  }
  /* Kéo thả điểm trên khung vẽ. onMove(i, vị trí) khi kéo, onTap(vị trí) khi chạm chỗ trống. */
  function dragging(plot, getPts, onMove, onTap) {
    const cv = plot.cv; let drag = -1;
    const hit = (p) => {
      let b = -1, bd = 24 / plot.s;
      (getPts() || []).forEach((c, i) => { const d = Math.hypot(c.x - p.x, c.y - p.y); if (d < bd) { bd = d; b = i; } });
      return b;
    };
    cv.addEventListener("touchstart", (e) => { if (hit(plot.pos(e.touches[0])) >= 0) e.preventDefault(); }, { passive: false });
    cv.addEventListener("pointerdown", (e) => { drag = hit(plot.pos(e)); if (drag >= 0) cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", (e) => {
      if (drag < 0) return;
      const p = plot.pos(e); onMove(drag, { x: Math.min(98, Math.max(2, p.x)), y: Math.min(Cluster.H - 2, Math.max(2, p.y)) });
    });
    ["pointerup", "pointercancel"].forEach((t) => cv.addEventListener(t, () => setTimeout(() => (drag = -1), 0)));
    cv.addEventListener("click", (e) => { if (drag < 0 && onTap) onTap(plot.pos(e)); });
  }

  /* Biểu đồ đường nhỏ: ys là mảng số, có nhãn trục và giá trị */
  function lineChart(canvas, get) {
    const p = new Plot(canvas, () => {
      const { ys, xs, xlab, ylab, mark, hline, dots, color } = get();
      const g = p.g, L = 46, R = 14, T = 24, B = 44, w = p.w - L - R, h = p.h - T - B;
      const fs = Math.min(13, Math.max(11, p.w / 32));
      g.font = `400 ${fs}px "Be Vietnam Pro",sans-serif`; g.fillStyle = "#4a5875"; g.textBaseline = "alphabetic";
      g.textAlign = "left"; g.fillText(ylab, 8, 15);
      g.textAlign = "right"; g.fillText(xlab, p.w - R, p.h - 6);
      if (!ys.length) return;
      const max = Math.max(...ys) * 1.05 || 1, n = Math.max(ys.length - 1, 1);
      const X = (i) => L + (w * i) / n, Y = (v) => T + h - (h * v) / max;
      g.strokeStyle = "#d3dbe8"; g.lineWidth = 1;
      const raw = max / 3, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 5, 10].map((k) => k * mag).find((v) => v >= raw);
      for (let v = 0; v <= max; v += step) {
        g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(p.w - R, Y(v)); g.stroke();
        g.textAlign = "right"; g.fillText(v >= 10000 ? vn(v / 1000) + "k" : vn(v, v % 1 ? 1 : 0), L - 6, Y(v) + 4);
      }
      if (hline != null && hline <= max) {
        g.save(); g.strokeStyle = "#d9701a"; g.lineWidth = 2; g.setLineDash([6, 4]);
        g.beginPath(); g.moveTo(L, Y(hline)); g.lineTo(p.w - R, Y(hline)); g.stroke(); g.restore();
      }
      g.strokeStyle = color || COLORS[0]; g.lineWidth = 2.4; g.beginPath();
      ys.forEach((v, i) => (i ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v)))); g.stroke();
      if (dots) ys.forEach((v, i) => {
        g.beginPath(); g.arc(X(i), Y(v), i === mark ? 6.5 : 3.6, 0, 7);
        g.fillStyle = i === mark ? COLORS[1] : COLORS[0]; g.fill();
      });
      g.fillStyle = "#4a5875"; g.textAlign = "center";
      const every = Math.ceil(ys.length / 10);
      if (xs) xs.forEach((v, i) => { if (i % every === 0) g.fillText(v, X(i), T + h + 16); });
    }, 0.6);
    return p;
  }

  /* ---------- Điểm và lượt chơi ----------
     Trên máy chỉ giữ điểm cao nhất, số lượt và các câu đã gặp của từng mã SV.
     Mỗi lượt chơi xong được Store gửi cho giảng viên. */
  const Score = {
    ch: 0, acts: [], data: {},
    init(ch, acts) { this.ch = ch; this.acts = acts; this.load(); },
    key() { return `kpdl-${this.ch}-${Player.cur ? Player.cur.sid : ""}`; },
    load() {
      let d = null;
      if (Player.cur) try { d = JSON.parse(localStorage.getItem(this.key())); } catch (e) {}
      this.data = Object.assign({ best: {}, n: {}, seen: {} }, d); this.paint();
    },
    save() { if (Player.cur) try { localStorage.setItem(this.key(), JSON.stringify(this.data)); } catch (e) {} this.paint(); },
    done(act, r) {
      if (!Player.cur) return;
      const g = Games.find((x) => x.act === act), v = Math.round(r.score * 10) / 10, d = this.data;
      const secs = g && g.t0 ? Math.min(86400, Math.round((Date.now() - g.t0) / 1000)) : 0;
      if (g) g.t0 = 0;
      d.best[act] = Math.max(d.best[act] || 0, v); d.n[act] = (d.n[act] || 0) + 1; this.save();
      Store.add({ ...Player.cur, ch: this.ch, act, score: v, ok: r.ok || 0, total: r.total || 0, miss: r.miss || [], secs });
    },
    paint() {
      this.acts.forEach((a) => {
        const el = $(`[data-act="${a.id}"] .pts`), n = this.data.n[a.id];
        if (el) el.textContent = n ? `Cao nhất ${vn(this.data.best[a.id], 1)}/10, đã chơi ${n} lượt` : "Chưa chơi";
      });
      document.dispatchEvent(new Event("score"));
    },
    total() { return this.acts.reduce((s, a) => s + (this.data.best[a.id] || 0), 0) / this.acts.length; },
    wipe() { this.data = { best: {}, n: {}, seen: this.data.seen }; this.save(); Games.forEach((g) => { g.t0 = 0; g.start(); }); },
  };

  /* Mỗi trò chơi đăng ký một hàm start; chỉ mở khi đã có họ tên và mã SV */
  const Games = [];
  function game(act, start) {
    const lab = $(`[data-act="${act}"]`), body = $(".in", lab), gate = document.createElement("div");
    gate.className = "in gate";
    gate.innerHTML = `<p>Nhập họ tên và mã sinh viên để chơi.</p><button class="btn main" type="button">Nhập thông tin</button>`;
    $("button", gate).onclick = () => askPlayer();
    lab.append(gate);
    const g = { act, start, t0: 0, body, gate };
    body.addEventListener("pointerdown", () => { if (!g.t0) g.t0 = Date.now(); }, true);
    Games.push(g); return g;
  }
  function openGames() {
    Score.load();
    Games.forEach((g) => { g.body.hidden = !Player.cur; g.gate.hidden = !!Player.cur; g.t0 = 0; if (Player.cur) g.start(); });
    const w = $("#who"); if (w) w.textContent = Player.cur ? Player.cur.sid : "Nhập tên";
  }
  document.addEventListener("player", openGames);

  /* Hộp nhập thông tin */
  let box;
  function askPlayer() {
    if (!box) {
      box = document.createElement("dialog"); box.className = "ask"; document.body.append(box);
      box.innerHTML = `<form method="dialog" novalidate><h2>Thông tin người chơi</h2>
        <label class="f" for="p-name">Họ và tên</label><input type="text" id="p-name" autocomplete="off" maxlength="60">
        <label class="f" for="p-sid">Mã sinh viên</label><input type="text" id="p-sid" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20">
        <p class="err" role="alert"></p>
        <p class="note">Họ tên, mã SV, điểm và thời gian của mỗi lượt chơi được gửi cho giảng viên. Đóng trang rồi mở lại thì nhập lại thông tin.</p>
        <div class="row"><button class="btn main" type="submit" value="ok">Vào chơi</button><button class="btn" type="button" data-x>Để sau</button><button class="btn" type="button" data-out>Đổi người chơi</button></div></form>`;
      $("[data-x]", box).onclick = () => box.close();
      $("[data-out]", box).onclick = () => { Player.clear(); fill(); $("#p-name").focus(); };
      $("form", box).onsubmit = (e) => {
        e.preventDefault();
        const p = Player.clean($("#p-name").value, $("#p-sid").value), er = Player.error(p);
        $(".err", box).textContent = er;
        if (er) return;
        box.close();
        if (!Player.cur || Player.cur.sid !== p.sid || Player.cur.name !== p.name) Player.set(p);
      };
    }
    fill(); box.showModal();
  }
  function fill() {
    const c = Player.cur;
    $("#p-name").value = c ? c.name : ""; $("#p-sid").value = c ? c.sid : ""; $(".err", box).textContent = "";
    $("#p-name").readOnly = $("#p-sid").readOnly = !!c;
    $("[data-out]", box).hidden = !c; $("[data-x]", box).textContent = c ? "Đóng" : "Để sau"; $("[type=submit]", box).hidden = !!c;
  }

  function shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  /* Rút n câu ngẫu nhiên, ưu tiên câu người này chưa gặp */
  function draw(act, list, n) {
    const seen = Score.data.seen[act] || (Score.data.seen[act] = {});
    const out = shuffle(list).sort((a, b) => (seen[a.id] || 0) - (seen[b.id] || 0)).slice(0, n);
    out.forEach((q) => (seen[q.id] = (seen[q.id] || 0) + 1));
    return out;
  }

  /* Bộ câu hỏi từng thẻ.
     make() trả về mảng {id, q, a, why, o?}; opts: lựa chọn chung nếu mọi thẻ giống nhau.
     hooks: show(câu), pick(câu, đúng), idle() khi chưa bắt đầu hoặc đã xong. */
  function deck(el, act, intro, make, opts, hooks) {
    hooks = hooks || {};
    let order = [], at = 0, hits = 0, marks = [], miss = [];
    const track = () => `<div class="track" aria-hidden="true">${order.map((_, i) => `<i class="${marks[i] || (i === at ? "c" : "")}"></i>`).join("")}</div>`;
    function idle() {
      el.innerHTML = `<p>${intro}</p><button class="btn main" type="button">Bắt đầu</button>`;
      $(".btn", el).onclick = run; if (hooks.idle) hooks.idle();
    }
    function run() {
      order = make(); Score.save(); at = 0; hits = 0; marks = []; miss = [];
      const g = Games.find((x) => x.act === act); if (g) g.t0 = Date.now();
      show();
    }
    function show() {
      const it = order[at], os = opts || shuffle(it.o);
      el.innerHTML = `${track()}<p class="num">Câu ${at + 1}/${order.length}</p><p class="card-q">${it.q}</p>
        <div class="opts ${opts ? "inline" : ""}">${os.map((o) => `<button class="btn" type="button">${o}</button>`).join("")}</div>
        <div class="say" aria-live="polite" hidden></div><div class="row"><button class="btn main next" type="button" hidden></button></div>`;
      const bs = $$(".opts .btn", el);
      bs.forEach((b, i) => (b.onclick = () => {
        const ok = os[i] === it.a;
        hits += ok; marks[at] = ok ? "r" : "w"; if (!ok) miss.push(it.id);
        bs.forEach((x, k) => { x.disabled = true; if (os[k] === it.a) x.classList.add("right"); });
        if (!ok) b.classList.add("wrong");
        const s = $(".say", el); s.hidden = false; s.className = "say " + (ok ? "ok" : "no");
        s.innerHTML = `<p>${ok ? "Đúng." : `Chưa đúng. Đáp án: ${it.a}.`} ${it.why}</p>`;
        $(".track", el).outerHTML = track();
        const n = $(".next", el); n.hidden = false; n.textContent = at + 1 < order.length ? "Câu tiếp" : "Xem kết quả";
        n.onclick = () => { if (++at < order.length) show(); else end(); };
        n.focus({ preventScroll: true });
        if (hooks.pick) hooks.pick(it, ok);
      }));
      if (hooks.show) hooks.show(it);
    }
    function end() {
      const sc = (hits / order.length) * 10;
      el.innerHTML = `${track()}<p class="card-q">Bạn đúng ${hits}/${order.length} câu, đạt ${vn(sc, 1)}/10 điểm.</p>
        <button class="btn main" type="button">Chơi lại với câu khác</button>`;
      $(".btn", el).onclick = run;
      Score.done(act, { score: sc, ok: hits, total: order.length, miss });
      if (hooks.idle) hooks.idle();
    }
    return game(act, idle);
  }

  /* Phiếu tính tay. make() trả về {de: đề bài (HTML), items: [{id, n: tên, v: đáp số, d: số chữ số lẻ, pct?}], why}.
     Mỗi ý được sửa một lần; đúng ngay được trọn điểm, đúng ở lần sửa được nửa điểm. */
  function sheet(el, act, make) {
    const num = (s, it) => { s = s.trim().replace(/\s/g, "").replace("−", "-").replace(",", "."); const pc = s.endsWith("%"); const v = parseFloat(s); return s === "" || !/^-?\d*\.?\d+%?$/.test(s) ? NaN : pc && !it.pct ? v / 100 : v; };
    function start() {
      const m = make(); let turn = 1; const got = m.items.map(() => 0), first = m.items.map(() => true);
      el.innerHTML = `${m.de}<div class="scroll"><table class="sheet">${m.items.map((it, i) => `<tr><td><label for="${act}-${i}">${it.n}</label></td><td><input type="text" inputmode="decimal" autocomplete="off" id="${act}-${i}"></td><td class="num"></td></tr>`).join("")}</table></div>
        <div class="say" aria-live="polite"><p>Làm tròn hai chữ số thập phân. Viết 0,75 hay 75% đều được.</p></div><div class="row"><button class="btn main" type="button">Kiểm tra</button></div>`;
      const ins = $$(".sheet input", el), out = $$(".sheet td.num", el), say = $(".say", el), go = $(".btn", el);
      go.onclick = () => {
        const last = turn === 2; let wrong = 0;
        m.items.forEach((it, i) => {
          if (got[i]) return;
          const ok = Math.abs(num(ins[i].value, it) - it.v) <= 0.6 * 10 ** -(it.d == null ? 2 : it.d);
          if (ok) got[i] = last ? 0.5 : 1; else { wrong++; first[i] = false; }
          ins[i].style.borderColor = ok ? "var(--ok)" : "var(--no)"; ins[i].disabled = ok || last;
          out[i].textContent = ok ? "đúng" : last ? `đáp số ${vn(it.v, it.d == null ? 2 : it.d)}` : "chưa đúng";
        });
        if (wrong && !last) { turn = 2; say.className = "say no"; say.innerHTML = `<p>Còn ${wrong} ý chưa đúng. Bạn được sửa một lần, đúng ở lần này được nửa điểm.</p>`; return; }
        const s = (got.reduce((a, b) => a + b, 0) / got.length) * 10, n = got.filter(Boolean).length;
        say.className = "say " + (wrong ? "no" : "ok"); say.innerHTML = `<p>Đúng ${n}/${got.length} ý, đạt ${vn(s, 1)}/10 điểm.</p>${m.why}`;
        Score.done(act, { score: s, ok: n, total: got.length, miss: m.items.filter((_, i) => !first[i]).map((it) => it.id) });
        go.textContent = "Làm đề khác"; go.onclick = start;
      };
    }
    return game(act, start);
  }

  /* Bảng điểm, trạng thái gửi và hai nút cuối trang, giống nhau ở mọi chương */
  function chapter(n) {
    const acts = window.KPDL[n].acts;
    document.addEventListener("score", () => {
      const p = Player.cur, d = Score.data;
      $("#board").innerHTML = "<tr><th>Hoạt động</th><th>Điểm cao nhất</th><th>Số lượt</th></tr>" +
        acts.map((a) => `<tr><td>${a.n}</td><td class="num">${d.n[a.id] ? vn(d.best[a.id], 1) : "–"}</td><td class="num">${d.n[a.id] || 0}</td></tr>`).join("") +
        `<tr><th>Trung bình (chưa chơi tính 0)</th><th class="num">${vn(Score.total(), 1)}/10</th><th class="num">${Object.values(d.n).reduce((s, x) => s + x, 0)}</th></tr>`;
      $("#board-who").textContent = p ? `${p.name}, ${p.sid}` : "Chưa có người chơi.";
      $("#again").hidden = $("#swap").hidden = !p;
    });
    const sync = () => {
      const k = Store.pending();
      $("#sync").textContent = k ? `Còn ${k} lượt chơi đang giữ trên máy này, trang sẽ tự gửi khi kết nối được. Đừng xóa dữ liệu trình duyệt.` : Store.ready ? "Mọi lượt chơi đã được gửi cho giảng viên." : "";
    };
    document.addEventListener("sync", sync);
    Score.init(n, acts); sync();
    $("#again").onclick = (e) => {
      const b = e.currentTarget;
      if (b.dataset.sure) { delete b.dataset.sure; b.textContent = "Chơi lại từ đầu"; Score.wipe(); window.scrollTo(0, 0); }
      else { b.dataset.sure = 1; b.textContent = "Bấm lần nữa để xóa bảng điểm và chơi lại"; }
    };
    $("#swap").onclick = () => { Player.clear(); askPlayer(); };
  }

  document.addEventListener("DOMContentLoaded", () => {
    const who = $("#who");
    if (who) who.onclick = askPlayer;
    if (Games.length) openGames();
    const big = $("#big");
    if (big) big.onclick = () => big.setAttribute("aria-pressed", document.documentElement.classList.toggle("big"));
    const qr = $("#qr"), dlg = $("#qrbox");
    if (qr && dlg) { qr.onclick = () => dlg.showModal(); dlg.onclick = (e) => { if (e.target === dlg || e.target.matches("button")) dlg.close(); }; }
    $$(".code").forEach((c) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.textContent = "Chép mã";
      b.onclick = async () => {
        const text = $("pre", c).textContent;
        try { await navigator.clipboard.writeText(text); b.textContent = "Đã chép"; }
        catch (e) { getSelection().selectAllChildren($("pre", c)); b.textContent = "Nhấn Ctrl+C"; }
        setTimeout(() => (b.textContent = "Chép mã"), 1800);
      };
      c.append(b);
    });
    const links = $$(".bar nav a[href^='#']");
    if (links.length) {
      const seen = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.toggle("on", a.hash === "#" + e.target.id));
        /* Thanh mục dài hơn màn hình thì cuộn ngang tới mục đang đọc */
        const on = links.find((a) => a.classList.contains("on")), nav = on && on.closest("nav");
        if (nav) nav.scrollLeft += on.getBoundingClientRect().left - nav.getBoundingClientRect().left - (nav.clientWidth - on.offsetWidth) / 2;
      }), { rootMargin: "-30% 0px -65% 0px" });
      links.forEach((a) => { const t = $(a.hash); if (t) seen.observe(t); });
    }
  });

  window.UI = { $, $$, vn, Plot, axes, dragging, lineChart, Score, game, deck, sheet, chapter, draw, askPlayer, shuffle, part, COLORS, NEUTRAL };
})();
