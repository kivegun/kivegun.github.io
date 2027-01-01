/* Dạng câu riêng của bài kiểm tra Trực quan hóa dữ liệu. Nạp sau de.js và ve-svg.js, chỉ dùng ở hai trang kiểm tra của môn này.
   Tệp công khai nên không chứa câu hỏi hay đáp án. Mỗi dạng có: ve (hiển thị), cham (chấm, 0 đến 1), so (số ý), da (số ý đã làm), ke (bài làm và đáp án dạng chữ), tron (xáo). */
(function () {
  "use strict";
  const goc = { ...De }, { el, vn, mix, num } = De, V = VeSVG, MAUV = ["#007c9c", "#d9701a", "#7a55c7", "#2f9e5b"], NO = "(bỏ trống)";
  /* Chữ có **in đậm** và `mã` */
  const chu = (s) => String(s).split(/(\*\*.+?\*\*|`[^`]+`)/).filter(Boolean).map((x) => (x.startsWith("**") ? el("b", { class: "nhan" }, x.slice(2, -2)) : x[0] === "`" ? el("code", {}, x.slice(1, -1)) : x));
  const tran = (s) => String(s).replace(/\*\*|`/g, "").replace(/\s+/g, " ").trim();
  const hoi = (d) => el("p", { class: "card-q" }, chu(d.q)), ma = (...t) => {
    /* Mỗi dòng code một khối: màn hình hẹp thì xuống dòng có thụt vào, không khuất bên phải */
    const p = el("pre", { class: "bd-ma" }); let d = el("span"); p.append(d);
    t.forEach((x) => (typeof x !== "string" ? d.append(x) : x.split("\n").forEach((s, i) => { if (i) { p.append("\n"); p.append(d = el("span")); } d.append(s); }))); return p;
  }, meo = (t) => el("p", { class: "tip" }, t);
  const bang = (b, hl) => el("div", { class: "bd-b" }, el("table", {}, el("tr", {}, b.c.map((c, j) => el("th", { class: b.h[0] && typeof b.h[0][j] === "number" ? "n" : "" }, c))), b.h.map((r, i) => el("tr", { class: hl && hl(i) ? "on" : "" }, r.map((v) => el("td", { class: typeof v === "number" ? "n" : "" }, v == null ? "" : typeof v === "number" ? (b.nam && v > 1900 && v < 2100 ? String(v) : vn(v, Number.isInteger(v) ? 0 : String(v).split(".")[1].length)) : v))))));
  /* Phần cho sẵn của câu hỏi: bảng, code, hình */
  const cho = (d) => [d.b ? bang(d.b) : null, d.ma ? ma(d.ma) : null, d.v ? el("div", { class: "bd-hinh" }, [].concat(d.v).map((v, i, A) => V(v, A.length > 1 && innerWidth > 700 ? 330 : null))) : null].filter(Boolean);
  const nut = (ten, chon, bam, o) => el("div", { class: "pills", role: "group", "aria-label": (o && o.nhan) || "" }, ten.map((t, i) => el("button", { type: "button", class: "pill", "aria-pressed": String(chon === i), style: o && o.mau ? `--c:${o.mau[i % o.mau.length]}` : null, onclick: () => bam(i) }, t)));
  const xao = (n) => mix(Array.from({ length: n }, (_, i) => i)), eq = (a, b) => a.length === b.length && a.every((x) => b.includes(x)), ti = (x) => Math.max(0, Math.min(1, x));
  const G = {};

  /* ---------- Trắc nghiệm có hình, code hoặc bảng; phương án có thể là hình ---------- */
  G.hinhmc = {
    ve(box, it, a, set) {
      const d = it.d, L = d.ov || d.o;
      box.append(hoi(d), ...cho(d), el("div", { class: "choices" + (d.ov ? " bd-ov" : ""), role: "radiogroup" }, L.map((o, i) => el("button", { type: "button", role: "radio", class: "choice", "aria-checked": String(a === i), onclick: () => { set(i); box.querySelectorAll(".choice").forEach((b, k) => b.setAttribute("aria-checked", String(k === i))); } }, el("i", {}, "ABCD"[i]), d.ov ? V(o, innerWidth > 700 ? 340 : null) : el("span", {}, chu(o))))));
    },
    cham: (it, k, a) => (a === k ? 1 : 0), so: () => 1, da: (it, a) => (a == null ? 0 : 1),
    ke(it, k, a) { const t = (i) => (it.d.ov ? `Hình ${"ABCD"[i]}${it.d.ov[i].mo ? ` (${it.d.ov[i].mo})` : ""}` : tran(it.d.o[i])); return [[tran(it.d.q), a == null ? NO : t(a), t(k), a === k]]; },
    tron(d, k) { const key = d.ov ? "ov" : "o", o = xao(d[key].length); return [{ ...d, [key]: o.map((i) => d[key][i]) }, o.indexOf(k)]; },
  };

  /* ---------- Điền vào chỗ trống trong code Python, DAX, M, dòng lệnh ---------- */
  const gon = (s, l) => { s = String(s == null ? "" : s).normalize("NFC").replace(/[‘’‚′`´]/g, "'").replace(/[“”„″]/g, '"').replace(/[–—−]/g, "-").replace(/\u00a0/g, " ").trim(); if (l === "cmd") return s.replace(/\s+/g, " ").toLowerCase(); s = s.replace(/\s+/g, ""); return l === "dax" ? s.toLowerCase().replace(/;/g, ",") : s.replace(/'/g, '"'); };
  const khop = (x, y, l) => { const b = gon(y, l); if (!b) return false; return x.some((c) => { const a = gon(c, l); return a === b || a === b.replace(/^\./, "").replace(/\(\)?$/, ""); }); };
  G.code = {
    ve(box, it, a, set) {
      const d = it.d, n = d.t.length - 1, v = a ? a.slice() : Array(n).fill(""), p = [];
      d.t.forEach((t, i) => { p.push(t); if (i === n) return; const inp = el("input", { type: "text", size: (d.w && d.w[i]) || 8, style: `width:${((d.w && d.w[i]) || 8) + 2}ch`, "aria-label": `Chỗ trống ${i + 1}`, placeholder: `(${i + 1})`, autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", maxlength: "60", oninput: () => { v[i] = inp.value; set(v.slice()); } }); inp.value = v[i] || ""; p.push(inp); });
      box.append(hoi(d), ...cho(d), ma(...p), meo(d.l === "dax" ? "DAX không phân biệt chữ hoa, chữ thường." : d.l === "cmd" ? "Gõ đúng một từ hoặc một tham số vào mỗi ô." : "Python phân biệt chữ hoa, chữ thường. Dấu nháy đơn hay kép đều được."));
    },
    cham: (it, k, a) => k.filter((x, i) => khop(x, a[i], it.d.l)).length / k.length, so: (it) => it.d.t.length - 1, da: (it, a) => a.filter((x) => x !== "" && x != null).length,
    ke: (it, k, a) => k.map((x, i) => [`Ô (${i + 1})`, a && a[i] ? a[i] : NO, x[0], !!a && khop(x, a[i], it.d.l)]),
  };

  /* ---------- Chạm vào phần của biểu đồ ---------- */
  G.chambd = {
    ve(box, it, a, set) {
      const d = it.d, v = a ? a.slice() : d.ask.map(() => null), svg = V(d.v), ds = el("ol", { class: "bd-ask" }), tb = el("p", { class: "tip", role: "status" }); let cur = Math.max(0, v.indexOf(null)), dau = {};
      svg.classList.add("bd-cham");
      const ve = () => {
        svg.querySelectorAll(".bd-so").forEach((e) => e.remove()); const dem = {};
        v.forEach((id, i) => { if (!id) return; const h = svg.nong.find((x) => x.id === id) || {}, [x, y] = dau[i] || [h.x, h.y], k = dem[id] || 0, g = V.S("g", { class: "bd-so" }); dem[id] = k + 1; g.append(V.S("circle", { cx: x + k * 20, cy: y, r: 9.5, fill: V.MUC, stroke: "#fff", "stroke-width": 1.5 }), V.S("text", { x: x + k * 20, y: y + 4, "text-anchor": "middle", "font-size": 11.5, "font-weight": 600, fill: "#fff" }, i + 1)); svg.append(g); });
        ds.replaceChildren(...d.ask.map((t, i) => el("li", {}, el("button", { type: "button", "aria-pressed": String(i === cur), class: v[i] ? "xong" : "", onclick: () => { cur = i; ve(); } }, el("b", {}, String(i + 1)), el("span", {}, chu(t)), el("small", {}, v[i] ? "đã chọn" : "chưa chọn")))));
        tb.textContent = `Đang chọn cho ý ${cur + 1}. Chạm vào hình; chạm chỗ khác để đổi.`;
      };
      svg.addEventListener("click", (e) => { const b = svg.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * svg.co[0], y = ((e.clientY - b.top) / b.height) * svg.co[1], h = svg.tim(x, y, d.loai); if (!h) { tb.textContent = "Chỗ vừa chạm không có gì để chọn, hãy chạm đúng vào phần của biểu đồ."; return; } v[cur] = h.id; if (h.k === "luoi" || h.k === "duong") dau[cur] = [x, y]; else delete dau[cur]; set(v.slice()); const k = v.indexOf(null); if (k >= 0) cur = k; ve(); });
      box.append(hoi(d), ds, el("div", { class: "bd-hinh" }, svg), tb); ve();
    },
    cham: (it, k, a) => k.filter((x, i) => x.includes(a[i])).length / k.length, so: (it) => it.d.ask.length, da: (it, a) => a.filter(Boolean).length,
    ke(it, k, a) { const m = it.d.v, t = (id) => { if (!id) return NO; const T = { tieude: "tiêu đề", "ten-x": "tên trục ngang", "ten-y": "tên trục dọc", "nhan-x": "nhãn trục ngang", "nhan-y": "nhãn trục dọc", chugiai: "chú giải", chuthich: "chú thích", luoi: "đường lưới" }[id]; if (T) return T; const q = /^([a-z]+)(\d+)(?:\.(\d+))?$/.exec(id); if (!q) return id; const [, c, i, j] = q; return c === "duong" ? `đường ${m.s[i].n}` : c === "dau" || c === "p" || c === "c" ? `${m.s.length > 1 ? m.s[i].n + ", " : ""}${m.l === "hist" ? `${m.x[j]} đến ${m.x[+j + 1]}` : m.x[j]}${c === "dau" ? " (điểm đánh dấu)" : ""}` : c === "d" ? `điểm (${vn(m.p[i][0], 1)}; ${vn(m.p[i][1], 1)})` : c === "o" ? `${m.hang[i]}, ${m.x[j]}` : c === "h" ? `hộp ${m.x[i]}` : id; }; return it.d.ask.map((q, i) => [tran(q), t(a && a[i]), t(k[i][0]), !!a && k[i].includes(a[i])]); },
  };

  /* ---------- Đọc số trên biểu đồ ---------- */
  const dung = ([v, e], y) => [num(y), num(String(y == null ? "" : y).replace(/%\s*$/, ""))].some((x) => Math.abs(x - v) <= e + 1e-9);
  const oSo = (it, v, set, i, nhan) => { const inp = el("input", { type: "text", inputmode: "decimal", id: `${it.id}-${i}`, autocomplete: "off", maxlength: "12", oninput: () => { v[i] = inp.value; inp.classList.toggle("bad", inp.value.trim() !== "" && isNaN(num(inp.value))); set(v.slice()); } }); inp.value = v[i] || ""; return el("div", { class: "ask" }, el("label", { for: inp.id }, chu(nhan)), inp); };
  G.docbd = {
    ve(box, it, a, set) { const d = it.d, v = a ? a.slice() : d.i.map(() => ""); box.append(hoi(d), ...cho(d), el("div", { class: "asks" }, d.i.map((t, i) => oSo(it, v, set, i, t))), meo("Dấu phẩy hay dấu chấm thập phân đều được. Kết quả lẻ thì lấy hai chữ số thập phân.")); },
    cham: (it, k, a) => k.filter((x, i) => dung(x, a[i])).length / k.length, so: (it) => it.d.i.length, da: (it, a) => a.filter((x) => x !== "" && x != null).length,
    ke: (it, k, a) => it.d.i.map((t, i) => [tran(t), a && a[i] ? a[i] : NO, vn(k[i][0], Number.isInteger(k[i][0]) ? 0 : 2), !!a && dung(k[i], a[i])]),
  };

  /* ---------- Dựng biểu đồ từ bảng số liệu ---------- */
  const tv = (a, q) => { const p = (a.length - 1) * q, i = Math.floor(p); return a[i] + (a[Math.min(a.length - 1, i + 1)] - a[i]) * (p - i); };
  const hopSo = (v) => { const a = v.slice().sort((x, y) => x - y), q1 = tv(a, 0.25), q2 = tv(a, 0.5), q3 = tv(a, 0.75), f = 1.5 * (q3 - q1), t = a.filter((x) => x >= q1 - f && x <= q3 + f); return [t[0], q1, q2, q3, t[t.length - 1], a.filter((x) => x < q1 - f || x > q3 + f)]; };
  function dungHinh(b, c) {
    const ix = (n) => b.c.indexOf(n), so = (n) => b.h.every((r) => typeof r[ix(n)] === "number"), L = { cotnhom: ["cot", "nhom"], cotchong: ["cot", "chong"], cot100: ["cot", "tram"], thanh: ["thanh"], cot: ["cot", "nhom"] }[c.loai] || [c.loai], l = L[0];
    const uni = (n) => { const u = [...new Set(b.h.map((r) => r[ix(n)]))]; return so(n) ? u.sort((x, y) => x - y) : u; }, m = { l, t: c.t || null, tx: c.x || null, ty: c.y || null };
    if (!l) return "Chọn loại biểu đồ để thấy hình."; if (!c.x) return "Chọn cột cho trục ngang để thấy hình.";
    if (l === "hist") { if (!so(c.x)) return `Histogram cần một cột số, còn ${c.x} là chữ.`; const v = b.h.map((r) => r[ix(c.x)]), n = c.bins || 8, lo = Math.floor(Math.min(...v)), st = Math.ceil(((Math.max(...v) - lo) / n) * 2) / 2 || 1, x = Array.from({ length: n + 1 }, (_, i) => lo + i * st); return { ...m, ty: "Số quan sát", x, xst: st * Math.ceil(n / 8), s: [{ n: "", v: x.slice(0, -1).map((a, i) => v.filter((q) => q >= a && (q < a + st || (i === n - 1 && q <= a + st))).length) }] }; }
    if (!c.y) return "Chọn cột cho trục dọc để thấy hình."; if (!so(c.y)) return `Trục dọc cần một cột số, còn ${c.y} là chữ.`;
    const g = c.mau ? uni(c.mau).map(String) : null, gi = c.mau ? ix(c.mau) : -1;
    if (l === "diem") { if (!so(c.x)) return `Biểu đồ phân tán cần hai cột số, còn ${c.x} là chữ.`; return { ...m, ng: g, p: b.h.map((r) => [r[ix(c.x)], r[ix(c.y)], 1, g ? g.indexOf(String(r[gi])) : 0]) }; }
    const X = uni(c.x); if (X.length > 30) return `Cột ${c.x} có ${X.length} giá trị khác nhau, quá nhiều cho loại biểu đồ này.`;
    if (l === "hop") return { ...m, x: X.map(String), h: X.map((x) => hopSo(b.h.filter((r) => r[ix(c.x)] === x).map((r) => r[ix(c.y)]))) };
    const gop = (R) => { const v = R.map((r) => r[ix(c.y)]); return !v.length ? 0 : c.gop === "tb" ? v.reduce((p, q) => p + q, 0) / v.length : c.gop === "dem" ? v.length : c.gop === "max" ? Math.max(...v) : v.reduce((p, q) => p + q, 0); };
    const s = (g && l !== "tron" ? g : [""]).map((t) => ({ n: t, v: X.map((x) => gop(b.h.filter((r) => r[ix(c.x)] === x && (!t || String(r[gi]) === t)))) }));
    return { ...m, ty: l === "tron" ? null : `${{ tb: "Trung bình ", dem: "Số dòng, ", max: "Lớn nhất, " }[c.gop] || (c.gop ? "Tổng " : "")}${c.gop ? c.y.toLowerCase() : c.y}`, x: X.map(String), s, kieu: L[1], sx: c.sx, ...(l === "duong" ? {} : {}) };
  }
  const nhomNut = (d, v, chon) => el("div", { class: "bd-nut" }, d.o.map((c, i) => el("div", {}, el("h3", {}, c.n), nut(c.o.map((x) => x[0]), v[i], (k) => chon(i, k), { nhan: c.n }))));
  const tronO = (c) => { const o = c.giu ? c.o.map((_, i) => i) : xao(c.o.length); return [{ ...c, o: o.map((i) => c.o[i]), ...(c.i != null ? { i: o.indexOf(c.i) } : {}) }, (i) => o.indexOf(i)]; };
  G.dungbd = {
    ve(box, it, a, set) {
      const d = it.d, v = a ? a.slice() : d.o.map(() => null), h = el("div", { class: "bd-hinh" }), n = el("div");
      const ve = () => { const c = { ...(d.nen || {}) }; d.o.forEach((o, i) => { if (v[i] != null) c[o.k] = o.o[v[i]][1]; }); const m = dungHinh(d.b, c); h.replaceChildren(typeof m === "string" ? el("p", { class: "bd-trong" }, m) : V(m)); n.replaceChildren(nhomNut(d, v, (i, k) => { v[i] = k; set(v.slice()); ve(); const b = n.querySelectorAll(".pills")[i].children[k]; if (b) b.focus({ preventScroll: true }); })); };
      const B = d.b, xem = B.h.length > 9 ? { ...B, h: B.h.slice(0, 6) } : B;
      box.append(hoi(d), el("details", { class: "bd-bang", open: B.h.length <= 9 }, el("summary", {}, B.h.length > 9 ? `Xem 6 dòng đầu của bảng (${B.h.length} dòng)` : "Bảng số liệu"), bang(xem)), h, n); ve();
    },
    cham: (it, k, a) => k.filter((x, i) => x.includes(a[i])).length / k.length, so: (it) => it.d.o.length, da: (it, a) => a.filter((x) => x != null).length,
    ke: (it, k, a) => it.d.o.map((c, i) => [c.n, a && a[i] != null ? c.o[a[i]][0] : NO, k[i].map((j) => c.o[j][0]).join(" hoặc "), !!a && k[i].includes(a[i])]),
    tron(d, k) { const k2 = [], o = d.o.map((c, i) => { const [x, f] = tronO(c); k2[i] = k[i].map(f); return x; }); return [{ ...d, o }, k2]; },
  };

  /* ---------- Sửa biểu đồ sai: mỗi nhóm nút bắt đầu ở trạng thái đang có; k = {loi: {nhóm: [đúng]}, giu: {nhóm: [chấp nhận]}} ---------- */
  G.suabd = {
    ve(box, it, a, set) {
      const d = it.d, v = a ? a.slice() : d.o.map((c) => c.i), h = el("div", { class: "bd-hinh" }), n = el("div");
      const ve = () => { const m = { ...d.v }; d.o.forEach((c, i) => Object.assign(m, c.o[v[i]][1])); h.replaceChildren(V(m)); n.replaceChildren(nhomNut(d, v, (i, k) => { v[i] = k; set(v.slice()); ve(); const b = n.querySelectorAll(".pills")[i].children[k]; if (b) b.focus({ preventScroll: true }); })); };
      box.append(hoi(d), h, n, el("div", { class: "row" }, el("button", { type: "button", class: "btn", onclick: () => { d.o.forEach((c, i) => (v[i] = c.i)); set(null); ve(); } }, "Về hình ban đầu")), meo("Nút đang sáng là trạng thái hiện tại của hình. Chỗ nào đúng rồi thì để nguyên, sửa hỏng chỗ đúng bị trừ điểm.")); ve();
    },
    cham(it, k, a) { const L = Object.entries(k.loi), ok = L.filter(([i, x]) => x.includes(a[i])).length, hong = Object.entries(k.giu).filter(([i, x]) => !x.includes(a[i])).length; return ti((ok - hong) / L.length); },
    so: (it) => it.d.n, da: (it, a) => Math.min(it.d.n, a.filter((x, i) => x !== it.d.o[i].i).length),
    ke: (it, k, a) => it.d.o.map((c, i) => { const x = k.loi[i] || k.giu[i]; return [c.n + (k.loi[i] ? "" : " (vốn đúng)"), a ? c.o[a[i]][0] : NO, x.map((j) => c.o[j][0]).join(" hoặc "), !!a && x.includes(a[i])]; }),
    tron(d, k) { const k2 = { loi: {}, giu: {} }, T = xao(d.o.length), o = T.map((i, moi) => { const [x, f] = tronO(d.o[i]), t = k.loi[i] ? "loi" : "giu"; k2[t][moi] = k[t][i].map(f); return x; }); return [{ ...d, o }, k2]; },
  };

  /* ---------- Dựng biểu đồ hộp bằng cách đặt năm mốc và chọn ngoại lệ ---------- */
  const MOC = ["Râu dưới", "Q1", "Trung vị", "Q3", "Râu trên"];
  G.hopbd = {
    ve(box, it, a, set) {
      const d = it.d, v = a ? { g: a.g.slice(), o: a.o.slice() } : { g: MOC.map(() => null), o: [] }, W = Math.max(290, Math.min(640, innerWidth - 72)), H = 214, L = 16, R = W - 16, svg = V.S("svg", { viewBox: `0 0 ${W} ${H}`, class: "bd-h bd-keo", role: "img", "aria-label": "Trục để đặt các mốc", "font-family": "'Be Vietnam Pro',system-ui,sans-serif", "font-size": 12.5, style: `max-width:${W}px` }), dk = el("div"); let cur = Math.max(0, v.g.indexOf(null)), giu = false;
      const X = (x) => L + ((x - d.lo) / (d.hi - d.lo)) * (R - L), I = (p) => Math.max(d.lo, Math.min(d.hi, Math.round((d.lo + ((p - L) / (R - L)) * (d.hi - d.lo)) / d.st) * d.st)), dem = {}, diem = d.x.map((x) => { dem[x] = (dem[x] || 0) + 1; return [x, dem[x]]; });
      const S = (t, o, x) => svg.append(V.S(t, o, x)), luu = () => set({ g: v.g.slice(), o: v.o.slice().sort((p, q) => p - q) });
      const ve = () => {
        svg.replaceChildren(); S("rect", { width: W, height: H, fill: "#fff", rx: 8 }); S("text", { x: 12, y: 18, fill: V.PHU }, d.an ? "Trục giá trị" : "Từng số liệu, chạm vào điểm là ngoại lệ");
        const g = v.g, y = 128; if (g[1] != null && g[3] != null) S("rect", { x: Math.min(X(g[1]), X(g[3])), y: y - 24, width: Math.abs(X(g[3]) - X(g[1])), height: 48, fill: MAUV[0], "fill-opacity": 0.22, stroke: V.MUC, "stroke-width": 1.2 });
        [[0, 1], [3, 4]].forEach(([i, j]) => { if (g[i] != null && g[j] != null) S("line", { x1: X(g[i]), x2: X(g[j]), y1: y, y2: y, stroke: V.MUC, "stroke-width": 1.4 }); });
        g.forEach((x, i) => { if (x == null) return; const h = i === 0 || i === 4 ? 13 : 24; S("line", { x1: X(x), x2: X(x), y1: y - h, y2: y + h, stroke: i === cur ? MAUV[1] : V.MUC, "stroke-width": i === 2 ? 4 : 2.4 }); });
        if (g[cur] != null) { const x = X(g[cur]); S("circle", { cx: x, cy: y + 38, r: 9, fill: MAUV[1], stroke: "#fff", "stroke-width": 1.5 }); S("line", { x1: x, x2: x, y1: y + 24, y2: y + 30, stroke: MAUV[1], "stroke-width": 2 }); S("text", { x: Math.max(30, Math.min(W - 30, x)), y: y - 32, "text-anchor": "middle", fill: V.MUC, "font-weight": 600 }, V.so(g[cur])); }
        S("line", { x1: L, x2: R, y1: H - 26, y2: H - 26, stroke: V.PHU }); const b = [1, 2, 5, 10, 20, 25, 50, 100].find((s) => (d.hi - d.lo) / s <= (W < 420 ? 8 : 12)); for (let x = Math.ceil(d.lo / b) * b; x <= d.hi; x += b) { S("line", { x1: X(x), x2: X(x), y1: 26, y2: H - 26, stroke: "#dbe2ee" }); S("line", { x1: X(x), x2: X(x), y1: H - 26, y2: H - 21, stroke: V.PHU }); S("text", { x: X(x), y: H - 8, "text-anchor": "middle", fill: V.PHU }, V.so(x)); }
        diem.forEach(([x, n], i) => { const on = v.o.includes(i); S("circle", { cx: X(x), cy: 78 - n * 13, r: 5.4, fill: on ? "#fff" : MAUV[0], stroke: on ? MAUV[1] : "#fff", "stroke-width": on ? 3 : 1 }); });
        dk.replaceChildren(nut(MOC.map((t, i) => `${t}: ${v.g[i] == null ? "?" : V.so(v.g[i])}`), cur, (i) => { cur = i; ve(); }), el("div", { class: "row" }, el("button", { type: "button", class: "btn", "aria-label": "Giảm một bước", onclick: () => buoc(-1) }, `− ${V.so(d.st)}`), el("button", { type: "button", class: "btn", "aria-label": "Tăng một bước", onclick: () => buoc(1) }, `+ ${V.so(d.st)}`), el("span", { class: "tip" }, v.o.length ? `Ngoại lệ: ${v.o.map((i) => V.so(d.x[i])).sort().join("; ")}` : "Ngoại lệ: chưa chọn điểm nào")));
      };
      const buoc = (s) => { v.g[cur] = v.g[cur] == null ? I((L + R) / 2) : Math.max(d.lo, Math.min(d.hi, v.g[cur] + s * d.st)); luu(); ve(); }, cho2 = (e) => { const b = svg.getBoundingClientRect(); return [((e.clientX - b.left) / b.width) * W, ((e.clientY - b.top) / b.height) * H]; };
      svg.onpointerdown = (e) => { const [x, y] = cho2(e); if (y < 84) { let k = -1, m = 15; diem.forEach(([q, n], i) => { const t = Math.hypot(X(q) - x, 78 - n * 13 - y); if (t < m) { m = t; k = i; } }); if (k >= 0) { const at = v.o.indexOf(k); at >= 0 ? v.o.splice(at, 1) : v.o.push(k); luu(); ve(); } return; } const gan = v.g.findIndex((q) => q != null && Math.abs(X(q) - x) < 9); if (v.g[cur] != null && gan >= 0) cur = gan; giu = true; try { svg.setPointerCapture(e.pointerId); } catch (q) {} v.g[cur] = I(x); luu(); ve(); };
      svg.onpointermove = (e) => { if (!giu) return; const x = I(cho2(e)[0]); if (x !== v.g[cur]) { v.g[cur] = x; luu(); ve(); } }; svg.onpointerup = svg.onpointercancel = () => (giu = false);
      box.append(hoi(d), d.b ? bang(d.b) : el("p", { class: "bd-day" }, d.x.map((x) => V.so(x)).join("; ")), dk, el("div", { class: "bd-hinh" }, svg), meo("Chọn một mốc rồi chạm hoặc kéo ở phần dưới của trục. Nút − và + để chỉnh từng bước. Không có ngoại lệ thì không chọn điểm nào.")); ve();
    },
    cham(it, k, a) { const d = a.g.filter((x) => x != null).length; return (k.g.filter((x, i) => a.g[i] != null && Math.abs(a.g[i] - x) < it.d.st / 2).length + (d === 5 && eq(a.o, k.o) ? 1 : 0)) / 6; },
    so: () => 5, da: (it, a) => a.g.filter((x) => x != null).length,
    ke: (it, k, a) => { const o = (L) => (L.length ? L.map((i) => V.so(it.d.x[i])).join("; ") : "không có"); return [...MOC.map((t, i) => [t, a && a.g[i] != null ? V.so(a.g[i]) : NO, V.so(k.g[i]), !!a && a.g[i] != null && Math.abs(a.g[i] - k.g[i]) < it.d.st / 2]), ["Ngoại lệ", a ? o(a.o) : NO, o(k.o), !!a && a.g.every((x) => x != null) && eq(a.o, k.o)]]; },
  };

  /* ---------- Xếp các dòng thành chương trình hoặc quy trình. k = {can: [dòng cần], truoc: [[a, b]] nghĩa là a phải đứng trước b} ---------- */
  function diemXep(k, a) {
    const cha = {}; k.can.forEach((i) => (cha[i] = new Set())); let doi = true; k.truoc.forEach(([x, y]) => cha[y].add(x));
    while (doi) { doi = false; k.can.forEach((i) => [...cha[i]].forEach((j) => cha[j].forEach((q) => { if (!cha[i].has(q)) { cha[i].add(q); doi = true; } }))); }
    const L = k.can.filter((i) => cha[i].size), ok = L.filter((i) => a.includes(i) && [...cha[i]].every((j) => a.indexOf(j) >= 0 && a.indexOf(j) < a.indexOf(i))).length, du = a.filter((i) => !k.can.includes(i)).length, thieu = k.can.filter((i) => !a.includes(i)).length;
    return { diem: ti((ok - du) / L.length) * (thieu || du ? 0.9 : 1), dung: ok === L.length && !du && !thieu };
  }
  G.xepdong = {
    ve(box, it, a, set) {
      const d = it.d, v = a ? a.slice() : [], T = el("div", { class: "bd-xep" }), K = el("div", { class: "bd-kho" }), luu = () => { set(v.slice()); ve(); };
      const ve = () => {
        T.replaceChildren(el("h3", {}, d.l === "py" ? "Chương trình của bạn" : "Thứ tự của bạn"), v.length ? el("ol", {}, v.map((i, p) => el("li", {}, el("span", { class: d.l === "py" ? "m" : "" }, d.L[i]), el("span", { class: "nx" }, el("button", { type: "button", "aria-label": "Đưa lên", disabled: p === 0, onclick: () => { [v[p - 1], v[p]] = [v[p], v[p - 1]]; luu(); } }, "↑"), el("button", { type: "button", "aria-label": "Đưa xuống", disabled: p === v.length - 1, onclick: () => { [v[p + 1], v[p]] = [v[p], v[p + 1]]; luu(); } }, "↓"), el("button", { type: "button", "aria-label": "Bỏ dòng này", onclick: () => { v.splice(p, 1); luu(); } }, "×"))))) : el("p", { class: "tip" }, "Chưa có dòng nào. Chạm vào một dòng ở dưới để đưa lên đây."));
        const con = d.L.map((_, i) => i).filter((i) => !v.includes(i)); K.replaceChildren(el("h3", {}, "Các dòng còn lại"), ...(con.length ? con.map((i) => el("button", { type: "button", class: d.l === "py" ? "m" : "", onclick: () => { v.push(i); luu(); } }, d.L[i])) : [el("p", { class: "tip" }, "Đã dùng hết.")]));
      };
      box.append(hoi(d), ...cho(d), T, K); ve();
    },
    cham: (it, k, a) => diemXep(k, a).diem, so: (it) => it.d.can, da: (it, a) => Math.min(it.d.can, a.length),
    ke: (it, k, a) => { const t = (L) => L.map((i, p) => `(${p + 1}) ${tran(it.d.L[i])}`).join("  "); return [["Thứ tự", a && a.length ? t(a) : NO, t(k.can), !!a && diemXep(k, a).dung]]; },
    tron(d, k) { const o = xao(d.L.length), f = (i) => o.indexOf(i); return [{ ...d, L: o.map((i) => d.L[i]), can: k.can.length }, { can: k.can.map(f), truoc: k.truoc.map(([x, y]) => [f(x), f(y)]) }]; },
  };

  /* ---------- Chia ô của khung hình ---------- */
  G.luoi = {
    ve(box, it, a, set) {
      const d = it.d, v = a ? a.slice() : Array(d.r * d.c).fill(null), O = el("div", { class: "bd-luoi", style: `grid-template-columns:repeat(${d.c},minmax(0,1fr))` }), N = el("div"); let cur = 0;
      const ve = () => { N.replaceChildren(nut(d.n, cur, (i) => { cur = i; ve(); }, { mau: MAUV })); O.replaceChildren(...v.map((x, i) => el("button", { type: "button", "aria-label": `Ô hàng ${Math.floor(i / d.c) + 1}, cột ${(i % d.c) + 1}${x != null ? ", " + d.n[x] : ""}`, style: x != null ? `background:${MAUV[x]};color:#fff;border-color:${MAUV[x]}` : null, onclick: () => { v[i] = v[i] === cur ? null : cur; set(v.some((q) => q != null) ? v.slice() : null); ve(); O.children[i].focus({ preventScroll: true }); } }, x != null ? d.n[x] : ""))); };
      box.append(hoi(d), ...cho(d), N, O, meo("Chọn một vùng ở trên rồi chạm vào mọi ô mà vùng đó chiếm. Chạm lần nữa để bỏ.")); ve();
    },
    cham: (it, k, a) => k.filter((o, n) => eq(a.map((x, i) => (x === n ? i : -1)).filter((i) => i >= 0), o)).length / k.length, so: (it) => it.d.n.length, da: (it, a) => it.d.n.filter((_, n) => a.includes(n)).length,
    ke: (it, k, a) => { const c = it.d.c, t = (L) => (L.length ? L.map((i) => `h${Math.floor(i / c) + 1}c${(i % c) + 1}`).join(" ") : NO), L = (n) => (a ? a.map((x, i) => (x === n ? i : -1)).filter((i) => i >= 0) : []); return it.d.n.map((t2, n) => [t2, t(L(n)), t(k[n]), eq(L(n), k[n])]); },
  };

  /* ---------- Nối bảng trong mô hình dữ liệu. Mỗi quan hệ: [bảng đầu 1, cột, bảng đầu nhiều, cột] ---------- */
  const cap = (q) => [q[0] + "|" + q[1], q[2] + "|" + q[3]], cung = (p, q) => { const a = cap(p), b = cap(q); return a[0] === b[0] && a[1] === b[1] ? 2 : a[0] === b[1] && a[1] === b[0] ? 1 : 0; };
  G.noibang = {
    ve(box, it, a, set) {
      const d = it.d, v = a ? a.map((q) => q.slice()) : [], M = el("div", { class: "bd-mh" }), D = el("div", { class: "bd-qh" }), tb = el("p", { class: "tip", role: "status" }); let cho1 = null;
      const luu = () => { set(v.length ? v.map((q) => q.slice()) : null); ve(); };
      const ve = () => {
        M.replaceChildren(...d.bg.map(([t, C]) => el("div", { class: "bg" }, el("b", {}, t), C.map((c) => { const S = v.map((q, i) => (q[0] === t && q[1] === c ? [i, "1"] : q[2] === t && q[3] === c ? [i, "*"] : null)).filter(Boolean); return el("button", { type: "button", "aria-pressed": String(!!cho1 && cho1[0] === t && cho1[1] === c), onclick: () => { if (!cho1 || cho1[0] === t) cho1 = cho1 && cho1[1] === c ? null : [t, c]; else { const q = [cho1[0], cho1[1], t, c]; cho1 = null; if (!v.some((x) => cung(x, q))) { v.push(q); return luu(); } } ve(); } }, el("span", {}, c), S.map(([i, k]) => el("i", { style: `--c:${MAUV[i % 4]}` }, `${i + 1}: ${k}`))); }))));
        tb.textContent = cho1 ? `Đang giữ ${cho1[0]}[${cho1[1]}]. Chạm một cột ở bảng khác để nối.` : "Chạm một cột, rồi chạm cột tương ứng ở bảng khác để nối.";
        D.replaceChildren(...v.map((q, i) => el("div", {}, el("p", {}, el("b", { style: `--c:${MAUV[i % 4]}` }, String(i + 1)), ` ${q[0]}[${q[1]}] nối ${q[2]}[${q[3]}]`), el("div", { class: "row" }, el("span", { class: "tip" }, "Đầu 1 (mỗi mã một dòng) là bảng"), nut(...(q[0] < q[2] ? [[q[0], q[2]], 0] : [[q[2], q[0]], 1]), (k) => { const [x, y] = q[0] < q[2] ? [0, 1] : [1, 0]; if (k !== x) { v[i] = [q[2], q[3], q[0], q[1]]; luu(); } }), el("button", { type: "button", class: "btn", onclick: () => { v.splice(i, 1); luu(); } }, "Bỏ quan hệ")))));
      };
      box.append(hoi(d), M, tb, D); ve();
    },
    cham(it, k, a) { let s = 0, du = 0; a.forEach((q) => { const m = Math.max(0, ...k.map((x) => cung(x, q))); m === 2 ? (s += 1) : m === 1 ? (s += 0.5) : du++; }); return ti((s - du) / k.length); },
    so: (it) => it.d.can, da: (it, a) => Math.min(it.d.can, a.length),
    ke: (it, k, a) => { const t = (q) => `${q[0]}[${q[1]}] (1) nối ${q[2]}[${q[3]}] (*)`; return [...k.map((x, i) => { const y = (a || []).find((q) => cung(x, q)); return [`Quan hệ ${i + 1}`, y ? t(y) : NO, t(x), !!y && cung(x, y) === 2]; }), ...(a || []).filter((q) => !k.some((x) => cung(x, q))).map((q) => ["Quan hệ thừa", t(q), "không nối", false])]; },
    tron: (d, k) => [{ ...d, can: k.length, bg: mix(d.bg).map(([t, C]) => [t, mix(C)]) }, k],
  };

  /* ---------- Ngữ cảnh lọc: chọn các dòng được tính rồi ghi giá trị của ô ---------- */
  G.ngucanh = {
    ve(box, it, a, set) {
      const d = it.d, v = a ? { s: a.s.slice(), v: a.v } : { s: [], v: "" }, B = el("div"), luu = () => set(v.s.length || v.v !== "" ? { s: v.s.slice().sort((p, q) => p - q), v: v.v } : null), o = d.o;
      const ve = () => B.replaceChildren(el("div", { class: "bd-b bd-chon" }, el("table", {}, el("tr", {}, el("th", {}, ""), d.c.map((c, j) => el("th", { class: typeof d.h[0][j] === "number" ? "n" : "" }, c))), d.h.map((r, i) => el("tr", { class: v.s.includes(i) ? "on" : "", onclick: (e) => { if (e.target.closest("button") || e.currentTarget.contains(e.target)) { const at = v.s.indexOf(i); at >= 0 ? v.s.splice(at, 1) : v.s.push(i); luu(); ve(); } } }, el("td", {}, el("button", { type: "button", role: "checkbox", "aria-checked": String(v.s.includes(i)), "aria-label": `Dòng ${i + 1}` }, v.s.includes(i) ? "✓" : "")), r.map((x, j) => el("td", { class: typeof x === "number" ? "n" : "" }, typeof x === "number" && d.c[j] !== "Năm" ? vn(x) : String(x))))))), el("p", { class: "tip" }, `Đã chọn ${v.s.length} dòng.`));
      const inp = el("input", { type: "text", inputmode: "decimal", id: it.id + "-v", autocomplete: "off", maxlength: "12", oninput: () => { v.v = inp.value; luu(); } }); inp.value = v.v;
      const bc = el("div", { class: "bd-bc" }, d.sl && d.sl.length ? el("p", {}, "Slicer: ", d.sl.map(([t, g]) => el("span", {}, `${t} = ${g}`))) : null, el("table", {}, el("tr", {}, el("th", {}, o.truc), (o.cv || [d.ten]).map((c) => el("th", { class: "n" }, String(c)))), o.hang.map((h, i) => el("tr", {}, el("td", {}, String(h)), (o.cv || [0]).map((_, j) => el("td", { class: "n" + (i === o.tai[0] && j === (o.tai[1] || 0) ? " hoi" : "") }, i === o.tai[0] && j === (o.tai[1] || 0) ? "?" : "…"))))));
      box.append(hoi(d), ma(d.ma), el("p", { class: "tip" }, `Báo cáo dùng measure [${d.ten}]${o.cv ? `, cột là ${o.cn}` : ""}:`), bc, el("h3", { class: "bd-h3" }, d.hoi || "1. Chọn mọi dòng của BanHang được đưa vào phép tính ở ô có dấu ?"), B, el("div", { class: "asks" }, el("div", { class: "ask" }, el("label", { for: inp.id }, `2. Giá trị của ô có dấu ?${d.dv ? ` (${d.dv})` : ""}`), inp))); ve();
    },
    cham(it, k, a) { const t = a.s.filter((i) => k.s.includes(i)).length, s = a.s.length - t; return 0.5 * ti((t - s) / k.s.length) + (dung(k.v, a.v) ? 0.5 : 0); },
    so: () => 2, da: (it, a) => (a.s.length ? 1 : 0) + (a.v !== "" ? 1 : 0),
    ke: (it, k, a) => { const t = (L) => (L.length ? "dòng " + L.map((i) => i + 1).join(", ") : NO); return [["Dòng được tính", a ? t(a.s) : NO, t(k.s), !!a && eq(a.s, k.s)], ["Giá trị", a && a.v !== "" ? a.v : NO, vn(k.v[0], Number.isInteger(k.v[0]) ? 0 : 2), !!a && dung(k.v, a.v)]]; },
  };

  /* ---------- Gắn vào De: dạng nào không có ở đây thì dùng bản gốc ---------- */
  const T = (it) => G[it.type];
  De.render = (box, it, a, set) => { if (!T(it)) return goc.render(box, it, a, set); box.replaceChildren(); T(it).ve(box, it, a, set || (() => {})); };
  De.grade = (it, k, a) => (!T(it) ? goc.grade(it, k, a) : a == null ? 0 : T(it).cham(it, k, a));
  De.filled = (it, a) => (!T(it) ? goc.filled(it, a) : a == null ? 0 : T(it).da(it, a));
  De.done = (it, a) => (!T(it) ? goc.done(it, a) : a != null && T(it).da(it, a) >= T(it).so(it));
  De.explain = (it, k, a) => (!T(it) ? goc.explain(it, k, a) : T(it).ke(it, k, a));
  De.make = (bank, order) => {
    const P = bank.parts, items = [], key = {};
    P.forEach((p, i) => mix(p.slots.map((s) => { const L = bank.tasks[s]; return L[order ? order[s] % L.length : xao(L.length)[0]]; })).forEach((t) => {
      const id = "q" + (items.length + 1); let d = t.d, k = t.k;
      if (!G[t.type]) { const m = goc.make({ parts: [{ n: "", pts: 0, slots: ["x"] }], tasks: { x: [t] } }); d = m.paper.items[0].d; k = m.key.q1.k; } else if (G[t.type].tron) [d, k] = G[t.type].tron(d, k);
      items.push({ id, part: i, ch: t.ch, type: t.type, d }); key[id] = { k, src: t.id };
    }));
    return { paper: { parts: P.map((p) => ({ n: p.n, pts: p.pts })), items }, key };
  };
  De.score = (paper, key, ans) => {
    const r = { total: 0, ch: {}, max: {}, part: paper.parts.map(() => 0), items: {} }, r2 = (x) => Math.round(x * 100 + 1e-6) / 100;
    paper.items.forEach((it) => { const pts = paper.parts[it.part].pts, f = De.grade(it, key[it.id].k, ans[it.id]), g = f * pts; r.items[it.id] = f; r.total += g; r.part[it.part] += g; r.ch[it.ch] = (r.ch[it.ch] || 0) + g; r.max[it.ch] = (r.max[it.ch] || 0) + pts; });
    r.total = r2(r.total); r.part = r.part.map(r2); Object.keys(r.ch).forEach((c) => (r.ch[c] = r2(r.ch[c]))); return r;
  };
  De.hopSo = hopSo; De.diemXep = diemXep;
})();
