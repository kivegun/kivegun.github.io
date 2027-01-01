/* Đề kiểm tra: soạn đề riêng cho từng sinh viên, hiển thị từng dạng câu, chấm điểm.
   Tệp này công khai nên không chứa câu hỏi hay đáp án; cả hai nằm trong Firestore. */
(function () {
  "use strict";
  const vn = (x, d) => Number(x).toLocaleString("vi-VN", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }).replace("-", "−");
  const NS = "http://www.w3.org/2000/svg", COL = ["#2563c9", "#d9701a"], TYP = ["Điểm lõi", "Điểm biên", "Điểm nhiễu"], TC = ["#178a66", "#d9701a", "#64728f"];
  function el(tag, props, ...kids) {
    const e = document.createElement(tag);
    Object.entries(props || {}).forEach(([k, v]) => (k === "class" ? (e.className = v) : k === "html" ? (e.innerHTML = v) : k.startsWith("on") ? (e[k] = v) : v != null && v !== false && e.setAttribute(k, v === true ? "" : v)));
    kids.flat().forEach((k) => k != null && e.append(k));
    return e;
  }
  const S = (tag, a, t) => { const e = document.createElementNS(NS, tag); Object.entries(a || {}).forEach(([k, v]) => e.setAttribute(k, v)); if (t != null) e.textContent = t; return e; };

  /* Chữ có **phần in đậm** */
  const rich = (s) => String(s).split(/\*\*(.+?)\*\*/).map((x, i) => (i % 2 ? el("b", { class: "nhan" }, x) : x));
  const bare = (s) => String(s).replace(/\*\*/g, "").replace(/<[^>]+>/g, "");

  /* ---------- Ngẫu nhiên ---------- */
  const rnd = (n) => { const a = new Uint32Array(1), lim = Math.floor(2 ** 32 / n) * n; do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % n; };
  const mix = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- Soạn đề ----------
     Mỗi đề cùng số câu, cùng mức khó ở từng chương. Đề không mang mã câu gốc,
     thứ tự lựa chọn được xáo nên nhìn đề không suy ra được đáp án. */
  function make(bank, order) {
    const P = bank.parts, items = [], key = {};
    P.forEach((p, i) => {
      const L = p.slots.map((s) => { const T = bank.tasks[s]; return T[order ? order[s] % T.length : rnd(T.length)]; });
      mix(L).forEach((t) => {
        const id = "q" + (items.length + 1); let d = t.d, k = t.k;
        if (t.type === "ghep") { const a = mix(d.l.map((_, x) => x)), b = mix(d.r.map((_, x) => x)); k = a.map((x) => b.indexOf(t.k[x])); d = { q: d.q, l: a.map((x) => d.l[x]), r: b.map((x) => d.r[x]) }; }
        if (t.type === "xep" && d.tron) { const a = mix(d.items.map((_, x) => x)); k = a.map((x) => t.k[x]); d = { q: d.q, bins: d.bins, items: a.map((x) => d.items[x]) }; }
        if (t.type === "mc") { const o = mix(d.o.map((_, x) => x)); k = o.indexOf(t.k); d = { q: d.q, o: o.map((x) => d.o[x]) }; }
        items.push({ id, part: i, ch: t.ch, type: t.type, d }); key[id] = { k, src: t.id };
      });
    });
    return { paper: { parts: P.map((p) => ({ n: p.n, pts: p.pts })), items }, key };
  }
  /* Rải các biến thể sao cho trong lớp ít người trùng nhau nhất */
  function orders(bank, n) {
    const out = Array.from({ length: n }, () => ({}));
    Object.entries(bank.tasks).forEach(([s, T]) => { let bag = []; out.forEach((o) => { if (!bag.length) bag = mix(T.map((_, i) => i)); o[s] = bag.pop(); }); });
    return out;
  }

  /* ---------- Chấm ---------- */
  const num = (s) => { s = String(s == null ? "" : s).trim().replace(/\s/g, "").replace("−", "-").replace(",", "."); const pc = s.endsWith("%"); return /^-?\d*\.?\d+%?$/.test(s) ? parseFloat(s) / (pc ? 100 : 1) : NaN; };
  /* Đưa lệnh về một dạng: bỏ -y, --name thành -n, đưa -n tên lên trước, sắp xếp phần còn lại */
  function norm(s) {
    let w = String(s || "").trim().replace(/^\$\s*|^>\s*/, "").replace(/[–—]/g, "-").replace(/["']/g, "").replace(/--name=/, "-n ").replace(/--name\b/, "-n").replace(/(^|\s)(-c|--channel)[\s=]\S+/g, "").split(/\s+/).filter((x) => x && x !== "-y" && x !== "--yes");
    const i = w.indexOf("-n"); let n = [];
    if (i >= 0) n = w.splice(i, 2);
    /* conda nhận cả = lẫn ==, pip chỉ nhận == */
    if (/^conda$/i.test(w[0])) w = w.map((x) => x.replace("==", "=")); else if (/^pip3$/i.test(w[0])) w[0] = "pip";
    const head = w.splice(0, w[1] === "env" || w[0] === "python" ? 3 : 2);
    return [...head.map((x) => x.toLowerCase()), ...n, ...w.sort()].join(" ");
  }
  /* Chỗ trống: k là [số, sai số] hoặc danh sách cách viết được chấp nhận; bỏ qua dấu, chữ hoa, gạch nối */
  const word = (s) => String(s == null ? "" : s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/đ/g, "d").replace(/[\s_–—-]+/g, " ").replace(/^[\s."'“”]+|[\s.,;"'“”]+$/g, "");
  const fits = (k, y) => { if (typeof k[0] !== "number") return k.some((c) => word(c) === word(y)); const s = String(y == null ? "" : y).trim(); return [num(s), num(s.replace(/%$/, ""))].some((x) => Math.abs(x - k[0]) <= k[1] + 1e-9); };
  const chi = (r, t) => r.pts.reduce((s, [x, y]) => s + (y && x < t ? r.fn : !y && x >= t ? r.fp : 0), 0);
  /* Trả về phần điểm đạt được, từ 0 đến 1 */
  function grade(it, k, a) {
    if (a == null) return 0;
    const share = (f) => k.filter((x, i) => f(x, a[i])).length / k.length;
    switch (it.type) {
      case "mc": return a === k ? 1 : 0;
      case "xep": case "loai": case "ghep": return share((x, y) => x === y);
      case "lenh": return share((x, y) => x.some((c) => norm(c) === norm(y)));
      case "dien": return share(fits);
      case "tinh": return share(([v, e], y) => Math.abs(num(y) - v) <= e + 1e-9);
      case "cham": { const s = a.s || [], hit = s.length <= it.d.k ? s.filter((i) => k.near.includes(i)).length : 0; return (hit / it.d.k + (a.c === k.c ? 1 : 0)) / 2; }
      case "nguong": return it.d.rounds.reduce((s, r, i) => { if (typeof a[i] !== "number") return s; const c = chi(r, a[i]) - k[i]; return s + (c <= 0 ? 1 : c <= 2 ? 0.5 : 0); }, 0) / k.length;
    }
    return 0;
  }
  const parts = (it) => (it.type === "mc" ? 1 : it.type === "cham" ? it.d.k + 1 : it.type === "loai" ? it.d.ask.length : it.type === "nguong" ? it.d.rounds.length : it.type === "dien" ? it.d.t.length - 1 : it.type === "ghep" ? it.d.l.length : it.d.items.length);
  /* Số ý đã trả lời của một câu */
  const filled = (it, a) => (a == null ? 0 : it.type === "mc" ? 1 : it.type === "cham" ? (a.s || []).length + (a.c != null) : a.filter((x) => x != null && x !== "").length);
  const done = (it, a) => filled(it, a) >= parts(it);
  function score(paper, key, ans) {
    const r = { total: 0, ch: {}, max: {}, part: paper.parts.map(() => 0), items: {} };
    paper.items.forEach((it) => {
      const pts = paper.parts[it.part].pts, f = grade(it, key[it.id].k, ans[it.id]), g = f * pts;
      r.items[it.id] = f; r.total += g; r.part[it.part] += g; r.ch[it.ch] = (r.ch[it.ch] || 0) + g; r.max[it.ch] = (r.max[it.ch] || 0) + pts;
    });
    const r2 = (x) => Math.round(x * 100 + 1e-6) / 100;
    r.total = r2(r.total); r.part = r.part.map(r2); Object.keys(r.ch).forEach((c) => (r.ch[c] = r2(r.ch[c])));
    return r;
  }

  /* ---------- Hiển thị ---------- */
  const W = 100, H = 62;
  const frame = (label) => S("svg", { viewBox: `0 0 ${W} ${H}`, class: "map", role: "img", "aria-label": label });
  const where = (svg, e) => { const b = svg.getBoundingClientRect(); return { x: ((e.clientX - b.left) / b.width) * W, y: ((e.clientY - b.top) / b.height) * H }; };
  const nearest = (pts, p, max) => { let b = -1, bd = max; pts.forEach((q, i) => { const d = Math.hypot(q[0] - p.x, q[1] - p.y); if (d < bd) { bd = d; b = i; } }); return b; };
  function pills(names, cur, pick, colors) {
    return el("div", { class: "pills", role: "group" }, names.map((n, i) => el("button", { type: "button", class: "pill", "aria-pressed": String(cur === i), style: colors ? `--c:${colors[i]}` : null, onclick: () => pick(i) }, n)));
  }
  const R = {
    mc(box, it, a, set) {
      box.append(el("p", { class: "card-q" }, rich(it.d.q)), el("div", { class: "choices", role: "radiogroup" }, it.d.o.map((o, i) =>
        el("button", { type: "button", role: "radio", class: "choice", "aria-checked": String(a === i), onclick: (e) => { set(i); box.querySelectorAll(".choice").forEach((b, k) => b.setAttribute("aria-checked", String(k === i))); } }, el("i", {}, "ABCD"[i]), el("span", {}, o)))));
    },
    xep(box, it, a, set) {
      const v = a ? a.slice() : it.d.items.map(() => null);
      box.append(el("p", { class: "card-q" }, it.d.q));
      it.d.items.forEach((t, i) => {
        const row = el("div", { class: "sort" }); box.append(row);
        const draw = () => row.replaceChildren(el("p", {}, t), pills(it.d.bins, v[i], (k) => { v[i] = k; set(v.slice()); draw(); }));
        draw();
      });
    },
    /* Nối hai cột: mỗi ý ở danh sách trên mang một chữ cái, mỗi chữ dùng một lần */
    ghep(box, it, a, set) {
      const d = it.d, v = a ? a.slice() : d.l.map(() => null), C = d.r.map((_, i) => "ABCDEFGH"[i]), rows = el("div");
      const pick = (i, k) => { if (v[i] === k) v[i] = null; else { const j = v.indexOf(k); if (j >= 0) v[j] = null; v[i] = k; } set(v.slice()); draw(); const b = rows.children[i].querySelectorAll("button")[k]; if (b) b.focus({ preventScroll: true }); };
      const draw = () => rows.replaceChildren(...d.l.map((t, i) => el("div", { class: "sort" }, el("p", {}, t), el("div", { class: "pills", role: "group", "aria-label": t }, C.map((c, k) => el("button", { type: "button", class: "pill chu" + (v[i] !== k && v.includes(k) ? " roi" : ""), "aria-pressed": String(v[i] === k), "aria-label": `${c}: ${d.r[k]}`, onclick: () => pick(i, k) }, c))), el("p", { class: "tip da" }, v[i] == null ? "Chưa chọn" : d.r[v[i]]))));
      draw();
      box.append(el("p", { class: "card-q" }, rich(d.q)), el("ul", { class: "cotb" }, d.r.map((t, i) => el("li", {}, el("i", {}, C[i]), el("span", {}, t)))), rows, el("p", { class: "tip" }, "Với mỗi dòng, bấm chữ cái của ý khớp với nó. Mỗi chữ dùng một lần, bấm chữ đã dùng thì nó chuyển sang dòng mới."));
    },
    lenh(box, it, a, set) {
      const v = a ? a.slice() : it.d.items.map(() => "");
      box.append(el("p", { class: "card-q" }, it.d.q));
      it.d.items.forEach((t, i) => {
        const inp = el("input", { type: "text", id: `${it.id}-${i}`, autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", maxlength: "120", oninput: () => { v[i] = inp.value; set(v.slice()); } });
        inp.value = v[i] || "";
        box.append(el("div", { class: "cmdline" }, el("label", { for: inp.id }, `${i + 1}. ${t}`), el("div", {}, el("span", { "aria-hidden": "true" }, "(base) >"), inp)));
      });
    },
    dien(box, it, a, set) {
      const n = it.d.t.length - 1, v = a ? a.slice() : Array(n).fill(""), p = el("p", { class: "fill" });
      it.d.t.forEach((t, i) => {
        p.append(...rich(t)); if (i === n) return;
        const inp = el("input", { type: "text", "aria-label": `Chỗ trống ${i + 1}`, placeholder: `(${i + 1})`, autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", maxlength: "40", oninput: () => { v[i] = inp.value; set(v.slice()); } });
        inp.value = v[i] || ""; p.append(inp);
      });
      box.append(el("p", { class: "card-q" }, rich(it.d.q)), p, el("p", { class: "tip" }, "Mỗi ô ghi một số hoặc một từ. Dấu phẩy hay dấu chấm thập phân đều được, viết hoa hay thường đều được."));
    },
    tinh(box, it, a, set) {
      const v = a ? a.slice() : it.d.items.map(() => "");
      box.append(el("div", { class: "card-q", html: it.d.q }));
      box.append(el("div", { class: "asks" }, it.d.items.map((t, i) => {
        const inp = el("input", { type: "text", inputmode: "decimal", id: `${it.id}-${i}`, autocomplete: "off", maxlength: "12", oninput: () => { v[i] = inp.value; inp.classList.toggle("bad", inp.value.trim() !== "" && isNaN(num(inp.value))); set(v.slice()); } });
        inp.value = v[i] || "";
        return el("div", { class: "ask" }, el("label", { for: inp.id }, t), inp);
      })), el("p", { class: "tip" }, "Dấu phẩy hay dấu chấm thập phân đều được, ví dụ 0,75 hoặc 0.75."));
    },
    cham(box, it, a, set) {
      const v = a ? { s: (a.s || []).slice(), c: a.c } : { s: [], c: null }, d = it.d, svg = frame("Bản đồ điểm huấn luyện"), info = el("p", { class: "tip", role: "status" }), cls = el("div");
      const draw = () => {
        svg.replaceChildren();
        d.pts.forEach(([x, y, c], i) => {
          const on = v.s.includes(i);
          if (on) svg.append(S("circle", { cx: x, cy: y, r: 3.3, fill: "none", stroke: "#16233f", "stroke-width": 0.7 }));
          svg.append(c ? S("rect", { x: x - 1.6, y: y - 1.6, width: 3.2, height: 3.2, fill: COL[1] }) : S("circle", { cx: x, cy: y, r: 1.8, fill: COL[0] }));
        });
        const [x, y] = d.x; svg.append(S("path", { d: `M${x - 2.4} ${y - 2.4}l4.8 4.8M${x + 2.4} ${y - 2.4}l-4.8 4.8`, stroke: "#a8321f", "stroke-width": 1.1 }));
        info.textContent = `Đã chọn ${v.s.length}/${d.k} láng giềng. Chạm lần nữa để bỏ chọn.`;
        cls.replaceChildren(el("p", {}, "Lớp KNN sẽ gán cho điểm mới:"), pills(d.cls, v.c, (k) => { v.c = k; set({ s: v.s.slice(), c: k }); draw(); }, COL));
      };
      svg.onclick = (e) => {
        const i = nearest(d.pts, where(svg, e), 5); if (i < 0) return;
        const at = v.s.indexOf(i);
        if (at >= 0) v.s.splice(at, 1); else if (v.s.length < d.k) v.s.push(i); else { info.textContent = `Đã đủ ${d.k} điểm. Bỏ bớt một điểm trước khi chọn điểm khác.`; return; }
        set({ s: v.s.slice(), c: v.c }); draw();
      };
      box.append(el("p", { class: "card-q" }, d.q), svg, info, cls); draw();
    },
    loai(box, it, a, set) {
      const d = it.d, v = a ? a.slice() : d.ask.map(() => null), svg = frame("Bản đồ điểm DBSCAN"), panel = el("div", { class: "panel" }); let cur = -1;
      const pick = (i) => { cur = i; draw(); };
      const draw = () => {
        svg.replaceChildren(); const c = cur >= 0 ? d.pts[cur] : null;
        if (c) svg.append(S("circle", { cx: c[0], cy: c[1], r: d.eps, fill: "#2563c9", "fill-opacity": 0.1, stroke: "#2563c9", "stroke-width": 0.4, "stroke-dasharray": "1.4 1" }));
        d.pts.forEach(([x, y], i) => {
          const q = d.ask.indexOf(i), near = c && Math.hypot(x - c[0], y - c[1]) <= d.eps;
          svg.append(S("circle", { cx: x, cy: y, r: q >= 0 ? 2.5 : 1.5, fill: q >= 0 && v[q] != null ? TC[v[q]] : q >= 0 ? "#16233f" : "#8b99b3", stroke: near ? "#2563c9" : "#fff", "stroke-width": near ? 0.8 : 0.3 }));
          if (q >= 0) svg.append(S("text", { x, y: y + 1.05, "text-anchor": "middle", "font-size": 2.9, "font-weight": 600, fill: "#fff" }, q + 1));
        });
        const q = d.ask.indexOf(cur), left = v.filter((x) => x == null).length;
        panel.replaceChildren(el("p", {}, cur < 0 ? "Chạm vào một điểm trên bản đồ để bắt đầu." : q < 0 ? "Điểm này không đánh số, chỉ dùng để soi." : `Điểm số ${q + 1} là:`));
        if (q >= 0) panel.append(pills(TYP, v[q], (k) => { v[q] = k; set(v.slice()); draw(); }, TC));
        panel.append(el("div", { class: "quick" }, d.ask.map((p, i) => el("button", { type: "button", "aria-pressed": String(p === cur), class: v[i] != null ? "on" : "", style: v[i] != null ? `--c:${TC[v[i]]}` : null, "aria-label": `Điểm số ${i + 1}` + (v[i] != null ? `, đã chọn ${TYP[v[i]]}` : ""), onclick: () => pick(p) }, String(i + 1)))), el("p", { class: "tip" }, left ? `Còn ${left} điểm chưa xếp. Điểm viền xanh nằm trong vòng tròn.` : `Đã xếp đủ ${d.ask.length} điểm.`));
      };
      svg.onclick = (e) => { const i = nearest(d.pts, where(svg, e), 6); if (i >= 0) pick(i); };
      box.append(el("p", { class: "card-q" }, d.q), svg, panel); draw();
    },
    nguong(box, it, a, set) {
      const v = a ? a.slice() : it.d.rounds.map(() => null);
      box.append(el("p", { class: "card-q" }, it.d.q));
      it.d.rounds.forEach((r, i) => {
        const svg = S("svg", { viewBox: "0 0 100 29", class: "map strip", role: "img", "aria-label": `Điểm số của ${r.pts.length} mẫu` }), out = el("output"), inp = el("input", { type: "range", min: "0", max: "1", step: "0.01", id: `${it.id}-${i}` });
        inp.value = v[i] == null ? 0.5 : v[i];
        const X = (t) => 3 + t * 94;
        const draw = () => {
          const t = +inp.value; svg.replaceChildren(S("rect", { x: X(t), y: 0, width: 100 - X(t), height: 19, fill: "#d9701a", "fill-opacity": 0.1 }), S("line", { x1: 3, x2: 97, y1: 19, y2: 19, stroke: "#8b99b3", "stroke-width": 0.3 }));
          [0, 0.25, 0.5, 0.75, 1].forEach((g) => svg.append(S("text", { x: X(g), y: 23, "font-size": 2.8, "text-anchor": "middle", fill: "#4a5875" }, vn(g, 2))));
          r.pts.forEach(([s, y]) => svg.append(y ? S("rect", { x: X(s) - 1.4, y: 4.6, width: 2.8, height: 2.8, fill: COL[1] }) : S("circle", { cx: X(s), cy: 13, r: 1.5, fill: COL[0] })));
          if (r.p) {
            svg.append(S("text", { x: 50, y: 27, "font-size": 2.6, "text-anchor": "middle", fill: "#4a5875" }, "Điểm mô hình chấm"));
            if (t > 0.24) svg.append(S("text", { x: X(t) - 1.2, y: 17.8, "font-size": 2.4, "text-anchor": "end", fill: "#1d4f9f" }, "← Không bị báo"));
            if (t < 0.8) svg.append(S("text", { x: X(t) + 1.2, y: 17.8, "font-size": 2.4, fill: "#8f4308" }, "Bị báo →"));
          }
          svg.append(S("line", { x1: X(t), x2: X(t), y1: 0, y2: 19, stroke: "#16233f", "stroke-width": 0.6 }));
          out.textContent = v[i] == null ? "chưa đặt" : vn(v[i], 2);
        };
        inp.oninput = () => { v[i] = +inp.value; set(v.slice()); draw(); };
        box.append(el("div", { class: "round" }, el("h3", {}, it.d.rounds.length > 1 ? `Màn ${i + 1}` : "Đặt ngưỡng"), el("p", {}, r.t + "."), svg, r.p ? el("ul", { class: "key legend" },
          el("li", {}, el("i", { class: "sq" }), el("span", {}, el("b", {}, "Hình vuông cam"), `: thực tế là ${r.p}. Nếu nằm bên trái vạch ngưỡng thì mô hình bỏ sót.`)),
          el("li", {}, el("i", { class: "ci" }), el("span", {}, el("b", {}, "Hình tròn xanh"), `: thực tế là ${r.n}. Nếu nằm bên phải vạch ngưỡng thì mô hình báo nhầm.`)),
          el("li", {}, el("i", { class: "ln" }), el("span", {}, `Vạch đậm là ngưỡng. Mỗi hình là một ${r.u}, càng nằm về bên phải thì mô hình càng nghi là ${r.p}. Từ vạch trở sang phải (nền cam nhạt), mô hình báo là ${r.p}; bên trái vạch, mô hình coi là ${r.n}.`))) : el("p", { class: "key" }, "Vuông cam ở hàng trên: thật sự dương. Tròn xanh ở hàng dưới: thật sự âm."), el("label", { class: "f", for: inp.id }, "Ngưỡng ", out), inp)); draw();
      });
    },
  };
  function render(box, it, a, set) { box.replaceChildren(); R[it.type](box, it, a, set || (() => {})); }

  /* Câu trả lời và đáp án dạng chữ, cho trang quản lý xem lại bài */
  function explain(it, k, a) {
    const no = "(bỏ trống)", d = it.d, t = (x) => (x == null || x === "" ? no : String(x));
    switch (it.type) {
      case "mc": return [[bare(d.q), a == null ? no : d.o[a], d.o[k], a === k]];
      case "xep": return d.items.map((q, i) => [q, a && a[i] != null ? d.bins[a[i]] : no, d.bins[k[i]], !!a && a[i] === k[i]]);
      case "ghep": return d.l.map((q, i) => [q, a && a[i] != null ? d.r[a[i]] : no, d.r[k[i]], !!a && a[i] === k[i]]);
      case "lenh": return d.items.map((q, i) => [q, t(a && a[i]), k[i][0], !!a && k[i].some((c) => norm(c) === norm(a[i]))]);
      case "dien": return k.map((x, i) => [bare(d.t[i]).slice(-70) + " (…)", t(a && a[i]), typeof x[0] === "number" ? vn(x[0], Number.isInteger(x[0]) ? 0 : 2) : x[0], !!a && fits(x, a[i])]);
      case "tinh": return d.items.map((q, i) => [q, t(a && a[i]), vn(k[i][0], Number.isInteger(k[i][0]) ? 0 : 2), !!a && Math.abs(num(a[i]) - k[i][0]) <= k[i][1] + 1e-9]);
      case "cham": return [["Số láng giềng chọn đúng", a ? String((a.s || []).filter((i) => k.near.includes(i)).length) : no, String(d.k), !!a && grade(it, k, { s: a.s, c: -1 }) === 0.5], ["Lớp gán cho điểm mới", a && a.c != null ? d.cls[a.c] : no, d.cls[k.c], !!a && a.c === k.c]];
      case "loai": return d.ask.map((_, i) => [`Điểm số ${i + 1}`, a && a[i] != null ? TYP[a[i]] : no, TYP[k[i]], !!a && a[i] === k[i]]);
      case "nguong": return d.rounds.map((r, i) => [`Màn ${i + 1}: ${r.t}`, a && a[i] != null ? `ngưỡng ${vn(a[i], 2)}, chi phí ${chi(r, a[i])}` : no, `chi phí thấp nhất ${k[i]}`, !!a && a[i] != null && chi(r, a[i]) <= k[i]]);
    }
    return [];
  }
  window.De = { make, orders, bare, grade, score, render, done, filled, explain, norm, num, el, vn, mix, CH: KT.chuong || ["", "Giới thiệu", "Anaconda", "Tiền xử lý", "Học có giám sát", "Đánh giá mô hình", "Học không giám sát"] };
})();
