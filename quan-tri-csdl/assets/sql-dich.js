/* Dịch cây truy vấn sang SQLite, đồng thời kiểm tra tên bảng, tên cột, kiểu dữ liệu và quy tắc GROUP BY */
(function (root) {
  "use strict";
  const { Loi, lc, uc, chua, H } = root.MSQL, { K, chung } = H;
  const q$ = (s) => '"' + String(s).replace(/"/g, '""') + '"';
  const lit = (v) => (v == null ? "NULL" : typeof v === "number" ? (Number.isFinite(v) ? String(v) : "NULL") : "'" + String(v).replace(/\0/g, "").replace(/'/g, "''") + "'");
  const so = (t) => ["int", "dec", "real", "bit"].includes(t.lop), ngay = (t) => ["date", "dt", "time"].includes(t.lop);
  const TEN = (t) => (t.ten ? lc(t.ten) : { int: "int", dec: "numeric", real: "float", text: "varchar", date: "date", dt: "datetime", time: "time", bit: "bit", null: "NULL" }[t.lop]);
  const GOP = new Set("COUNT COUNT_BIG SUM AVG MIN MAX STRING_AGG GROUP_CONCAT STDEV STDDEV STDDEV_SAMP VAR VARIANCE STDEVP STD".split(" "));
  const CUA = new Set("ROW_NUMBER RANK DENSE_RANK NTILE LAG LEAD FIRST_VALUE LAST_VALUE PERCENT_RANK CUME_DIST".split(" "));
  let dem = 0;
  /* Khoảng cách Levenshtein để gợi ý tên gần đúng */
  const gan = (a, L) => { a = lc(a); let r = null, t = Math.max(1, Math.floor(a.length / 3)) + 1; for (const x of L) { const b = lc(x); let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } if (p[b.length] < t) { t = p[b.length]; r = x; } } return r; };

  class Dich {
    /* may: máy SQL (tra bảng, hàm, biến); o: {csdl, bien, an (đang ở trong view hay thủ tục, không xét quyền)} */
    constructor(may, o) { this.may = may; this.he = may.he; this.o = o || {}; this.ss = this.he === "ss"; this.pv = null; this.cte = []; }
    loi(ss, my, dong) { const [a, b, c] = this.ss ? ss : my; return new Loi(a, b, c, { dong }); }

    /* ----- Biểu thức: trả về {s: mã SQLite, t: kiểu} ----- */
    bt(e) {
      const ss = this.ss;
      switch (e.k) {
        case "so": return { s: e.v.replace(/^\./, "0."), t: /[eE]/.test(e.v) ? K.real : e.v.includes(".") ? K.dec(e.v.replace(".", "").replace(/^0+(?=\d)/, "").length, e.v.split(".")[1].length) : { lop: "int", p: e.v.length, hang: 1 } };
        case "chu": return { s: lit(e.v), t: { lop: "text", hang: 1, n: e.v.length } };
        case "null": return { s: "NULL", t: K.null };
        case "gtri": return { s: lit(e.v), t: e.t };
        case "bien": { const b = this.may.bien(e.ten, this.o); if (!b) throw new Loi(137, `Must declare the scalar variable "${e.ten}".`, `Biến ${e.ten} chưa khai báo bằng DECLARE trong lô này. GO kết thúc lô nên biến khai ở trên GO không còn dùng được.`, { dong: e.dong }); return { s: b.kieu && b.kieu.lop === "real" && b.v != null ? `(${lit(b.v)}*1.0)` : lit(b.v), t: b.kieu || K.null }; }
        case "ganvar": { const v = this.bt(e.a); const id = this.may.ganNong(e.ten, v.t); return { s: `f_ganvar(${id},${v.s})`, t: v.t }; }
        case "cot": return this.cot(e);
        case "sao": throw this.loi([102, "Incorrect syntax near '*'.", "Dấu * chỉ dùng trong SELECT * hoặc COUNT(*)."], [1064, "You have an error in your SQL syntax near '*'", "Dấu * chỉ dùng trong SELECT * hoặc COUNT(*)."], e.dong);
        case "am": { const a = this.bt(e.a); return { s: `(-${this.so(a)})`, t: so(a.t) ? a.t : K.real }; }
        case "not": return { s: `(NOT ${this.dk(e.a)})`, t: K.bit };
        case "isnull": return { s: `(${this.bt(e.a).s} IS ${e.n ? "NOT " : ""}NULL)`, t: K.bit };
        case "laDung": return { s: `(coalesce(${this.bt(e.a).s},${e.t ? 0 : 1}) ${(e.t ? 1 : 0) ^ (e.n ? 1 : 0) ? "<>" : "="} 0)`, t: K.bit };
        case "bin": return this.hai(e);
        case "in": {
          const a = this.bt(e.a); let r;
          if (e.q) { const q = this.con(e.q, 1), c = q.cot[0], b = { s: q$(c.c), t: c.kieu }; const [x, y] = this.canh(a, b, e.dong); r = `(${x} IN (SELECT ${y} FROM (${q.s})))`; }
          else r = "(" + e.ds.map((d) => this.sosanh("=", a, this.bt(d), e.dong)).join(" OR ") + ")";
          return { s: e.n ? `(NOT ${r})` : r, t: K.bit };
        }
        case "exists": return { s: `(EXISTS (${this.con(e.q, 0).s}))`, t: K.bit };
        case "luong": { const a = this.bt(e.a), q = this.con(e.q, 1), c = q.cot[0], v = this.sosanh(e.op, a, { s: q$(c.c), t: c.kieu }, e.dong); return { s: e.m === "ANY" ? `(EXISTS (SELECT 1 FROM (${q.s}) WHERE ${v}))` : `(NOT EXISTS (SELECT 1 FROM (${q.s}) WHERE coalesce(NOT ${v},1)))`, t: K.bit }; }
        case "con": { const q = this.con(e.q, 1), c = q.cot[0]; return { s: q.mot ? `(${q.s})` : `f_mot((SELECT count(*) FROM (${q.s})),(${q.s}))`, t: c.kieu }; }
        case "between": { const a = this.bt(e.a), r = `(${this.sosanh(">=", a, this.bt(e.b), e.dong)} AND ${this.sosanh("<=", a, this.bt(e.c), e.dong)})`; return { s: e.n ? `(NOT ${r})` : r, t: K.bit }; }
        case "like": { const a = this.bt(e.a), b = this.bt(e.b), r = `f_like(${this.chu(a)},${this.chu(b)},${e.e ? this.bt(e.e).s : "NULL"})`; return { s: e.n ? `(NOT ${r})` : r, t: K.bit }; }
        case "regexp": return { s: `(${e.n ? "NOT " : ""}f_regexp(${this.chu(this.bt(e.a))},${this.bt(e.b).s}))`, t: K.bit };
        case "nhiphan": { const a = this.bt(e.a); return { s: a.s, t: { ...a.t, nhiphan: true } }; }
        case "case": {
          const W = e.W.map(([d, g]) => [e.e ? this.sosanh("=", this.bt(e.e), this.bt(d)) : this.dk(d), this.bt(g)]), el = e.el ? this.bt(e.el) : { s: "NULL", t: K.null }, t = chung([...W.map((w) => w[1].t), el.t]);
          return { s: `(CASE ${W.map((w) => `WHEN ${w[0]} THEN ${this.doi(w[1], t)}`).join(" ")} ELSE ${this.doi(el, t)} END)`, t: { ...t, hang: 0 } };
        }
        case "cast": return this.cast(e);
        case "ham": return this.ham(e);
        case "bo": throw this.loi([4145, "An expression of non-boolean type specified in a context where a condition is expected, near ','.", "SQL Server không so sánh theo bộ nhiều giá trị."], [1241, "Operand should contain 1 column(s)", "Ở đây chỉ dùng được một giá trị."], e.dong);
        case "khoang": throw this.loi([102, "Incorrect syntax near 'INTERVAL'.", ""], [1064, "You have an error in your SQL syntax near 'INTERVAL'", "INTERVAL chỉ dùng sau dấu +, - hoặc trong DATE_ADD, DATE_SUB."], e.dong);
        case "macdinh": throw new Loi(this.ss ? 156 : 1064, "Incorrect syntax near the keyword 'DEFAULT'.", "DEFAULT chỉ đứng một mình trong VALUES.");
      }
      throw new Error("bt " + e.k);
    }
    laDK(e) { return ["not", "isnull", "in", "like", "between", "exists", "luong", "regexp", "laDung"].includes(e.k) || (e.k === "bin" && ["=", "<", ">", "<=", ">=", "<>", "AND", "OR", "XOR", "<=>"].includes(e.op)) || (e.k === "ham" && e.ten === "UPDATE"); }
    /* Điều kiện */
    dk(e) {
      const r = this.bt(e);
      if (this.laDK(e)) return r.s;
      if (this.ss) throw new Loi(4145, "An expression of non-boolean type specified in a context where a condition is expected.", "Chỗ này phải là một phép so sánh, ví dụ cột = giá trị.", { dong: e.dong });
      return `(${r.t.lop === "text" ? `f_so(${r.s})` : r.s} <> 0)`;
    }
    /* Đổi sang số khi tính toán */
    so(a, dich) { return a.t.lop === "text" ? `f_so(${a.s}${this.ss ? "," + lit(dich || "int") : ""})` : a.s; }
    /* Đổi sang chuỗi */
    chu(a) { const t = a.t; if (t.lop === "text" || t.lop === "null") return a.s; if (t.lop === "dec") return `f_ds(${a.s},${t.s})`; if (t.lop === "real") return `f_ss(${a.s})`; if (t.lop === "dt" && this.ss) return `f_dd(${a.s},0)`; return `CAST(${a.s} AS TEXT)`; }
    /* Đổi về kiểu chung của CASE, COALESCE, UNION */
    doi(a, t) { if (a.t.lop === t.lop || a.t.lop === "null") return a.s; if (t.lop === "text") return this.chu(a); if (a.t.lop === "text" && so(t)) return `f_so(${a.s}${this.ss ? "," + lit(TEN(t)) : ""})`; if (a.t.lop === "text" && ngay(t)) return `f_ngay(${a.s},'${t.lop}')`; if (t.lop === "dt" && a.t.lop === "date") return `(${a.s}||' 00:00:00')`; return a.s; }
    canh(a, b, dong) {
      const x = a.t, y = b.t; if (x.lop === "null" || y.lop === "null") return [a.s, b.s];
      if (x.lop === "text" && y.lop === "text") return x.nhiphan || y.nhiphan ? [a.s, b.s] : [`f_k(${a.s})`, `f_k(${b.s})`];
      if (ngay(x) || ngay(y)) {
        if (this.ss && ((x.lop === "date" && so(y)) || (y.lop === "date" && so(x)))) throw new Loi(206, `Operand type clash: ${TEN(x)} is incompatible with ${TEN(y)}`, "Không so sánh ngày với số. Ngày phải đặt trong nháy đơn, ví dụ '2005-09-02'.", { dong });
        const d = x.lop === "dt" || y.lop === "dt" ? "dt" : ngay(x) ? x.lop : y.lop;
        const f = (z) => (z.t.lop === "text" ? `f_ngay(${z.s},'${this.ss ? d : /\d:\d/.test(z.s) ? "dt" : d}')` : z.t.lop === "date" && d === "dt" ? `(${z.s}||' 00:00:00')` : z.s); return [f(a), f(b)];
      }
      if (x.lop === "text") return [this.so(a, TEN(y)), b.s]; if (y.lop === "text") return [a.s, this.so(b, TEN(x))];
      return [a.s, b.s];
    }
    sosanh(op, a, b, dong) { const [x, y] = this.canh(a, b, dong); return `(${x} ${op === "<=>" ? "IS" : op} ${y})`; }
    hai(e) {
      const op = e.op, ss = this.ss;
      if (op === "AND" || op === "OR") return { s: `(${this.dk(e.a)} ${op} ${this.dk(e.b)})`, t: K.bit };
      if (op === "XOR") return { s: `(${this.dk(e.a)} <> ${this.dk(e.b)})`, t: K.bit };
      if (["=", "<", ">", "<=", ">=", "<>", "<=>"].includes(op)) {
        if (e.a.k === "bo" && e.b.k === "bo") return { s: "(" + e.a.L.map((x, i) => this.sosanh("=", this.bt(x), this.bt(e.b.L[i]))).join(" AND ") + ")", t: K.bit };
        if ((e.a.k === "null" || e.b.k === "null") && op !== "<=>") this.may.nhac("So sánh = NULL luôn cho kết quả không xác định nên không dòng nào thỏa. Dùng IS NULL hoặc IS NOT NULL.", e.dong);
        return { s: this.sosanh(op, this.bt(e.a), this.bt(e.b), e.dong), t: K.bit };
      }
      if (!ss && e.b.k === "khoang") return this.congKhoang(this.bt(e.a), e.b, op === "-" ? -1 : 1);
      if (!ss && e.a.k === "khoang") return this.congKhoang(this.bt(e.b), e.a, 1);
      let a = this.bt(e.a), b = this.bt(e.b), x = a.t, y = b.t;
      if (x.lop === "null" && y.lop === "null") return { s: "NULL", t: K.int };
      if (ss && op === "+" && (x.lop === "text" || x.lop === "null") && (y.lop === "text" || y.lop === "null")) return { s: `(${a.s}||${b.s})`, t: K.text };
      if (ss && (ngay(x) || ngay(y))) {
        const d = ngay(x) ? a : b, o = ngay(x) ? b : a;
        if (d.t.lop === "date") throw op === "-" && ngay(x) && ngay(y) ? new Loi(8117, "Operand data type date is invalid for subtract operator.", "Dùng DATEDIFF(DAY, ngày đầu, ngày cuối).", { dong: e.dong }) : o.t.lop === "text" ? new Loi(402, `The data types ${TEN(x)} and ${TEN(y)} are incompatible in the ${op === "+" ? "add" : "subtract"} operator.`, "Đổi ngày sang chuỗi trước khi nối: CONVERT(VARCHAR, ngày, 103).", { dong: e.dong }) : new Loi(206, `Operand type clash: date is incompatible with ${TEN(o.t)}`, "Kiểu DATE không cộng trừ trực tiếp với số. Dùng DATEADD(DAY, n, ngày).", { dong: e.dong });
        if (so(o.t)) return { s: `f_congngay(${d.s},${op === "-" ? "-" : ""}(${o.s}))`, t: K.dt };
        if (o.t.lop === "text") { throw new Loi(241, "Conversion failed when converting date and/or time from character string.", "Đổi ngày sang chuỗi trước khi nối: CONVERT(VARCHAR, ngày, 103).", { dong: e.dong }); }
      }
      if (!ss && op === "+" && (x.lop === "text" || y.lop === "text")) this.may.nhac("Trong MySQL dấu + chỉ cộng số, chuỗi bị đổi thành số nên thường ra 0. Nối chuỗi bằng CONCAT(a, b).", e.dong);
      const A = this.so(a, TEN(y)), B = this.so(b, TEN(x));
      if (!so(x)) x = x.lop === "null" ? y : ss ? y : K.real; if (!so(y)) y = y.lop === "null" ? x : ss ? x : K.real;
      if (!so(x)) x = K.int; if (!so(y)) y = K.int;
      const real = x.lop === "real" || y.lop === "real", dec = x.lop === "dec" || y.lop === "dec";
      const P = (t) => (t.lop === "dec" ? [t.p || 18, t.s] : [t.hang ? t.p : 10, 0]), [p1, s1] = P(x), [p2, s2] = P(y);
      const D = (p, s) => { if (p > 38) { s = ss ? Math.max(Math.min(s, 38 - (p - s)), Math.min(s, 6)) : s; p = 38; } return K.dec(p, s); };
      if (op === "/") {
        const chia = ss ? `f_chia(${B})` : `nullif(${B},0)`;
        if (ss && !real && !dec) return { s: `(${A}/CAST(${chia} AS INTEGER))`, t: K.int };
        const t = real ? K.real : ss ? D(p1 - s1 + s2 + Math.max(6, s1 + p2 + 1), Math.max(6, s1 + p2 + 1)) : D(p1 + 4, s1 + 4);
        return { s: t.lop === "dec" ? `${ss ? "f_cat" : "round"}((${A})*1.0/${chia},${t.s})` : `((${A})*1.0/${chia})`, t };
      }
      if (op === "DIV") return { s: `CAST((${A})*1.0/nullif(${B},0) AS INTEGER)`, t: K.int };
      if (op === "%") { const c = ss ? `f_chia(${B})` : `nullif(${B},0)`; return !real && !dec ? { s: `(${A} % CAST(${c} AS INTEGER))`, t: K.int } : { s: `f_du(${A},${c})`, t: real ? K.real : D(p1, Math.max(s1, s2)) }; }
      if (op === "&" || op === "|") return { s: `(${A} ${op} ${B})`, t: K.int };
      const t = real ? K.real : dec ? (op === "*" ? D(p1 + p2 + 1, s1 + s2) : D(Math.max(s1, s2) + Math.max(p1 - s1, p2 - s2) + 1, Math.max(s1, s2))) : K.int;
      return { s: t.lop === "dec" ? `round(${A}${op}${B},${t.s})` : `(${A}${op}${B})`, t };
    }
    congKhoang(a, k, dau) { const u = lc(k.d), n = this.bt(k.a), t = a.t.lop === "date" && ["day", "week", "month", "quarter", "year"].includes(u) ? K.date : a.t.lop === "text" ? (/\d:\d/.test(a.s) || ["hour", "minute", "second"].includes(u) ? K.dt : K.date) : K.dt; return { s: `f_dadd('${u}',${dau < 0 ? "-" : ""}(${this.so(n)}),${a.s},'${t.lop}')`, t }; }
    cast(e) {
      const a = this.bt(e.a), k = e.kieu, L = k.lop, n = k.a[0], thu = e.thu ? 1 : 0;
      if (L === "text") {
        const st = e.st ? this.bt(e.st).s : null; let s = a.t.lop === "dt" || a.t.lop === "date" ? (st ? `f_dd(${a.s},${st})` : this.chu(a)) : this.chu(a);
        const dai = n === undefined ? (this.ss ? 30 : null) : n === Infinity ? null : n; if (dai != null) s = `substr(${s},1,${+dai})`; return { s, t: { ...K.text } };
      }
      const t = this.may.kieu(k);
      if (L === "date" || L === "dt" || L === "time") { if (this.ss && so(a.t) && L === "date") throw new Loi(529, `Explicit conversion from data type ${TEN(a.t)} to date is not allowed.`, "Không đổi thẳng số sang ngày.", { dong: e.dong }); return { s: `f_cn(${a.s},'${L}',${e.st ? this.bt(e.st).s : "NULL"},${thu})`, t }; }
      if (ngay(a.t) && this.ss) throw new Loi(529, `Explicit conversion from data type ${TEN(a.t)} to ${lc(k.ten)} is not allowed.`, "Lấy phần cần dùng bằng YEAR(), MONTH(), DAY().", { dong: e.dong });
      const v = a.t.lop === "text" ? (this.ss ? `f_soc(${a.s},'${lc(k.ten)}',${thu})` : `f_so(${a.s})`) : a.s;
      if (L === "int" || L === "bit") return { s: L === "bit" ? `(${v} <> 0)` : `CAST(${this.ss ? v : `f_round(${v})`} AS INTEGER)`, t: K.int };
      if (L === "dec") return { s: `f_round(${v},${t.s})`, t }; return { s: `(${v}*1.0)`, t: K.real };
    }
    ham(e) {
      const ss = this.ss, u = e.ten, L = uc(u), loiT = (g) => (ss ? new Loi(195, `'${e.goc || u}' is not a recognized built-in function name.`, g, { dong: e.dong }) : new Loi(1305, `FUNCTION ${this.o.csdl || ""}.${e.goc || u} does not exist`, g, { dong: e.dong }));
      if (e.so == null || e.so === "dbo" || !ss) {
        if (GOP.has(L) && !(ss ? L === "GROUP_CONCAT" : ["STRING_AGG", "STDEV", "VAR", "COUNT_BIG"].includes(L))) return this.gop(e);
        if (CUA.has(L)) return this.cua(e);
        if (H.HE.has(L) && !(ss ? ["DATABASE", "VERSION", "LAST_INSERT_ID", "ROW_COUNT", "UUID", "SCHEMA"] : ["DB_NAME", "SCOPE_IDENTITY", "NEWID", "OBJECT_ID", "ERROR_MESSAGE", "ERROR_NUMBER", "SUSER_NAME", "USER_NAME", "UPDATE"]).includes(L)) { const r = this.may.heThong(L, e, this); if (r) return r; }
      }
      const h = H.HAM[L];
      if (!h || (h[0] && h[0] !== this.he) || (e.so && e.so !== "mysql")) {
        const f = this.may.timHam(e.goc || u, this.o.csdl); if (f && !f.bang) { if (ss && !e.so) throw loiT(`Hàm tự viết trong SQL Server phải gọi kèm tên lược đồ: dbo.${f.ten}(...).`); return this.hamTu(f, e); }
        if (f && f.bang) throw loiT(`${f.ten} là hàm trả về bảng, dùng trong FROM: SELECT * FROM dbo.${f.ten}(...).`);
        if (ss && e.so) throw new Loi(4121, `Cannot find either column "${e.so}" or the user-defined function or aggregate "${e.so}.${e.goc}", or the name is ambiguous.`, "Kiểm tra lại tên hàm, hàm đã được CREATE FUNCTION trong CSDL này chưa.", { dong: e.dong });
        const d = H.DOI[this.he][L]; throw loiT(d ? `${ss ? "SQL Server" : "MySQL"} dùng ${d}.` : "Không có hàm này trong hệ đang chọn, hoặc bạn gõ sai tên.");
      }
      if (!ss && L === "ISNULL") return { s: `(${this.bt(e.P[0]).s} IS NULL)`, t: K.int };
      const n = e.P.length; if (n < h[1] || n > h[2]) throw ss ? new Loi(174, `The ${lc(L)} function requires ${h[1]} argument(s).`, "", { dong: e.dong }) : new Loi(1582, `Incorrect parameter count in the call to native function '${e.goc}'`, "", { dong: e.dong });
      const f = h[4], dkd = f === "iif" ? 1 : 0, P = e.P.map((p, i) => (i < dkd ? { s: this.dk(p), t: K.bit } : p.k === "khoang" ? p : this.bt(p)));
      let t = typeof h[3] === "function" ? h[3](P.map((p) => p.t || K.int), e.P, this.he) : h[3]; if (t !== "ngay") t = { ...t, hang: 0 };
      const S = P.map((p) => p.s);
      if (typeof f === "string") switch (f) {
        case "coalesce": if (t.lop === "null") return { s: "NULL", t }; return { s: P.length === 1 ? S[0] : `coalesce(${P.map((p) => this.doi(p, t)).join(",")})`, t };
        case "nullif": { const [x, y] = this.canh(P[0], P[1]); return { s: `(CASE WHEN ${x}=${y} THEN NULL ELSE ${S[0]} END)`, t }; }
        case "iif": return { s: `(CASE WHEN ${S[0]} THEN ${this.doi(P[1], t)} ELSE ${this.doi(P[2], t)} END)`, t };
        case "concat": { const c = P.map((p) => (ss ? `coalesce(${this.chu(p)},'')` : this.chu(p))); return { s: c.length === 1 ? c[0] : "(" + c.join("||") + ")", t }; }
        case "format": return { s: ngay(P[0].t) ? `f_fmtngay(${S[0]},${S[1]})` : `f_fmt(${this.so(P[0])},${S[1]})`, t };
        case "datediff": if (ss) return { s: `CAST(f_hieu('${this.phan(e)}',${S.join(",")}) AS INTEGER)`, t }; return { s: `CAST(f_hieu('day',${S[1]},${S[0]}) AS INTEGER)`, t };
        case "tsdiff": return { s: `CAST(f_hieu('${this.phan(e)}',${S.join(",")}) AS INTEGER)`, t };
        case "dateadd": return { s: `f_dadd('${this.phan(e)}',${this.so(P[0])},${S[1]},'${t.lop}')`, t };
        case "datepart": return { s: `CAST(f_phan('${this.phan(e)}',${S[0]}) AS INTEGER)`, t };
        case "datename": return { s: `f_tenphan('${this.phan(e)}',${S[0]})`, t };
        case "dateadd2": return this.congKhoang(P[0], P[1].k === "khoang" ? P[1] : { d: "DAY", a: e.P[1] }, /SUB/.test(L) ? -1 : 1);
        default: chua(`hàm ${L}`);
      }
      const kq = `f_${lc(L)}(${P.map((p) => (t.lop === "int" || t.lop === "text") && p.t.lop !== "text" && /^(LEN|LEFT|RIGHT|UPPER|LOWER|SUBSTRING|REPLACE|TRIM|LTRIM|RTRIM|CONCAT_WS|REVERSE|CHAR_LENGTH|LENGTH|LPAD|RPAD|CHARINDEX|LOCATE)$/.test(L) && (ngay(p.t) || p === P[0]) ? this.chu(p) : p.t.lop === "text" && so(t) && /^(ROUND|ABS|CEILING|CEIL|FLOOR|SQRT|POWER|POW|MOD|SIGN)$/.test(L) ? this.so(p) : p.s).join(",")})`;
      return { s: t.lop === "int" ? `CAST(${kq} AS INTEGER)` : kq, t };
    }
    phan(e) { const p = H.PHAN[e.phan]; if (!p) throw this.loi([155, `'${e.phan}' is not a recognized datepart option.`, "Đối số đầu là phần của ngày: YEAR, MONTH, DAY, HOUR..."], [1064, `You have an error in your SQL syntax near '${e.phan}'`, "Đối số đầu là phần của ngày: YEAR, MONTH, DAY, HOUR..."], e.dong); return p; }
    hamTu(f, e) {
      if (e.P.length !== f.P.length) throw this.loi([313, `An insufficient number of arguments were supplied for the procedure or function dbo.${f.ten}.`, `Hàm cần ${f.P.length} đối số.`], [1318, `Incorrect number of arguments for FUNCTION ${this.o.csdl}.${f.ten}; expected ${f.P.length}, got ${e.P.length}`, ""], e.dong);
      this.may.xetQuyen("EXECUTE", f, null, this.o);
      const t = this.may.kieu(f.kieu), id = this.may.dangkyHam(f), s = `f_tu(${[id, ...e.P.map((p) => this.bt(p).s)].join(",")})`; return { s: t.lop === "int" || t.lop === "bit" ? `CAST(${s} AS INTEGER)` : s, t };
    }
    gop(e) {
      const L = e.ten, ss = this.ss; if (!e.over) {
        if (this.cam) throw this.loi([147, "An aggregate may not appear in the WHERE clause unless it is in a subquery contained in a HAVING clause or a select list, and the column being aggregated is an outer reference.", `${this.cam} lọc từng dòng trước khi gom nhóm nên chưa có ${L}. Điều kiện trên nhóm viết ở HAVING.`], [1111, "Invalid use of group function", `${this.cam} lọc từng dòng trước khi gom nhóm nên chưa có ${L}. Điều kiện trên nhóm viết ở HAVING.`], e.dong);
        if (this.tronggop) throw this.loi([130, "Cannot perform an aggregate function on an expression containing an aggregate or a subquery.", "Không lồng hàm gộp vào hàm gộp. Tính hàm bên trong ở một truy vấn con trước."], [1111, "Invalid use of group function", "Không lồng hàm gộp vào hàm gộp. Tính hàm bên trong ở một truy vấn con trước."], e.dong);
        if (this.pv) this.pv.cogop = true;
      }
      const ov = e.over ? this.over(e.over) : "";
      if (e.sao) { if (L !== "COUNT" && L !== "COUNT_BIG") throw this.loi([102, "Incorrect syntax near '*'.", `${L} cần tên cột, chỉ COUNT dùng được dấu *.`], [1064, "You have an error in your SQL syntax near '*'", `${L} cần tên cột, chỉ COUNT dùng được dấu *.`], e.dong); if (!this.o.an) for (const n of this.pv ? this.pv.N : []) if (n.goc) for (const x of n.cot) this.may.xetQuyen("SELECT", n.goc, x.c, this.o); return { s: `count(*)${ov}`, t: K.int }; }
      const cu = this.tronggop; this.tronggop = !e.over; const a = this.bt(e.P[0]), t = a.t, r = e.rieng ? "DISTINCT " : ""; let kq;
      const dau = e.rieng && t.lop === "text" ? `f_k(${a.s})` : a.s;
      if (["SUM", "AVG", "STDEV", "STDDEV", "VAR", "STD", "STDEVP", "VARIANCE", "STDDEV_SAMP"].includes(L)) {
        if (ss && !so(t) && t.lop !== "null") throw new Loi(8117, `Operand data type ${TEN(t)} is invalid for ${lc(L)} operator.`, "Cột này không phải kiểu số.", { dong: e.dong });
        const x = this.so(a), s = t.lop === "dec" ? t.s : 0, int = t.lop === "int" || t.lop === "bit" || t.lop === "null";
        if (L === "SUM") kq = { s: t.lop === "dec" ? `round(sum(${r}${x})${ov},${s})` : `sum(${r}${x})${ov}`, t: t.lop === "dec" ? K.dec(38, s) : int ? { ...K.int, tong: 1 } : K.real };
        else if (L === "AVG") kq = int ? (ss ? { s: `CAST(avg(${r}${x})${ov} AS INTEGER)`, t: K.int } : { s: `round(avg(${r}${x})${ov},4)`, t: K.dec(14, 4) }) : t.lop === "dec" ? { s: ss ? `(CAST(avg(${r}${x})${ov}*1${"0".repeat(Math.max(6, s))} + CASE WHEN avg(${r}${x})${ov}<0 THEN -1e-3 ELSE 1e-3 END AS INTEGER)/1${"0".repeat(Math.max(6, s))}.0)` : `round(avg(${r}${x})${ov},${s + 4})`, t: K.dec(38, ss ? Math.max(6, s) : s + 4) } : { s: `avg(${r}${x})${ov}`, t: K.real };
        else { const mau = ["STDEV", "STDDEV_SAMP", "VAR"].includes(L), v = `((sum((${x})*1.0*(${x}))${ov}-sum((${x})*1.0)${ov}*sum((${x})*1.0)${ov}/count(${x})${ov})/nullif(count(${x})${ov}${mau ? "-1" : ""},0))`; kq = { s: /VAR/.test(L) ? v : `sqrt(max(0,${v}))`, t: K.real }; }
      } else if (L === "COUNT" || L === "COUNT_BIG") kq = { s: e.P.length > 1 ? `count(DISTINCT ${e.P.map((p) => `coalesce(f_k(${this.bt(p).s}),'')`).join("||'|'||")})` : `count(${r}${dau})${ov}`, t: K.int };
      else if (L === "MIN" || L === "MAX") kq = t.lop === "text" ? { s: ov ? `${lc(L)}(${a.s})${ov}` : `f_sau(${lc(L)}(f_k(${a.s})||char(2)||${a.s}))`, t } : { s: `${lc(L)}(${a.s})${ov}`, t };
      else { const ng = L === "GROUP_CONCAT" ? (e.ngan ? lit(e.ngan.v) : "','") : e.P[1] ? this.bt(e.P[1]).s : null; if (ng == null) throw new Loi(174, "The STRING_AGG function requires 2 argument(s).", "STRING_AGG(cột, ', ')", { dong: e.dong }); const tt = e.thutu ? ` ORDER BY ${this.tt(e.thutu).join(",")}` : ""; kq = { s: r ? `f_doi_ngan(group_concat(DISTINCT ${this.chu(a)}${tt}),${ng})` : `group_concat(${L === "GROUP_CONCAT" && e.P.length > 1 ? e.P.map((p) => this.chu(this.bt(p))).join("||") : this.chu(a)},${ng}${tt})`, t: K.text }; }
      this.tronggop = cu; return kq;
    }
    over(o) { return ` OVER (${o.chia.length ? "PARTITION BY " + o.chia.map((c) => this.khoa(this.bt(c))).join(",") : ""}${o.thutu.length ? " ORDER BY " + this.tt(o.thutu).join(",") : ""}${o.khung ? " " + o.khung : ""})`; }
    cua(e) {
      if (!e.over) throw this.loi([10753, `The function '${e.ten}' must have an OVER clause.`, `Viết ${e.ten}() OVER (ORDER BY cột).`], [1064, "You have an error in your SQL syntax near ''", `Viết ${e.ten}() OVER (ORDER BY cột).`], e.dong);
      if (this.cam) throw this.loi([4108, "Windowed functions can only appear in the SELECT or ORDER BY clauses.", "Đưa vào truy vấn con rồi lọc ở ngoài."], [3593, `You cannot use the window function '${lc(e.ten)}' in this context.'`, "Đưa vào truy vấn con rồi lọc ở ngoài."], e.dong);
      if (this.ss && !e.over.thutu.length) throw new Loi(4112, `The function '${e.ten}' must have an OVER clause with ORDER BY.`, "", { dong: e.dong });
      const P = e.P.map((p) => this.bt(p)); return { s: `${lc(e.ten)}(${P.map((p) => p.s).join(",")})${this.over(e.over)}`, t: ["LAG", "LEAD", "FIRST_VALUE", "LAST_VALUE"].includes(e.ten) ? P[0].t : /PERCENT|CUME/.test(e.ten) ? K.real : K.int };
    }
    khoa(a) { return a.t.lop === "text" ? `f_k(${a.s})` : a.s; }
    tt(L) { return L.map((x) => this.khoa(this.bt(x.a)) + (x.g ? " DESC" : "")); }

    /* ----- Tên cột ----- */
    cot(e) {
      const c = lc(e.c), b = e.b && lc(e.b);
      if (!e.b && this.may.bienTen) { const v = this.may.bienTen(c, this.o); if (v && this.pv && this.pv.N.some((n) => n.cot.some((x) => lc(x.c) === c))) this.may.nhac(`Tham số hoặc biến ${e.c} trùng tên với cột ${e.c}. MySQL hiểu ${e.c} là biến, nên điều kiện kiểu ${e.c} = ${e.c} luôn đúng. Đổi tên tham số, ví dụ p_${e.c}.`, e.dong); if (v) return this.bt({ k: "gtri", v: v.v, t: v.kieu }); }
      if (b && (b === "new" || b === "old") && this.o.dong) { const v = this.may.bien(b + "." + c, this.o); if (v) return this.bt({ k: "gtri", v: v.v, t: v.kieu }); throw new Loi(1054, `Unknown column '${e.c}' in '${uc(b)}'`, v === null ? "" : `Bảng của trigger không có cột ${e.c}, hoặc ${uc(b)} không tồn tại với sự kiện này.`, { dong: e.dong }); }
      for (let p = this.pv; p; p = p.cha) {
        const R = []; let coB = false;
        for (const n of p.N) { if (b && lc(n.bd) !== b) continue; coB = true; const x = n.cot.find((q) => lc(q.c) === c); if (x) { if (!b && x.gop) { if (!R.length) R.push([n, x]); } else R.push([n, x]); } }
        if (R.length > 1) throw this.loi([209, `Ambiguous column name '${e.c}'.`, `Cột ${e.c} có ở nhiều bảng. Ghi rõ bảng, ví dụ ${R[0][0].bd}.${e.c}.`], [1052, `Column '${e.c}' in field list is ambiguous`, `Cột ${e.c} có ở nhiều bảng. Ghi rõ bảng, ví dụ ${R[0][0].bd}.${e.c}.`], e.dong);
        if (R.length) { const [n, x] = R[0]; if (n.goc) this.may.xetQuyen(this.quyen || "SELECT", n.goc, x.c, this.o); return { s: `${n.id}.${q$(x.c)}`, t: { ...x.kieu, hang: 0 }, n, x, pv: p }; }
        if (b && coB) break;
      }
      const N = this.pv ? this.pv.N : [], tat = N.flatMap((n) => n.cot.map((x) => x.c)), g = gan(e.c, tat), ten = (b ? e.b + "." : "") + e.c;
      if (b && !this.coBang(b)) { const n = N.find((x) => x.goc && lc(x.goc.ten) === b); throw this.loi([4104, `The multi-part identifier "${ten}" could not be bound.`, n ? `Bảng ${n.goc.ten} đã đặt bí danh ${n.bd} nên phải viết ${n.bd}.${e.c}.` : `Trong FROM không có bảng hay bí danh ${e.b}.`], [1054, `Unknown column '${ten}' in 'field list'`, n ? `Bảng ${n.goc.ten} đã đặt bí danh ${n.bd} nên phải viết ${n.bd}.${e.c}.` : `Trong FROM không có bảng hay bí danh ${e.b}.`], e.dong); }
      const bd = this.pv && this.pv.bidanh && this.pv.bidanh.has(c) ? `${e.c} là bí danh đặt ở SELECT, lúc xét ${this.cam || "phần này"} chưa có. Viết lại cả biểu thức.` : g ? `Có phải bạn định viết ${g}?` : N.length ? `Các cột có sẵn: ${tat.slice(0, 12).join(", ")}.` : "Giá trị chữ phải đặt trong dấu nháy đơn.";
      throw this.loi([207, `Invalid column name '${e.c}'.`, bd], [1054, `Unknown column '${ten}' in '${this.cam === "WHERE" ? "where clause" : this.cam === "ON" ? "on clause" : "field list"}'`, bd], e.dong);
    }
    coBang(b) { for (let p = this.pv; p; p = p.cha) if (p.N.some((n) => lc(n.bd) === b)) return true; return false; }

    /* ----- FROM ----- */
    nguon(n) {
      if (n.k === "noi") return this.noi(n);
      const id = "t" + ++dem;
      if (n.k === "bangcon") { const d = this.moi(); const q = d.tv(n.q, { con: true, bd: n.bd }); let cot = q.cot; if (n.cot) { cot = cot.map((c, i) => ({ c: n.cot[i], kieu: c.kieu })); return this.them({ bd: n.bd, id, cot }, `(SELECT ${q.cot.map((c, i) => `${q$(c.c)} AS ${q$(n.cot[i])}`).join(",")} FROM (${q.s})) AS ${id}`); } return this.them({ bd: n.bd, id, cot }, `(${q.s}) AS ${id}`); }
      const bd = n.bd || n.ten, t0 = lc(n.ten);
      if (!n.cs) for (let d = this; d; d = d.tren) { const c = d.cte.find((x) => lc(x.ten) === t0); if (c) return this.them({ bd, id, cot: c.cot }, `${c.id} AS ${id}`); }
      const x = this.may.timBang(n, this.o);
      if (!x) {
        const ds = this.may.dsBang(this.o.csdl), g = gan(n.ten, ds), cs = this.may.csdlCua(n, this.o);
        throw this.loi([208, `Invalid object name '${(n.cs ? n.cs.join(".") + "." : "") + n.ten}'.`, g ? `Trong CSDL ${cs} có bảng ${g}, có phải bạn định viết tên đó?` : `Trong CSDL ${cs} không có bảng này. ${ds.length ? "Đang có: " + ds.join(", ") + "." : "Hãy USE đúng CSDL."}`], [1146, `Table '${cs}.${n.ten}' doesn't exist`, g ? `Trong CSDL ${cs} có bảng ${g}, có phải bạn định viết tên đó?` : `Trong CSDL ${cs} không có bảng này. ${ds.length ? "Đang có: " + ds.join(", ") + "." : "Hãy USE đúng CSDL."}`], n.dong);
      }
      if (n.P) {
        if (!x.ham) throw this.loi([215, `Parameters supplied for object '${n.ten}' which is not a function.`, ""], [1064, "You have an error in your SQL syntax near '('", ""], n.dong);
        const bien = {}; if (x.P.length !== n.P.length) throw new Loi(313, `An insufficient number of arguments were supplied for the procedure or function dbo.${x.ten}.`, `Hàm cần ${x.P.length} đối số.`, { dong: n.dong });
        x.P.forEach((p, i) => { const v = this.may.tinh(n.P[i], this.o); bien[p.ten] = { v: this.may.ep(v.v, v.t, p.kieu), kieu: this.may.kieu(p.kieu) }; }); this.may.xetQuyen("SELECT", x, null, this.o);
        const d = new Dich(this.may, { csdl: x.csdl, khung: { B: [bien] }, an: true }), q = d.tv(x.q, { con: true, bd: x.ten }); return this.them({ bd, id, cot: q.cot }, `(${q.s}) AS ${id}`);
      }
      if (x.ham) throw new Loi(216, `Parameters were not supplied for the function '${n.ten}'.`, "Gọi hàm phải có ngoặc và đối số.", { dong: n.dong });
      this.may.xetQuyen(this.quyenBang || "SELECT", x, null, this.o, true);
      if (x.view) { const q = this.may.moView(x); return this.them({ bd, id, cot: q.cot, goc: x }, `(${q.s}) AS ${id}`); }
      return this.them({ bd, id, cot: x.cot.map((c) => ({ c: c.ten, kieu: c.k })), goc: x }, `${q$(x.vl)} AS ${id}`);
    }
    them(n, s) { if (this.pv.N.some((x) => lc(x.bd) === lc(n.bd))) throw this.loi([1013, `The objects "${n.bd}" and "${n.bd}" in the FROM clause have the same exposed names. Use correlation names to distinguish them.`, "Nối một bảng với chính nó thì phải đặt hai bí danh khác nhau."], [1066, `Not unique table/alias: '${n.bd}'`, "Nối một bảng với chính nó thì phải đặt hai bí danh khác nhau."]); this.pv.N.push(n); return s; }
    noi(n) {
      const i0 = this.pv.N.length, a = this.nguon(n.a), i1 = this.pv.N.length, b = this.nguon(n.b); if (n.loai === "CROSS") return `${a} CROSS JOIN ${b}`;
      const A = this.pv.N.slice(i0, i1), B = this.pv.N.slice(i1); let on;
      const chungC = n.tn ? A.flatMap((x) => x.cot.map((c) => c.c)).filter((c) => B.some((x) => x.cot.some((y) => lc(y.c) === lc(c)))) : n.dung;
      if (chungC) { on = chungC.map((c) => { const t = (L) => { for (const x of L) { const y = x.cot.find((z) => lc(z.c) === lc(c)); if (y) return { s: `${x.id}.${q$(y.c)}`, t: y.kieu, y }; } throw new Loi(1054, `Unknown column '${c}' in 'from clause'`, "", { dong: n.dong }); }; const x = t(A), y = t(B); const giu = n.loai === "RIGHT" ? y : x, bo = giu === x ? y : x; giu.y.gop = 1; bo.y.gop = 2; return this.sosanh("=", x, y); }).join(" AND ") || "1"; for (const x of [...A, ...B]) x.cot = x.cot.slice().sort((p, q) => (q.gop ? 1 : 0) - (p.gop ? 1 : 0)); }
      else if (n.on) { const c = this.cam; this.cam = "ON"; on = this.dk(n.on); this.cam = c; } else on = "1";
      return `${a} ${n.loai} JOIN ${n.b.k === "noi" ? `(${b})` : b} ON ${on}`;
    }
    moi() { const d = new Dich(this.may, this.o); d.pv = this.pv; d.tren = this; return d; }
    /* Truy vấn con trong biểu thức */
    con(q, mot) {
      const d = this.moi(), r = d.tv(q, { con: true, hien: true });
      if (mot && r.cot.length !== 1) throw this.loi([116, "Only one expression can be specified in the select list when the subquery is not introduced with EXISTS.", "Truy vấn con ở đây chỉ được trả về một cột."], [1241, "Operand should contain 1 column(s)", "Truy vấn con ở đây chỉ được trả về một cột."], q.dong); return r;
    }

    /* ----- Truy vấn đầy đủ. o.con: dùng làm nguồn cho câu khác nên cột phải có tên ----- */
    tv(q, o) {
      o = o || {}; let W = "";
      if (q.cte.length) {
        const L = []; let dq = false;
        for (const c of q.cte) {
          const id = "w" + ++dem, d = this.moi(); d.pv = null; let r;
          const tu = c.q.ops.length && c.q.L.length > 1 && JSON.stringify(c.q.L[c.q.L.length - 1]).toLowerCase().includes(`"ten":${JSON.stringify(lc(c.ten))}`);
          if (tu) { if (!this.ss && !q.dq) throw new Loi(1146, `Table '${this.o.csdl}.${c.ten}' doesn't exist`, "CTE gọi lại chính nó thì phải viết WITH RECURSIVE.", { dong: q.dong }); dq = true; const neo = this.moi(); neo.pv = null; const r0 = neo.tv({ ...c.q, L: c.q.L.slice(0, -1), ops: c.q.ops.slice(0, -1), thutu: null }, { con: true, tenCot: c.cot }); this.cte.push({ ten: c.ten, id, cot: r0.cot }); r = d.tv(c.q, { con: true, tenCot: c.cot, dq: true }); L.push(`${id}(${r0.cot.map((x) => q$(x.c)).join(",")}) AS (${r.s})`); continue; }
          r = d.tv(c.q, { con: true, bd: c.ten, tenCot: c.cot }); this.cte.push({ ten: c.ten, id, cot: r.cot }); L.push(`${id} AS (${r.s})`);
        }
        W = `WITH ${dq ? "RECURSIVE " : ""}${L.join(", ")} `;
      }
      if (this.ss && o.con && q.thutu && !q.bo && !(q.L.length === 1 && q.L[0].top)) throw new Loi(1033, "The ORDER BY clause is invalid in views, inline functions, derived tables, subqueries, and common table expressions, unless TOP, OFFSET or FOR XML is also specified.", "Bỏ ORDER BY ở đây, chuyển ra câu SELECT ngoài cùng.", { dong: q.dong });
      const gh = q.gh ? this.may.tinh(q.gh, this.o).v : null, bo = q.bo ? this.may.tinh(q.bo, this.o).v : null;
      const duoi = gh != null || bo != null ? ` LIMIT ${gh == null ? -1 : +gh}${bo ? " OFFSET " + +bo : ""}` : "";
      if (q.L.length === 1 && q.L[0].k === "chon") { const r = this.chon(q.L[0], q.thutu, o); return { s: W + r.s + duoi, cot: r.cot, gan: r.gan, mot: r.mot || gh === 1 }; }
      const P = q.L.map((c, i) => { const d = this.moi(); return c.k === "ngoac" ? d.tv(c.q, { ...o, con: true, tenCot: i ? null : o.tenCot }) : d.chon(c, null, { ...o, tenCot: i ? null : o.tenCot, nhanh: i }); }), n = P[0].cot.length;
      const le = P.find((p) => p.cot.length !== n); if (le) throw this.loi([205, "All queries combined using a UNION, INTERSECT or EXCEPT operator must have an equal number of expressions in their target lists.", `Vế đầu có ${n} cột, vế sau có ${le.cot.length} cột.`], [1222, "The used SELECT statements have a different number of columns", `Vế đầu có ${n} cột, vế sau có ${le.cot.length} cột.`], q.dong);
      const cot = P[0].cot.map((c, i) => ({ c: c.c, kieu: chung(P.map((p) => p.cot[i].kieu)) }));
      if (this.ss) cot.forEach((c, i) => { if (c.kieu.lop === "date" && P.some((p) => p.cot[i].kieu.lop === "int")) throw new Loi(206, "Operand type clash: int is incompatible with date", "Cột cùng vị trí trong UNION phải cùng kiểu.", { dong: q.dong }); });
      const M = P.map((p) => `SELECT ${cot.map((c, i) => `${this.doi({ s: q$(p.cot[i].c), t: p.cot[i].kieu }, c.kieu)} AS ${q$(c.c)}`).join(",")} FROM (${p.s})`);
      let s = M[0]; if (o.dq) s = P.map((p, i) => (P[i].s.startsWith("SELECT") ? P[i].s : `SELECT * FROM (${P[i].s})`)).reduce((a, b, i) => a + ` ${q.ops[i - 1]} ` + b);
      else for (let i = 1; i < M.length; i++) s = i > 1 && q.ops[i - 1] !== q.ops[i - 2] ? `SELECT * FROM (${s}) ${q.ops[i - 1]} ${M[i]}` : `${s} ${q.ops[i - 1]} ${M[i]}`;
      if (q.thutu || duoi) {
        const T = (q.thutu || []).map((x) => { let i = x.a.k === "so" ? +x.a.v - 1 : x.a.k === "cot" ? cot.findIndex((c) => lc(c.c) === lc(x.a.c)) : -1; if (i < 0 || !cot[i]) throw this.loi([104, "ORDER BY items must appear in the select list if the statement contains a UNION, INTERSECT or EXCEPT operator.", "Sau UNION chỉ sắp xếp được theo cột có trong SELECT."], [1054, "Unknown column in 'order clause'", "Sau UNION chỉ sắp xếp được theo cột có trong SELECT."], q.dong); return this.khoa({ s: q$(cot[i].c), t: cot[i].kieu }) + (x.g ? " DESC" : ""); });
        s = `SELECT * FROM (${s})${T.length ? " ORDER BY " + T.join(",") : ""}`;
      }
      return { s: W + s + duoi, cot };
    }

    /* ----- Một khối SELECT ----- */
    chon(c, thutu, o) { /* o.r: thêm cột _r (mã dòng của bảng gốc) để sửa dữ liệu qua view */
      const ss = this.ss, pv = (this.pv = { N: [], cha: this.pv }); this.o = this.o || {};
      const tu = c.tu ? this.nguon(c.tu) : null; pv.bidanh = new Set(c.M.filter((m) => m.ten).map((m) => lc(m.ten)));
      const E = []; /* {a, ten, sao?} */
      for (const m of c.M) {
        if (m.a.k === "sao") {
          if (!pv.N.length) throw this.loi([263, "Must specify table to select from.", "SELECT * cần có FROM."], [1096, "No tables used", "SELECT * cần có FROM."], m.dong);
          const N = m.a.b ? pv.N.filter((n) => lc(n.bd) === m.a.b) : pv.N; if (!N.length) throw this.loi([107, `The column prefix '${m.a.b}' does not match with a table name or alias name used in the query.`, "Trong FROM không có bảng hay bí danh này."], [1051, `Unknown table '${m.a.b}'`, "Trong FROM không có bảng hay bí danh này."], m.dong);
          for (const n of N) for (const x of n.cot) { if (x.gop === 2 && !m.a.b) continue; if (n.goc) this.may.xetQuyen("SELECT", n.goc, x.c, this.o); E.push({ a: { k: "cot", c: x.c, b: n.bd, dong: m.dong }, ten: x.c }); }
        } else E.push({ ...m, ten: m.ten || (m.a.k === "cot" ? m.a.c : null) });
      }
      let W = ""; if (c.loc) { this.cam = "WHERE"; W = ` WHERE ${this.dk(c.loc)}`; this.cam = null; }
      const bi = (e, chi) => { if (e.k !== "cot" || e.b) return e; const x = E.find((m) => m.ten && lc(m.ten) === lc(e.c) && m.a !== e); if (!x) return e; if (chi && this.pv.N.some((n) => n.cot.some((y) => lc(y.c) === lc(e.c)))) return e; return x.a; };
      const G = (c.nhom || []).map((g) => { if (g.k === "so") { if (ss) throw new Loi(164, "Each GROUP BY expression must contain at least one column that is not an outer reference.", "SQL Server không cho GROUP BY theo số thứ tự cột.", { dong: c.dong }); return E[+g.v - 1].a; } return ss ? g : bi(g, true); });
      this.cam = "GROUP BY"; const Gs = G.map((g) => this.bt(g)); this.cam = null;
      const R = E.map((m) => { const r = this.bt(m.a); return ss && this.laDK(m.a) ? { s: r.s, t: K.int } : r; });
      let hv = ""; const thay = (e) => { if (!e || typeof e !== "object" || e.k === "tv") return e; if (e.k === "cot") return bi(e, true); const r = Array.isArray(e) ? [] : {}; for (const i in e) r[i] = thay(e[i]); return r; };
      const co = c.co ? (ss ? c.co : thay(c.co)) : null; if (co) hv = this.dk(co);
      const T = (thutu || []).map((x) => {
        if (x.a.k === "so") { const i = +x.a.v - 1; if (!R[i]) throw this.loi([108, `The ORDER BY position number ${x.a.v} is out of range of the number of items in the select list.`, ""], [1054, `Unknown column '${x.a.v}' in 'order clause'`, ""], c.dong); return { r: R[i], a: E[i].a, g: x.g, i }; }
        const a = bi(x.a, false), i = E.findIndex((m) => m.a === a); if (ss && a === x.a && x.a.k !== "cot") { return { r: this.bt(a), a, g: x.g, i: -1 }; } const a2 = a === x.a && !ss ? thay(a) : a; const r = this.bt(a2); return { r, a: a2, g: x.g, i: i >= 0 ? i : R.findIndex((y) => y.s === r.s) };
      });
      const nhom = !!c.nhom || pv.cogop || !!co;
      if (nhom) {
        const kh = new Set(Gs.map((g) => g.s)), xd = this.phuthuoc(c, Gs, pv);
        E.forEach((m, i) => this.kiemNhom(m.a, kh, xd, pv, c, i, "chon")); if (co) this.kiemNhom(co, kh, xd, pv, c, 0, "co"); T.forEach((t, i) => this.kiemNhom(t.a, kh, xd, pv, c, i, "sap"));
      }
      if (c.rieng && T.some((t) => t.i < 0)) throw this.loi([145, "ORDER BY items must appear in the select list if SELECT DISTINCT is specified.", "Cột dùng để sắp xếp phải có trong SELECT DISTINCT."], [3065, "Expression #1 of ORDER BY clause is not in SELECT list, references column which is not in SELECT list; this is incompatible with DISTINCT", "Cột dùng để sắp xếp phải có trong SELECT DISTINCT."], c.dong);
      /* Tên cột kết quả */
      const cot = E.map((m, i) => ({ c: o.tenCot ? o.tenCot[i] : m.ten || (ss ? "" : m.chu || "expr"), kieu: R[i].t }));
      if (o.tenCot && o.tenCot.length !== E.length) throw this.loi([8158, `'${o.bd || ""}' has ${E.length > o.tenCot.length ? "more" : "fewer"} columns than were specified in the column list.`, ""], [1353, "In definition of view, derived table or common table expression, SELECT list and column names list have different column counts", ""], c.dong);
      if (o.con && !o.hien) {
        const i = cot.findIndex((x) => !x.c); if (i >= 0 && ss && !o.nhanh) throw o.view ? new Loi(4511, `Create View or Function failed because no column name was specified for column ${i + 1}.`, "Cột tính toán trong view phải có tên: thêm AS tên_cột.", { dong: c.dong }) : new Loi(8155, `No column name was specified for column ${i + 1} of '${o.bd || ""}'.`, "Cột tính toán phải có tên: thêm AS tên_cột.", { dong: c.dong });
        const t = new Set(); for (const x of cot) { const k = lc(x.c); if (t.has(k) && !o.nhanh) throw o.view ? this.loi([4506, `Column names in each view or function must be unique. Column name '${x.c}' in view or function '${o.bd}' is specified more than once.`, "Đặt bí danh cho một trong hai cột trùng tên."], [1060, `Duplicate column name '${x.c}'`, "Đặt bí danh cho một trong hai cột trùng tên."], c.dong) : this.loi([8156, `The column '${x.c}' was specified multiple times for '${o.bd || ""}'.`, "Đặt bí danh cho một trong hai cột trùng tên."], [1060, `Duplicate column name '${x.c}'`, "Đặt bí danh cho một trong hai cột trùng tên."], c.dong); t.add(k); }
      }
      if (o.nhanh || o.hien) cot.forEach((x, i) => { if (!x.c || cot.findIndex((y) => lc(y.c) === lc(x.c)) !== i) x.c = "c" + i + "_"; });
      const ten = o.con || o.nhanh !== undefined ? cot.map((x) => q$(x.c)) : cot.map((_, i) => `"c${i}"`);
      const sap = T.map((t) => (c.rieng ? this.khoa({ s: ten[t.i], t: t.r.t }) : this.khoa(t.r)) + (t.g ? " DESC" : ""));
      const goc = (them) => `SELECT ${c.rieng ? "DISTINCT " : ""}${R.map((r, i) => `${r.s} AS ${ten[i]}`).join(", ")}${them || ""}${o.r ? `,${o.r(pv, E, R)}."_r" AS "_r"` : ""}${tu ? " FROM " + tu : ""}${W}${Gs.length ? " GROUP BY " + Gs.map((g) => this.khoa(g)).join(", ") : ""}${hv ? (Gs.length ? "" : " GROUP BY NULL") + " HAVING " + hv : ""}`;
      let s, mot = nhom && !c.nhom;
      if (c.top) {
        const n = this.may.tinh(c.top, this.o).v; if (n < 0) throw new Loi(1060, "The number of rows provided for a TOP or FETCH clauses row count parameter must be an integer.", "", { dong: c.dong }); if (n == 1 && !c.phantram && !c.hoa) mot = true;
        const lay = c.phantram ? `(SELECT CAST(count(*)*${+n}/100.0 + 0.9999999 AS INTEGER) FROM (${goc()}))` : String(+n);
        if (c.hoa) { if (!sap.length) throw new Loi(1062, "The TOP N WITH TIES clause is not allowed without a corresponding ORDER BY clause.", "WITH TIES cần ORDER BY.", { dong: c.dong }); s = `SELECT ${ten.join(",")} FROM (${goc(`, rank() OVER (ORDER BY ${sap.join(",")}) AS "_h"`)}) WHERE "_h" <= ${lay} ORDER BY "_h"`; }
        else s = goc() + (sap.length ? " ORDER BY " + sap.join(", ") : "") + ` LIMIT ${lay}`;
      } else s = goc() + (sap.length ? " ORDER BY " + sap.join(", ") : "");
      return { s, cot, mot, gan: E.some((m) => m.gan) ? E.map((m) => m.gan || null) : null };
    }
    /* Cột được xác định bởi các cột gom nhóm (MySQL chấp nhận, SQL Server thì không) */
    phuthuoc(c, Gs, pv) {
      const X = new Set(Gs.map((g) => g.s)); if (this.ss) return X;
      const cap = []; const ve = (e) => { if (!e || e.k !== "bin") return; if (e.op === "AND") { ve(e.a); ve(e.b); } else if (e.op === "=" && e.a.k === "cot" && e.b.k === "cot") try { cap.push([this.bt(e.a).s, this.bt(e.b).s]); } catch (x) { /* bỏ qua */ } };
      const di = (n) => { if (n && n.k === "noi") { di(n.a); di(n.b); if (n.loai === "INNER" && n.on) ve(n.on); } }; di(c.tu); ve(c.loc);
      for (let doi = true; doi; ) { doi = false; const add = (s) => { if (!X.has(s)) { X.add(s); doi = true; } }; for (const [a, b] of cap) { if (X.has(a)) add(b); if (X.has(b)) add(a); } for (const n of pv.N) if (n.goc && n.goc.pk && n.goc.pk.length && n.goc.pk.every((k) => X.has(`${n.id}.${q$(k)}`))) n.cot.forEach((x) => add(`${n.id}.${q$(x.c)}`)); } return X;
    }
    kiemNhom(e, kh, xd, pv, c, i, cho) {
      if (!e || typeof e !== "object") return; if (Array.isArray(e)) return e.forEach((x) => this.kiemNhom(x, kh, xd, pv, c, i, cho));
      if (!e.k || ["so", "chu", "null", "bien", "gtri", "tv"].includes(e.k)) return;
      if (e.k === "ham" && GOP.has(e.ten) && !e.over) return; if (e.k === "con" || e.k === "exists") return;
      if (e.k !== "bo" && e.k !== "khoang") { const r = this.bt(e); if (kh.has(r.s)) return; if (e.k === "cot") { if (!r.n || r.pv !== pv || xd.has(r.s)) return; const t = `${r.n.goc ? r.n.goc.ten : r.n.bd}.${r.x.c}`, g = c.nhom ? `Mỗi nhóm có thể có nhiều giá trị ${r.x.c}. Thêm ${r.x.c} vào GROUP BY hoặc bọc trong hàm gộp như MAX, COUNT.` : `Câu có hàm gộp mà không có GROUP BY thì chỉ ra một dòng. Thêm GROUP BY ${r.x.c} hoặc bỏ cột này.`;
        throw this.loi(cho === "co" ? [8121, `Column '${t}' is invalid in the HAVING clause because it is not contained in either an aggregate function or the GROUP BY clause.`, g] : cho === "sap" ? [8127, `Column "${t}" is invalid in the ORDER BY clause because it is not contained in either an aggregate function or the GROUP BY clause.`, g] : [8120, `Column '${t}' is invalid in the select list because it is not contained in either an aggregate function or the GROUP BY clause.`, g],
          c.nhom ? [1055, `Expression #${i + 1} of ${cho === "sap" ? "ORDER BY clause" : "SELECT list"} is not in GROUP BY clause and contains nonaggregated column '${this.o.csdl}.${t}' which is not functionally dependent on columns in GROUP BY clause; this is incompatible with sql_mode=only_full_group_by`, g] : [1140, `In aggregated query without GROUP BY, expression #${i + 1} of SELECT list contains nonaggregated column '${this.o.csdl}.${t}'; this is incompatible with sql_mode=only_full_group_by`, g], e.dong); } }
      for (const k in e) if (k !== "k" && typeof e[k] === "object") this.kiemNhom(e[k], kh, xd, pv, c, i, cho);
    }
  }
  root.MSQL.Dich = Dich; root.MSQL.q$ = q$; root.MSQL.lit = lit; root.MSQL.gan = gan; root.MSQL.TENK = TEN;
})(typeof window !== "undefined" ? window : globalThis);
