/* Máy SQL chạy trong trình duyệt. SQLite (sql.js) lo phần lưu trữ và truy vấn; tệp này đọc cú pháp
   T-SQL của SQL Server hoặc cú pháp MySQL, dịch sang SQLite, tự chạy phần thủ tục (biến, IF, WHILE,
   stored procedure, function, trigger), phân quyền, và báo lỗi theo mã lỗi của từng hệ.
   Đây là bản mô phỏng để học, không phải SQL Server hay MySQL thật. */
(function (root) {
  "use strict";
  const lc = (s) => String(s).toLowerCase(), uc = (s) => String(s).toUpperCase();
  const tap = (s) => new Set(s.split(" "));
  class Loi extends Error { constructor(ma, goc, goi, o) { super(goc); this.ma = ma; this.goc = goc; this.goi = goi || ""; Object.assign(this, o); } }

  /* ---------- Tách từ ---------- */
  function tach(s, he) {
    const T = []; let i = 0, dong = 1; const n = s.length;
    const day = (t, v, b) => { T.push({ t, v, u: t === "id" ? uc(v) : "", b, e: i, dong }); };
    while (i < n) {
      const c = s[i], b = i;
      if (c === "\n") { dong++; i++; continue; }
      if (/\s/.test(c)) { i++; continue; }
      if (c === "-" && s[i + 1] === "-" && (he === "ss" || i + 2 >= n || /\s/.test(s[i + 2])) || (he === "my" && c === "#")) { while (i < n && s[i] !== "\n") i++; continue; }
      if (c === "/" && s[i + 1] === "*") { const k = s.indexOf("*/", i + 2); if (k < 0) throw new Loi(he === "ss" ? 113 : 1064, "Missing end comment mark '*/'.", "Chú thích /* chưa có dấu đóng */.", { dong }); dong += s.slice(i, k).split("\n").length - 1; i = k + 2; continue; }
      const N = he === "ss" && (c === "N" || c === "n") && s[i + 1] === "'";
      if (c === "'" || N || (he === "my" && c === '"')) {
        const q = N ? "'" : c; if (N) i++; i++; let v = "", ok = false; const d0 = dong;
        while (i < n) {
          if (s[i] === q) { if (s[i + 1] === q) { v += q; i += 2; continue; } i++; ok = true; break; }
          if (he === "my" && s[i] === "\\" && i + 1 < n) { const m = { n: "\n", t: "\t", r: "\r", 0: "\0" }[s[i + 1]]; v += m != null ? m : "%_".includes(s[i + 1]) ? "\\" + s[i + 1] : s[i + 1]; i += 2; continue; }
          if (s[i] === "\n") dong++;
          v += s[i++];
        }
        if (!ok) throw new Loi(he === "ss" ? 105 : 1064, he === "ss" ? `Unclosed quotation mark after the character string '${v.slice(0, 30)}'.` : `You have an error in your SQL syntax near '${q}${v.slice(0, 30)}'`, "Có một dấu nháy mở mà chưa đóng.", { dong: d0 });
        T.push({ t: "str", v: he === "ss" && !N ? v.replace(/[^\x00-\x7f]/g, anh) : v, N, u: "", b, e: i, dong: d0 }); continue;
      }
      if (c === "[" && he === "ss" || c === "`" && he === "my" || c === '"') { const k = s.indexOf(c === "[" ? "]" : c, i + 1); if (k < 0) throw new Loi(he === "ss" ? 105 : 1064, `Unclosed quotation mark after the character string '${s.slice(i, i + 20)}'.`, "Tên đặt trong ngoặc hoặc nháy chưa đóng.", { dong }); const v = s.slice(i + 1, k); i = k + 1; T.push({ t: "q", v, u: "", b, e: i, dong }); continue; }
      if (c === "@") { let m = /^@@?[\p{L}\p{M}_][\p{L}\p{M}\w$#]*/u.exec(s.slice(i)); if (m) { i += m[0].length; day("var", m[0], b); continue; } }
      const m = /^[\p{L}_#][\p{L}\p{M}\w$#]*/u.exec(s.slice(i, i + 200));
      if (m) { i += m[0].length; day("id", m[0], b); continue; }
      const d = /^(\d+\.?\d*(e[+-]?\d+)?|\.\d+)/i.exec(s.slice(i, i + 60));
      if (d) { i += d[0].length; day("num", d[0], b); continue; }
      const o = ["<=>", "<=", ">=", "<>", "!=", "||", "&&", ":=", "+=", "-=", "*=", "/="].find((x) => s.startsWith(x, i)) || c;
      i += o.length; day("op", o, b);
    }
    return T;
  }
  /* SQL Server đổi chữ ngoài bảng mã Latin1 khi chuỗi thiếu tiền tố N: đ thành d, ơ thành o, chữ có dấu tiếng Việt thành ? */
  const GAN = { đ: "d", Đ: "Ð", ă: "a", Ă: "A", ơ: "o", Ơ: "O", ư: "u", Ư: "U", ĩ: "i", Ĩ: "I", ũ: "u", Ũ: "U" };
  const anh = (c) => (GAN[c] ? GAN[c] : c.charCodeAt(0) < 256 ? c : "?");

  /* ---------- Tách câu lệnh ---------- */
  const MO = tap("SELECT INSERT UPDATE DELETE CREATE ALTER DROP DECLARE SET IF WHILE BEGIN EXEC EXECUTE PRINT RETURN COMMIT ROLLBACK SAVE TRUNCATE GRANT DENY REVOKE THROW RAISERROR WITH END ELSE BREAK CONTINUE USE BACKUP RESTORE REVERT MERGE DEALLOCATE WAITFOR");
  const KHOA = tap("FROM WHERE GROUP HAVING ORDER BY SELECT INSERT INTO UPDATE DELETE SET AND OR NOT IN IS LIKE BETWEEN JOIN INNER LEFT RIGHT FULL ON AS TABLE VIEW CREATE ALTER DROP PRIMARY FOREIGN KEY REFERENCES CHECK DEFAULT UNIQUE CONSTRAINT COLUMN IF ELSE WHILE BEGIN END CASE WHEN THEN DISTINCT TOP UNION EXCEPT INTERSECT ALL ANY EXISTS NULL DESC ASC VALUES EXEC EXECUTE PROCEDURE TRIGGER FUNCTION DECLARE RETURN WITH OF FOR USER GRANT REVOKE DENY TO IDENTITY CROSS OUTER DATABASE INDEX PRINT COMMIT ROLLBACK");
  const HOP = tap("UNION ALL EXCEPT INTERSECT");
  class Doc {
    constructor(T, he, src) { this.T = T; this.i = 0; this.he = he; this.src = src; }
    get x() { return this.T[this.i] || { t: "het", v: "", u: "", dong: this.T.length ? this.T[this.T.length - 1].dong : 1 }; }
    nhin(k) { return this.T[this.i + (k || 1)] || { t: "het", v: "", u: "" }; }
    la(...u) { return this.x.t === "id" && u.includes(this.x.u); }
    op(v) { return this.x.t === "op" && this.x.v === v; }
    an(...u) { if (this.la(...u)) return this.T[this.i++]; return null; }
    anop(v) { if (this.op(v)) return this.T[this.i++]; return null; }
    can(u) { const t = this.an(u); if (!t) this.sai(u); return t; }
    canop(v) { if (!this.anop(v)) this.sai(v); }
    sai(mong) {
      const x = this.x, g = mong ? `Chỗ này cần có ${mong}.` : "";
 if (this.he === "ss" && x.t === "id" && KHOA.has(x.u)) throw new Loi(156, `Incorrect syntax near the keyword '${x.v}'.`, g, { dong: x.dong, cuphap: true });
      if (this.he === "ss") throw new Loi(102, x.t === "het" ? "Incorrect syntax near the end of the batch." : `Incorrect syntax near '${x.v}'.`, g, { dong: x.dong, cuphap: true });
      throw new Loi(1064, `You have an error in your SQL syntax; check the manual that corresponds to your MySQL server version for the right syntax to use near '${x.t === "het" ? "" : this.src.slice(x.b, x.b + 40).split("\n")[0]}' at line ${x.dong}`, g, { dong: x.dong, cuphap: true });
    }
    ten() { const x = this.x; if (x.t === "id" || x.t === "q") { this.i++; return x.v; } this.sai("một tên"); }
    /* Tên đối tượng, bỏ phần dbo. hoặc tên CSDL đứng trước */
    tenDT() { let v = this.ten(); while (this.anop(".")) v = this.ten(); return v; }
    /* Gom từ đến khi dung(token) đúng ở ngoài mọi ngoặc và CASE */
    gom(dung) {
      const b = this.i; let d = 0, c = 0;
      while (this.x.t !== "het") {
        const x = this.x;
        if (!d && !c && dung(x, this)) break;
        if (x.t === "op") { if (x.v === "(") d++; else if (x.v === ")") { if (!d) break; d--; } }
        if (x.u === "CASE") c++; else if (x.u === "END" && c) c--;
        this.i++;
      }
      return this.T.slice(b, this.i);
    }
    ngoac() { this.canop("("); const g = this.gom(() => false); this.canop(")"); return g; }
    kieu() {
      const x = this.x, v = uc(this.ten()); let a = [];
      if (v === "DOUBLE") this.an("PRECISION");
      if (this.op("(")) a = this.ngoac().filter((t) => t.v !== ",").map((t) => (t.u === "MAX" ? Infinity : +t.v || t.v));
      this.an("UNSIGNED"); if (this.he === "my" && this.la("CHARACTER", "CHARSET")) { this.i++; this.an("SET"); this.ten(); }
      const K = KIEU[v];
      if (!K || (K[1] && K[1] !== this.he)) {
        const doi = { ss: { DATETIME: "", BOOLEAN: "BIT", BOOL: "BIT", DOUBLE: "FLOAT", ENUM: "NVARCHAR kèm CHECK", LONGTEXT: "NVARCHAR(MAX)" }, my: { DATETIME2: "DATETIME", MONEY: "DECIMAL(18,2)", UNIQUEIDENTIFIER: "CHAR(36)", SMALLDATETIME: "DATETIME", NTEXT: "TEXT" } }[this.he][v];
        if (this.he === "ss") throw new Loi(2715, `Column, parameter, or variable: Cannot find data type ${x.v}.`, doi ? `Trong SQL Server dùng ${doi}.` : "Tên kiểu dữ liệu này không có trong SQL Server.", { dong: x.dong });
        this.i--; const e = new Loi(1064, `You have an error in your SQL syntax near '${x.v}' at line ${x.dong}`, doi ? `Trong MySQL dùng ${doi}.` : "Tên kiểu dữ liệu này không có trong MySQL.", { dong: x.dong, cuphap: true }); throw e;
      }
      if (this.he === "my" && /^N?VARCHAR$/.test(v) && !a.length) throw new Loi(1064, `You have an error in your SQL syntax near '${this.x.v}' at line ${x.dong}`, "MySQL bắt buộc ghi độ dài cho VARCHAR, ví dụ VARCHAR(50).", { dong: x.dong, cuphap: true });
      return { ten: v, lop: K[0], a };
    }
  }
  const KIEU = {}; /* tên: [lớp, chỉ có ở hệ nào] */
  [["int", "INT INTEGER BIGINT SMALLINT TINYINT"], ["int", "MEDIUMINT YEAR", "my"], ["bit", "BIT"], ["bit", "BOOLEAN BOOL", "my"], ["dec", "DECIMAL NUMERIC DEC"], ["dec", "MONEY SMALLMONEY", "ss"], ["real", "FLOAT REAL"], ["real", "DOUBLE", "my"],
    ["text", "CHAR VARCHAR NCHAR NVARCHAR TEXT"], ["text", "NTEXT UNIQUEIDENTIFIER XML", "ss"], ["text", "TINYTEXT MEDIUMTEXT LONGTEXT ENUM JSON", "my"], ["blob", "BINARY VARBINARY"], ["blob", "IMAGE", "ss"], ["blob", "BLOB LONGBLOB", "my"],
    ["date", "DATE"], ["time", "TIME"], ["dt", "DATETIME"], ["dt", "DATETIME2 SMALLDATETIME DATETIMEOFFSET", "ss"], ["dt", "TIMESTAMP", "my"]].forEach(([l, s, h]) => s.split(" ").forEach((k) => (KIEU[k] = [l, h])));

  /* ---------- Đọc câu lệnh thành cây ---------- */
  Doc.prototype.lenh = function () {
    const x = this.x, ss = this.he === "ss", dong = x.dong, u = x.t === "id" ? x.u : "";
    while (this.anop(";")) if (this.x.t === "het") return null;
    if (this.x !== x) return this.lenh();
    const nut = (k, o) => ({ k, dong, ...o });
    const than = () => { const L = []; for (;;) { while (this.anop(";")); if (this.la("END") || this.x.t === "het") break; L.push(this.lenh()); } return L; };
    const dens = (...K) => { const L = []; for (;;) { while (this.anop(";")); if (this.x.t === "het" || this.la(...K)) break; L.push(this.lenhMy()); } return L; };
    const het = (t, d) => (ss ? t.t === "op" && t.v === ";" || (t.t === "id" && MO.has(t.u) && !(t.u === "UPDATE" && d.nhin().v === "(")) : t.t === "op" && t.v === ";");
    if (x.t === "op" && x.v === "(" ) { const T = this.gom((t) => t.v === ";"); return nut("sql", { loai: "SELECT", T }); }
    if (x.t !== "id") this.sai();
    /* Nhãn vòng lặp của MySQL */
    if (!ss && this.nhin().v === ":" && !MO.has(u)) { this.i += 2; const r = this.lenh(); r.nhan = lc(x.v); return r; }
    switch (u) {
      case "BEGIN":
        this.i++;
        if (ss && this.an("TRY")) { const a = than(); this.can("END"); this.can("TRY"); this.anop(";"); this.can("BEGIN"); this.can("CATCH"); const b = than(); this.can("END"); this.can("CATCH"); return nut("try", { a, b }); }
        if (ss && this.la("TRAN", "TRANSACTION")) { this.i++; if (this.x.t === "id" && !MO.has(this.x.u)) this.i++; return nut("tran", { op: "BEGIN" }); }
        if (!ss && (this.x.t === "het" || this.op(";")) && !this.trong) return nut("tran", { op: "BEGIN" });
        { const L = ss ? than() : dens("END"); if (!this.an("END")) throw Object.assign(this.thieuEnd(dong), {}); if (!ss && this.x.t === "id") this.i++; if (ss && !L.length) this.sai("ít nhất một câu lệnh giữa BEGIN và END"); return nut("khoi", { L }); }
      case "START": this.i++; this.can("TRANSACTION"); return nut("tran", { op: "BEGIN" });
      case "COMMIT": this.i++; this.an("TRAN", "TRANSACTION", "WORK"); if (ss && this.x.t === "id" && !MO.has(this.x.u)) this.i++; return nut("tran", { op: "COMMIT" });
      case "SAVE": case "SAVEPOINT": this.i++; this.an("TRAN", "TRANSACTION"); return nut("tran", { op: "SAVE", ten: lc(this.ten()) });
      case "ROLLBACK": { this.i++; this.an("TRAN", "TRANSACTION", "WORK"); let ten = null; if (!ss && this.an("TO")) { this.an("SAVEPOINT"); ten = this.ten(); } else if (ss && this.x.t === "id" && !MO.has(this.x.u)) ten = this.ten(); return nut("tran", { op: "ROLLBACK", ten: ten && lc(ten) }); }
      case "IF": {
        this.i++;
        if (ss) { const dk = this.gom(het); if (!dk.length) this.sai("điều kiện"); if (this.x.t === "het") this.sai("câu lệnh sau điều kiện"); const a = this.lenh(); if (this.op(";") && this.nhin().u === "ELSE") this.i++; let b = null; if (this.an("ELSE")) b = this.lenh(); return nut("neu", { N: [[dk, a]], b }); }
        const N = []; let dk = this.gom((t) => t.u === "THEN" || t.v === ";"); this.can("THEN"); N.push([dk, { k: "khoi", L: dens("ELSEIF", "ELSE", "END") }]);
        while (this.an("ELSEIF")) { dk = this.gom((t) => t.u === "THEN" || t.v === ";"); this.can("THEN"); N.push([dk, { k: "khoi", L: dens("ELSEIF", "ELSE", "END") }]); }
        let b = null; if (this.an("ELSE")) { if (this.la("IF") && 0) this.sai(); b = { k: "khoi", L: dens("END") }; } this.can("END"); this.can("IF"); return nut("neu", { N, b });
      }
      case "CASE": if (!ss) {
        this.i++; const e = this.la("WHEN") ? null : this.gom((t) => t.u === "WHEN"), N = []; let b = null;
        while (this.an("WHEN")) { let dk = this.gom((t) => t.u === "THEN"); this.can("THEN"); if (e) dk = [...e, { t: "op", v: "=", u: "" }, ...dk]; N.push([dk, { k: "khoi", L: dens("WHEN", "ELSE", "END") }]); }
        if (this.an("ELSE")) b = { k: "khoi", L: dens("END") }; this.can("END"); this.can("CASE"); return nut("neu", { N, b });
      } break;
      case "WHILE": {
        this.i++; if (ss) { const dk = this.gom(het); return nut("lap", { dk, L: [this.lenh()] }); }
        const dk = this.gom((t) => t.u === "DO" || t.v === ";"); this.can("DO"); const L = dens("END"); this.can("END"); this.can("WHILE"); if (this.x.t === "id") this.i++; return nut("lap", { dk, L });
      }
      case "LOOP": if (!ss) { this.i++; const L = dens("END"); this.can("END"); this.can("LOOP"); if (this.x.t === "id") this.i++; return nut("lap", { L }); } break;
      case "REPEAT": if (!ss) { this.i++; const L = dens("UNTIL"); this.can("UNTIL"); const den = this.gom((t) => t.u === "END"); this.can("END"); this.can("REPEAT"); if (this.x.t === "id") this.i++; return nut("lap", { L, den }); } break;
      case "LEAVE": case "ITERATE": if (!ss) { this.i++; return nut(u === "LEAVE" ? "thoat" : "tiep", { nhan: lc(this.ten()) }); } break;
      case "BREAK": case "CONTINUE": if (ss) { this.i++; return nut(u === "BREAK" ? "thoat" : "tiep"); } break;
      case "DECLARE": {
        this.i++;
        if (ss) {
          const V = [];
          do { if (this.x.t !== "var") { if (this.x.t === "id" && this.nhin().u === "CURSOR") chua("con trỏ (CURSOR)"); this.sai("tên biến bắt đầu bằng @"); } const ten = this.T[this.i++].v; this.an("AS"); if (this.la("TABLE")) chua("biến kiểu TABLE"); const kieu = this.kieu(); if (kieu.lop === "text" && !kieu.a.length) kieu.a = [1]; let gt = null; if (this.anop("=")) gt = this.gom((t, d) => t.v === "," || het(t, d)); V.push({ ten: lc(ten), kieu, gt }); } while (this.anop(","));
          return nut("khai", { V });
        }
        if (this.la("EXIT", "CONTINUE")) { const loai = this.T[this.i++].u; this.can("HANDLER"); this.can("FOR"); const dk = this.gom((t) => t.u === "BEGIN" || t.u === "SET" || t.u === "SELECT" || t.u === "ROLLBACK").map((t) => t.u).join(" "); return nut("bay", { loai, dk, L: this.lenh() }); }
        const T0 = [this.ten()]; while (this.anop(",")) T0.push(this.ten()); if (this.la("CURSOR")) chua("con trỏ (CURSOR)"); const kieu = this.kieu(); let gt = null; if (this.an("DEFAULT")) gt = this.gom((t) => t.v === ";"); return nut("khai", { V: T0.map((t) => ({ ten: lc(t), kieu, gt })) });
      }
      case "SET": {
        this.i++;
        if (ss) { if (this.x.t !== "var") { const T = [this.T[this.i++]]; if (T[0].u === "IDENTITY_INSERT") { const b = this.tenDT(); return nut("caidat", { ten: "IDENTITY_INSERT", bang: b, bat: !!this.an("ON") || !this.an("OFF") }); } const v = this.T[this.i++]; if (T[0].u === "TRANSACTION") this.gom(het); return nut("caidat", { ten: T[0].u, bat: v && v.u === "ON" }); } const ten = lc(this.T[this.i++].v), o = this.x.v; if (/^[-+*/]=$/.test(o)) { this.i++; const T = this.gom(het); return nut("gan", { G: [[ten, [{ t: "var", v: ten, u: "" }, { t: "op", v: o[0], u: "" }, { t: "op", v: "(", u: "" }, ...T, { t: "op", v: ")", u: "" }]]] }); } this.canop("="); return nut("gan", { G: [[ten, this.gom(het)]] }); }
        if ((this.la("DEFAULT") && this.nhin().u === "ROLE") || (this.he === "my" && this.la("ROLE"))) return nut("quyen", { T: this.gom(het), dau: "SET" });
        if (this.la("AUTOCOMMIT", "SQL_SAFE_UPDATES", "NAMES", "GLOBAL", "SESSION", "FOREIGN_KEY_CHECKS", "SQL_MODE")) { const t = this.x.u; const T = this.gom(het); return nut("caidat", { ten: t, bat: T[T.length - 1].v !== "0" }); }
        const G = []; do { let p = this.T[this.i++]; if (!p) this.sai("tên biến"); let t = lc(p.v); if (this.anop(".")) t += "." + lc(this.ten()); if (!this.anop("=") && !this.anop(":=")) this.sai("dấu ="); G.push([t, this.gom((q) => q.v === "," || q.v === ";")]); } while (this.anop(","));
        return nut("gan", { G });
      }
      case "PRINT": if (ss) { this.i++; const T = this.gom(het); if (!T.length) this.sai("giá trị cần in"); return nut("in", { T }); } break;
      case "RETURN": this.i++; return nut("tra", { T: this.gom((t, d) => (t.u === "SELECT" ? false : het(t, d))) });
      case "THROW": if (ss) { this.i++; const T = this.gom(het); return nut("nem", { P: cat(T) }); } break;
      case "RAISERROR": if (ss) { this.i++; const T = this.ngoac(); if (this.an("WITH")) this.i++; return nut("bao", { P: cat(T) }); } break;
      case "SIGNAL": if (!ss) { this.i++; this.can("SQLSTATE"); this.an("VALUE"); const st = this.T[this.i++].v; let T = null; if (this.an("SET")) { this.can("MESSAGE_TEXT"); this.canop("="); T = this.gom((t) => t.v === ";" || t.v === ","); if (this.anop(",")) this.gom((t) => t.v === ";"); } return nut("hieu", { st, T }); } break;
      case "RESIGNAL": this.i++; return nut("nem", { P: [] });
      case "EXEC": case "EXECUTE": case "CALL": {
        if (u === "CALL" ? ss : !ss && u !== "EXECUTE") break;
        this.i++;
        if (ss && this.la("AS")) { this.i++; this.can("USER"); this.canop("="); return nut("vai", { ten: this.T[this.i++].v }); }
        if (ss && this.op("(")) return nut("dong", { T: this.ngoac() });
        if (!ss && u === "EXECUTE") { const ten = lc(this.ten()); let P = []; if (this.an("USING")) P = cat(this.gom(het)); return nut("chayps", { ten, P }); }
        let nhan = null; if (this.x.t === "var" && this.nhin().v === "=") { nhan = lc(this.x.v); this.i += 2; }
        const ten = this.tenDT(); let P = [];
        const G = !ss && this.op("(") ? this.ngoac() : ss ? this.gom((t, d) => het(t, d) && t.u !== "SET") : [];
        if (G.length) P = cat(G).map((a) => { let ten2 = null, ra = false; if (a.length > 1 && /^(OUTPUT|OUT)$/.test(a[a.length - 1].u)) { ra = true; a = a.slice(0, -1); } if (ss && a[0].t === "var" && a[1] && a[1].v === "=") { ten2 = lc(a[0].v); a = a.slice(2); } return { ten: ten2, T: a, ra }; });
        return nut("goi", { ten, P, nhan });
      }
      case "REVERT": this.i++; return nut("vai", { ten: null });
      case "PREPARE": this.i++; { const ten = lc(this.ten()); this.can("FROM"); return nut("ps", { ten, T: this.gom(het) }); }
      case "USE": this.i++; return nut("dung", { ten: this.ten() });
      case "GRANT": case "DENY": case "REVOKE": this.i++; if (u === "DENY" && !ss) { this.i--; this.sai(); } if (!ss) return nut("quyen", { dau: u, T: this.gom(het) }); { let to = false; return nut("quyen", { dau: u, T: this.gom((t, d) => { if (t.v === ";" && t.t === "op") return true; if (to) return t.t === "id" && MO.has(t.u) && !(t.u === "WITH" && d.nhin().u === "GRANT") && d.T[d.i - 1].v !== "," && !/^(TO|FROM)$/.test(d.T[d.i - 1].u); if (t.u === "TO" || (t.u === "FROM" && u === "REVOKE")) to = true; return false; }) }); }
      case "SHOW": case "DESC": case "DESCRIBE": if (!ss) { this.i++; return nut("xem", { dau: u, T: this.gom(het) }); } break;
      case "BACKUP": case "RESTORE": if (ss) { this.i++; const T = this.gom((t) => t.v === ";" || (MO.has(t.u) && t.u !== "WITH")); return nut("luu", { dau: u, T }); } break;
      case "DEALLOCATE": this.i++; this.gom(het); return nut("khong", {});
      case "TRUNCATE": this.i++; if (ss) this.can("TABLE"); else this.an("TABLE"); return nut("cat", { bang: this.tenDT() });
      case "CREATE": case "ALTER": case "DROP": return this.ddl(u, nut, het);
    }
    if (["SELECT", "INSERT", "UPDATE", "DELETE", "WITH", "REPLACE"].includes(u)) {
      const b = this.i; let loai = u;
      if (!ss) { const T = this.gom(het); if (u === "WITH") loai = chinh(T); return nut("sql", { loai, T }); }
      let mo = u === "WITH" ? 1 : 0; this.i++;
      const T = this.gom((t, d) => {
        if (t.t === "op") return t.v === ";"; if (t.t !== "id" || !MO.has(t.u)) return false;
        const tr = d.T[d.i - 1], sau = d.nhin();
        if (tr.v === ".") return false;
        if (mo && ["SELECT", "INSERT", "UPDATE", "DELETE"].includes(t.u)) { mo = 0; loai = t.u; return false; }
        if (t.u === "SELECT") { if (HOP.has(tr.u)) return false; if (loai === "INSERT" && !d.coS && !d.T.slice(b, d.i).some((q) => q.u === "VALUES")) { d.coS = true; return false; } return true; }
        if (t.u === "SET" && loai === "UPDATE" && !d.coU) { d.coU = true; return false; }
        if (t.u === "WITH" && (sau.v === "(" || sau.u === "TIES")) return false;
        if (t.u === "UPDATE" && sau.v === "(") return false;
        return true;
      });
      this.coS = this.coU = false; return nut("sql", { loai, T: this.T.slice(b, b + 1).concat(T) });
    }
    if (ss && this.i === 0 && /^SP_/i.test(u)) { this.i++; const G = this.gom(het); return nut("goi", { ten: x.v, P: G.length ? cat(G).map((a) => ({ T: a })) : [] }); }
    if (u === "MERGE") chua("câu lệnh MERGE");
    if (u === "GO") throw new Loi(102, "Incorrect syntax near 'GO'.", "GO phải đứng một mình trên một dòng.", { dong, cuphap: true });
    if (!ss && u === "GO") this.sai();
    this.sai();
  };
  Doc.prototype.lenhMy = function () { const l = this.lenh(); if (l && !this.anop(";")) this.sai("dấu ; để kết thúc câu lệnh"); return l; };
  Doc.prototype.thieuEnd = function (dong) { return this.he === "ss" ? new Loi(102, "Incorrect syntax near the end of the batch.", "Khối BEGIN thiếu END.", { dong, cuphap: true }) : new Loi(1064, `You have an error in your SQL syntax; check the manual that corresponds to your MySQL server version for the right syntax to use near '' at line ${dong}`, "Thân thủ tục bị cắt ở dấu ; đầu tiên. Đặt DELIMITER $$ trước CREATE, kết thúc bằng END$$ rồi trả lại DELIMITER ;", { dong, cuphap: true }); };
  const chinh = (T) => { let d = 0; for (const t of T) { if (t.v === "(" && t.t === "op") d++; if (t.v === ")" && t.t === "op") d--; if (!d && ["SELECT", "INSERT", "UPDATE", "DELETE"].includes(t.u)) return t.u; } return "SELECT"; };
  function cat(T) { const K = [[]]; let d = 0; for (const t of T) { if (t.t === "op") { if (t.v === "(") d++; if (t.v === ")") d--; if (t.v === "," && !d) { K.push([]); continue; } } K[K.length - 1].push(t); } return K; }
  function chua(gi) { throw new Loi("web", `Máy SQL trên web chưa hỗ trợ ${gi}.`, "Hãy chạy phần này trên SQL Server hoặc MySQL thật."); }

  /* CREATE, ALTER, DROP */
  Doc.prototype.ddl = function (u, nut, het) {
    const ss = this.he === "ss", b0 = this.x.b; this.i++;
    const thay = u === "CREATE" && this.la("OR") ? (this.i++, this.can(ss ? "ALTER" : "REPLACE"), true) : false;
    if (!ss && this.la("DEFINER")) { this.i++; this.canop("="); this.gom((t) => ["PROCEDURE", "TRIGGER", "VIEW", "FUNCTION"].includes(t.u)); }
    if (!ss && this.la("SQL")) { this.i++; this.can("SECURITY"); this.i++; }
    const kiem = (co) => { if (this.la("IF")) { this.i++; if (!co) this.can("NOT"); this.can("EXISTS"); return true; } return false; };
    if (this.an("DATABASE", "SCHEMA")) { const neu = kiem(u === "DROP"), ten = this.ten(); this.gom(het); return nut("csdl", { u, ten, neu }); }
    if (this.la("LOGIN", "USER", "ROLE") || (this.la("SERVER") && this.nhin().u === "ROLE")) { const b1 = this.i; return nut("quyen", { dau: u, T: this.gom((t, d) => (ss ? t.v === ";" || (t.t === "id" && MO.has(t.u) && !(t.u === "WITH" || (u === "ALTER" && d.i - b1 === (d.T[b1].u === "SERVER" ? 3 : 2) && (t.u === "DROP" || t.u === "ALTER")))) : t.v === ";")) }); }
    if (u === "DROP") {
      const loai = this.x.u; if (!["TABLE", "VIEW", "PROC", "PROCEDURE", "TRIGGER", "FUNCTION", "INDEX"].includes(loai)) this.sai(); this.i++;
      const neu = kiem(true), L = [this.tenDT()]; if (loai === "INDEX") { this.an("ON") && L.push(this.tenDT()); } else while (this.anop(",")) L.push(this.tenDT()); if (!ss) this.an("CASCADE", "RESTRICT");
      return nut("bo", { loai: loai === "PROC" ? "PROCEDURE" : loai, L, neu });
    }
    if (u === "CREATE" && (this.an("TEMPORARY"), this.an("TABLE"))) {
      const neu = kiem(false), ten = this.tenDT();
      if (this.la("AS", "SELECT") && !ss) { this.an("AS"); return nut("taotu", { ten, T: this.gom(het) }); }
      const K = cat(this.ngoac()); this.gom((t, d) => het(t, d) || (ss && t.t === "id" && t.u !== "ON")); return nut("taobang", { ten, neu, K });
    }
    if (u === "ALTER" && this.an("TABLE")) {
      const ten = this.tenDT();
      const b1 = this.i, T = this.gom((t, d) => { if (t.v === ";" && t.t === "op") return true; if (!ss || t.t !== "id" || !MO.has(t.u) || d.i === b1) return false; const tr = d.T[d.i - 1].u; return !(tr === "ON" || (t.u === "SET" && /^(DELETE|UPDATE)$/.test(tr))); });
      return nut("suabang", { ten, T });
    }
    if (u === "CREATE" && this.la("UNIQUE", "INDEX", "CLUSTERED", "NONCLUSTERED")) { const dn = !!this.an("UNIQUE"); this.an("CLUSTERED", "NONCLUSTERED"); this.can("INDEX"); const ten = this.ten(); this.can("ON"); const bang = this.tenDT(), cot = cat(this.ngoac()).map((c) => c.map((t) => t.v).join(" ")); this.gom(het); return nut("chimuc", { dn, ten, bang, cot }); }
    const loai = this.an("VIEW", "PROC", "PROCEDURE", "TRIGGER", "FUNCTION"); if (!loai) this.sai();
    const L = loai.u === "PROC" ? "PROCEDURE" : loai.u;
    if (!ss && u === "CREATE" && this.la("IF")) kiem(false);
    if (ss && this.i > (thay ? 4 : 2) ) { const w = `${u}${thay ? " OR ALTER" : ""} ${L}`; throw new Loi(111, `'${w}' must be the first statement in a query batch.`, "Đặt một dòng GO ngay trước câu lệnh này.", { dong: loai.dong, cuphap: true }); }
    const ten = this.tenDT(), o = { u, thay, ten, dong: loai.dong };
    const nguon = () => this.src.slice(b0, this.T[this.T.length - 1].e);
    if (L === "VIEW") {
      if (this.op("(")) o.cot = this.ngoac().filter((t) => t.v !== ",").map((t) => t.v);
      if (ss && this.an("WITH")) do { const t = this.T[this.i++]; if (t && t.u === "ENCRYPTION") o.khoa = true; else if (!t || !/^(SCHEMABINDING|VIEW_METADATA)$/.test(t.u)) { this.i--; this.sai("ENCRYPTION hoặc SCHEMABINDING"); } } while (this.anop(","));
      this.can("AS"); const T = this.gom((t, d) => t.v === ";" || (t.u === "WITH" && ["CHECK", "CASCADED", "LOCAL"].includes(d.nhin().u)));
      if (!T.length || !["SELECT", "WITH", "("].includes(T[0].u || T[0].v)) { this.i -= T.length; this.sai("câu SELECT"); }
      if (this.an("WITH")) { this.an("CASCADED", "LOCAL"); this.can("CHECK"); this.can("OPTION"); o.kiem = true; }
      this.anop(";"); if (this.x.t !== "het") { if (ss) throw new Loi(156, `Incorrect syntax near the keyword '${this.x.v}'.`, "CREATE VIEW phải đứng riêng trong một lô. Thêm dòng GO sau câu SELECT của view.", { dong: this.x.dong, cuphap: true }); this.sai(); }
      return nut("view", { ...o, T, nguon: nguon() });
    }
    /* Tham số */
    const thamso = (dong2) => { const P = []; while (this.x.t !== "het" && !dong2()) { const p = { ra: false }; if (!ss) { const m = this.an("IN", "OUT", "INOUT"); p.ra = !!m && m.u !== "IN"; p.vao = !m || m.u !== "OUT"; p.ten = lc(this.ten()); } else { if (this.x.t !== "var") this.sai("tham số bắt đầu bằng @"); p.ten = lc(this.T[this.i++].v); this.an("AS"); } p.kieu = this.kieu(); if (ss && p.kieu.lop === "text" && !p.kieu.a.length) p.kieu.a = [1]; if (ss && this.anop("=")) p.md = this.gom((t) => t.v === "," || t.v === ")" || ["AS", "OUTPUT", "OUT", "WITH", "READONLY"].includes(t.u)); if (ss && this.an("OUTPUT", "OUT")) p.ra = true; P.push(p); if (!this.anop(",")) break; } return P; };
    const phanthan = () => {
      const p = new Doc(this.T.slice(this.i), this.he, this.src); p.trong = true; let L2 = [];
      if (ss) { for (;;) { while (p.anop(";")); if (p.x.t === "het") break; L2.push(p.lenh()); } if (!L2.length) p.sai("phần thân"); }
      else { const l = p.lenh(); p.anop(";"); if (p.x.t !== "het") p.sai(); L2 = [l]; }
      this.i = this.T.length; return L2;
    };
    if (L === "PROCEDURE") {
      if (ss) { const co = this.anop("("); o.P = thamso(() => this.la("AS", "WITH") || this.op(")")); if (co) this.canop(")"); if (this.an("WITH")) { const t = this.gom((q) => q.u === "AS"); o.khoa = t.some((q) => q.u === "ENCRYPTION"); } this.can("AS"); }
      else { this.canop("("); o.P = thamso(() => this.op(")")); this.canop(")"); this.dactinh(); }
      o.L = phanthan(); return nut("thutuc", { ...o, nguon: nguon() });
    }
    if (L === "FUNCTION") {
      this.canop("("); o.P = thamso(() => this.op(")")); this.canop(")"); this.can("RETURNS");
      if (ss && this.la("TABLE")) { this.i++; this.an("AS"); this.can("RETURN"); const co = this.anop("("); const T = this.gom((t) => t.v === ";"); if (co) this.canop(")"); this.anop(";"); return nut("ham", { ...o, bang: true, T, nguon: nguon() }); }
      if (ss && this.x.t === "var") chua("hàm trả về bảng nhiều câu lệnh (RETURNS @bien TABLE)");
      o.kieu = this.kieu(); if (ss) { if (this.an("WITH")) this.gom((q) => q.u === "AS"); this.can("AS"); if (!this.la("BEGIN")) this.sai("BEGIN"); }
      else { const d = this.dactinh(); if (!d.some((t) => ["DETERMINISTIC", "READS", "NO"].includes(t))) throw new Loi(1418, "This function has none of DETERMINISTIC, NO SQL, or READS SQL DATA in its declaration and binary logging is enabled (you *might* want to use the less safe log_bin_trust_function_creators variable)", "Thêm DETERMINISTIC hoặc READS SQL DATA sau phần RETURNS.", { dong: o.dong }); }
      o.L = phanthan(); return nut("ham", { ...o, nguon: nguon() });
    }
    /* TRIGGER */
    if (ss) {
      this.can("ON"); o.bang = this.tenDT(); if (this.an("WITH")) this.i++;
      if (this.an("INSTEAD")) { this.can("OF"); o.luc = "INSTEAD"; } else { if (!this.an("AFTER", "FOR")) this.sai("AFTER, FOR hoặc INSTEAD OF"); o.luc = "AFTER"; }
      o.sk = []; do { const t = this.an("INSERT", "UPDATE", "DELETE"); if (!t) this.sai("INSERT, UPDATE hoặc DELETE"); o.sk.push(t.u); } while (this.anop(",")); this.can("AS");
    } else {
      const l = this.an("BEFORE", "AFTER"); if (!l) this.sai("BEFORE hoặc AFTER"); o.luc = l.u; const t = this.an("INSERT", "UPDATE", "DELETE"); if (!t) this.sai("INSERT, UPDATE hoặc DELETE"); o.sk = [t.u];
      if (this.x.v === ",") throw new Loi(1064, "You have an error in your SQL syntax near ','", "Mỗi trigger MySQL chỉ bắt một sự kiện. Viết ba trigger riêng.", { dong: o.dong, cuphap: true });
      this.can("ON"); o.bang = this.tenDT(); this.can("FOR"); this.can("EACH"); this.can("ROW"); if (this.an("FOLLOWS", "PRECEDES")) this.ten();
    }
    o.L = phanthan(); return nut("kichhoat", { ...o, nguon: nguon() });
  };
  Doc.prototype.dactinh = function () { const D = []; while (this.la("DETERMINISTIC", "NOT", "READS", "MODIFIES", "CONTAINS", "NO", "SQL", "DATA", "LANGUAGE", "COMMENT", "SECURITY", "DEFINER", "INVOKER") || (this.x.t === "str" && this.T[this.i - 1].u === "COMMENT")) D.push(this.T[this.i++].u); return D; };
  root.MSQL = { Loi, tach, Doc, cat, chua, KIEU, lc, uc, tap };
})(typeof window !== "undefined" ? window : globalThis);
