/* Vẽ biểu đồ SVG tĩnh từ một bản mô tả, dùng cho đề kiểm tra môn Trực quan hóa dữ liệu. Không cần thư viện ngoài.
   VeSVG(mô tả, bề rộng) trả về <svg>; svg.tim(x, y, loại) cho biết phần nào của hình nằm dưới điểm đó.
   Mô tả: l loại; t, tx, ty tiêu đề và tên trục; x nhãn nhóm; s chuỗi [{n, v}]; kieu nhom | chong | tram; y0, y1, st thang trục dọc;
   so ghi số; cg chú giải; mau null | "cauvong" | {ten: nhóm cần nhấn}; sx "giam"; g lưới; d điểm đánh dấu; ct chú thích;
   p điểm [x, y, cỡ, nhóm]; x0, x1, xst thang trục ngang; h hộp [[râu dưới, Q1, trung vị, Q3, râu trên, [ngoại lệ]]]; ma bảng số của bản đồ nhiệt;
   mau "phan" tô hai phía quanh điểm giữa; nguoc đảo thứ tự nhóm; tr false ẩn hai trục. */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg", PAL = ["#007c9c", "#d9701a", "#7a55c7", "#2f9e5b"], XAM = "#aab5c7", CV = ["#e6261f", "#eb7532", "#d8b400", "#6fb52c", "#16a98c", "#2e9be0", "#4355db", "#c23be0"];
  const MUC = "#16233f", PHU = "#4a5875", LUOI = "#dbe2ee", NEN = "#ffffff", F = "'Be Vietnam Pro',system-ui,sans-serif";
  const S = (t, a, x) => { const e = document.createElementNS(NS, t); for (const k in a || {}) if (a[k] != null) e.setAttribute(k, a[k]); if (x != null) e.textContent = x; return e; };
  const cx = document.createElement("canvas").getContext("2d");
  const dai = (t, c, d) => { cx.font = `${d ? 600 : 400} ${c}px ${F}`; return cx.measureText(t).width; };
  const so = (v, d) => Number(v).toLocaleString("vi-VN", { minimumFractionDigits: d || 0, maximumFractionDigits: d == null ? 2 : d }).replace("-", "−");
  const thap = (st) => { const s = String(+(+st).toFixed(6)); return s.includes(".") ? s.split(".")[1].length : 0; };
  /* Thang trục: lo, hi cho sẵn thì giữ đúng, không thì làm tròn theo bước */
  function thang(min, max, lo, hi, st) {
    if (min === max) max = min + 1;
    const a = lo == null ? min : lo, b = hi == null ? max : hi;
    if (!st) { const r = (b - a) / 5, m = 10 ** Math.floor(Math.log10(r)); st = [1, 2, 2.5, 5, 10].map((k) => k * m).find((k) => k >= r - 1e-9); }
    const A = lo == null ? Math.floor(a / st + 1e-9) * st : lo, B = hi == null ? A + Math.ceil((b - A) / st - 1e-9) * st : hi;
    return { a: A, b: B, st, d: thap(st), v: Array.from({ length: Math.floor((B - A) / st + 1e-6) + 1 }, (_, i) => +(A + i * st).toFixed(6)) };
  }
  const ngat = (t, w, c) => { const W = String(t).split(" "), o = [""]; W.forEach((x) => { const y = o[o.length - 1]; if (y && dai(y + " " + x, c) > w) o.push(x); else o[o.length - 1] = y ? y + " " + x : x; }); return o; };
  const phan = (t) => { const u = Math.abs(t - 0.5) * 2, a = [240, 241, 243], b = t < 0.5 ? [176, 78, 10] : [0, 84, 110]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * u)).join()})`; };
  const sac = (t) => { const a = [226, 240, 245], b = [0, 72, 94]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`; };

  function VeSVG(m, rong) {
    m = JSON.parse(JSON.stringify(m)); const c = 12.5, doi = m.l === "thanh", cot = m.l === "cot" || doi, tr = m.l === "tron" || m.l === "vong";
    const W = Math.round(rong || Math.max(280, Math.min(640, innerWidth - 72)));
    if (m.nguoc) { m.x.reverse(); m.s.forEach((s) => s.v.reverse()); }
    if (m.sx === "giam" && m.x) { const T = m.x.map((_, i) => m.s.reduce((a, s) => a + s.v[i], 0)), o = T.map((_, i) => i).sort((i, j) => T[j] - T[i]); m.x = o.map((i) => m.x[i]); m.s.forEach((s) => (s.v = o.map((i) => s.v[i]))); }
    const H = m.cao || Math.round(doi ? 74 + Math.max(150, m.x.length * (m.s.length > 1 && m.kieu === "nhom" ? 18 * m.s.length + 10 : 30)) : m.l === "nhiet" ? 86 + m.ma.length * 34 : Math.max(232, Math.min(340, W * 0.56)));
    const svg = S("svg", { viewBox: `0 0 ${W} ${H}`, class: "bd-h", role: "img", "aria-label": m.t || "Biểu đồ", "font-family": F, "font-size": c, style: `max-width:${W}px` }), nong = [];
    const chu = (x, y, t, o) => { const e = S("text", { x, y, fill: PHU, ...o }, t); svg.append(e); return e; };
    const hop = (id, k, x0, y0, x1, y1, tx, ty) => nong.push({ id, k, x0, y0, x1, y1, x: tx == null ? (x0 + x1) / 2 : tx, y: ty == null ? (y0 + y1) / 2 : ty }), diem = (id, k, x, y, r) => nong.push({ id, k, x, y, r });
    svg.append(S("rect", { width: W, height: H, fill: NEN, rx: 8 }));
    let T = 12; const ten = m.ng || (m.s ? m.s.map((s) => s.n) : []), n = ten.length;
    if (m.t) { const L = ngat(m.t, W - 24, 15); L.forEach((t, i) => chu(12, T + 13 + i * 19, t, { fill: MUC, "font-size": 15, "font-weight": 600 })); hop("tieude", "tp", 8, T - 4, Math.min(W - 8, 20 + Math.max(...L.map((t) => dai(t, 15, 1)))), T + 18 + (L.length - 1) * 19); T += 24 + (L.length - 1) * 19; }
    /* Màu của chuỗi s, nhóm i */
    const nhan = m.mau && m.mau.ten, mau = (s, i, k) => nhan ? ([].concat(nhan).includes(k) ? PAL[1] : XAM) : m.mau === "cauvong" ? CV[(n > 1 ? s : i) % 8] : PAL[(n > 1 || tr ? (tr ? i : s) : 0) % 4];
    const cg = m.cg != null ? m.cg : n > 1 && !tr;
    if (cg && n) {
      let x = 12, y = T + 9, x1 = 0; const y0 = T - 3;
      ten.forEach((t, i) => { const w = dai(t, c) + 32; if (x + w > W - 6 && x > 12) { x = 12; y += 19; } const f = mau(i, i, t); svg.append(/duong|buoc|cong/.test(m.l) ? S("line", { x1: x, x2: x + 15, y1: y, y2: y, stroke: f, "stroke-width": 3 }) : S("rect", { x: x + 1, y: y - 6, width: 12, height: 12, rx: 2, fill: f })); chu(x + 20, y + 4.5, t); x += w; x1 = Math.max(x1, x); });
      hop("chugiai", "tp", 8, y0, x1 - 6, y + 11); T = y + 17;
    }
    T += 6;

    /* ----- Tròn, vòng ----- */
    if (tr) {
      const v = m.s[0].v, sum = v.reduce((a, b) => a + b, 0), ten2 = v.map((a, i) => m.x[i] + (m.so ? `: ${so(a, m.sd)}${m.dv || ""}` : "")), rong = Math.max(...ten2.map((s) => dai(s, c))) + 46, R = Math.min((H - T - 12) / 2, W * 0.24, (W - rong - 14) / 2), X = Math.min(W * (W < 420 ? 0.3 : 0.34), Math.max(R + 12, W - rong - R)), Y = T + (H - T) / 2 - 4, ep = m.d3 ? 0.58 : 1; let g = -Math.PI / 2;
      const at = (r, a, dy) => `${(X + r * Math.cos(a)).toFixed(2)} ${(Y + (dy || 0) + r * ep * Math.sin(a)).toFixed(2)}`, cung = v.map((a) => { const g0 = g; g += (a / sum) * 2 * Math.PI; return [g0, g]; });
      const ve = (dy, toi) => cung.forEach(([a, b], i) => { const f = mau(0, i, m.x[i]), q = m.l === "vong" ? R * 0.58 : 0, lon = b - a > Math.PI ? 1 : 0; svg.append(S("path", { d: q ? `M${at(R, a, dy)}A${R} ${R} 0 ${lon} 1 ${at(R, b, dy)}L${at(q, b, dy)}A${q} ${q} 0 ${lon} 0 ${at(q, a, dy)}Z` : `M${X} ${Y + dy}L${at(R, a, dy)}A${R} ${R * ep} 0 ${lon} 1 ${at(R, b, dy)}Z`, fill: f, stroke: toi ? f : NEN, "stroke-width": toi ? 1 : 2, style: toi ? "filter:brightness(.68)" : null })); });
      if (m.d3) for (let k = 16; k > 0; k -= 2) ve(k, 1); ve(0);
      cung.forEach(([a, b], i) => { const t = (a + b) / 2; diem(`c0.${i}`, "cot", X + R * 0.72 * Math.cos(t), Y + R * 0.72 * ep * Math.sin(t), R * 0.4); });
      const hg = Math.min(24, (H - T - 6) / v.length), Y0 = Y - (hg * (v.length - 1)) / 2; v.forEach((a, i) => { const y = Y0 + i * hg, x = X + R + 22; svg.append(S("rect", { x, y: y - 6, width: 12, height: 12, rx: 2, fill: mau(0, i, m.x[i]) })); chu(x + 18, y + 4.5, ten2[i], { fill: MUC }); });
      if (m.giua) chu(X, Y + 6, m.giua, { "text-anchor": "middle", fill: MUC, "font-size": 16, "font-weight": 600 });
      return xong();
    }
    /* ----- Bản đồ nhiệt ----- */
    if (m.l === "nhiet") {
      const L = Math.max(...m.hang.map((t) => dai(t, c))) + 18, w = (W - L - 10) / m.x.length, dx = m.x.map((t) => ngat(String(t), w - 3, c)), B = H - (m.tx ? 42 : 24) - 14 * (Math.max(...dx.map((d) => d.length)) - 1), h = (B - T) / m.ma.length, V = m.ma.flat(), a = m.y0 != null ? m.y0 : Math.min(...V), b = m.y1 != null ? m.y1 : Math.max(...V);
      m.ma.forEach((r, i) => { chu(L - 8, T + h * (i + 0.5) + 4.5, m.hang[i], { "text-anchor": "end" }); r.forEach((v, j) => { const t = (v - a) / (b - a || 1), x = L + j * w, y = T + i * h; svg.append(S("rect", { x: x + 1, y: y + 1, width: w - 2, height: h - 2, rx: 2, fill: m.mau === "cauvong" ? CV[Math.min(7, Math.floor((1 - t) * 8))] : m.mau === "phan" ? phan(t) : sac(t) })); if (m.so !== false) chu(x + w / 2, y + h / 2 + 4.5, so(v, m.sd), { "text-anchor": "middle", fill: m.mau === "cauvong" ? MUC : (m.mau === "phan" ? Math.abs(t - 0.5) > 0.3 : t > 0.45) ? "#fff" : MUC, "font-size": w < 34 ? 10.5 : c }); hop(`o${i}.${j}`, "o", x, y, x + w, y + h); }); });
      dx.forEach((d, j) => d.forEach((t, i) => chu(L + w * (j + 0.5), B + 15 + i * 14, t, { "text-anchor": "middle", "font-size": w < 34 ? 10.5 : c }))); if (m.tx) chu(L + (W - L) / 2, H - 9, m.tx, { "text-anchor": "middle" });
      return xong();
    }

    /* ----- Các loại có hai trục ----- */
    const k = m.kieu || "nhom", N = m.x ? m.x.length : 0, sang = /diem|bong|hist|matdo/.test(m.l), V = [];
    if (k === "tram" && m.s) { const t = m.x.map((_, i) => m.s.reduce((a, s) => a + s.v[i], 0)); m.s.forEach((s) => (s.v = s.v.map((v, i) => (v / t[i]) * 100))); m.y0 = 0; m.y1 = 100; m.st = 20; }
    const chong = (k !== "nhom" && cot) || m.l === "vung";
    if (m.h) m.h.forEach((h) => V.push(h[0], h[4], ...(h[5] || []))); else if (m.p) m.p.forEach((p) => V.push(p[1])); else if (chong) m.x.forEach((_, i) => V.push(m.s.reduce((a, s) => a + s.v[i], 0))); else m.s.forEach((s) => V.push(...s.v.filter((v) => v != null)));
    const goc0 = cot || m.l === "vung" || m.l === "hist" || m.l === "matdo", y = thang(Math.min(...V), Math.max(...V) * (goc0 && m.so ? 1.04 : 1), m.y0 != null ? m.y0 : goc0 ? 0 : null, m.y1, m.st), tv = y.v.map((v) => so(v, y.d) + (k === "tram" ? "%" : ""));
    let L, B, R = W - 14;
    if (doi) { const mx = Math.min(W * 0.4, Math.max(...m.x.map((t) => dai(t, c)))); L = mx + 18; B = H - (m.ty ? 44 : 26); R = W - 26; }
    else if (m.tr === false) { L = 14; } else { L = (m.ty ? 26 : 8) + Math.max(...tv.map((t) => dai(t, c))) + 8; }
    const bw = doi ? 0 : (R - L) / Math.max(1, N), thua = N && !doi ? Math.ceil(Math.max(...m.x.map((t) => dai(String(t).split(" ").sort((a, b) => b.length - a.length)[0], c))) / (bw - 3)) : 1, dong = N && !doi && thua === 1 ? m.x.map((t) => ngat(t, bw - 4, c)) : null, dg = dong ? Math.max(...dong.map((d) => d.length)) : 1;
    if (!doi) B = H - 10 - 15 * dg - (m.tx ? 20 : 0);
    const Y = (v) => B - ((v - y.a) / (y.b - y.a)) * (B - T), X1 = (v) => L + ((v - y.a) / (y.b - y.a)) * (R - L), kep = (v) => Math.max(y.a, Math.min(y.b, v));
    /* Trục giá trị và lưới */
    if (m.tr !== false) y.v.forEach((v, i) => {
      if (doi) { const x = X1(v); if (m.g !== false) svg.append(S("line", { x1: x, x2: x, y1: T, y2: B, stroke: LUOI })); chu(x, B + 17, tv[i], { "text-anchor": "middle" }); }
      else { const q = Y(v); if (m.g !== false) { svg.append(S("line", { x1: L, x2: R, y1: q, y2: q, stroke: LUOI })); if (i) hop("luoi", "luoi", L, q - 5, R, q + 5, R - 14, q); } chu(L - 7, q + 4.5, tv[i], { "text-anchor": "end" }); }
    });
    if (!doi) hop("nhan-y", "tp", L - 8 - Math.max(...tv.map((t) => dai(t, c))), T - 6, L - 3, B + 6);
    if (m.ty) { if (doi) chu((L + R) / 2, H - 9, m.ty, { "text-anchor": "middle" }); else { const q = (T + B) / 2, w = dai(m.ty, c) / 2; chu(0, 0, m.ty, { "text-anchor": "middle", transform: `translate(15 ${q}) rotate(-90)` }); hop("ten-y", "tp", 2, q - w - 6, 22, q + w + 6); } }
    if (m.tx && !doi) { const q = (L + R) / 2, w = dai(m.tx, c) / 2; chu(q, H - 9, m.tx, { "text-anchor": "middle" }); hop("ten-x", "tp", q - w - 8, H - 24, q + w + 8, H - 2); }
    /* Trục ngang */
    let X;
    if (sang) {
      const xs = m.l === "hist" ? m.x : m.p ? m.p.map((p) => p[0]) : m.xs, x = thang(Math.min(...xs), Math.max(...xs), m.x0 != null ? m.x0 : m.l === "hist" ? xs[0] : null, m.x1 != null ? m.x1 : m.l === "hist" ? xs[xs.length - 1] : null, m.xst);
      X = (v) => L + ((v - x.a) / (x.b - x.a)) * (R - L); if (m.tr !== false) x.v.forEach((v) => { chu(X(v), B + 17, so(v, x.d), { "text-anchor": "middle" }); if (m.p && m.g !== false) svg.append(S("line", { x1: X(v), x2: X(v), y1: T, y2: B, stroke: LUOI })); });
    } else if (!doi) { X = (i) => L + bw * (i + 0.5); m.x.forEach((t, i) => { if (thua > 1) { if (i % thua === 0) chu(X(i), B + 17, t, { "text-anchor": "middle" }); } else dong[i].forEach((d, j) => chu(X(i), B + 17 + j * 15, d, { "text-anchor": "middle" })); }); }
    if (!doi) hop("nhan-x", "tp", L, B + 4, R, B + 6 + 15 * dg);
    const day = doi ? S("line", { x1: L, x2: L, y1: T, y2: B, stroke: PHU }) : S("line", { x1: L, x2: R, y1: B, y2: B, stroke: m.tr === false ? "none" : PHU });

    if (cot) {
      const band = doi ? (B - T) / N : bw, ns = chong ? 1 : m.s.length, w = Math.min(ns > 1 ? 26 : 46, (band * 0.74) / ns);
      m.x.forEach((t, i) => { let nen = 0; m.s.forEach((s, j) => {
        const v = s.v[i]; if (v == null) return; const f = mau(j, i, n > 1 ? s.n : t), o = (doi ? T : L) + band * (i + 0.5) - (w * ns) / 2 + (chong ? 0 : j * w), a = kep(chong ? nen : y.a), b = kep(chong ? nen + v : v); nen += v;
        const q = doi ? [X1(a) + (chong && j ? 1 : 0), o + 1, Math.max(0.5, X1(b) - X1(a) - (chong && j ? 1 : 0)), w - 2] : [o + 1, Y(b), w - 2, Math.max(0.5, Y(a) - Y(b) - (chong && j ? 1.5 : 0))];
        svg.append(S("rect", { x: q[0], y: q[1], width: q[2], height: q[3], fill: f, rx: chong ? 0 : 2 })); hop(`c${j}.${i}`, "cot", q[0], q[1], q[0] + q[2], q[1] + q[3]);
        if (m.so) { const tt = so(v, m.sd) + (k === "tram" ? "%" : ""); if (chong) { if ((doi ? q[2] : q[3]) > 17) chu(q[0] + q[2] / 2, q[1] + q[3] / 2 + 4.5, tt, { "text-anchor": "middle", fill: f === XAM ? MUC : "#fff" }); } else if (doi) chu(q[0] + q[2] + 5, q[1] + q[3] / 2 + 4.5, tt, { fill: MUC }); else chu(q[0] + q[2] / 2, q[1] - 5, tt, { "text-anchor": "middle", fill: MUC }); }
      }); if (doi) { const mx = L - 10; let tt = t; while (dai(tt, c) > mx && tt.length > 4) tt = tt.slice(0, -2) + "…"; chu(L - 8, T + band * (i + 0.5) + 4.5, tt, { "text-anchor": "end" }); } });
      svg.append(day);
    }
    if (/duong|buoc|cong/.test(m.l)) {
      svg.append(day); const thu = m.s.map((_, j) => j).sort((a, b) => (nhan ? [].concat(nhan).includes(m.s[a].n) - [].concat(nhan).includes(m.s[b].n) : 0));
      thu.forEach((j) => { const s = m.s[j], P = s.v.map((v, i) => (v == null ? null : [X(i), Y(kep(v))])), f = mau(j, j, s.n), Q = P.filter(Boolean); let d = "";
        Q.forEach((p, i) => { const q = Q[i - 1]; if (!i) d = `M${p}`; else if (m.l === "buoc") d += `H${p[0]}V${p[1]}`; else if (m.l === "cong") { const a = Q[i - 2] || q, b = Q[i + 1] || p; d += `C${q[0] + (p[0] - a[0]) / 6} ${q[1] + (p[1] - a[1]) / 6} ${p[0] - (b[0] - q[0]) / 6} ${p[1] - (b[1] - q[1]) / 6} ${p}`; } else d += `L${p}`; if (i) nong.push({ id: `duong${j}`, k: "duong", a: q, b: p, x: (q[0] + p[0]) / 2, y: (q[1] + p[1]) / 2 }); });
        svg.append(S("path", { d, fill: "none", stroke: f, "stroke-width": nhan && f === XAM ? 1.6 : 2.4, "stroke-linejoin": "round" }));
        P.forEach((p, i) => { if (!p) return; if (m.d !== false) svg.append(S("circle", { cx: p[0], cy: p[1], r: 4.2, fill: f, stroke: NEN, "stroke-width": 1.5 })); diem(`p${j}.${i}`, "p", p[0], p[1], 15); if (m.d !== false) diem(`dau${j}.${i}`, "dau", p[0], p[1], 9); if (m.so) chu(p[0], p[1] - 9, so(s.v[i], m.sd), { "text-anchor": "middle", fill: MUC }); });
      });
    }
    if (m.l === "vung") {
      const nen = m.x.map(() => 0); m.s.forEach((s, j) => { const a = nen.slice(); s.v.forEach((v, i) => (nen[i] += v)); svg.append(S("path", { d: `M${nen.map((v, i) => [X(i), Y(v)]).join("L")}L${a.map((v, i) => [X(i), Y(v)]).reverse().join("L")}Z`, fill: mau(j, j, s.n), "fill-opacity": 0.82, stroke: NEN, "stroke-width": 1.5 })); }); svg.append(day);
    }
    if (m.l === "hist") { m.s[0].v.forEach((v, i) => { const a = X(m.x[i]), b = X(m.x[i + 1]); svg.append(S("rect", { x: a + 0.8, y: Y(v), width: b - a - 1.6, height: Math.max(0, B - Y(v)), fill: PAL[0] })); hop(`c0.${i}`, "cot", a, Math.min(Y(v), B - 12), b, B); if (m.so) chu((a + b) / 2, Y(v) - 5, so(v), { "text-anchor": "middle", fill: MUC }); }); svg.append(day); }
    if (m.l === "matdo") { m.s.forEach((s, j) => { const d = m.xs.map((v, i) => [X(v).toFixed(1), Y(s.v[i]).toFixed(1)]).join("L"); svg.append(S("path", { d: `M${d}L${X(m.xs[m.xs.length - 1])} ${B}L${X(m.xs[0])} ${B}Z`, fill: mau(j, j, s.n), "fill-opacity": 0.12 }), S("path", { d: "M" + d, fill: "none", stroke: mau(j, j, s.n), "stroke-width": 2.4 })); }); svg.append(day); }
    if (m.p) {
      const mx = Math.max(...m.p.map((p) => p[2] || 1)), ban = (v) => (m.l === "bong" ? Math.max(3, (m.bk === "r" ? v / mx : Math.sqrt(v / mx)) * (m.to || 30) * (m.tr !== false && W < 420 ? 0.72 : 1)) : 5); svg.append(day);
      m.p.forEach((p, i) => { const r = ban(p[2] || 1), q = p[3] || 0, f = nhan ? ([].concat(nhan).includes(m.tp ? m.tp[i] : ten[q]) ? PAL[1] : XAM) : m.mau === "cauvong" ? CV[i % 8] : PAL[q % 4]; svg.append(q === 1 && m.l === "diem" ? S("rect", { x: X(p[0]) - 4.6, y: Y(p[1]) - 4.6, width: 9.2, height: 9.2, fill: f, stroke: NEN, "stroke-width": 1 }) : S("circle", { cx: X(p[0]), cy: Y(p[1]), r, fill: f, "fill-opacity": m.l === "bong" ? 0.72 : 0.9, stroke: NEN, "stroke-width": 1 })); diem(`d${i}`, "d", X(p[0]), Y(p[1]), Math.max(14, r)); if (m.tp && m.tp[i]) { const lot = r * 2 > String(m.tp[i]).length * 6.4 + 8; chu(X(p[0]), Y(p[1]) + (lot ? 4.5 : -r - 5), m.tp[i], { "text-anchor": "middle", fill: lot && f !== XAM ? "#fff" : MUC }); } });
    }
    if (m.h) m.h.forEach((h, i) => { const x = X(i), w = Math.min(54, bw * 0.5), f = mau(0, i, m.x[i]), g = (a, b, c, d, t) => svg.append(S("line", { x1: a, y1: b, x2: c, y2: d, stroke: MUC, "stroke-width": t || 1.3 })); g(x, Y(h[0]), x, Y(h[1])); g(x, Y(h[3]), x, Y(h[4])); g(x - w / 4, Y(h[0]), x + w / 4, Y(h[0])); g(x - w / 4, Y(h[4]), x + w / 4, Y(h[4])); svg.append(S("rect", { x: x - w / 2, y: Y(h[3]), width: w, height: Math.max(1, Y(h[1]) - Y(h[3])), fill: f, "fill-opacity": 0.3, stroke: MUC, "stroke-width": 1.2 })); g(x - w / 2, Y(h[2]), x + w / 2, Y(h[2]), 2.6); (h[5] || []).forEach((v) => svg.append(S("circle", { cx: x, cy: Y(v), r: 4, fill: NEN, stroke: MUC, "stroke-width": 1.4 }))); hop(`h${i}`, "h", x - bw * 0.42, T, x + bw * 0.42, B); });
    if (m.ng2) { const q = Y(m.ng2.v); svg.append(S("line", { x1: L, x2: R, y1: q, y2: q, stroke: MUC, "stroke-width": 1.5, "stroke-dasharray": "6 4" })); chu(R - 2, q - 5, m.ng2.n, { "text-anchor": "end", fill: MUC }); }
    if (m.ct) { const x = X(m.ct.i), q = Y(m.ct.v), w = dai(m.ct.t, c), xa = Math.max(L + w / 2 + 4, Math.min(R - w / 2 - 4, x + (m.ct.dx || 0))), ya = q + (m.ct.dy || -34); svg.append(S("line", { x1: xa, y1: ya + (ya < q ? 5 : -12), x2: x, y2: q + (ya < q ? -8 : 8), stroke: MUC, "stroke-width": 1.3 }), S("path", { d: ya < q ? `M${x} ${q - 6}l-3.5 -7h7z` : `M${x} ${q + 6}l-3.5 7h7z`, fill: MUC })); chu(xa, ya, m.ct.t, { "text-anchor": "middle", fill: MUC, "font-weight": 500 }); hop("chuthich", "tp", xa - w / 2 - 6, ya - 15, xa + w / 2 + 6, ya + 7); }
    return xong();
    function xong() {
      /* Tìm phần hình dưới điểm (x, y). Ưu tiên khung chữ, rồi điểm gần nhất, rồi đường, rồi lưới */
      svg.nong = nong; svg.co = [W, H];
      svg.tim = (x, y, loai) => {
        const C = nong.filter((h) => loai.includes(h.k)), trong = C.filter((h) => h.x0 != null && x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1), d = C.filter((h) => h.r).map((h) => [Math.hypot(h.x - x, h.y - y), h]).filter(([q, h]) => q <= h.r).sort((a, b) => a[0] - b[0])[0];
        const t = trong.find((h) => h.k !== "luoi"); if (t && (t.k !== "cot" || !d)) return t; if (d) return d[1];
        const g = C.filter((h) => h.a).map((h) => { const [p, q] = [h.a, h.b], u = Math.max(0, Math.min(1, ((x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1])) / ((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2))); return [Math.hypot(p[0] + u * (q[0] - p[0]) - x, p[1] + u * (q[1] - p[1]) - y), h]; }).filter((q) => q[0] < 9).sort((a, b) => a[0] - b[0])[0];
        return g ? g[1] : trong[0] || null;
      };
      return svg;
    }
  }
  window.VeSVG = Object.assign(VeSVG, { S, so, PAL, MUC, PHU });
})();
