/* Bộ tính DAX nhỏ cho bài học, chạy trên mô hình sao DuLieu.SAO. Chỉ có phần DAX dùng trong chương 4.
   Dax.tinh(chuỗi, ngữ cảnh, measures) trả về giá trị. Ngữ cảnh: {f: {"Bảng[Cột]": Set}, r: Set dòng BanHang | null} */
(function (root) {
  "use strict";
  const S = root.DuLieu.SAO, KHOA = { SanPham: "MaSP", CuaHang: "MaCH", Lich: "MaThang" }, FACT = "BanHang";
  const COT = Object.fromEntries(Object.keys(S).map((t) => [t, Object.keys(S[t][0])]));
  const TRA = Object.fromEntries(Object.entries(KHOA).map(([t, k]) => [t, new Map(S[t].map((r) => [r[k], r]))]));
  const loi = (m) => { throw new Error(m); };
  const low = (s) => s.toLowerCase(), key = (t, c) => `${t}[${c}]`;
  const tim = (t) => Object.keys(S).find((x) => low(x) === low(t)) || loi(`Không có bảng ${t}. Các bảng: ${Object.keys(S).join(", ")}.`);
  const timCot = (t, c) => { t = tim(t); return key(t, COT[t].find((x) => low(x) === low(c)) || loi(`Bảng ${t} không có cột ${c}. Các cột: ${COT[t].join(", ")}.`)); };
  const tach = (k) => { const i = k.indexOf("["); return [k.slice(0, i), k.slice(i + 1, -1)]; };

  /* ---- Tách chữ và cú pháp ---- */
  function chu(s) {
    const re = /\s+|--[^\n]*|\/\/[^\n]*|"((?:[^"]|"")*)"|'([^']+)'|\[([^\]]+)\]|(\d+(?:\.\d+)?)|([\p{L}_][\p{L}\p{N}_]*)|(&&|\|\||<>|<=|>=|[-+*\/^&=<>(){},;])/uy, o = [];
    while (re.lastIndex < s.length) { const at = re.lastIndex, m = re.exec(s); if (!m) loi(`Không đọc được ký tự ${s[at]}.`); if (m[1] != null) o.push(["s", m[1].replace(/""/g, '"')]); else if (m[2]) o.push(["q", m[2]]); else if (m[3]) o.push(["c", m[3].trim()]); else if (m[4]) o.push(["n", +m[4]]); else if (m[5]) o.push(["w", m[5]]); else if (m[6]) o.push(["o", m[6] === ";" ? "," : m[6]]); }
    return o;
  }
  function doc(s) {
    const T = chu(s); let i = 0; const la = (v) => T[i] && T[i][0] === "o" && T[i][1] === v, an = (v) => (la(v) ? (i++, true) : false), can = (v) => an(v) || loi(T[i] ? `Thiếu dấu ${v} trước "${T[i][1]}".` : `Công thức chưa đóng, thiếu dấu ${v}.`), tu = (v) => T[i] && T[i][0] === "w" && low(T[i][1]) === v;
    const hai = (ops, next) => () => { let a = next(); for (;;) { const o = ops.find(la); if (!o) return a; i++; a = { k: "hai", o, a, b: next() }; } };
    const bien = () => {
      if (!tu("var")) return or();
      const v = []; while (tu("var")) { i++; const n = T[i++]; if (!n || n[0] !== "w") loi("Sau VAR phải là tên biến."); can("="); v.push([low(n[1]), or()]); }
      if (!tu("return")) loi("Có VAR thì phải có RETURN."); i++; return { k: "var", v, e: or() };
    };
    const mu = () => { const a = don(); return an("^") ? { k: "hai", o: "^", a, b: mu() } : a; };
    const dau = () => (an("-") ? { k: "am", a: dau() } : an("+") ? dau() : mu());
    const nhan = hai(["*", "/"], dau), cong = hai(["+", "-"], nhan), noi = hai(["&"], cong);
    const sosanh = () => { let a = noi(); for (;;) { const o = ["<>", "<=", ">=", "=", "<", ">"].find(la); if (o) { i++; a = { k: "hai", o, a, b: noi() }; } else if (tu("in")) { i++; can("{"); const L = []; do L.push(noi()); while (an(",")); can("}"); a = { k: "in", a, L }; } else return a; } };
    const and = hai(["&&"], sosanh), or = hai(["||"], and);
    function don() {
      const t = T[i++]; if (!t) loi("Công thức chưa viết xong.");
      if (t[0] === "n" || t[0] === "s") return { k: "hs", v: t[1] };
      if (t[0] === "c") return { k: "ms", n: t[1] };
      if (t[0] === "o" && t[1] === "(") { const e = or(); can(")"); return e; }
      if (t[0] === "q" || t[0] === "w") {
        if (T[i] && T[i][0] === "c") return { k: "cot", c: timCot(t[1], T[i++][1]) };
        if (t[0] === "w" && an("(")) { const a = []; if (!an(")")) { do a.push(or()); while (an(",")); can(")"); } const n = t[1].toUpperCase(); if (!HAM[n]) loi(`Trang này chưa có hàm ${n}. Kiểm tra chính tả, hoặc thử trên Power BI Desktop.`); return { k: "ham", n, a }; }
        return { k: "ten", n: t[1] };
      }
      loi(`Dấu ${t[1]} đặt sai chỗ.`);
    }
    const e = bien(); if (i < T.length) loi(`Thừa phần từ "${T[i][1]}" trở đi. Có thể thiếu dấu phẩy hoặc dấu ngoặc.`); return e;
  }

  /* ---- Dòng và bảng ---- */
  const quaDim = (t, f, r) => { for (const c of COT[t]) { const s = f[key(t, c)]; if (s && !s.has(r[c])) return false; } return true; };
  function dong(t, cx) {
    if (t !== FACT) return S[t].filter((r) => quaDim(t, cx.f, r));
    const ds = Object.keys(KHOA).filter((d) => COT[d].some((c) => cx.f[key(d, c)])).map((d) => [KHOA[d], new Set(S[d].filter((r) => quaDim(d, cx.f, r)).map((r) => r[KHOA[d]]))]);
    return S[FACT].filter((r) => (!cx.r || cx.r.has(r)) && ds.every(([k, s]) => s.has(r[k])) && quaDim(FACT, cx.f, r));
  }
  /* dòng ngữ cảnh: {t, r} của bảng gốc hoặc {m: {cột: giá trị}} của danh sách giá trị */
  function docCot(c, R) { const [t, n] = tach(c); for (let i = R.length - 1; i >= 0; i--) { const w = R[i]; if (w.m && c in w.m) return w.m[c]; if (w.t === t) return w.r[n]; } return undefined; }
  function bang(e, cx, E) {
    if (e.k === "ten") { const t = tim(e.n); return dong(t, cx).map((r) => ({ t, r })); }
    if (e.k === "ham" && BANG[e.n]) return BANG[e.n](e.a, cx, E);
    loi(e.k === "cot" ? `Chỗ này cần một bảng, không phải cột ${e.c}. Thử VALUES(${e.c}) hoặc ALL(${e.c}).` : "Chỗ này cần một bảng, ví dụ BanHang hoặc FILTER(...).");
  }
  const rieng = (c, rs) => { const [, n] = tach(c); return [...new Set(rs.map((r) => r[n]))].map((v) => ({ m: { [c]: v } })); };
  const laCot = (e) => (e && e.k === "cot" ? e.c : loi("Hàm này cần một cột, viết dạng Bảng[Cột]."));
  const BANG = {
    FILTER: (a, cx, E) => { if (a.length !== 2) loi("FILTER cần hai phần: bảng và điều kiện."); return bang(a[0], cx, E).filter((w) => tinh(a[1], cx, { ...E, R: [...E.R, w] })); },
    ALL: (a) => (a[0] && a[0].k === "ten" ? S[tim(a[0].n)].map((r) => ({ t: tim(a[0].n), r })) : a.length === 1 ? rieng(laCot(a[0]), S[tach(laCot(a[0]))[0]]) : loi("Trên trang này, ALL ở vai trò bảng chỉ nhận một bảng hoặc một cột.")),
    VALUES: (a, cx) => (a[0].k === "ten" ? bang(a[0], cx) : rieng(laCot(a[0]), dong(tach(a[0].c)[0], cx))),
    DISTINCT: (a, cx, E) => BANG.VALUES(a, cx, E),
    TOPN: (a, cx, E) => { const n = tinh(a[0], cx, E), b = bang(a[1], cx, E).map((w) => [w, a[2] ? so(tinh(a[2], cx, { ...E, R: [...E.R, w] })) : 0]).sort((x, y) => y[1] - x[1]); return b.filter((x) => n >= b.length || x[1] >= b[n - 1][1]).map((x) => x[0]); },
  };
  const so = (v) => (v == null ? 0 : v === true ? 1 : v === false ? 0 : typeof v === "string" ? (v.trim() !== "" && isFinite(v) ? +v : loi(`Không tính toán được với chữ "${v}".`)) : v);

  /* ---- Bộ lọc của CALCULATE ---- */
  function chuyen(cx, R) {
    let n = cx;
    for (const w of R) {
      if (w.m) n = { ...n, f: { ...n.f, ...Object.fromEntries(Object.entries(w.m).map(([c, v]) => [c, new Set([v])])) } };
      else if (w.t === FACT) n = { f: {}, r: new Set([w.r]) };
      else { n = boBang(n, w.t); n.f[key(w.t, KHOA[w.t])] = new Set([w.r[KHOA[w.t]]]); }
    }
    return n;
  }
  const giao = (cx, c, s) => { const o = cx.f[c]; return { ...cx, f: { ...cx.f, [c]: o ? new Set([...s].filter((v) => o.has(v))) : s } }; };
  const boBang = (cx, t) => { const f = {}; for (const c in cx.f) if (tach(c)[0] !== t && t !== FACT) f[c] = cx.f[c]; return { f, r: t === FACT ? null : cx.r }; };
  const cotTrong = (e, s = new Set()) => { if (!e || typeof e !== "object") return s; if (e.k === "cot") s.add(e.c); for (const v of Object.values(e)) if (v && typeof v === "object") (Array.isArray(v) ? v : [v]).forEach((x) => cotTrong(x, s)); return s; };
  const thoigian = (c, h) => tach(laCot(c))[0] === "Lich" || loi(`${h} cần cột ngày của bảng Lich, ví dụ Lich[MaThang].`);
  function calc(a, cx0, E) {
    if (!a.length) loi("CALCULATE cần ít nhất một biểu thức.");
    const goc = chuyen(cx0, E.R), Eg = { ...E }, viec = [];
    for (const e of a.slice(1)) {
      if (e.k === "ham" && (e.n === "ALL" || e.n === "REMOVEFILTERS")) { viec.push([0, (c) => { if (!e.a.length) return { f: {}, r: null }; for (const x of e.a) { if (x.k === "ten") c = boBang(c, tim(x.n)); else { const f = { ...c.f }; delete f[laCot(x)]; c = { ...c, f }; } } return c; }]); }
      else if (e.k === "ham" && e.n === "ALLEXCEPT") { const t = tim(e.a[0].n), giu = e.a.slice(1).map(laCot); viec.push([0, (c) => { const n = boBang(c, t); giu.forEach((g) => { if (c.f[g]) n.f[g] = c.f[g]; }); return n; }]); }
      else if (e.k === "ham" && e.n === "SAMEPERIODLASTYEAR") { thoigian(e.a[0], e.n); const m = new Set(dong("Lich", goc).map((r) => r.MaThang - 100)); viec.push([1, (c) => { const n = boBang(c, "Lich"); n.f["Lich[MaThang]"] = m; return n; }]); }
      else if (e.k === "ham" && BANG[e.n]) { const b = bang(e, goc, Eg), all = e.n === "FILTER" && e.a[0].k === "ham" && e.a[0].n === "ALL"; viec.push([1, (c) => { if (b[0] && b[0].m || (!b.length && all && e.a[0].a[0].k === "cot")) { const k = b[0] ? Object.keys(b[0].m)[0] : e.a[0].a[0].c; return { ...c, f: { ...c.f, [k]: new Set(b.map((w) => w.m[k])) } }; } const t = b[0] ? b[0].t : FACT, n = all ? boBang(c, t) : c; return t === FACT ? { ...n, r: new Set(b.map((w) => w.r).filter((r) => !n.r || n.r.has(r))) } : giao(n, key(t, KHOA[t]), new Set(b.map((w) => w.r[KHOA[t]]))); }]); }
      else { const cs = [...cotTrong(e)]; if (cs.length !== 1) loi(cs.length ? "Mỗi điều kiện trong CALCULATE chỉ dùng một cột. Muốn dùng nhiều cột thì viết FILTER." : "Điều kiện lọc phải nhắc tới một cột, ví dụ SanPham[NhomHang] = \"Thực phẩm\"."); const c = cs[0], [t, n] = tach(c), s = new Set([...new Set(S[t].map((r) => r[n]))].filter((v) => tinh(e, goc, { ...E, R: [{ m: { [c]: v } }], loc: true }))); viec.push([1, (x) => ({ ...x, f: { ...x.f, [c]: viec.daLoc && viec.daLoc.has(c) ? new Set([...s].filter((v) => x.f[c].has(v))) : (viec.daLoc = (viec.daLoc || new Set()).add(c), s) } })]); }
    }
    let n = goc; viec.sort((x, y) => x[0] - y[0]).forEach(([, g]) => (n = g(n)));
    return tinh(a[0], n, { ...E, R: [] });
  }

  /* ---- Hàm ---- */
  const gop = (n, f) => (a, cx) => { const c = laCot(a[0]), [t, k] = tach(c), v = dong(t, cx).map((r) => r[k]).filter((x) => x != null); if (/SUM|AVERAGE/.test(n) && v.some((x) => typeof x === "string")) loi(`${n} không dùng được cho cột chữ ${c}.`); return v.length ? f(v) : null; };
  const gopX = (f) => (a, cx, E) => { if (a.length !== 2) loi("Hàm có chữ X cần hai phần: bảng và biểu thức tính trên từng dòng."); const v = bang(a[0], cx, E).map((w) => tinh(a[1], cx, { ...E, R: [...E.R, w] })).filter((x) => x != null).map(so); return v.length ? f(v) : null; };
  const cong = (v) => v.reduce((a, b) => a + b, 0), tb = (v) => cong(v) / v.length, nho = (v) => v.reduce((a, b) => (b < a ? b : a)), lon = (v) => v.reduce((a, b) => (b > a ? b : a));
  const HAM = {
    SUM: gop("SUM", cong), AVERAGE: gop("AVERAGE", tb), MIN: gop("MIN", nho), MAX: gop("MAX", lon), COUNT: gop("COUNT", (v) => v.length), COUNTA: gop("COUNTA", (v) => v.length), DISTINCTCOUNT: gop("DISTINCTCOUNT", (v) => new Set(v).size),
    COUNTROWS: (a, cx, E) => (a.length ? bang(a[0], cx, E).length : loi("COUNTROWS cần tên bảng.")) || null,
    SUMX: gopX(cong), AVERAGEX: gopX(tb), MINX: gopX(nho), MAXX: gopX(lon), COUNTX: gopX((v) => v.length),
    CALCULATE: calc,
    DIVIDE: (a, cx, E) => { const x = tinh(a[0], cx, E), y = so(tinh(a[1], cx, E)); return y === 0 ? (a[2] ? tinh(a[2], cx, E) : null) : x == null ? null : so(x) / y; },
    IF: (a, cx, E) => (tinh(a[0], cx, E) ? tinh(a[1], cx, E) : a[2] ? tinh(a[2], cx, E) : null),
    SWITCH: (a, cx, E) => { const x = tinh(a[0], cx, E); let i = 1; for (; i + 1 < a.length; i += 2) if (bangNhau(x, tinh(a[i], cx, E))) return tinh(a[i + 1], cx, E); return i < a.length ? tinh(a[i], cx, E) : null; },
    AND: (a, cx, E) => !!tinh(a[0], cx, E) && !!tinh(a[1], cx, E), OR: (a, cx, E) => !!tinh(a[0], cx, E) || !!tinh(a[1], cx, E), NOT: (a, cx, E) => !tinh(a[0], cx, E),
    TRUE: () => true, FALSE: () => false, BLANK: () => null, ISBLANK: (a, cx, E) => tinh(a[0], cx, E) == null, COALESCE: (a, cx, E) => { for (const x of a) { const v = tinh(x, cx, E); if (v != null) return v; } return null; },
    ROUND: (a, cx, E) => { const v = tinh(a[0], cx, E), m = 10 ** (a[1] ? so(tinh(a[1], cx, E)) : 0); return v == null ? null : (Math.sign(v) * Math.round(Math.abs(so(v)) * m + 1e-9)) / m; }, ABS: (a, cx, E) => { const v = tinh(a[0], cx, E); return v == null ? null : Math.abs(so(v)); },
    RELATED: (a, cx, E) => { const c = laCot(a[0]), [t, n] = tach(c), w = [...E.R].reverse().find((x) => x.t === FACT); if (!w) loi("RELATED chỉ dùng khi đang tính trên từng dòng của BanHang, ví dụ trong SUMX hoặc cột tính toán."); if (!KHOA[t]) loi("RELATED lấy cột từ bảng ở đầu 1 của quan hệ."); return TRA[t].get(w.r[KHOA[t]])[n]; },
    HASONEVALUE: (a, cx, E) => BANG.VALUES([a[0]], cx, E).length === 1,
    SELECTEDVALUE: (a, cx, E) => { const v = BANG.VALUES([a[0]], cx, E); return v.length === 1 ? Object.values(v[0].m)[0] : a[1] ? tinh(a[1], cx, E) : null; },
    RANKX: (a, cx, E) => { const g = (w) => so(tinh(a[1], cx, { ...E, R: [...E.R, w] })), x = so(tinh(a[1], cx, E)), up = a[3] && ((a[3].k === "ten" && low(a[3].n) === "asc") || a[3].v === 1); return bang(a[0], cx, E).map(g).filter((v) => (up ? v < x - 1e-9 : v > x + 1e-9)).length + 1; },
    TOTALYTD: (a, cx, E) => { thoigian(a[1], "TOTALYTD"); const c = chuyen(cx, E.R), L = dong("Lich", c); if (!L.length) return null; const m = Math.max(...L.map((r) => r.MaThang)), y = Math.floor(m / 100), n = boBang(c, "Lich"); n.f["Lich[MaThang]"] = new Set(S.Lich.map((r) => r.MaThang).filter((v) => v <= m && Math.floor(v / 100) === y)); return tinh(a[0], n, { ...E, R: [] }); },
    SAMEPERIODLASTYEAR: () => loi("SAMEPERIODLASTYEAR đặt trong CALCULATE, ở phần bộ lọc."), ALL: () => loi("ALL trả về bảng, hãy đặt trong CALCULATE, COUNTROWS hoặc hàm có chữ X."), FILTER: () => loi("FILTER trả về bảng, hãy đặt trong CALCULATE, COUNTROWS hoặc hàm có chữ X."), VALUES: () => loi("VALUES trả về bảng."), DISTINCT: () => loi("DISTINCT trả về bảng."), TOPN: () => loi("TOPN trả về bảng."), REMOVEFILTERS: () => loi("REMOVEFILTERS đặt trong CALCULATE."), ALLEXCEPT: () => loi("ALLEXCEPT trên trang này chỉ dùng trong CALCULATE."),
  };
  const bangNhau = (x, y) => (x == null || y == null ? (x == null ? (y == null || y === 0 || y === "" || y === false) : x === 0 || x === "" || x === false) : typeof x === "string" && typeof y === "string" ? low(x) === low(y) : typeof x !== typeof y && (typeof x === "string" || typeof y === "string") ? loi(`Đang so sánh số với chữ (${x} và ${y}). Số thì không đặt trong dấu nháy.`) : x === y);
  function tinh(e, cx, E) {
    switch (e.k) {
      case "hs": return e.v;
      case "am": return -so(tinh(e.a, cx, E));
      case "cot": { const v = docCot(e.c, E.R); if (v === undefined) loi(E.R.length ? `Đang ở dòng của bảng khác nên không thấy ${e.c}. Lấy cột từ bảng liên quan bằng RELATED(${e.c}).` : `Measure không đọc thẳng cột ${e.c} vì cột có nhiều dòng. Hãy gộp lại, ví dụ SUM(${e.c}).`); return v; }
      case "ten": if (E.B && low(e.n) in E.B) return E.B[low(e.n)]; return loi(Object.keys(S).some((t) => low(t) === low(e.n)) ? `${e.n} là một bảng. Cần một phép tính, ví dụ COUNTROWS(${e.n}).` : `Không hiểu "${e.n}". Tên cột viết dạng Bảng[Cột], chữ đặt trong dấu nháy kép.`);
      case "ms": { const w = [...E.R].reverse().find((x) => x.t && COT[x.t].some((c) => low(c) === low(e.n))); if (w) return w.r[COT[w.t].find((c) => low(c) === low(e.n))]; const m = Object.keys(E.M || {}).find((x) => low(x) === low(e.n)); if (!m) loi(`Chưa có measure [${e.n}]. Cột thì phải viết kèm tên bảng, ví dụ BanHang[DoanhThu].`); if (E.sau > 12) loi("Các measure đang gọi vòng lẫn nhau."); return tinh(E.M[m], chuyen(cx, E.R), { ...E, R: [], B: null, sau: (E.sau || 0) + 1 }); }
      case "var": { const B = { ...(E.B || {}) }, E2 = { ...E, B }; for (const [n, x] of e.v) B[n] = tinh(x, cx, { ...E2, B: { ...B } }); return tinh(e.e, cx, E2); }
      case "in": { const x = tinh(e.a, cx, E); return e.L.some((y) => bangNhau(x, tinh(y, cx, E))); }
      case "ham": return HAM[e.n](e.a, cx, E);
      case "hai": {
        if (e.o === "&&") return !!tinh(e.a, cx, E) && !!tinh(e.b, cx, E); if (e.o === "||") return !!tinh(e.a, cx, E) || !!tinh(e.b, cx, E);
        const x = tinh(e.a, cx, E), y = tinh(e.b, cx, E);
        switch (e.o) {
          case "=": return bangNhau(x, y); case "<>": return !bangNhau(x, y);
          case "&": return `${x ?? ""}${y ?? ""}`;
          case "+": return x == null && y == null ? null : so(x) + so(y); case "-": return x == null && y == null ? null : so(x) - so(y);
          case "*": return x == null || y == null ? null : so(x) * so(y); case "^": return so(x) ** so(y);
          case "/": return x == null ? null : so(y) === 0 ? loi("Chia cho 0. Dùng DIVIDE để ô đó để trống thay vì báo lỗi.") : so(x) / so(y);
          default: { const a = x ?? (typeof y === "string" ? "" : 0), b = y ?? (typeof x === "string" ? "" : 0); if (typeof a !== typeof b) loi("Đang so sánh số với chữ."); return e.o === "<" ? a < b : e.o === ">" ? a > b : e.o === "<=" ? a <= b : a >= b; }
        }
      }
    }
  }
  /* Tách "Tên = công thức" */
  const ten = (s) => { const m = s.match(/^\s*([^=\[\]("']+?)\s*=\s*([\s\S]+)$/); return m && !/^\s*var\s/i.test(s) ? [m[1].trim(), m[2]] : ["Measure", s]; };
  const cx = (o) => ({ f: Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, new Set([].concat(v))])), r: null });
  root.Dax = { S, COT, KHOA, FACT, doc, dong, ten, cx, tach, key, tinh: (e, c, M, R) => tinh(typeof e === "string" ? doc(e) : e, c || cx(), { R: R || [], M: M || {} }), HAM: Object.keys(HAM) };
})(typeof window !== "undefined" ? window : global);
