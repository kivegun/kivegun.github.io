/* Từ một bản mô tả (loại, cột, tùy chọn) dựng biểu đồ Plotly và viết code Python tương ứng.
   spec: {type, cols, rows, x, ys[], size, group, frame, agg, o:{...}} ; x, ys, size, group, frame là số thứ tự cột. */
(function () {
  "use strict";
  const PAL = {
    chuan: { n: "Chuẩn", c: ["#2563c9", "#d9701a", "#178a66", "#b23a8e", "#7a6200", "#5b4bc4", "#0c8599", "#c2255c"] },
    mumau: { n: "Dễ phân biệt khi mù màu", c: ["#0072b2", "#e69f00", "#009e73", "#cc79a7", "#56b4e9", "#d55e00", "#f0e442", "#000000"] },
    don: { n: "Một màu, đậm nhạt", c: ["#0b4f55", "#2b7f86", "#5ba9ae", "#93cdd0", "#1c666c", "#43959b", "#78bcc0", "#b7e0e2"] },
    chuoi: { n: "Sặc sỡ (để thấy vì sao nên tránh)", c: ["#ff0000", "#00e000", "#0000ff", "#ff00ff", "#e0e000", "#00e0e0", "#ff8000", "#8000ff"] },
  };
  const TYPES = {
    cot: { n: "Cột", multi: 1, x: "Nhóm (trục ngang)", y: "Số liệu", use: "So sánh độ lớn giữa các nhóm.", tip: "Trục giá trị phải bắt đầu từ 0." },
    thanh: { n: "Thanh ngang", multi: 1, x: "Nhóm (trục dọc)", y: "Số liệu", use: "So sánh nhiều nhóm hoặc nhóm có tên dài.", tip: "Nên xếp theo giá trị để thấy thứ hạng." },
    duong: { n: "Đường", multi: 1, x: "Thời gian (trục ngang)", y: "Số liệu", use: "Xem một đại lượng thay đổi theo thời gian.", tip: "Trục ngang phải có thứ tự. Nối các cửa hàng bằng đường là sai." },
    vung: { n: "Vùng", multi: 1, x: "Thời gian (trục ngang)", y: "Số liệu", use: "Xem tổng thay đổi theo thời gian và phần đóng góp của từng nhóm.", tip: "Chỉ nhóm dưới cùng có đáy phẳng nên dễ đọc, các nhóm trên khó so." },
    tron: { n: "Tròn", x: "Nhóm", y: "Số liệu", use: "Xem tỉ trọng trong một tổng, khi chỉ có vài phần.", tip: "Quá 5 phần thì nên đổi sang thanh ngang. Các phần phải cộng đủ 100%." },
    vong: { n: "Vòng (doughnut)", x: "Nhóm", y: "Số liệu", use: "Như biểu đồ tròn, có chỗ ở giữa để ghi tổng.", tip: "Mắt so độ dài cung kém hơn so độ dài thanh." },
    diem: { n: "Phân tán", num: 1, group: 1, x: "Trục ngang (số)", y: "Trục dọc (số)", use: "Xem quan hệ giữa hai biến số.", tip: "Tương quan không có nghĩa là nguyên nhân." },
    bong: { n: "Bong bóng", num: 1, group: 1, size: 1, x: "Trục ngang (số)", y: "Trục dọc (số)", use: "Quan hệ giữa hai biến, thêm biến thứ ba là kích thước.", tip: "Biến thứ ba tỉ lệ với diện tích, không phải bán kính." },
    hist: { n: "Phân phối tần suất (histogram)", noX: 1, y: "Biến số", use: "Xem một biến số phân bố thế nào.", tip: "Đổi số khoảng chia có thể đổi hẳn hình dạng." },
    matdo: { n: "Mật độ", noX: 1, multi: 1, y: "Biến số", use: "Như histogram nhưng là đường mượt, tiện so nhiều nhóm.", tip: "Độ rộng cửa sổ quá lớn sẽ xóa mất chi tiết." },
    hop: { n: "Hộp (box plot)", noX: 1, group: 1, y: "Biến số", use: "So trung vị, độ phân tán và ngoại lệ giữa các nhóm.", tip: "Không cho thấy dữ liệu có một hay hai đỉnh." },
    nhiet: { n: "Bản đồ nhiệt (heatmap)", multi: 1, x: "Hàng", y: "Các cột số", use: "Tìm vùng cao, thấp trong bảng hai chiều.", tip: "Dùng dải màu một chiều từ nhạt đến đậm." },
  };
  const DEF = { w: 8, h: 4.8, title: "", xl: "", yl: "", font: 13, pal: "chuan", hl: "", grid: true, legend: "tren", labels: false, zero: true, min: "", sort: "khong", mode: "nhom", marker: 7, line: 2.5, dash: "solid", op: 1, bins: 10, bw: 1, hole: 0.55, gap: 0.25, trend: false, smooth: false, cmap: "Teal" };
  const num = (v) => { if (typeof v === "number") return v; if (v == null) return NaN; let s = String(v).trim().replace(/\s|%/g, ""); if (s === "") return NaN; if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, "").replace(",", "."); else if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, ""); else s = s.replace(",", "."); return /^-?\d*\.?\d+(e-?\d+)?$/i.test(s) ? parseFloat(s) : NaN; };
  const isNum = (rows, c) => { const v = rows.map((r) => r[c]).filter((x) => x !== "" && x != null); return v.length > 0 && v.filter((x) => !isNaN(num(x))).length >= v.length * 0.9; };
  const uniq = (a) => [...new Set(a)];
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const vn = (v, d) => Number(v).toLocaleString("vi-VN", { maximumFractionDigits: d == null ? 2 : d });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function norm(s) { return { ...s, ys: s.ys || [], o: { ...DEF, ...(s.o || {}) } }; }
  function check(s) {
    const T = TYPES[s.type], e = [];
    if (!s.rows.length) e.push("Bảng chưa có dòng nào.");
    if (!s.ys.length) e.push("Hãy chọn ít nhất một cột số liệu.");
    s.ys.concat(T.num ? [s.x] : [], T.size ? [s.size] : []).forEach((c) => { if (c == null || c < 0) e.push("Hãy chọn đủ các cột."); else if (!isNum(s.rows, c)) e.push(`Cột "${s.cols[c]}" không phải số nên không vẽ được loại này.`); });
    return uniq(e);
  }
  /* Bảng cho một khung hình: gộp dòng trùng nhóm rồi sắp xếp */
  function slice(s, frame) {
    let rows = frame == null ? s.rows : s.rows.filter((r) => String(r[s.frame]) === frame);
    const T = TYPES[s.type]; let dup = false;
    if (T.noX || T.num) return { rows, dup };
    const keys = uniq(rows.map((r) => String(r[s.x])));
    if (keys.length < rows.length) {
      dup = true;
      rows = keys.map((k) => { const g = rows.filter((r) => String(r[s.x]) === k), o = []; o[s.x] = k; s.ys.forEach((y) => { const v = g.map((r) => num(r[y])).filter((x) => !isNaN(x)); o[y] = s.agg === "mean" ? sum(v) / (v.length || 1) : sum(v); }); return o; });
    }
    if (s.o.sort !== "khong" && s.type !== "nhiet") { const k = (r) => sum(s.ys.map((y) => num(r[y]) || 0)); rows = rows.slice().sort((a, b) => (s.o.sort === "giam" ? k(b) - k(a) : k(a) - k(b))); }
    return { rows, dup };
  }
  function kde(v, f) {
    const n = v.length, m = sum(v) / n, sd = Math.sqrt(sum(v.map((x) => (x - m) ** 2)) / Math.max(1, n - 1)) || 1, h = sd * n ** -0.2 * f, lo = Math.min(...v) - 3 * h, hi = Math.max(...v) + 3 * h;
    const x = Array.from({ length: 200 }, (_, i) => lo + ((hi - lo) * i) / 199);
    return { x, y: x.map((t) => sum(v.map((q) => Math.exp(-(((t - q) / h) ** 2) / 2))) / (n * h * Math.sqrt(2 * Math.PI))) };
  }
  function fit(p) { const n = p.length, mx = sum(p.map((q) => q[0])) / n, my = sum(p.map((q) => q[1])) / n, sxy = sum(p.map((q) => (q[0] - mx) * (q[1] - my))), sxx = sum(p.map((q) => (q[0] - mx) ** 2)), syy = sum(p.map((q) => (q[1] - my) ** 2)); return { b: sxy / sxx, a: my - (sxy / sxx) * mx, r: sxy / Math.sqrt(sxx * syy) }; }

  function traces(s, frame, still) {
    const o = s.o, C = PAL[o.pal].c, { rows } = slice(s, frame), t = s.type, name = (i) => esc(s.cols[i]), X = rows.map((r) => esc(r[s.x]));
    const anim = s.frame != null; /* có trục thời gian thì giữ thứ tự cố định để cột không nhảy chỗ */
    const col = (r, i, k) => (s.ys.length === 1 && o.hl !== "" ? (String(r[s.x]) === String(o.hl) ? "#d9701a" : "#b4bfd1") : C[k % 8]);
    const lab = (v) => v.map((x) => vn(x, 1));
    if (t === "cot" || t === "thanh") {
      let V = s.ys.map((y) => rows.map((r) => num(r[y]) || 0));
      if (o.mode === "phantram" && s.ys.length > 1) { const T = rows.map((_, i) => sum(V.map((v) => v[i]))); V = V.map((v) => v.map((x, i) => (T[i] ? (x / T[i]) * 100 : 0))); }
      return s.ys.map((y, k) => ({ type: "bar", name: name(y), orientation: t === "thanh" ? "h" : "v", [t === "thanh" ? "y" : "x"]: X, [t === "thanh" ? "x" : "y"]: V[k], opacity: o.op, marker: { color: rows.map((r) => col(r, y, k)) }, ...(o.labels ? { text: lab(V[k]), textposition: o.mode === "nhom" ? "outside" : "inside", cliponaxis: false } : {}) }));
    }
    if (t === "duong" || t === "vung") return s.ys.map((y, k) => ({ type: "scatter", mode: (o.marker > 0 && t === "duong" ? "lines+markers" : "lines") + (o.labels ? "+text" : ""), name: name(y), x: X, y: rows.map((r) => num(r[y])), opacity: o.op, line: { color: C[k % 8], width: o.line, dash: o.dash, shape: o.smooth ? "spline" : "linear" }, marker: { size: o.marker }, ...(o.labels ? { text: lab(rows.map((r) => num(r[y]))), textposition: "top center" } : {}), ...(t === "vung" ? { stackgroup: "a" } : {}) }));
    if (t === "tron" || t === "vong") return [{ type: "pie", labels: X, values: rows.map((r) => num(r[s.ys[0]]) || 0), hole: t === "vong" ? o.hole : 0, sort: false, direction: "clockwise", opacity: o.op, textinfo: o.labels ? "label+percent" : "percent", marker: { colors: rows.map((r, i) => (o.hl !== "" ? (String(r[s.x]) === String(o.hl) ? "#d9701a" : "#b4bfd1") : C[i % 8])), line: { color: "#fff", width: 1.5 } } }];
    if (t === "diem" || t === "bong") {
      const gs = s.group == null ? [null] : uniq(s.rows.map((r) => String(r[s.group]))), mx = t === "bong" ? Math.max(...s.rows.map((r) => num(r[s.size]) || 0)) : 1;
      const out = gs.map((g, k) => { const q = g == null ? rows : rows.filter((r) => String(r[s.group]) === g); return { type: "scatter", mode: "markers", name: g == null ? name(s.ys[0]) : esc(g), x: q.map((r) => num(r[s.x])), y: q.map((r) => num(r[s.ys[0]])), text: q.map((r) => r.map((v, i) => `${name(i)}: ${esc(v)}`).join("<br>")), hoverinfo: "text", opacity: t === "bong" ? Math.min(o.op, 0.75) : o.op, marker: { color: C[k % 8], size: t === "bong" ? q.map((r) => num(r[s.size]) || 0) : o.marker, ...(t === "bong" ? { sizemode: "area", sizeref: (2 * mx) / (o.marker * 7) ** 2, sizemin: 2 } : {}), line: { color: "#fff", width: 1 } } }; });
      if (o.trend) { const p = rows.map((r) => [num(r[s.x]), num(r[s.ys[0]])]).filter((q) => !isNaN(q[0] + q[1])), f = fit(p), xs = [Math.min(...p.map((q) => q[0])), Math.max(...p.map((q) => q[0]))]; out.push({ type: "scatter", mode: "lines", name: `Xu hướng, r = ${vn(f.r)}`, x: xs, y: xs.map((v) => f.a + f.b * v), line: { color: "#16233f", width: 2, dash: "dash" }, hoverinfo: "skip" }); }
      return out;
    }
    const V = (y) => rows.map((r) => num(r[y])).filter((v) => !isNaN(v));
    if (t === "hist") { const v = V(s.ys[0]), lo = Math.min(...v), hi = Math.max(...v), w = (hi - lo) / o.bins || 1, h = Array(o.bins).fill(0); v.forEach((x) => h[Math.min(o.bins - 1, Math.floor((x - lo) / w))]++); return [{ type: "bar", name: name(s.ys[0]), x: h.map((_, i) => lo + (i + 0.5) * w), y: h, width: w, opacity: o.op, marker: { color: C[0], line: { color: "#fff", width: 1 } }, hovertext: h.map((c, i) => `${vn(lo + i * w)} đến ${vn(lo + (i + 1) * w)}: ${c}`), hoverinfo: "text", ...(o.labels ? { text: h.map(String), textposition: "outside", cliponaxis: false } : {}) }]; }
    if (t === "matdo") return s.ys.map((y, k) => { const d = kde(V(y), o.bw); return { type: "scatter", mode: "lines", name: name(y), x: d.x, y: d.y, fill: "tozeroy", opacity: o.op, line: { color: C[k % 8], width: o.line }, fillcolor: C[k % 8] + "33" }; });
    if (t === "hop") { const gs = s.group == null ? [null] : uniq(rows.map((r) => String(r[s.group]))); return gs.map((g, k) => ({ type: "box", name: g == null ? name(s.ys[0]) : esc(g), y: rows.filter((r) => g == null || String(r[s.group]) === g).map((r) => num(r[s.ys[0]])), quartilemethod: "linear", marker: { color: C[k % 8], size: o.marker }, line: { width: o.line }, opacity: o.op, boxpoints: "outliers" })); }
    return [{ type: "heatmap", x: s.ys.map(name), y: X, z: rows.map((r) => s.ys.map((y) => num(r[y]))), colorscale: [[0, "#eef7f7"], [0.5, "#5ba9ae"], [1, "#0b4f55"]], xgap: 1.5, ygap: 1.5, ...(o.labels ? { texttemplate: "%{z}" } : {}) }];
  }

  function build(spec) {
    const s = norm(spec), o = s.o, T = TYPES[s.type], frames = s.frame == null ? [] : uniq(s.rows.map((r) => String(r[s.frame]))), last = frames.length ? frames[frames.length - 1] : null;
    const pie = s.type === "tron" || s.type === "vong", hor = s.type === "thanh", bar = hor || s.type === "cot";
    const data = traces(s, last), ax = (t, g) => ({ title: { text: esc(t), standoff: 12 }, automargin: true, showgrid: g && o.grid, gridcolor: "#dfe5ef", zeroline: false, linecolor: "#8b99b3", ticks: "" });
    const L = { width: Math.round(o.w * 84), height: Math.round(o.h * 84), title: { text: esc(o.title), x: 0.02, xanchor: "left", font: { size: o.font * 1.35 } }, font: { family: '"Be Vietnam Pro",sans-serif', size: o.font, color: "#16233f" }, separators: ",.", paper_bgcolor: "#fff", plot_bgcolor: "#fff",
      margin: { l: 60, r: 24, t: o.title ? 40 + o.font * 2 : 40, b: 56 }, showlegend: o.legend !== "an" && (pie || data.length > 1), legend: o.legend === "phai" || (pie && data[0].labels.length > 6) ? {} : { orientation: "h", x: 0, y: 1.01, yanchor: "bottom" }, bargap: o.gap, barmode: o.mode === "nhom" ? "group" : "stack", hovermode: "closest" };
    if (!pie) {
      const vx = hor ? "xaxis" : "yaxis", cx = hor ? "yaxis" : "xaxis", noX = T.noX, num2 = T.num || s.type === "hist" || s.type === "matdo";
      const xl = o.xl || (hor ? (s.ys.length === 1 ? s.cols[s.ys[0]] : "") : noX ? (s.type === "hop" ? "" : s.cols[s.ys[0]] || "") : s.type === "nhiet" ? "" : s.cols[s.x]);
      const yl = o.yl || (hor ? s.cols[s.x] : s.type === "hist" ? "Tần suất" : s.type === "matdo" ? "Mật độ" : s.ys.length === 1 ? s.cols[s.ys[0]] : "");
      L.xaxis = ax(xl, hor || num2); L.yaxis = ax(yl, !hor);
      if (!num2 && s.type !== "hop") L[cx].type = "category";
      if (hor || s.type === "nhiet") L.yaxis.autorange = "reversed";
      if (bar || s.type === "duong" || s.type === "vung" || s.type === "hist" || s.type === "matdo") {
        /* Khoảng trục chung cho mọi khung hình để chuyển động không đánh lừa mắt */
        const all = (frames.length ? frames : [null]).map((f) => traces(s, f)), pick = (d) => (hor ? d.x : d.y), st = (bar && o.mode !== "nhom") || s.type === "vung";
        const hi = Math.max(...all.map((d) => (st ? Math.max(...pick(d[0]).map((_, i) => sum(d.map((q) => Math.max(0, pick(q)[i] || 0))))) : Math.max(...d.flatMap(pick).filter((v) => !isNaN(v)))))), lo = Math.min(...all.flatMap((d) => d.flatMap(pick)).filter((v) => !isNaN(v)));
        const from = o.min !== "" && !isNaN(num(o.min)) ? num(o.min) : o.zero || s.type === "vung" ? Math.min(0, lo * 1.08) : lo - (hi - lo) * 0.15;
        L[vx].range = [from, bar && o.mode === "phantram" && s.ys.length > 1 ? 100 : hi + (hi - from) * (o.labels ? 0.1 : 0.05)]; L[vx].autorange = undefined;
        if (o.mode === "phantram" && bar && s.ys.length > 1) L[vx].ticksuffix = "%";
      } else if (frames.length && T.num) { const R = (c) => { const v = s.rows.map((r) => num(r[c])).filter((x) => !isNaN(x)), a = Math.min(...v), b = Math.max(...v); return [a - (b - a) * 0.14, b + (b - a) * 0.18]; }; L.xaxis.range = R(s.x); L.yaxis.range = R(s.ys[0]); }
    }
    if (s.type === "vong") L.annotations = [{ text: vn(sum(data[0].values), 0), showarrow: false, font: { size: o.font * 1.5 } }];
    let F = [];
    if (frames.length) {
      F = frames.map((f) => ({ name: f, data: traces(s, f), layout: s.type === "vong" ? { annotations: [{ text: vn(sum(traces(s, f)[0].values), 0), showarrow: false, font: { size: o.font * 1.5 } }] } : {} }));
      L.margin.b = 118; L.height += 56;
      const go = (d) => ({ mode: "immediate", frame: { duration: d, redraw: pie || s.type === "nhiet" }, transition: { duration: d * 0.6, easing: "cubic-in-out" } });
      L.sliders = [{ active: frames.length - 1, x: 0.14, len: 0.86, y: 0, yanchor: "top", pad: { t: 52 }, currentvalue: { prefix: esc(s.cols[s.frame]) + ": ", xanchor: "right" }, steps: frames.map((f) => ({ label: esc(f), method: "animate", args: [[f], go(250)] })) }];
      L.updatemenus = [{ type: "buttons", showactive: false, x: 0, y: 0, xanchor: "left", yanchor: "top", pad: { t: 58 }, buttons: [{ label: "Chạy", method: "animate", args: [frames, { ...go(800), fromcurrent: false }] }] }];
    }
    return { data, layout: L, frames: F };
  }
  /* Vẽ vào el. live = false thì là ảnh tĩnh. fit: co theo khung chứa. */
  async function ve(el, spec, opt) {
    opt = opt || {}; const s = norm(spec), er = check(s);
    if (er.length) { Plotly.purge(el); el.innerHTML = `<p class="trong">${er.map(esc).join(" ")}</p>`; return null; }
    if (el.querySelector(".trong")) el.innerHTML = "";
    const b = build(opt.live === false ? { ...s, frame: null, rows: s.frame == null ? s.rows : s.rows.filter((r, _, a) => String(r[s.frame]) === String(a[a.length - 1][s.frame])) } : s);
    if (opt.fit) { const w = el.clientWidth || 320; b.layout.width = w; b.layout.height = Math.round(opt.fit * w) + (b.frames.length ? 56 : 0); b.layout.font.size = Math.min(s.o.font, w < 420 ? 11 : 13); }
    if (opt.layout) opt.layout(b.layout);
    await Plotly.newPlot(el, { data: b.data, layout: b.layout, frames: b.frames, config: { staticPlot: opt.live === false, displaylogo: false, responsive: false, displayModeBar: opt.bar ? true : false, modeBarButtonsToRemove: ["select2d", "lasso2d", "autoScale2d"] } });
    return b;
  }

  /* ---------- Viết code Python ---------- */
  const q = (s) => JSON.stringify(String(s));
  function frameOf(s) {
    const used = uniq([s.type === "hist" || TYPES[s.type].noX ? null : s.x, ...s.ys, TYPES[s.type].size ? s.size : null, TYPES[s.type].group ? s.group : null, s.frame].filter((c) => c != null));
    return "df = pd.DataFrame({\n" + used.map((c) => { const n = isNum(s.rows, c) && (c !== s.x || TYPES[s.type].num); const v = s.rows.map((r) => (n ? (isNaN(num(r[c])) ? "None" : String(num(r[c]))) : q(r[c]))); return `    ${q(s.cols[c])}: [${v.join(", ")}],`; }).join("\n") + "\n})\n";
  }
  function prep(s, ngoai) {
    const T = TYPES[s.type], o = s.o; let c = "";
    if (T.noX || T.num) return "d = df\n";
    const ks = uniq(s.rows.map((r) => String(r[s.x]) + (s.frame == null ? "" : "|" + r[s.frame]))), Y = `[${s.ys.map((y) => q(s.cols[y])).join(", ")}]`;
    c += `cot = ${Y}\n`;
    const by = ngoai && s.frame != null ? `[${q(s.cols[s.frame])}, ${q(s.cols[s.x])}]` : q(s.cols[s.x]);
    c += ks.length < s.rows.length ? `d = df.groupby(${by}, sort=False)[cot].${s.agg === "mean" ? "mean" : "sum"}().reset_index()   # gộp các dòng trùng nhóm\n` : "d = df\n";
    if (o.sort !== "khong" && s.type !== "nhiet" && !(ngoai && s.frame != null)) c += `d = d.loc[d[cot].sum(axis=1).sort_values(ascending=${o.sort === "tang" ? "True" : "False"}).index]\n`;
    if ((s.type === "cot" || s.type === "thanh") && o.mode === "phantram" && s.ys.length > 1) c += (ngoai ? "d = d.copy()\n" : "d = d.copy()\n") + "d[cot] = d[cot].div(d[cot].sum(axis=1), axis=0) * 100   # đổi sang phần trăm\n";
    return c;
  }
  const PYDASH = { solid: "-", dash: "--", dot: ":" };
  function labels(s) { const T = TYPES[s.type], hor = s.type === "thanh"; return { x: s.o.xl || (hor ? (s.ys.length === 1 ? s.cols[s.ys[0]] : "") : T.noX ? (s.type === "hop" ? "" : s.cols[s.ys[0]]) : s.type === "nhiet" ? "" : s.cols[s.x]), y: s.o.yl || (hor ? s.cols[s.x] : s.type === "hist" ? "Tần suất" : s.type === "matdo" ? "Mật độ" : s.ys.length === 1 ? s.cols[s.ys[0]] : "") }; }
  function py(spec) {
    const s = norm(spec); if (check(s).length) return "# " + check(s).join(" ");
    const o = s.o, t = s.type, C = PAL[o.pal].c, pie = t === "tron" || t === "vong", l = labels(s), X = q(s.cols[s.x]), Y = q(s.cols[s.ys[0]]);
    let c = "import numpy as np\nimport pandas as pd\nimport matplotlib.pyplot as plt\n\n" + frameOf(s);
    if (s.frame != null) { const v = s.rows.map((r) => r[s.frame]), k = v[v.length - 1]; c += `# Biểu đồ tĩnh chỉ vẽ được một thời điểm; bản động xem ở thẻ plotly\ndf = df[df[${q(s.cols[s.frame])}] == ${isNum(s.rows, s.frame) ? num(k) : q(k)}]\n`; }
    c += prep(s);
    c += `mau = [${C.map(q).join(", ")}]\n\nplt.rcParams["font.size"] = ${o.font}\nfig, ax = plt.subplots(figsize=(${o.w}, ${o.h}))\n`;
    const hl = o.hl !== "" && s.ys.length === 1, al = o.op < 1 ? `, alpha=${o.op}` : "";
    if (t === "cot" || t === "thanh") {
      const f = t === "thanh" ? "barh" : "bar", wd = t === "thanh" ? "height" : "width", w = +(1 - o.gap).toFixed(2);
      c += "vt = np.arange(len(d))\n";
      if (hl) c += `mau_cot = ["#d9701a" if v == ${q(o.hl)} else "#b4bfd1" for v in d[${X}].astype(str)]   # chỉ nhấn một nhóm\n`;
      if (o.mode === "nhom" || s.ys.length === 1) c += `rong = ${w} / len(cot)\nfor i, c in enumerate(cot):\n    b = ax.${f}(vt + (i - (len(cot) - 1) / 2) * rong, d[c], ${wd}=rong, label=c, color=${hl ? "mau_cot" : "mau[i % 8]"}${al})\n${o.labels ? '    ax.bar_label(b, fmt="%.4g", padding=3)\n' : ""}`;
      else c += `day = np.zeros(len(d))\nfor i, c in enumerate(cot):\n    b = ax.${f}(vt, d[c], ${wd}=${w}, ${t === "thanh" ? "left" : "bottom"}=day, label=c, color=mau[i % 8]${al})\n${o.labels ? '    ax.bar_label(b, fmt="%.4g", label_type="center", color="white")\n' : ""}    day = day + d[c].to_numpy()\n`;
      c += t === "thanh" ? `ax.set_yticks(vt, d[${X}])\nax.invert_yaxis()\n` : `ax.set_xticks(vt, d[${X}])\n`;
    } else if (t === "duong") {
      c += `for i, c in enumerate(cot):\n    ax.${"plot"}(d[${X}].astype(str), d[c], linestyle="${PYDASH[o.dash]}", linewidth=${o.line}${o.marker > 0 ? `, marker="o", markersize=${o.marker}` : ""}, label=c, color=mau[i % 8]${al})\n`;
      if (o.labels) c += `    for x, y in zip(range(len(d)), d[c]):\n        ax.annotate(f"{y:g}", (x, y), textcoords="offset points", xytext=(0, 7), ha="center")\n`;
      if (o.smooth) c += "# matplotlib nối thẳng các điểm. Đường cong chỉ là vẽ cho mượt, không thêm thông tin\n";
    } else if (t === "vung") c += `ax.stackplot(d[${X}].astype(str), *[d[c] for c in cot], labels=cot, colors=mau${al})\n`;
    else if (pie) {
      c += (hl ? `mau_phan = ["#d9701a" if v == ${q(o.hl)} else "#b4bfd1" for v in d[${X}].astype(str)]\n` : "") + `ax.pie(d[${Y}], labels=${o.labels ? `d[${X}]` : "None"}, autopct="%.1f%%", startangle=90, counterclock=False,\n       colors=${hl ? "mau_phan" : "mau"}, wedgeprops={"edgecolor": "white"${t === "vong" ? `, "width": ${+(1 - o.hole).toFixed(2)}` : ""}}${t === "vong" ? `, pctdistance=${+((1 + o.hole) / 2).toFixed(2)}` : ""})\n` + (t === "vong" ? `ax.text(0, 0, f"{d[${Y}].sum():,.0f}", ha="center", va="center", fontsize=${Math.round(o.font * 1.5)})\n` : "");
    } else if (t === "diem" || t === "bong") {
      const sz = t === "bong" ? `(${o.marker * 5} ** 2) * g[${q(s.cols[s.size])}] / df[${q(s.cols[s.size])}].max()` : `${o.marker ** 2}`;
      c += s.group == null ? `g = d\nax.scatter(g[${X}], g[${Y}], s=${sz}, color=mau[0], edgecolor="white"${t === "bong" ? ", alpha=0.75" : al})\n` : `for i, (ten, g) in enumerate(d.groupby(${q(s.cols[s.group])}, sort=False)):\n    ax.scatter(g[${X}], g[${Y}], s=${sz}, label=ten, color=mau[i % 8], edgecolor="white"${t === "bong" ? ", alpha=0.75" : al})\n`;
      if (o.trend) c += `b, a = np.polyfit(d[${X}], d[${Y}], 1)\nr = np.corrcoef(d[${X}], d[${Y}])[0, 1]\nxs = np.array([d[${X}].min(), d[${X}].max()])\nax.plot(xs, a + b * xs, "--", color="#16233f", label=f"Xu hướng, r = {r:.2f}")\n`;
    } else if (t === "hist") c += `dem, moc, cac_cot = ax.hist(d[${Y}].dropna(), bins=${o.bins}, color=mau[0], edgecolor="white"${al})\n${o.labels ? "ax.bar_label(cac_cot)\n" : ""}`;
    else if (t === "matdo") c += `for i, c in enumerate([${s.ys.map((y) => q(s.cols[y])).join(", ")}]):\n    v = d[c].dropna().to_numpy()\n    h = v.std(ddof=1) * len(v) ** -0.2 * ${o.bw}          # độ rộng cửa sổ\n    x = np.linspace(v.min() - 3 * h, v.max() + 3 * h, 200)\n    y = np.exp(-((x[:, None] - v) / h) ** 2 / 2).sum(axis=1) / (len(v) * h * np.sqrt(2 * np.pi))\n    ax.plot(x, y, color=mau[i % 8], linewidth=${o.line}, label=c)\n    ax.fill_between(x, y, color=mau[i % 8], alpha=0.2)\n`;
    else if (t === "hop") c += s.group == null ? `ax.boxplot(d[${Y}].dropna(), tick_labels=[${Y}])\n` : `nhom = d.groupby(${q(s.cols[s.group])}, sort=False)[${Y}]\nax.boxplot([g.dropna() for _, g in nhom], tick_labels=[ten for ten, _ in nhom])\n`;
    else c += `im = ax.imshow(d[cot], cmap="GnBu", aspect="auto")\nfig.colorbar(im)\nax.set_xticks(range(len(cot)), cot)\nax.set_yticks(range(len(d)), d[${X}])\n${o.labels ? `for i in range(len(d)):\n    for j in range(len(cot)):\n        ax.text(j, i, f"{d[cot].iloc[i, j]:g}", ha="center", va="center")\n` : ""}`;
    c += "\n";
    if (o.title) c += `ax.set_title(${q(o.title)}, loc="left", fontsize=${Math.round(o.font * 1.35)})\n`;
    if (!pie) {
      if (l.x) c += `ax.set_xlabel(${q(l.x)})\n`; if (l.y) c += `ax.set_ylabel(${q(l.y)})\n`;
      if (["cot", "thanh", "duong", "vung"].includes(t)) { const f = t === "thanh" ? "xlim" : "ylim", side = t === "thanh" ? "left" : "bottom"; if (o.min !== "" && !isNaN(num(o.min))) c += `ax.set_${f}(${side}=${num(o.min)})\n`; else if (!o.zero && t !== "vung") c += (t === "duong" ? "" : `ax.set_${f}(${side}=d[cot].min().min() * 0.95)   # trục không bắt đầu từ 0, dễ gây hiểu sai\n`); else if (t === "duong") c += "ax.set_ylim(bottom=0)\n"; }
      if (o.grid && t !== "nhiet") c += `ax.grid(axis="${t === "thanh" ? "x" : t === "diem" || t === "bong" ? "both" : "y"}", color="#dfe5ef")\nax.set_axisbelow(True)\n`;
      c += 'ax.spines[["top", "right"]].set_visible(False)\n';
    }
    const lg = o.legend !== "an" && (pie ? !o.labels : ["diem", "bong"].includes(t) ? s.group != null || o.trend : t !== "hist" && t !== "hop" && t !== "nhiet" && s.ys.length > 1);
    if (lg) c += pie ? `ax.legend(d[${X}], loc="center left", bbox_to_anchor=(1, 0.5))\n` : o.legend === "phai" ? 'ax.legend(loc="upper left", bbox_to_anchor=(1, 1), frameon=False)\n' : "ax.legend(frameon=False)\n";
    return c + "plt.tight_layout()\nplt.show()\n";
  }
  function pyDong(spec) {
    const s = norm(spec); if (check(s).length) return "# " + check(s).join(" ");
    const o = s.o, t = s.type, C = PAL[o.pal].c, l = labels(s), X = q(s.cols[s.x]), Y = q(s.cols[s.ys[0]]), one = s.ys.length === 1, W = Math.round(o.w * 84), H = Math.round(o.h * 84) + (s.frame == null ? 0 : 80);
    let c = "import numpy as np\nimport pandas as pd\nimport plotly.express as px\n\n" + frameOf(s) + prep(s, true) + `mau = [${C.map(q).join(", ")}]\n\n`;
    const fr = s.frame == null || ["hist", "matdo", "hop", "nhiet"].includes(t) ? "" : `, animation_frame=${q(s.cols[s.frame])}`, base = `${fr}, color_discrete_sequence=mau,\n             title=${q(o.title)}, width=${W}, height=${H}`, lb = one ? "" : `, labels={"value": ${q(l[t === "thanh" ? "x" : "y"])}, "variable": ""}`;
    const bm = o.mode === "nhom" ? "group" : "stack", hor = t === "thanh";
    if (t === "cot" || hor) c += `fig = px.bar(d, ${hor ? `y=${X}, x=cot, orientation="h"` : `x=${X}, y=cot`}, barmode="${bm}"${o.labels ? ", text_auto=True" : ""}${base}${lb})\n` + (hor ? 'fig.update_yaxes(autorange="reversed")\n' : "") + (fr ? `fig.update_${hor ? "x" : "y"}axes(range=[0, d[cot].max().max() * 1.08])   # giữ trục cố định khi chuyển động\n` : "");
    else if (t === "duong") c += `fig = px.line(d, x=${X}, y=cot, markers=${o.marker > 0 ? "True" : "False"}${o.smooth ? ', line_shape="spline"' : ""}${base}${lb})\nfig.update_traces(line_width=${o.line})\n${fr ? "fig.update_yaxes(range=[0, d[cot].max().max() * 1.08])\n" : o.zero ? 'fig.update_yaxes(rangemode="tozero")\n' : ""}`;
    else if (t === "vung") c += `fig = px.area(d, x=${X}, y=cot${base}${lb})\n`;
    else if (t === "tron" || t === "vong") { if (s.frame != null) c += `# px.pie không có animation_frame nên chỉ vẽ thời điểm cuối\nd = d[d[${q(s.cols[s.frame])}] == d[${q(s.cols[s.frame])}].iloc[-1]]\n`; c += `fig = px.pie(d, names=${X}, values=${Y}, hole=${t === "vong" ? o.hole : 0}, color_discrete_sequence=mau,\n             title=${q(o.title)}, width=${W}, height=${H})\n`; }
    else if (t === "diem" || t === "bong") c += `fig = px.scatter(d, x=${X}, y=${Y}${t === "bong" ? `, size=${q(s.cols[s.size])}, size_max=${o.marker * 4}` : ""}${s.group == null ? "" : `, color=${q(s.cols[s.group])}`}${base})\n` + (t === "diem" ? `fig.update_traces(marker_size=${o.marker})\n` : "") + (fr ? `for truc, c in [("x", ${X}), ("y", ${Y})]:\n    a, b = d[c].min(), d[c].max()\n    getattr(fig, f"update_{truc}axes")(range=[a - (b - a) * 0.15, b + (b - a) * 0.15])\n` : "");
    else if (t === "hist") c += `fig = px.histogram(d, x=${Y}, nbins=${o.bins}${base})   # nbins là số khoảng tối đa, plotly tự làm tròn\n`;
    else if (t === "matdo") c += `ve = []\nfor c in [${s.ys.map((y) => q(s.cols[y])).join(", ")}]:\n    v = d[c].dropna().to_numpy()\n    h = v.std(ddof=1) * len(v) ** -0.2 * ${o.bw}\n    x = np.linspace(v.min() - 3 * h, v.max() + 3 * h, 200)\n    y = np.exp(-((x[:, None] - v) / h) ** 2 / 2).sum(axis=1) / (len(v) * h * np.sqrt(2 * np.pi))\n    ve.append(pd.DataFrame({"x": x, "Mật độ": y, "Biến": c}))\nfig = px.area(pd.concat(ve), x="x", y="Mật độ", color="Biến"${base})\nfig.for_each_trace(lambda t: t.update(stackgroup=None, fill="tozeroy"))\n`;
    else if (t === "hop") c += `fig = px.box(d, y=${Y}${s.group == null ? "" : `, x=${q(s.cols[s.group])}, color=${q(s.cols[s.group])}`}${base})\n`;
    else c += `fig = px.imshow(d.set_index(${X})[cot], color_continuous_scale="GnBu", aspect="auto"${o.labels ? ", text_auto=True" : ""},\n             title=${q(o.title)}, width=${W}, height=${H})\n`;
    if (!["tron", "vong"].includes(t)) c += `fig.update_layout(xaxis_title=${q(l.x)}, yaxis_title=${q(l.y)}, template="plotly_white")\n`;
    return c + "fig.show()\n";
  }
  window.BieuDo = { TYPES, PAL, DEF, ve, build, py, pyDong, num, isNum, norm, check, fit, kde, esc, vn, uniq, sum };
})();
