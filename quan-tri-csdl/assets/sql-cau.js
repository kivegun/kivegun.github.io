/* Đọc biểu thức và truy vấn thành cây (tiếp theo sql-doc.js) */
(function (root) {
  "use strict";
  const { Loi, Doc, cat, chua, lc, uc, tap } = root.MSQL;
  const NGAT = tap("FROM WHERE GROUP HAVING ORDER LIMIT UNION EXCEPT INTERSECT ON JOIN INNER LEFT RIGHT FULL CROSS SET USING WITH NATURAL OFFSET FETCH FOR OPTION VALUES SELECT INTO AS WHEN THEN ELSE END AND OR NOT IN IS LIKE BETWEEN ASC DESC EXISTS CASE OUTER SEPARATOR OUTPUT DUPLICATE ROWS ROW ONLY XOR DIV MOD REGEXP RLIKE WHILE IF BY OVER");
  const D = Doc.prototype;
  const nhi = (op, a, b, x) => ({ k: "bin", op, a, b, dong: x && x.dong });
  D.bieu = function () { return this.hoac(); };
  D.hoac = function () { let a = this.va(); for (;;) { const x = this.x; if (this.an("OR") || (this.he === "my" && this.anop("||"))) a = nhi("OR", a, this.va(), x); else if (this.he === "my" && this.an("XOR")) a = nhi("XOR", a, this.va(), x); else return a; } };
  D.va = function () { let a = this.khong(); for (;;) { const x = this.x; if (this.an("AND") || (this.he === "my" && this.anop("&&"))) a = nhi("AND", a, this.khong(), x); else return a; } };
  D.khong = function () { if (this.an("NOT") || (this.he === "my" && this.anop("!"))) return { k: "not", a: this.khong() }; return this.sosanh(); };
  D.sosanh = function () {
    let a = this.cong();
    for (;;) {
      const x = this.x;
      if (x.t === "op" && ["=", "<", ">", "<=", ">=", "<>", "!=", "<=>"].includes(x.v)) {
        this.i++; let op = x.v === "!=" ? "<>" : x.v;
        if (["<", ">", "!"].includes(op) && this.op("=")) { this.i++; op += "="; }
        const m = this.la("ANY", "ALL", "SOME") && this.nhin().v === "(" ? this.T[this.i++].u : null;
        if (m) { this.canop("("); const q = this.truyvan(); this.canop(")"); a = { k: "luong", op, m: m === "SOME" ? "ANY" : m, a, q, dong: x.dong }; continue; }
        a = nhi(op, a, this.cong(), x); continue;
      }
      if (this.la("IS")) { this.i++; const n = !!this.an("NOT"); if (this.an("NULL")) a = { k: "isnull", a, n }; else if (this.he === "my" && this.la("TRUE", "FALSE")) { const t = this.T[this.i++].u === "TRUE"; a = { k: "laDung", a, t, n }; } else this.sai("NULL"); continue; }
      let n = false; if (this.la("NOT") && ["IN", "LIKE", "BETWEEN", "REGEXP", "RLIKE"].includes(this.nhin().u)) { this.i++; n = true; }
      if (this.an("IN")) { this.canop("("); if (this.la("SELECT", "WITH")) { const q = this.truyvan(); this.canop(")"); a = { k: "in", a, q, n, dong: x.dong }; } else { const ds = [this.bieu()]; while (this.anop(",")) ds.push(this.bieu()); this.canop(")"); a = { k: "in", a, ds, n, dong: x.dong }; } continue; }
      if (this.an("LIKE")) { const b = this.cong(); let e = null; if (this.an("ESCAPE")) e = this.cong(); a = { k: "like", a, b, e, n }; continue; }
      if (this.he === "my" && this.an("REGEXP", "RLIKE")) { a = { k: "regexp", a, b: this.cong(), n }; continue; }
      if (this.an("BETWEEN")) { const b = this.cong(); this.can("AND"); a = { k: "between", a, b, c: this.cong(), n, dong: x.dong }; continue; }
      return a;
    }
  };
  D.cong = function () { let a = this.nhan(); for (;;) { const x = this.x; if (this.op("+") || this.op("-") || (this.he === "ss" && (this.op("&") || this.op("|")))) { this.i++; a = nhi(x.v, a, this.nhan(), x); } else return a; } };
  D.nhan = function () { let a = this.dau(); for (;;) { const x = this.x; if (this.op("*") || this.op("/") || this.op("%")) { this.i++; a = nhi(x.v, a, this.dau(), x); } else if (this.he === "my" && this.la("DIV", "MOD")) { this.i++; a = nhi(x.u === "MOD" ? "%" : "DIV", a, this.dau(), x); } else return a; } };
  D.dau = function () { if (this.anop("-")) return { k: "am", a: this.dau() }; if (this.anop("+")) return this.dau(); let a = this.goc(); while (this.la("COLLATE")) { this.i += 2; } return a; };
  D.goc = function () {
    const x = this.x, my = this.he === "my";
    if (x.t === "num") { this.i++; return { k: "so", v: x.v }; }
    if (x.t === "str") { this.i++; let v = x.v; while (my && this.x.t === "str") v += this.T[this.i++].v; return { k: "chu", v, N: x.N }; }
    if (x.t === "var") { this.i++; if (my && this.anop(":=")) return { k: "ganvar", ten: lc(x.v), a: this.bieu() }; return { k: "bien", ten: lc(x.v), dong: x.dong }; }
    if (this.anop("(")) {
      if (this.la("SELECT", "WITH")) { const q = this.truyvan(); this.canop(")"); return { k: "con", q, dong: x.dong }; }
      const a = this.bieu(); if (this.anop(",")) { const L = [a, this.bieu()]; while (this.anop(",")) L.push(this.bieu()); this.canop(")"); return { k: "bo", L }; } this.canop(")"); return a.k === "bin" || a.k === "not" ? { ...a, ngoac: 1 } : a;
    }
    if (x.t === "id") {
      const u = x.u, s = this.nhin();
      if (u === "NULL") { this.i++; return { k: "null" }; }
      if (my && (u === "TRUE" || u === "FALSE")) { this.i++; return { k: "so", v: u === "TRUE" ? "1" : "0" }; }
      if (u === "EXISTS") { this.i++; this.canop("("); const q = this.truyvan(); this.canop(")"); return { k: "exists", q }; }
      if (u === "CASE") {
        this.i++; const e = this.la("WHEN") ? null : this.bieu(), W = []; while (this.an("WHEN")) { const a = this.bieu(); this.can("THEN"); W.push([a, this.bieu()]); } if (!W.length) this.sai("WHEN");
        const el = this.an("ELSE") ? this.bieu() : null; this.can("END"); return { k: "case", e, W, el };
      }
      if (my && ["DATE", "TIME", "TIMESTAMP"].includes(u) && s.t === "str") { this.i += 2; return { k: "chu", v: s.v }; }
      if (my && u === "INTERVAL" && s.v !== "(" ) { this.i++; const a = this.bieu(), d = uc(this.ten()); return { k: "khoang", a, d }; }
      if (my && u === "BINARY") { this.i++; return { k: "nhiphan", a: this.dau() }; }
      if (s.t === "op" && s.v === "(" ) return this.goiham();
      if (["CURRENT_TIMESTAMP", "CURRENT_USER", "SESSION_USER", "SYSTEM_USER"].includes(u) || (my && ["CURRENT_DATE", "CURRENT_TIME", "LOCALTIME"].includes(u)) || (!my && u === "USER")) { this.i++; return { k: "ham", ten: u, P: [], dong: x.dong }; }
      if (NGAT.has(u)) this.sai();
    }
    if (x.t === "id" || x.t === "q") {
      const p = [this.ten()]; while (this.op(".")) { this.i++; if (this.op("*")) { this.i++; return { k: "sao", b: lc(p.pop()), dong: x.dong }; } if (this.nhin().v === "(" && this.x.t === "id") { return this.goiham(p.map(lc)); } p.push(this.ten()); }
      return { k: "cot", c: p.pop(), b: p.length ? p.pop() : null, dong: x.dong };
    }
    if (this.op("*")) { this.i++; return { k: "sao", dong: x.dong }; }
    this.sai();
  };
  D.goiham = function (so) {
    const x = this.T[this.i++], u = x.t === "id" ? x.u : uc(x.v), h = { k: "ham", ten: u, goc: x.v, so: so ? so[so.length - 1] : null, P: [], dong: x.dong }; this.canop("(");
    if (u === "CAST" || (u === "TRY_CAST" && this.he === "ss")) { const a = this.bieu(); this.can("AS"); const kieu = this.kieuCast(); this.canop(")"); return { k: "cast", a, kieu, thu: u === "TRY_CAST", dong: x.dong }; }
    if ((u === "CONVERT" || u === "TRY_CONVERT")) {
      if (this.he === "ss") { const kieu = this.kieu(); this.canop(","); const a = this.bieu(); let st = null; if (this.anop(",")) st = this.bieu(); this.canop(")"); return { k: "cast", a, kieu, st, thu: u === "TRY_CONVERT", dong: x.dong }; }
      const a = this.bieu(); if (this.an("USING")) { this.ten(); this.canop(")"); return a; } this.canop(","); const kieu = this.kieuCast(); this.canop(")"); return { k: "cast", a, kieu, dong: x.dong };
    }
    if (this.he === "my" && u === "EXTRACT") { const d = uc(this.ten()); this.can("FROM"); const a = this.bieu(); this.canop(")"); return { ...h, ten: d, P: [a] }; }
    if (u === "TRIM" && this.la("LEADING", "TRAILING", "BOTH")) { const m = this.T[this.i++].u; const c = this.la("FROM") ? null : this.bieu(); this.can("FROM"); const a = this.bieu(); this.canop(")"); return { ...h, ten: "TRIM", mot: m, P: c ? [a, c] : [a] }; }
    if (["DATEDIFF", "DATEADD", "DATEPART", "DATENAME", "DATETRUNC", "TIMESTAMPDIFF", "TIMESTAMPADD"].includes(u) && this.x.t === "id" && !(this.he === "my" && u === "DATEDIFF")) { h.phan = lc(this.ten()); this.canop(","); }
    if (!this.op(")")) {
      if (this.an("DISTINCT")) h.rieng = true; else this.an("ALL");
      if (this.op("*")) { this.i++; h.sao = true; } else do h.P.push(this.bieu()); while (this.anop(","));
      if (this.la("ORDER")) h.thutu = this.sapxep();
      if (this.an("SEPARATOR")) h.ngan = this.goc();
    }
    this.canop(")");
    if (this.he === "ss" && this.la("WITHIN")) { this.i++; this.can("GROUP"); this.canop("("); h.thutu = this.sapxep(); this.canop(")"); }
    if (this.an("OVER")) { this.canop("("); const o = { chia: [], thutu: [] }; if (this.an("PARTITION")) { this.can("BY"); do o.chia.push(this.bieu()); while (this.anop(",")); } if (this.la("ORDER")) o.thutu = this.sapxep(); if (this.la("ROWS", "RANGE")) o.khung = this.gom(() => false).map((t) => t.v).join(" "); this.canop(")"); h.over = o; }
    return h;
  };
  /* MySQL chỉ cho CAST sang vài kiểu */
  D.kieuCast = function () {
    if (this.he === "ss") return this.kieu();
    const x = this.x;
    if (this.an("SIGNED", "UNSIGNED")) { this.an("INTEGER", "INT"); return { ten: "SIGNED", lop: "int", a: [] }; }
    if (!this.la("CHAR", "NCHAR", "DATE", "DATETIME", "TIME", "DECIMAL", "DOUBLE", "FLOAT", "REAL", "JSON", "YEAR", "BINARY")) throw new Loi(1064, `You have an error in your SQL syntax near '${x.v})' at line ${x.dong}`, /INT/.test(x.u) ? "Trong CAST của MySQL, số nguyên viết là SIGNED: CAST(x AS SIGNED)." : /VARCHAR/.test(x.u) ? "Trong CAST của MySQL, chuỗi viết là CHAR: CAST(x AS CHAR)." : "MySQL không CAST sang kiểu này.", { dong: x.dong, cuphap: true });
    return this.kieu();
  };
  D.sapxep = function () { this.can("ORDER"); this.can("BY"); const L = []; do { const a = this.bieu(); const g = !!this.an("DESC"); if (!g) this.an("ASC"); L.push({ a, g }); } while (this.anop(",")); return L; };

  /* ---------- Truy vấn ---------- */
  D.truyvan = function () {
    const q = { k: "tv", cte: [], L: [], ops: [], dong: this.x.dong };
    if (this.an("WITH")) { q.dq = !!this.an("RECURSIVE"); do { const ten = this.ten(); let cot = null; if (this.op("(")) cot = this.ngoac().filter((t) => t.v !== ",").map((t) => t.v); this.can("AS"); this.canop("("); const c = this.truyvan(); this.canop(")"); q.cte.push({ ten, cot, q: c }); } while (this.anop(",")); }
    const mot = () => { if (this.anop("(")) { const c = this.truyvan(); this.canop(")"); return { k: "ngoac", q: c }; } return this.chon(); };
    q.L.push(mot());
    while (this.la("UNION", "EXCEPT", "INTERSECT")) { const x = this.T[this.i++]; let o = x.u; if (this.an("ALL")) o += " ALL"; else this.an("DISTINCT"); q.ops.push(o); q.L.push(mot()); }
    if (this.la("ORDER")) q.thutu = this.sapxep();
    if (this.he === "my") { if (this.an("LIMIT")) { const a = this.bieu(); if (this.anop(",")) { q.bo = a; q.gh = this.bieu(); } else { q.gh = a; if (this.an("OFFSET")) q.bo = this.bieu(); } } if (this.an("INTO")) q.vao = this.dsbien(); if (this.an("FOR")) { this.i++; } }
    else {
      if (this.la("LIMIT")) throw new Loi(102, "Incorrect syntax near 'LIMIT'.", "SQL Server không có LIMIT. Dùng SELECT TOP (n) hoặc ORDER BY ... OFFSET ... FETCH NEXT n ROWS ONLY.", { dong: this.x.dong, cuphap: true });
      if (this.an("OFFSET")) { if (!q.thutu) this.sai("ORDER BY trước OFFSET"); q.bo = this.bieu(); if (!this.an("ROWS", "ROW")) this.sai("ROWS"); if (this.an("FETCH")) { if (!this.an("NEXT", "FIRST")) this.sai("NEXT"); q.gh = this.bieu(); if (!this.an("ROWS", "ROW")) this.sai("ROWS"); this.can("ONLY"); } }
      if (this.la("OPTION")) { this.i++; this.ngoac(); }
    }
    return q;
  };
  D.dsbien = function () { const L = []; do { const x = this.x; if (x.t !== "var" && x.t !== "id" && x.t !== "q") this.sai("tên biến"); this.i++; L.push(lc(x.v)); } while (this.anop(",")); return L; };
  D.chon = function () {
    const c = { k: "chon", dong: this.x.dong, M: [] }; this.can("SELECT");
    if (this.an("DISTINCT")) c.rieng = true; else this.an("ALL");
    if (this.la("TOP") && (this.nhin().v === "(" || this.nhin().t === "num" || this.nhin().t === "var")) {
      if (this.he === "my") throw new Loi(1064, `You have an error in your SQL syntax; check the manual that corresponds to your MySQL server version for the right syntax to use near '${this.src.slice(this.nhin().b, this.nhin().b + 40).split("\n")[0]}' at line ${this.x.dong}`, "MySQL không có TOP. Viết LIMIT n ở cuối câu SELECT.", { dong: this.x.dong, cuphap: true });
      this.i++; c.top = this.anop("(") ? [this.bieu(), this.canop(")")][0] : this.goc(); if (this.an("PERCENT")) c.phantram = true; if (this.an("WITH")) { this.can("TIES"); c.hoa = true; }
    }
    do {
      const x = this.x, m = { dong: x.dong };
      if (this.la("FROM") || x.t === "het") this.sai("tên cột hoặc biểu thức");
      if (this.he === "ss" && x.t === "var" && this.nhin().v === "=") { this.i += 2; m.gan = lc(x.v); m.a = this.bieu(); }
      else if (this.he === "ss" && (x.t === "id" || x.t === "q" || x.t === "str") && this.nhin().t === "op" && this.nhin().v === "=") { this.i += 2; m.ten = x.v; m.a = this.bieu(); }
      else {
        m.a = this.bieu(); m.chu = this.src.slice(x.b, this.T[this.i - 1].e).slice(0, 60);
        if (this.an("AS")) { if (this.x.t === "str") m.ten = this.T[this.i++].v; else m.ten = this.ten(); }
        else if (this.x.t === "q" || this.x.t === "str" || (this.x.t === "id" && !NGAT.has(this.x.u))) m.ten = this.T[this.i++].v;
      }
      c.M.push(m);
    } while (this.anop(","));
    if (this.an("INTO")) { if (this.he === "my") c.vao = this.dsbien(); else c.vaobang = this.tenDT(); }
    if (this.an("FROM")) c.tu = this.tu();
    if (this.an("WHERE")) c.loc = this.bieu();
    if (this.an("GROUP")) { this.can("BY"); c.nhom = [this.bieu()]; while (this.anop(",")) c.nhom.push(this.bieu()); if (this.la("WITH") && this.nhin().u === "ROLLUP") { this.i += 2; c.rollup = true; } }
    if (this.an("HAVING")) c.co = this.bieu();
    if (this.x.t === "id" && this.la("WHERE", "GROUP", "HAVING", "JOIN", "INNER")) { const y = this.x.u; const g = { WHERE: "WHERE phải đứng trước GROUP BY và chỉ viết một lần.", GROUP: "GROUP BY phải đứng trước HAVING.", HAVING: "HAVING đứng sau GROUP BY.", JOIN: "JOIN thuộc phần FROM, phải viết trước WHERE.", INNER: "JOIN thuộc phần FROM, phải viết trước WHERE." }[y]; try { this.sai(); } catch (e) { e.goi = g; throw e; } }
    return c;
  };
  D.tu = function () {
    let a = this.nguon();
    for (;;) {
      if (this.anop(",")) { a = { k: "noi", loai: "CROSS", a, b: this.nguon() }; continue; }
      const x = this.x; let loai = null;
      if (this.la("CROSS") && this.nhin().u === "APPLY") chua("CROSS APPLY");
      if (this.an("CROSS")) { this.can("JOIN"); a = { k: "noi", loai: "CROSS", a, b: this.nguon() }; continue; }
      const tn = this.an("NATURAL");
      if (this.an("INNER")) loai = "INNER"; else if (this.la("LEFT", "RIGHT", "FULL")) { loai = this.T[this.i++].u; if (loai === "FULL" && this.he === "my") throw new Loi(1064, `You have an error in your SQL syntax; check the manual that corresponds to your MySQL server version for the right syntax to use near '${this.src.slice(this.x.b, this.x.b + 40).split("\n")[0]}' at line ${x.dong}`, "MySQL không có FULL OUTER JOIN. Lấy LEFT JOIN rồi UNION với RIGHT JOIN.", { dong: x.dong, cuphap: true }); this.an("OUTER"); }
      if (this.an("JOIN")) loai = loai || "INNER"; else if (loai || tn) this.sai("JOIN"); else return a;
      const b = this.nguon(), n = { k: "noi", loai, a, b, dong: x.dong };
      if (tn) n.tn = true;
      else if (this.an("ON")) n.on = this.bieu();
      else if (this.he === "my" && this.op("USING") || this.la("USING")) { this.i++; n.dung = this.ngoac().filter((t) => t.v !== ",").map((t) => t.v); }
      else if (this.he === "ss" || loai !== "INNER") { try { this.sai("ON và điều kiện nối"); } catch (e) { throw e; } }
      a = n;
    }
  };
  D.nguon = function () {
    const x = this.x; let r;
    if (this.anop("(")) {
      if (this.la("SELECT", "WITH") || this.op("(")) { r = { k: "bangcon", q: this.truyvan(), dong: x.dong }; this.canop(")"); }
      else if (this.la("VALUES")) chua("VALUES làm bảng nguồn"); else { const a = this.tu(); this.canop(")"); return a; }
    } else {
      const p = [this.ten()]; while (this.anop(".")) p.push(this.op(".") ? "dbo" : this.ten());
      r = { k: "bang", ten: p.pop(), cs: p.length ? p : null, dong: x.dong };
      if (this.op("(") ) { if (this.nhin().u === "NOLOCK") this.ngoac(); else { this.i++; r.P = []; if (!this.op(")")) do r.P.push(this.bieu()); while (this.anop(",")); this.canop(")"); } }
    }
    if (this.an("AS")) r.bd = this.ten(); else if (this.x.t === "q" || (this.x.t === "id" && !NGAT.has(this.x.u))) r.bd = this.ten();
    if (r.k === "bangcon") { if (!r.bd) { if (this.he === "my") throw new Loi(1248, "Every derived table must have its own alias", "Truy vấn con trong FROM phải có bí danh, ví dụ (SELECT ...) AS t.", { dong: x.dong }); this.sai("bí danh cho truy vấn con trong FROM"); } if (this.op("(")) r.cot = this.ngoac().filter((t) => t.v !== ",").map((t) => t.v); }
    if (this.he === "ss" && this.la("WITH") && this.nhin().v === "(") { this.i++; this.ngoac(); }
    return r;
  };
  /* ---------- INSERT, UPDATE, DELETE ---------- */
  D.dml = function (loai) {
    const o = { k: "dml", dong: this.x.dong, cte: [] };
    if (this.la("WITH")) { this.i++; do { const ten = this.ten(); let cot = null; if (this.op("(")) cot = this.ngoac().filter((t) => t.v !== ",").map((t) => t.v); this.can("AS"); this.canop("("); o.cte.push({ ten, cot, q: this.truyvan() }); this.canop(")"); } while (this.anop(",")); }
    const xuat = () => { if (this.he === "ss" && this.an("OUTPUT")) { o.xuat = []; do { const a = this.bieu(); let ten = null; if (this.an("AS")) ten = this.ten(); o.xuat.push({ a, ten }); } while (this.anop(",")); if (this.an("INTO")) { o.xuatvao = this.tenDT(); if (this.op("(")) this.ngoac(); } } };
    o.loai = this.T[this.i++].u; const my = this.he === "my";
    if (o.loai === "REPLACE") chua("câu lệnh REPLACE");
    if (o.loai === "INSERT") {
      if (my && this.an("IGNORE")) o.boqua = true; if (!this.an("INTO") && 0) this.sai(); o.bang = this.tenDT();
      if (this.op("(") && !["SELECT", "WITH"].includes(this.nhin().u)) o.cot = this.op("(") && cat(this.ngoac()).map((c) => (c.length ? c[c.length - 1].v : ""));
      xuat();
      if (this.an("DEFAULT")) { this.can("VALUES"); o.V = [[]]; o.md = true; }
      else if (this.an("VALUES", my ? "VALUE" : "VALUES")) { o.V = []; do { this.canop("("); const h = []; if (!this.op(")")) do h.push(this.la("DEFAULT") && this.nhin().v !== "(" ? (this.i++, { k: "macdinh" }) : this.bieu()); while (this.anop(",")); this.canop(")"); o.V.push(h); } while (this.anop(",")); }
      else if (this.la("SELECT", "WITH") || this.op("(")) o.q = this.truyvan();
      else if (my && this.an("SET")) { o.cot = []; const h = []; do { o.cot.push(this.tenDT()); this.canop("="); h.push(this.bieu()); } while (this.anop(",")); o.V = [h]; }
      else this.sai("VALUES hoặc SELECT");
      if (my && this.an("ON")) { this.can("DUPLICATE"); this.can("KEY"); chua("ON DUPLICATE KEY UPDATE"); }
    } else if (o.loai === "UPDATE") {
      if (this.la("TOP")) chua("UPDATE TOP"); o.dich = this.tu(); this.can("SET"); o.G = [];
      do { if (this.x.t === "var") { const b = lc(this.T[this.i++].v); this.canop("="); o.G.push([null, this.bieu(), b]); continue; } const p = [this.ten()]; while (this.anop(".")) p.push(this.ten()); let op = null; if (this.x.t === "op" && /^[-+*/]=$/.test(this.x.v) && !my) op = this.T[this.i++].v[0]; else this.canop("="); let a = this.la("DEFAULT") && this.nhin().v !== "(" ? (this.i++, { k: "macdinh" }) : this.bieu(); const c = p.pop(); if (op) a = nhi(op, { k: "cot", c, b: null }, a); o.G.push([c, a, null, p.length ? p[p.length - 1] : null]); } while (this.anop(","));
      xuat(); if (!my && this.an("FROM")) o.tu = this.tu(); if (this.an("WHERE")) o.loc = this.bieu(); if (my && this.la("ORDER")) o.thutu = this.sapxep(); if (my && this.an("LIMIT")) o.gh = this.bieu();
    } else {
      if (this.la("TOP")) chua("DELETE TOP");
      if (this.op("*")) { try { this.sai(); } catch (e) { e.goi = "DELETE xóa cả dòng nên không ghi *. Viết DELETE FROM bảng WHERE điều kiện."; throw e; } }
      if (my && !this.la("FROM")) { o.nham = this.tenDT(); this.can("FROM"); o.dich = this.tu(); }
      else { const co = this.an("FROM"); void co; o.dich = this.nguon(); xuat(); if (!my && this.an("FROM")) o.tu = this.tu(); else if (my && this.an("USING")) { o.nham = o.dich.ten; o.dich = this.tu(); } }
      if (this.an("WHERE")) o.loc = this.bieu(); if (my && this.la("ORDER")) o.thutu = this.sapxep(); if (my && this.an("LIMIT")) o.gh = this.bieu();
    }
    return o;
  };
  /* Sau khi đọc một câu lệnh, đổi các dãy từ còn thô thành cây để lỗi cú pháp lộ ra trước khi chạy */
  const lenh0 = D.lenh;
  D.lenh = function () {
    const l = lenh0.call(this); if (!l || l.doc) return l; l.doc = true;
    const con = (T, f) => { const d = new Doc(T, this.he, this.src); if (!T.length) { this.sai("biểu thức"); } const r = f(d); if (d.x.t !== "het") d.sai(); return r; };
    const bt = (T) => con(T, (d) => d.bieu());
    switch (l.k) {
      case "sql": l.q = ["INSERT", "UPDATE", "DELETE", "REPLACE"].includes(l.loai) ? con(l.T, (d) => d.dml()) : con(l.T, (d) => d.truyvan()); delete l.T; break;
      case "neu": l.N = l.N.map(([d, a]) => [bt(d), a]); break;
      case "lap": if (l.dk) l.dk = bt(l.dk); if (l.den) l.den = bt(l.den); break;
      case "khai": l.V.forEach((v) => { if (v.gt) v.gt = bt(v.gt); }); break;
      case "gan": l.G = l.G.map(([t, T]) => [t, bt(T)]); break;
      case "in": l.a = bt(l.T); break;
      case "tra": l.a = l.T.length ? bt(l.T[0].u === "SELECT" ? [{ t: "op", v: "(", u: "" }, ...l.T, { t: "op", v: ")", u: "" }] : l.T) : null; break;
      case "goi": l.P.forEach((p) => { if (p.T.length === 1 && p.T[0].t === "id" && this.he === "ss" && p.T[0].u !== "NULL") p.a = { k: "chu", v: p.T[0].v }; else if (p.T.length === 3 && p.T[1].v === "." && this.he === "ss") p.a = { k: "chu", v: p.T[2].v }; else p.a = bt(p.T); }); break;
      case "chayps": l.P = l.P.map(bt); break;
      case "ps": l.a = bt(l.T); break;
      case "nem": case "bao": l.P = l.P.filter((p) => p.length).map(bt); break;
      case "hieu": if (l.T) l.a = bt(l.T); break;
      case "dong": l.a = bt(l.T); break;
      case "view": case "taotu": l.q = con(l.T, (d) => d.truyvan()); delete l.T; break;
      case "ham": if (l.bang) { l.q = con(l.T, (d) => d.truyvan()); delete l.T; } l.P.forEach((p) => { if (p.md) p.md = bt(p.md); }); break;
      case "thutuc": l.P.forEach((p) => { if (p.md) p.md = bt(p.md); }); break;
    }
    return l;
  };
})(typeof window !== "undefined" ? window : globalThis);
