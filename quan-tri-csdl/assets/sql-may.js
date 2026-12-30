/* Phần thi hành: danh mục đối tượng, ràng buộc, thủ tục, trigger, giao dịch */
(function (root) {
  "use strict";
  const { Loi, tach, Doc, cat, chua, lc, uc, H, Dich, q$, lit, TENK } = root.MSQL, { K, docNgay, isoS } = H;
  const so = (t) => ["int", "dec", "real", "bit"].includes(t.lop);
  const NGUYEN = { TINYINT: [0, 255, -128, 127], SMALLINT: [-32768, 32767], INT: [-2147483648, 2147483647], INTEGER: [-2147483648, 2147483647], MEDIUMINT: [-8388608, 8388607], BIGINT: [-9.3e18, 9.3e18], YEAR: [1901, 2155] };
  class Tra { constructor(v) { this.v = v; } } class Thoat { constructor(n) { this.n = n; } } class Tiep { constructor(n) { this.n = n; } }
  const ma6 = () => Math.floor(Math.random() * 0xffffffff).toString(16).toUpperCase().padStart(8, "0");

  class May {
    constructor(SQL, he) {
      this.he = he; this.ss = he === "ss"; this.db = new SQL.Database(); this.CS = {}; this.tep = {}; this.phien = {}; this.tran = 0; this.doiT = 0; this.r = 1; this.soX = 0; this.dem = { rc: 0, err: 0, id: null };
      this.udf = []; this.nong = []; this.dang = []; this.sau = 0; this.caidat = {}; this.ps = {}; this.ra = []; this.nhacs = new Set(); this.capnhat = [];
      this.khoiTaoQuyen(); if (this.ss) this.CS.master = this.csMoi("master"); this.cur = this.ss ? "master" : null; this.dkUDF();
    }
    csMoi(ten) { return { ten, bang: {}, view: {}, tt: {}, ham: {}, kh: {}, nguoi: this.ss ? { dbo: { login: "sa" } } : {}, vaitro: this.ss ? { db_owner: [], db_datareader: [], db_datawriter: [], db_ddladmin: [], public: [] } : {}, quyen: [] }; }
    dkUDF() {
      const db = this.db, ss = this.ss, he = this.he, dk = (ten, f) => { const g = (...a) => { try { const r = f(...a); return r === undefined ? null : typeof r === "boolean" ? +r : r; } catch (e) { if (!this.loiU) this.loiU = e; throw new Error("udf"); } }; Object.defineProperty(g, "length", { value: -1 }); db.create_function("f_" + ten, g); };
      for (const k in H.HAM) { const h = H.HAM[k]; if ((!h[0] || h[0] === he) && typeof h[4] === "function") dk(lc(k), h[4]); }
      dk("k", H.khoa(he)); dk("like", H.like(he)); dk("ds", (v, s) => (v == null ? null : H.lam(+v, s).toFixed(s))); dk("ss", (v) => (v == null ? null : H.gonSo(v))); dk("round", (v, n) => (v == null ? null : H.lam(+v, n || 0)));
      dk("cat", (v, s) => (v == null ? null : Math.trunc(+(v * 10 ** s).toPrecision(15)) / 10 ** s)); dk("so", (x, d) => this.raSo(x, d)); dk("soc", (x, d, thu) => { try { return this.raSo(x, d); } catch (e) { if (thu) return null; throw e; } });
      dk("ngay", (x, lop) => { if (x == null) return null; const d = docNgay(x, ss ? "mdy" : null); if (!d) { if (ss) throw new Loi(241, "Conversion failed when converting date and/or time from character string.", `Chuỗi '${x}' không phải ngày hợp lệ. Viết ngày theo dạng 'YYYY-MM-DD'.`); throw new Loi(1525, `Incorrect DATE value: '${x}'`, "Viết ngày theo dạng 'YYYY-MM-DD'."); } return isoS(d, lop); });
      dk("cn", (x, lop, st, thu) => { if (x == null) return null; const s = [103, 104, 105, 3, 4, 5].includes(st) ? "dmy" : "mdy", d = docNgay(x, ss ? s : null); if (d) return isoS(d, lop); if (thu || !ss) return null; throw new Loi(241, "Conversion failed when converting date and/or time from character string.", `Chuỗi '${x}' không phải ngày hợp lệ${st ? " theo style " + st : ""}.`); });
      dk("dd", (v, st) => { if (v == null) return null; const f = H.STYLE[st]; if (!f) chua("style " + st + " của CONVERT"); let r = H.dd(docNgay(v), f); if (st === 0 || st === 100) { const d = docNgay(v); r = `${H.EN[d.getUTCMonth()].slice(0, 3)} ${String(d.getUTCDate()).padStart(2)} ${d.getUTCFullYear()} ${String(d.getUTCHours() % 12 || 12).padStart(2)}:${String(d.getUTCMinutes()).padStart(2, "0")}${d.getUTCHours() < 12 ? "AM" : "PM"}`; } return r; });
      dk("sau", (x) => (x == null ? null : x.slice(x.indexOf("\u0002") + 1))); dk("doi_ngan", (s, n) => (s == null ? null : s.split(",").join(n)));
      dk("ganvar", (id, v) => { const g = this.nong[id]; this.phien[g.ten] = { v, kieu: g.t }; return v; });
      dk("regexp", (a, b) => (a == null || b == null ? null : new RegExp(b, "iu").test(a)));
      dk("congngay", (d, n) => { const x = docNgay(d); return x ? isoS(new Date(+x + n * 864e5), "dt") : null; }); dk("dadd", (u, n, d, lop) => { if (n == null || d == null) return null; const x = docNgay(d, "mdy"); return x ? isoS(H.cong(x, u, Math.trunc(n)), lop) : null; });
      dk("hieu", (u, a, b) => { if (a == null || b == null) return null; const x = docNgay(a, "mdy"), y = docNgay(b, "mdy"); if (!x || !y) { if (ss) throw new Loi(241, "Conversion failed when converting date and/or time from character string.", ""); return null; } return (ss || (u === "day" && 0) ? H.hieuSS : u === "day" && !/ /.test(a + b) ? H.hieuSS : H.hieuMY)(u, x, y); });
      dk("phan", (u, d) => { const x = d == null ? null : docNgay(d, "mdy"); return x ? H.phan(x, u) : null; }); dk("tenphan", (u, d) => { const x = d == null ? null : docNgay(d, "mdy"); return !x ? null : u === "month" ? H.EN[x.getUTCMonth()] : u === "weekday" ? H.TH[x.getUTCDay()] : String(H.phan(x, u)); });
      dk("fmtngay", (d, f) => { const x = docNgay(d); return x ? H.dd(x, f === "d" ? "M/d/yyyy" : f) : null; });
      dk("fmt", (x, f) => { if (x == null || f == null) return null; if (!ss) return H.nghin(+x, +f); let m; if ((m = /^([NFP])(\d*)$/i.exec(f))) { const n = m[2] === "" ? 2 : +m[2]; return /f/i.test(m[1]) ? H.lam(x, n).toFixed(n) : H.nghin(H.lam(/p/i.test(m[1]) ? x * 100 : x, n), n) + (/p/i.test(m[1]) ? "%" : ""); } const [a, b = ""] = f.replace(/[^0#.,]/g, "").split("."); let s = Math.abs(H.lam(x, b.length)).toFixed(b.length), [i, p = ""] = s.split("."); while (p && b[p.length - 1] === "#" && p.endsWith("0")) p = p.slice(0, -1); const z = (a.match(/0/g) || []).length; if (i === "0" && !z) i = ""; i = i.padStart(z, "0"); if (a.includes(",")) i = i.replace(/\B(?=(\d{3})+$)/g, ","); return f.replace(/[0#][0#.,]*/, (x < 0 ? "-" : "") + i + (p ? "." + p : "")); });
      dk("chia", (b) => { if (b === 0) throw new Loi(8134, "Divide by zero error encountered.", "Mẫu số bằng 0. Bọc mẫu số bằng NULLIF(mẫu, 0) để ra NULL thay vì báo lỗi."); return b; }); dk("du", (a, b) => (a == null || b == null ? null : +(a % b).toPrecision(12)));
      dk("mot", (n, v) => { if (n > 1) throw ss ? new Loi(512, "Subquery returned more than 1 value. This is not permitted when the subquery follows =, !=, <, <= , >, >= or when the subquery is used as an expression.", "Truy vấn con trả về nhiều dòng. Dùng IN thay cho dấu =, hoặc lọc để chỉ còn một dòng.") : new Loi(1242, "Subquery returns more than 1 row", "Truy vấn con trả về nhiều dòng. Dùng IN thay cho dấu =, hoặc lọc để chỉ còn một dòng."); return v; });
      dk("tu", (id, ...a) => this.goiHam(this.udf[id], a));
    }
    raSo(x, d) {
      if (x == null || typeof x === "number") return x; const s = String(x).trim();
      if (!this.ss) { const m = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/i.exec(s); return m ? +m[0] : 0; }
      const n = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s) ? +s : s === "" ? 0 : NaN; d = d || "int"; const ng = /int|bit/.test(d);
      if (Number.isNaN(n) || (ng && !Number.isInteger(n)) || (s === "" && !ng)) throw ng ? new Loi(245, `Conversion failed when converting the varchar value '${x}' to data type ${d}.`, `SQL Server đang đổi chuỗi '${x}' sang số vì vế kia là số. Muốn nối chuỗi thì đổi số sang chuỗi bằng CAST(... AS VARCHAR) hoặc dùng CONCAT.`) : new Loi(8114, `Error converting data type varchar to ${d}.`, `Chuỗi '${x}' không phải số.`);
      return n;
    }

    /* ----- Đọc, ghi SQLite ----- */
    sql(s) {
      this.loiU = null; let st; try { st = this.db.prepare(s); const R = []; const t = Date.now(); while (st.step()) { R.push(st.get()); if (R.length > 20000 || Date.now() - t > 6000) { throw new Loi("web", "Kết quả quá lớn hoặc chạy quá lâu, máy SQL trên web đã dừng.", "Kiểm tra điều kiện nối bảng, có thể thiếu ON."); } } return R; }
      catch (e) { if (this.loiU) { const l = this.loiU; this.loiU = null; throw l; } if (e instanceof Loi) throw e; throw this.loiLite(e, s); } finally { if (st) st.free(); }
    }
    loiLite(e, s) { const m = String(e.message || e); if (/integer overflow/.test(m)) return this.ss ? new Loi(8115, "Arithmetic overflow error converting expression to data type int.", "") : new Loi(1690, "BIGINT value is out of range", ""); const r = new Loi("web", "Máy SQL trên web không chạy được câu này: " + m, "Câu có thể vẫn đúng trên SQL Server hoặc MySQL thật."); r.lite = s; return r; }
    lenhG(s) { this.db.run(s); }

    /* ----- Kiểu và ép kiểu ----- */
    kieu(k) { const L = k.lop, a = k.a || []; if (L === "dec") { if (/MONEY/.test(k.ten)) return { ...K.dec(19, 4), ten: k.ten }; const p = a[0] || (this.ss ? 18 : 10), s = a[1] || 0; return { ...K.dec(p, s), ten: k.ten }; } return { lop: L, ten: k.ten, n: a[0] }; }
    /* Ép giá trị v (kiểu t) về kiểu cột k. c: {bang, cot, dong} khi ghi vào bảng; không có c là gán biến */
    ep(v, t, k, c) {
      if (v == null) return null; const ss = this.ss, L = k.lop, T = uc(k.ten), n = (k.a || [])[0]; t = t || K.text;
      const M = (ma, chu, goi) => new Loi(ma, chu + (c ? ` for column '${c.cot}' at row ${c.dong || 1}` : ""), goi);
      if (L === "text") {
        let s = typeof v === "string" ? (t.lop === "dt" && ss ? v : v) : t.lop === "dec" ? H.lam(v, t.s).toFixed(t.s) : H.gonSo(v); s = String(s); if (T === "ENUM") { const x = (k.a || []).find((y) => lc(y) === lc(s)); if (x == null) throw M(1265, "Data truncated", `Cột chỉ nhận: ${k.a.join(", ")}.`); return x; }
        if (n && n !== Infinity && s.length > n) { if (ss && /N?CHAR|VAR/.test(T) && s.slice(n).trim() === "") return s.slice(0, n); if (!c) { if (ss) return s.slice(0, n); throw new Loi(1406, `Data too long for column '${k.bien || "bien"}' at row 1`, `Biến chỉ dài ${n} ký tự.`); } throw ss ? new Loi(2628, `String or binary data would be truncated in table '${this.cur}.dbo.${c.bang}', column '${c.cot}'. Truncated value: '${s.slice(0, n)}'.`, `Cột ${c.cot} chỉ chứa ${n} ký tự, giá trị dài ${s.length} ký tự.`) : M(1406, "Data too long", `Cột ${c.cot} chỉ chứa ${n} ký tự, giá trị dài ${s.length} ký tự.`); } return s;
      }
      if (L === "date" || L === "dt" || L === "time") {
        if (typeof v === "number") { if (ss && L === "date") throw new Loi(206, `Operand type clash: ${TENK(t)} is incompatible with date`, "Ngày phải đặt trong nháy đơn: '2005-09-02'. Viết 2005-09-02 không có nháy là phép trừ ra 1994."); if (ss) return isoS(new Date(Date.UTC(1900, 0, 1) + v * 864e5), L); }
        const d = docNgay(v, ss ? "mdy" : null); if (d) return isoS(d, L);
        if (ss) throw new Loi(/\d{4}/.test(v) && L === "dt" ? 242 : 241, L === "dt" && /\d{4}/.test(v) ? "The conversion of a varchar data type to a datetime data type resulted in an out-of-range value." : "Conversion failed when converting date and/or time from character string.", `'${v}' không phải ngày hợp lệ. Viết theo dạng 'YYYY-MM-DD' và kiểm tra ngày có thật không.`);
        throw M(1292, `Incorrect ${L === "dt" ? "datetime" : L} value: '${v}'`, "MySQL nhận ngày theo dạng 'YYYY-MM-DD', và ngày phải có thật.");
      }
      let x = v; if (typeof x === "string") { if (ss) { x = L === "bit" && /^(true|false)$/i.test(x.trim()) ? +/true/i.test(x) : this.raSo(x, TENK(k)); } else { if (!/^\s*[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?\s*$/i.test(x)) throw M(1366, `Incorrect ${L === "int" || L === "bit" ? "integer" : L === "dec" ? "decimal" : "double"} value: '${x}'`, "Giá trị không phải số."); x = +x; } }
      if (L === "bit") return x ? 1 : 0; if (L === "real") return x;
      if (L === "dec") { const kk = this.kieu(k); x = H.lam(x, kk.s); if (Math.abs(x) >= 10 ** (kk.p - kk.s)) throw ss ? new Loi(8115, `Arithmetic overflow error converting ${t.lop === "int" ? "int" : t.lop === "text" ? "varchar" : "numeric"} to data type numeric.`, `Kiểu ${T}(${kk.p},${kk.s}) chỉ có ${kk.p - kk.s} chữ số phần nguyên.`) : M(1264, "Out of range value", `Kiểu ${T}(${kk.p},${kk.s}) chỉ có ${kk.p - kk.s} chữ số phần nguyên.`); return x; }
      if (L === "int") { x = ss ? Math.trunc(x) : Math.round(x); let [a, b] = NGUYEN[T] || NGUYEN.INT; if (T === "TINYINT" && !ss) [a, b] = [-128, 127]; if (x < a || x > b) throw ss ? new Loi(T === "TINYINT" ? 220 : 8115, T === "TINYINT" ? `Arithmetic overflow error for data type tinyint, value = ${x}.` : `Arithmetic overflow error converting expression to data type ${lc(T)}.`, `Kiểu ${T} chỉ chứa từ ${a} đến ${b}.`) : M(1264, "Out of range value", `Kiểu ${T} chỉ chứa từ ${a} đến ${b}.`); return x; }
      return x;
    }

    /* ----- Tra tên ----- */
    cs(o) { const t = (o && o.csdl) || this.cur; if (!t) throw new Loi(1046, "No database selected", "Chạy USE tên_CSDL; trước, hoặc bấm đúp tên CSDL trong Workbench."); return this.CS[lc(t)]; }
    csdlCua(n, o) { if (n.cs) { const a = n.cs[0]; if (!this.ss) return a; if (n.cs.length > 1) return a; } return this.cs(o).ten; }
    dsBang(t) { const c = this.CS[lc(t || this.cur || "")]; return c ? [...Object.values(c.bang), ...Object.values(c.view)].map((b) => b.ten) : []; }
    timBang(n, o) {
      const t = lc(n.ten); for (let k = o && o.khung; k; k = k.cha) if (k.gia && k.gia[t]) return k.gia[t];
      if (n.cs && /^(sys|information_schema)$/i.test(n.cs[n.cs.length - 1])) return this.bangHT(lc(n.cs[n.cs.length - 1]) + "." + t, o);
      if (t[0] === "#") return this.tam && this.tam.bang[t]; const c = this.CS[lc(this.csdlCua(n, o))]; if (!c) { if (!this.ss) throw new Loi(1049, `Unknown database '${n.cs[0]}'`, ""); return null; }
      return c.bang[t] || c.view[t] || (c.ham[t] && c.ham[t].bang ? c.ham[t] : null);
    }
    bangHT(t, o) {
      const c = this.cs(o), B = Object.values(c.bang), V = Object.values(c.view), tx = (...a) => a.map((x) => ({ ten: x, k: K.text })); let cot, R;
      if (t === "sys.tables") { cot = tx("name", "type_desc"); R = B.map((b) => [b.ten, "USER_TABLE"]); } else if (t === "sys.views") { cot = tx("name", "type_desc"); R = V.map((b) => [b.ten, "VIEW"]); }
      else if (t === "sys.objects") { cot = tx("name", "type_desc"); R = [...B.map((b) => [b.ten, "USER_TABLE"]), ...V.map((b) => [b.ten, "VIEW"]), ...Object.values(c.tt).map((b) => [b.ten, "SQL_STORED_PROCEDURE"]), ...Object.values(c.kh).map((b) => [b.ten, "SQL_TRIGGER"])]; }
      else if (t === "sys.procedures") { cot = tx("name"); R = Object.values(c.tt).map((b) => [b.ten]); } else if (t === "sys.triggers") { cot = tx("name"); R = Object.values(c.kh).map((b) => [b.ten]); } else if (t === "sys.databases") { cot = tx("name"); R = Object.values(this.CS).map((b) => [b.ten]); }
      else if (t === "sys.sql_logins" || t === "sys.server_principals") { cot = tx("name"); R = Object.keys(this.login).map((b) => [b]); } else if (t === "sys.database_principals") { cot = tx("name", "type_desc"); R = [...Object.keys(c.nguoi).map((b) => [b, "SQL_USER"]), ...Object.keys(c.vaitro).map((b) => [b, "DATABASE_ROLE"])]; }
      else if (t === "information_schema.tables") { cot = tx("TABLE_SCHEMA", "TABLE_NAME", "TABLE_TYPE"); R = [...B.map((b) => [this.ss ? "dbo" : c.ten, b.ten, "BASE TABLE"]), ...V.map((b) => [this.ss ? "dbo" : c.ten, b.ten, "VIEW"])]; } else if (t === "information_schema.columns") { cot = tx("TABLE_SCHEMA", "TABLE_NAME", "COLUMN_NAME", "DATA_TYPE", "IS_NULLABLE"); R = B.flatMap((b) => b.cot.map((x) => [this.ss ? "dbo" : c.ten, b.ten, x.ten, lc(x.kieu.ten), x.nn ? "NO" : "YES"])); }
      else chua("danh mục hệ thống " + t); return { ten: t, vl: this.bangTam(cot.map((x) => x.ten), R), cot, ht: true };
    }
    /* Bảng phụ chứa các dòng cho trước */
    bangTam(cot, R) { const v = "x|" + ++this.soX; this.lenhG(`CREATE TEMP TABLE ${q$(v)}(${cot.map(q$).concat('"_r"').join(",")})`); R.forEach((r, i) => this.db.run(`INSERT INTO ${q$(v)} VALUES(${[...cot, 0].map(() => "?").join(",")})`, [...r, i])); return v; }
    timHam(t, cs) { const c = this.CS[lc(cs || this.cur || "")]; return c && c.ham[lc(t)]; }
    dangkyHam(f) { let i = this.udf.indexOf(f); if (i < 0) i = this.udf.push(f) - 1; return i; }
    ganNong(ten, t) { return this.nong.push({ ten, t }) - 1; }
    nhac(s, dong) { if (!this.nhacs.has(s)) { this.nhacs.add(s); this.ra.push({ k: "nhac", chu: s, dong }); } }
    bien(ten, o) {
      if (ten.startsWith("@@")) { const v = { "@@error": this.dem.err, "@@rowcount": this.dem.rc, "@@trancount": this.tran, "@@identity": this.dem.id, "@@fetch_status": 0, "@@nestlevel": this.sau, "@@autocommit": this.caidat.AUTOCOMMIT === false ? 0 : 1 }[ten]; if (v !== undefined) return { v, kieu: K.int }; if (ten === "@@version") return { v: this.ss ? "Máy SQL mô phỏng cú pháp SQL Server" : "Máy SQL mô phỏng cú pháp MySQL", kieu: K.text }; if (ten === "@@servername") return { v: "WEB", kieu: K.text }; return null; }
      if (ten[0] === "@" && !this.ss) return this.phien[ten] || { v: null, kieu: K.null };
      const k = o && o.khung; if (!k) return null; for (const b of k.B) if (ten in b) return b[ten]; return null;
    }
    bienTen(c, o) { if (this.ss || !o.khung) return null; for (const b of o.khung.B) if (c in b) return b[c]; return null; }
    datBien(ten, v, t, o) { if (ten[0] === "@" && !this.ss) { this.phien[ten] = { v, kieu: t.lop === "null" ? K.text : { ...t, hang: 0 } }; return; } const b = this.bien(ten, o); if (!b) { if (this.ss) throw new Loi(137, `Must declare the scalar variable "${ten}".`, `Biến ${ten} chưa khai báo bằng DECLARE trong lô này.`); throw new Loi(1193, `Unknown system variable '${ten}'`, `Biến ${ten} chưa khai báo. Trong thủ tục dùng DECLARE ${ten} kiểu; ngoài thủ tục dùng @${ten}.`); } if (b.doc) throw new Loi(b.doc[0], b.doc[1], b.doc[2]); b.v = b.raw ? this.ep(v, t, b.raw, b.c) : v; }
    /* Tính một biểu thức */
    tinh(a, o) { if (a.k === "so" ) return { v: +a.v, t: new Dich(this, o).bt(a).t }; if (a.k === "chu") return { v: a.v, t: K.text }; if (a.k === "null") return { v: null, t: K.null }; const d = new Dich(this, o), r = d.bt(a); return { v: this.sql("SELECT " + (d.laDK(a) ? `(${r.s})` : r.s))[0][0], t: r.t }; }
    dung(a, o) { const d = new Dich(this, o); return !!this.sql(`SELECT (${d.dk(a)})`)[0][0]; }
    moView(x) { const d = new Dich(this, { csdl: x.csdl, an: true, view: x.ten }); return d.tv(x.q, { con: true, bd: x.ten, tenCot: x.tenCot, view: true, nhanh: undefined }); }
    heThong(L, e, d) {
      const c = (v, t) => ({ s: lit(v), t: t || (typeof v === "number" ? K.int : K.text) }), o = d.o, arg = () => (e.P[0] ? this.tinh(e.P[0], o).v : null), E = this.loiBat || {};
      switch (L) {
        case "DB_NAME": case "DATABASE": case "SCHEMA": return c(o.csdl ? this.CS[lc(o.csdl)].ten : this.cur);
        case "SUSER_NAME": case "SUSER_SNAME": case "SYSTEM_USER": case "ORIGINAL_LOGIN": return c(this.dn); case "USER_NAME": case "SESSION_USER": case "USER": case "CURRENT_USER": return c(this.ss ? this.nguoi() || "guest" : this.dn + "@" + (this.login[this.dn] || {}).host); case "CURRENT_ROLE": return c("NONE");
        case "VERSION": return c("Máy SQL mô phỏng"); case "SCOPE_IDENTITY": return c(this.dem.sid ?? null, K.int); case "LAST_INSERT_ID": return c(this.dem.id == null ? 0 : this.dem.id, K.int); case "IDENT_CURRENT": { const b = this.timBang({ ten: arg() }, o); return c(b ? b.ctr - 1 : null, K.int); } case "ROW_COUNT": return c(this.dem.rc);
        case "ERROR_MESSAGE": return c(E.message || null, K.text); case "ERROR_NUMBER": return c(E.ma ?? null, K.int); case "ERROR_LINE": return c(E.dong ?? null, K.int); case "ERROR_SEVERITY": return c(E.ma == null ? null : 16, K.int); case "ERROR_STATE": return c(E.ma == null ? null : E.st || 1, K.int); case "ERROR_PROCEDURE": return c(E.tt || null, K.text);
        case "XACT_STATE": return c(this.tran ? 1 : 0); case "OBJECT_ID": { const t = lc(String(arg()).replace(/[[\]]/g, "").split(".").pop()), k = this.cs(o); return c(t[0] === "#" ? (this.tam && this.tam.bang[t] ? 1 : null) : k.bang[t] || k.view[t] || k.tt[t] || k.ham[t] || k.kh[t] ? 1000 + t.length : null, K.int); }
        case "NEWID": case "UUID": return { s: `(SELECT upper(hex(randomblob(4))||'-'||hex(randomblob(2))||'-'||hex(randomblob(2))||'-'||hex(randomblob(2))||'-'||hex(randomblob(6))))`, t: K.text };
        case "UPDATE": { const k = this.capnhat[this.capnhat.length - 1]; if (!k) throw new Loi(421, "UPDATE() can only be used in a trigger.", ""); return c(k === true || k.has(lc(e.P[0].c)) ? 1 : 0); }
        case "IS_MEMBER": case "IS_ROLEMEMBER": return c(this.trongVai(this.nguoi(), arg(), this.cs(o)) ? 1 : 0); case "HAS_PERMS_BY_NAME": { const [a, , q] = e.P.map((p) => this.tinh(p, o).v); const b = this.timBang({ ten: a.split(".").pop() }, o); return c(b && this.coQuyen(uc(q), b, null) ? 1 : 0); }
      } return null;
    }

    /* ----- Giao dịch ----- */
    chup() { return structuredClone(this.CS); }
    moTran() { if (this.tran++ === 0) { this.lenhG("BEGIN"); this.anh = this.chup(); this.doiT++; } }
    dongTran() { if (!this.tran) return false; if (--this.tran === 0) { this.lenhG("COMMIT"); this.anh = null; } return true; }
    huyTran() { if (this.tran) { this.db.run("ROLLBACK"); const cu = this.CS; this.CS = this.anh; for (const k in this.CS) for (const b in this.CS[k].bang) if (cu[k] && cu[k].bang[b]) this.CS[k].bang[b].ctr = Math.max(this.CS[k].bang[b].ctr || 0, cu[k].bang[b].ctr || 0); this.tran = 0; this.anh = null; this.doiT++; this.udf = []; return true; } return false; }
    /* Chạy f trọn vẹn hoặc không để lại gì */
    tron(f) {
      const s = "s" + ++this.soX, d0 = this.doiT, tu = !this.tran; this.lenhG("SAVEPOINT " + s);
      try { const r = f(); if (this.doiT === d0) this.lenhG("RELEASE " + s); return r; }
      catch (e) { if (this.doiT === d0) { this.db.run("ROLLBACK TO " + s); this.db.run("RELEASE " + s); } else if (tu && !this.tran) { /* đã hủy trong trigger */ } throw e; }
    }

    /* ----- Ghi dữ liệu ----- */
    loiKhoa(b, k, v, dong) { const ten = k === "pk" ? b.pkTen : k.ten, g = v.map((x) => (x == null ? "<NULL>" : x)); const goi = k === "pk" ? `Khóa chính ${b.pk.join(", ")} đã có giá trị ${g.join(", ")}. Mỗi giá trị khóa chính chỉ xuất hiện một lần.` : `Cột ${k.cot.join(", ")} phải duy nhất, giá trị ${g.join(", ")} đã có.`; return this.ss ? new Loi(k !== "pk" && k.cm ? 2601 : 2627, `Violation of ${k === "pk" ? "PRIMARY" : "UNIQUE"} KEY constraint '${ten}'. Cannot insert duplicate key in object 'dbo.${b.ten}'. The duplicate key value is (${g.join(", ")}).`, goi, { dong }) : new Loi(1062, `Duplicate entry '${g.join("-")}' for key '${b.ten}.${k === "pk" ? "PRIMARY" : ten}'`, goi, { dong }); }
    kiemSau(b, rs, viec, cotDoi) {
      if (!rs.length) return; const W = `"_r" IN (${rs.join(",")})`, v = q$(b.vl), ss = this.ss, kk = (c, a) => { const k = b.cot.find((x) => x.ten === c).k; return k.lop === "text" ? `f_k(${a}.${q$(c)})` : `${a}.${q$(c)}`; };
      for (const c of b.ck) { const d = new Dich(this, { csdl: b.csdl, an: true }); d.pv = { N: [{ bd: b.ten, id: "k0", cot: b.cot.map((x) => ({ c: x.ten, kieu: x.k })) }], cha: null }; const e = d.dk(c.e); if (this.sql(`SELECT 1 FROM ${v} AS k0 WHERE k0.${W} AND NOT ${e} LIMIT 1`).length) throw ss ? new Loi(547, `The ${viec} statement conflicted with the CHECK constraint "${c.ten}". The conflict occurred in database "${b.csdl}", table "dbo.${b.ten}"${c.cot ? `, column '${c.cot}'` : ""}.`, `Dữ liệu vi phạm điều kiện CHECK (${c.chu}).`) : new Loi(3819, `Check constraint '${c.ten}' is violated.`, `Dữ liệu vi phạm điều kiện CHECK (${c.chu}).`); }
      for (const [k, C] of [...(b.pk && b.pk.length ? [["pk", b.pk]] : []), ...b.uq.map((u) => [u, u.cot])]) { if (cotDoi && !C.some((c) => cotDoi.has(lc(c)))) continue; const r = this.sql(`SELECT ${C.map((c) => "a." + q$(c)).join(",")} FROM ${v} a JOIN ${v} z ON a."_r"<>z."_r" AND ${C.map((c) => `${kk(c, "a")} ${ss ? "IS" : "="} ${kk(c, "z")}`).join(" AND ")} WHERE a.${W} LIMIT 1`); if (r.length) throw this.loiKhoa(b, k, r[0]); }
      if (this.caidat.FOREIGN_KEY_CHECKS !== false) for (const f of b.fk) { if (cotDoi && !f.cot.some((c) => cotDoi.has(lc(c)))) continue; const g = this.CS[lc(b.csdl)].bang[lc(f.bang)]; if (!g) continue; const r = this.sql(`SELECT ${f.cot.map((c) => "a." + q$(c)).join(",")} FROM ${v} a WHERE a.${W} AND ${f.cot.map((c) => `a.${q$(c)} IS NOT NULL`).join(" AND ")} AND NOT EXISTS (SELECT 1 FROM ${q$(g.vl)} z WHERE ${f.cot.map((c, i) => `f_k(z.${q$(f.den[i])}) = f_k(a.${q$(c)})`).join(" AND ")}) LIMIT 1`); if (r.length) { const goi = `Bảng ${g.ten} chưa có ${f.den.join(", ")} = ${r[0].join(", ")}. Thêm dòng đó vào ${g.ten} trước.`; throw ss ? new Loi(547, `The ${viec} statement conflicted with the FOREIGN KEY ${f.bang === b.ten ? "SAME TABLE" : ""}constraint "${f.ten}". The conflict occurred in database "${b.csdl}", table "dbo.${g.ten}"${f.den.length === 1 ? `, column '${f.den[0]}'` : ""}.`, goi) : new Loi(1452, `Cannot add or update a child row: a foreign key constraint fails (${this.moTaFK(b, f)})`, goi); } }
    }
    moTaFK(b, f) { const g = (L) => L.map((c) => "`" + c + "`").join(", "); return `\`${b.csdl}\`.\`${b.ten}\`, CONSTRAINT \`${f.ten}\` FOREIGN KEY (${g(f.cot)}) REFERENCES \`${f.bang}\` (${g(f.den)})`; }
    /* Khóa ngoại trỏ tới b, xử lý khi xóa hoặc sửa các dòng */
    conTro(b, D, viec) {
      if (this.caidat.FOREIGN_KEY_CHECKS === false) return; const c = this.CS[lc(b.csdl)]; if (!c) return;
      for (const x of Object.values(c.bang)) for (const f of x.fk) {
        if (lc(f.bang) !== lc(b.ten)) continue; const iD = f.den.map((n) => b.cot.findIndex((y) => y.ten === n)), iC = f.cot.map((n) => x.cot.findIndex((y) => y.ten === n)); const mat = [];
        for (const d of D) { const a = iD.map((i) => d.cu[i]); if (d.moi && iD.every((i) => d.moi[i] === d.cu[i])) continue; const R = this.docR(x, `WHERE ${f.cot.map((n, i) => `f_k(${q$(n)}) = f_k(${lit(a[i])})`).join(" AND ")}`).filter((r) => !(x === b && D.some((y) => y.r === r.r && !y.moi))); if (R.length) mat.push([d, R]); }
        if (!mat.length) continue; const luat = viec === "DELETE" ? f.xoa : f.sua;
        if (luat === "CASCADE") { for (const [d, R] of mat) if (viec === "DELETE") this.xoa(x, R, true); else this.sua(x, R.map((r) => { const m = r.cu.slice(); iC.forEach((i, j) => (m[i] = d.moi[iD[j]])); return { ...r, moi: m }; }), true); continue; }
        if (luat === "SET NULL") { for (const [, R] of mat) this.sua(x, R.map((r) => { const m = r.cu.slice(); iC.forEach((i) => (m[i] = null)); return { ...r, moi: m }; }), true); continue; }
        const goi = `Bảng ${x.ten} đang có dòng tham chiếu tới ${iD.map((i) => mat[0][0].cu[i]).join(", ")}. ${viec === "DELETE" ? `Xóa các dòng đó trong ${x.ten} trước.` : `Không đổi được khóa đang bị tham chiếu.`}`;
        throw this.ss ? new Loi(547, `The ${viec} statement conflicted with the REFERENCE constraint "${f.ten}". The conflict occurred in database "${b.csdl}", table "dbo.${x.ten}"${f.cot.length === 1 ? `, column '${f.cot[0]}'` : ""}.`, goi) : new Loi(1451, `Cannot delete or update a parent row: a foreign key constraint fails (${this.moTaFK(x, f)})`, goi);
      }
    }
    docR(b, duoi) { return this.sql(`SELECT "_r",${b.cot.map((c) => q$(c.ten)).join(",")} FROM ${q$(b.vl)} ${duoi || ""}`).map((r) => ({ r: r[0], cu: r.slice(1) })); }
    kiemNN(b, m, i0, thieu) { b.cot.forEach((c, i) => { if (c.nn && m[i] == null) { if (this.ss) throw new Loi(515, `Cannot insert the value NULL into column '${c.ten}', table '${b.csdl}.dbo.${b.ten}'; column does not allow nulls. ${i0}${i0 === "INSERT" ? " fails." : " fails."}`, `Cột ${c.ten} khai báo NOT NULL nên phải có giá trị.`); throw thieu && thieu.has(i) ? new Loi(1364, `Field '${c.ten}' doesn't have a default value`, `Cột ${c.ten} khai báo NOT NULL, câu INSERT chưa cho giá trị.`) : new Loi(1048, `Column '${c.ten}' cannot be null`, `Cột ${c.ten} khai báo NOT NULL nên phải có giá trị.`); } }); }
    vietDong(b, r, m) { this.db.run(`INSERT INTO ${q$(b.vl)} VALUES(${[0, ...m].map(() => "?").join(",")})`, [...m, r]); }
    trig(b, luc, sk) { const c = this.CS[lc(b.csdl)]; return c ? Object.values(c.kh).filter((t) => lc(t.bang) === lc(b.ten) && t.luc === luc && t.sk.includes(sk) && !t.tat) : []; }
    /* Trigger SQL Server: chạy một lần cho cả câu lệnh, có bảng inserted và deleted */
    chayTrigSS(b, luc, sk, D, cotDoi) {
      const L = this.trig(b, luc, sk).filter((t) => !this.dangTrig || this.dangTrig[this.dangTrig.length - 1] !== t.ten); if (!L.length) return false; const cot = b.cot.map((c) => ({ ten: c.ten, k: c.k })), gia = (ten, R) => ({ ten, vl: this.bangTam(cot.map((c) => c.ten), R), cot, ht: true, gia: true });
      const g = { inserted: gia("inserted", D.filter((d) => d.moi).map((d) => d.moi)), deleted: gia("deleted", D.filter((d) => d.cu).map((d) => d.cu)) };
      for (const t of L) { if (this.sau >= 32) throw new Loi(217, "Maximum stored procedure, function, trigger, or view nesting level exceeded (limit 32).", "Trigger gọi lẫn nhau không dừng."); const d0 = this.doiT, gop = this.dem.rc, tr = this.tran, sid = this.dem.sid; (this.dangTrig = this.dangTrig || []).push(t.ten); this.capnhat.push(sk === "INSERT" ? true : cotDoi || new Set()); this.sau++; if (!this.tran) this.tranAo = true; this.dem.rc = D.length;
        try { this.khoi(t.L, { csdl: b.csdl, an: true, khung: { B: [{}], gia: g } }, t); } catch (e) { if (!(e instanceof Tra)) throw e; } finally { this.sau--; this.capnhat.pop(); this.dangTrig.pop(); this.tranAo = false; this.dem.rc = gop; this.dem.sid = sid; } void tr;
        if (this.doiT !== d0 || this.huyCau) { this.huyCau = false; throw new Loi(3609, "The transaction ended in the trigger. The batch has been aborted.", `Trigger ${t.ten} đã ROLLBACK nên câu lệnh không còn tác dụng.`, { huyLo: true, daHuy: this.doiT !== d0 }); } }
      return true;
    }
    chayTrigMY(b, luc, sk, cu, moi) {
      for (const t of this.trig(b, luc, sk)) { const idc = this.dem.id, B = {}; b.cot.forEach((c, i) => { const x = { ten: b.ten, cot: c.ten, bang: b.ten }; if (moi) B["new." + lc(c.ten)] = { v: moi[i], kieu: c.k, raw: c.kieu, c: x, doc: luc === "AFTER" ? [1362, "Updating of NEW row is not allowed in after trigger", "Muốn sửa giá trị trước khi ghi thì dùng trigger BEFORE."] : null }; if (cu) B["old." + lc(c.ten)] = { v: cu[i], kieu: c.k, doc: [1362, "Updating of OLD row is not allowed in trigger", "OLD chỉ đọc."] }; });
        this.sau++; if (this.sau > 32) throw new Loi(1456, "Recursive limit exceeded", ""); try { this.khoi(t.L, { csdl: b.csdl, an: true, dong: true, khung: { B: [B] } }, t); } finally { this.sau--; this.dem.id = idc; } if (moi && luc === "BEFORE") b.cot.forEach((c, i) => (moi[i] = B["new." + lc(c.ten)].v)); }
    }
    them(b, M, thieu) {
      const ss = this.ss; if (!ss) this.dang.push(lc(b.ten));
      try {
        if (ss) { if (this.chayTrigSS(b, "INSTEAD", "INSERT", M.map((m) => ({ moi: m })))) return []; const rs = []; for (const m of M) { this.kiemNN(b, m, "INSERT"); const r = ++this.r; this.vietDong(b, r, m); rs.push(r); } this.kiemSau(b, rs, "INSERT"); this.chayTrigSS(b, "AFTER", "INSERT", M.map((m) => ({ moi: m }))); return rs; }
        const rs = []; for (const m of M) { this.chayTrigMY(b, "BEFORE", "INSERT", null, m); this.kiemNN(b, m, "INSERT", thieu); const r = ++this.r; this.vietDong(b, r, m); this.kiemSau(b, [r], "INSERT"); this.chayTrigMY(b, "AFTER", "INSERT", null, m); rs.push(r); } return rs;
      } finally { if (!ss) this.dang.pop(); }
    }
    sua(b, D, chuoi, cotDoi) {
      const ss = this.ss, G = (d) => this.db.run(`UPDATE ${q$(b.vl)} SET ${b.cot.map((c) => q$(c.ten) + "=?").join(",")} WHERE "_r"=?`, [...d.moi, d.r]); if (!ss) this.dang.push(lc(b.ten)); cotDoi = cotDoi || new Set(b.cot.map((c) => lc(c.ten)));
      try {
        if (ss) { if (!chuoi && this.chayTrigSS(b, "INSTEAD", "UPDATE", D, cotDoi)) return; for (const d of D) { this.kiemNN(b, d.moi, "UPDATE"); G(d); } this.kiemSau(b, D.map((d) => d.r), "UPDATE", cotDoi); this.conTro(b, D, "UPDATE"); this.chayTrigSS(b, "AFTER", "UPDATE", D, cotDoi); }
        else for (const d of D) { if (!chuoi) { this.chayTrigMY(b, "BEFORE", "UPDATE", d.cu, d.moi); } this.kiemNN(b, d.moi, "UPDATE"); G(d); this.kiemSau(b, [d.r], "UPDATE"); this.conTro(b, [d], "UPDATE"); if (!chuoi) this.chayTrigMY(b, "AFTER", "UPDATE", d.cu, d.moi); }
      } finally { if (!ss) this.dang.pop(); }
    }
    xoa(b, D, chuoi) {
      const ss = this.ss, X = (d) => this.db.run(`DELETE FROM ${q$(b.vl)} WHERE "_r"=?`, [d.r]); if (!ss) this.dang.push(lc(b.ten));
      try {
        if (ss) { if (!chuoi && this.chayTrigSS(b, "INSTEAD", "DELETE", D)) return; this.conTro(b, D, "DELETE"); D.forEach(X); this.chayTrigSS(b, "AFTER", "DELETE", D.map((d) => ({ cu: d.cu }))); }
        else for (const d of D) { if (!chuoi) this.chayTrigMY(b, "BEFORE", "DELETE", d.cu, null); this.conTro(b, [d], "DELETE"); X(d); if (!chuoi) this.chayTrigMY(b, "AFTER", "DELETE", d.cu, null); }
      } finally { if (!ss) this.dang.pop(); }
    }

    /* ----- INSERT, UPDATE, DELETE ----- */
    dichSua(n, o, viec) {
      const x = this.timBang(n, o); if (!x) { const d = new Dich(this, o); d.pv = { N: [], cha: null }; d.nguon({ k: "bang", ...n }); }
      if (x.gia) throw new Loi(286, "The logical tables INSERTED and DELETED cannot be updated.", "inserted và deleted chỉ để đọc."); if (x.ham || x.ht) throw new Loi(270, `Object '${x.ten}' cannot be modified.`, "");
      if (!this.ss && this.dang.includes(lc(x.ten)) && this.sau) throw new Loi(1442, `Can't update table '${x.ten}' in stored function/trigger because it is already used by statement which invoked this stored function/trigger.`, `MySQL không cho trigger sửa chính bảng đang kích hoạt nó. Dùng trigger BEFORE và gán SET NEW.cột = giá trị, hoặc sửa bảng khác.`);
      this.xetQuyen(viec, x, null, o, true); return x;
    }
    /* View cập nhật được: trả về bảng gốc, ánh xạ cột và câu SELECT có cột _r */
    viewSua(x, viec, cotSua) {
      const kh = (g) => (this.ss ? new Loi(viec === "INSERT" ? 4406 : 4403, `Cannot update the view or function '${x.ten}' because it contains aggregates, or a DISTINCT or GROUP BY clause, or PIVOT or UNPIVOT operator.`, g) : new Loi(viec === "INSERT" ? 1471 : 1288, `The target table ${x.ten} of the ${viec} is not ${viec === "INSERT" ? "insertable-into" : "updatable"}`, g));
      const c = x.q.L[0]; if (x.q.L.length > 1 || c.k !== "chon" || c.nhom || c.rieng || !c.tu || c.co || c.top) throw kh("View có hàm gộp, GROUP BY, DISTINCT hoặc UNION thì chỉ để xem, không ghi dữ liệu qua được."); let map, goc;
      const d = new Dich(this, { csdl: x.csdl, an: true }), r = d.tv(x.q, { con: true, bd: x.ten, tenCot: x.tenCot, r: (pv, E, R) => { const X = E.map((m) => { if (m.a.k !== "cot") return null; const y = d.bt(m.a); return y.n && y.n.goc && !y.n.goc.view ? { n: y.n, c: y.x.c } : null; }); void R; const dung = cotSua ? X.filter((y, i) => y && cotSua.has(lc((x.tenCot || E.map((m) => m.ten))[i]))) : X.filter(Boolean); const N = new Set(dung.map((y) => y.n)); if (N.size > 1 || (!cotSua && pv.N.length > 1)) throw this.ss ? new Loi(4405, `View or function '${x.ten}' is not updatable because the modification affects multiple base tables.`, "Mỗi lần chỉ sửa được cột của một bảng gốc.") : new Loi(1393, `Can not modify more than one base table through a join view '${x.csdl}.${x.ten}'`, "Mỗi lần chỉ sửa được cột của một bảng gốc."); const n = [...N][0] || pv.N[0]; if (!n || !n.goc || n.goc.view) throw kh("View này dựng trên view khác hoặc cột tính toán, máy SQL trên web chưa ghi qua được."); goc = n.goc; map = X.map((y) => (y && y.n === n ? y.c : null)); return n.id; } });
      return { goc, map, cot: r.cot, s: r.s };
    }
    kiemView(x, v, rs) { if (!x.kiem || !rs.length) return; const n = this.sql(`SELECT count(*) FROM (${this.viewSua(x, "UPDATE", new Set(v.cot.filter((c, i) => v.map[i]).map((c) => lc(c.c)))).s}) WHERE "_r" IN (${rs.join(",")})`)[0][0]; if (n < rs.length) throw this.ss ? new Loi(550, "The attempted insert or update failed because the target view either specifies WITH CHECK OPTION or spans a view that specifies WITH CHECK OPTION and one or more rows resulting from the operation did not qualify under the CHECK OPTION constraint.", "Sau khi ghi, dòng này không còn thỏa điều kiện WHERE của view.") : new Loi(1369, `CHECK OPTION failed '${x.csdl}.${x.ten}'`, "Sau khi ghi, dòng này không còn thỏa điều kiện WHERE của view."); }
    dml(q, o) { if (!this.ss && this.caidat.AUTOCOMMIT === false && !this.tran) this.moTran(); return this.tron(() => (q.loai === "INSERT" ? this.insert(q, o) : q.loai === "UPDATE" ? this.update(q, o) : this.delete(q, o))); }
    xuat(q, D, o, b) { if (!q.xuat) return; const cot = b.cot.map((c) => ({ ten: c.ten, k: c.k })), nul = b.cot.map(() => null), g = {}, bt = (t, R) => (g[t] = { ten: t, vl: this.bangTam(cot.map((c) => c.ten), R), cot, ht: true }); bt("inserted", D.map((d) => d.moi || nul)); bt("deleted", D.map((d) => d.cu || nul)); const d = new Dich(this, { ...o, khung: { ...(o.khung || { B: [{}] }), gia: g } }); const c = { k: "chon", M: q.xuat.map((x) => ({ a: x.a, ten: x.ten })), tu: { k: "noi", loai: "INNER", a: { k: "bang", ten: "inserted" }, b: { k: "bang", ten: "deleted" } } }; d.pv = null; const r = d.tv({ k: "tv", cte: [], ops: [], L: [c] }, {}); const s = r.s.replace(/ ON 1$/, ` ON t.x`).replace(/ON t\.x$/, () => { const m = [...r.s.matchAll(/" AS (t\d+)/g)].map((x) => x[1]); return `ON ${m[0]}."_r"=${m[1]}."_r"`; }); this.bangRa(r.cot, this.sql(s)); }
    insert(q, o) {
      let x = this.dichSua({ ten: q.bang }, o, "INSERT"), v = null, b = x; const ss = this.ss; const inst = x.view && ss && this.trig(x, "INSTEAD", "INSERT").length; if (x.view && inst) { const mv = this.moView(x); b = { ...x, cot: mv.cot.map((c) => ({ ten: c.c, k: c.kieu, kieu: { ten: TENK(c.kieu), lop: c.kieu.lop, a: [] } })), fk: [], ck: [], uq: [] }; } else if (x.view) { v = this.viewSua(x, "INSERT"); b = v.goc; }
      const ten = q.cot || (v ? v.cot.map((c) => c.c) : null); let I;
      if (ten) { const da = new Set(); I = ten.map((t) => { let u = t; if (v) { const i = v.cot.findIndex((c) => lc(c.c) === lc(t)); if (i >= 0) { u = v.map[i]; if (!u) throw ss ? new Loi(4406, `Update or insert of view or function '${x.ten}' failed because it contains a derived or constant field.`, `Cột ${t} là cột tính toán.`) : new Loi(1348, `Column '${t}' is not updatable`, ""); } } const i = b.cot.findIndex((c) => lc(c.ten) === lc(u)); if (i < 0) { const g = root.MSQL.gan(t, b.cot.map((c) => c.ten)); throw ss ? new Loi(207, `Invalid column name '${t}'.`, g ? `Có phải bạn định viết ${g}?` : `Bảng ${b.ten} có các cột: ${b.cot.map((c) => c.ten).join(", ")}.`) : new Loi(1054, `Unknown column '${t}' in 'field list'`, g ? `Có phải bạn định viết ${g}?` : `Bảng ${b.ten} có các cột: ${b.cot.map((c) => c.ten).join(", ")}.`); } if (da.has(i)) throw ss ? new Loi(264, `The column name '${t}' is specified more than once in the SET clause or column list of an INSERT.`, "") : new Loi(1110, `Column '${t}' specified twice`, ""); da.add(i); return i; }); }
      else I = b.cot.map((c, i) => i).filter((i) => !(ss && b.cot[i].tang && !this.idIns(b)));
      I.forEach((i) => this.xetQuyen("INSERT", x, b.cot[i].ten, o));
      let R, T; const saiSo = (n) => { const it = n < I.length; if (ss && !q.cot && n === b.cot.length && n > I.length) return new Loi(8101, `An explicit value for the identity column in table '${b.ten}' can only be specified when a column list is used and IDENTITY_INSERT is ON.`, `Cột ${b.cot.find((c) => c.tang).ten} tự tăng, không cho giá trị vào cột này.`); return ss ? (q.cot ? new Loi(q.V ? (it ? 109 : 110) : it ? 120 : 121, `There are ${it ? "more" : "fewer"} columns in the INSERT statement than values specified in the ${q.V ? "VALUES clause. The number of values in the VALUES clause" : "SELECT list. The number of SELECT values"} must match the number of columns specified in the INSERT statement.`, `Câu lệnh nêu ${I.length} cột nhưng cho ${n} giá trị.`) : new Loi(213, "Column name or number of supplied values does not match table definition.", `Bảng ${b.ten} cần ${I.length} giá trị (${I.map((i) => b.cot[i].ten).join(", ")}), câu lệnh cho ${n}.`)) : new Loi(1136, "Column count doesn't match value count at row 1", `Cần ${I.length} giá trị (${I.map((i) => b.cot[i].ten).join(", ")}), câu lệnh cho ${n}.`); };
      if (q.V) { if (q.md) { R = [[]]; T = [[]]; I = []; } else { R = []; T = []; for (const h of q.V) { if (h.length !== I.length && !(h.length === 0 && !ss)) throw saiSo(h.length); const A = []; T.push(A); R.push(h.map((e, j) => { if (e.k === "macdinh") { A[j] = "md"; return null; } const r = this.tinh(e, o); A[j] = r.t; if (ss && e.k === "chu" && !e.N) A[j] = { ...r.t, thieuN: /\?/.test(e.v) }; return r.v; })); } if (R[0].length === 0) I = []; } }
      else { const d = new Dich(this, o); d.cte = []; const r = d.tv({ ...q.q, cte: [...q.cte, ...q.q.cte] }, { }); if (r.cot.length !== I.length) throw saiSo(r.cot.length); R = this.sql(r.s); const t = r.cot.map((c) => c.kieu); T = R.map(() => t); }
      const thieu = new Set(b.cot.map((c, i) => i).filter((i) => !I.includes(i))), iT = b.cot.findIndex((c) => c.tang); if (ss && iT >= 0 && I.includes(iT) && !this.idIns(b)) throw new Loi(544, `Cannot insert explicit value for identity column in table '${b.ten}' when IDENTITY_INSERT is set to OFF.`, `Cột ${b.cot[iT].ten} tự tăng, bỏ nó khỏi danh sách cột.`);
      const M = R.map((h, n) => { const m = b.cot.map((c, i) => { const j = I.indexOf(i); if (j >= 0 && T[n][j] !== "md") { if (T[n][j].thieuN && c.kieu.lop === "text" && /^N/.test(c.kieu.ten)) this.nhac(`Chuỗi chưa có tiền tố N nên chữ tiếng Việt bị đổi thành dấu ?. Viết N'...' cho cột ${c.kieu.ten}.`, q.dong); return this.ep(h[j], T[n][j], c.kieu, { bang: b.ten, cot: c.ten, dong: n + 1 }); } if (c.md) { const r = this.tinh(c.md, { ...o, khung: null }); return this.ep(r.v, r.t, c.kieu, { bang: b.ten, cot: c.ten, dong: n + 1 }); } return null; }); if (iT >= 0) { if (m[iT] == null || (!ss && m[iT] === 0)) { m[iT] = b.ctr; b.ctr += b.cot[iT].tang[1]; this.dem.id = m[iT]; } else { b.ctr = Math.max(b.ctr, m[iT] + b.cot[iT].tang[1]); if (ss) this.dem.id = m[iT]; } } return m; });
      if (q.boqua) { let n = 0; for (const m of M) { try { this.tron(() => this.them(b, [m], thieu)); n++; } catch (e) { if (!(e instanceof Loi)) throw e; } } return n; }
      const id = this.dem.id; if (iT >= 0) this.dem.sid = id; const sid = this.dem.sid, rs = this.them(b, M, thieu); this.dem.sid = sid; if (!ss) this.dem.id = id; if (v) this.kiemView(x, v, rs); this.xuat(q, M.map((m) => ({ moi: m })), o, b); return M.length;
    }
    idIns(b) { return this.caidat.IDENTITY_INSERT === lc(b.ten); }
    /* Chọn các dòng cần sửa hay xóa. them(d): trả về thêm các biểu thức cần tính */
    chonDong(q, o, viec, them) {
      const ss = this.ss, d = new Dich(this, o); d.quyenBang = "BO"; d.cte = []; let dich = q.dich, muc;
      if (dich.k === "noi") { muc = q.nham || null; if (!muc && viec === "UPDATE") { const p = q.G.find((g) => g[3]); muc = p ? p[3] : null; if (!muc) { const c = lc(q.G[0][0]); const di = (n) => (n.k === "noi" ? di(n.a) || di(n.b) : this.timBang(n, o) && (this.timBang(n, o).cot || []).some((x) => lc(x.ten) === c) ? n.bd || n.ten : null); muc = di(dich); } } } else muc = q.nham || dich.bd || dich.ten;
      const di = (n) => (!n ? null : n.k === "noi" ? di(n.a) || di(n.b) : n.k === "bang" && lc(n.bd || n.ten) === lc(muc) ? n : null); let nut = null, tu = dich;
      if (q.tu) { nut = di(q.tu); tu = q.tu; if (!nut) { const t2 = (n) => (!n ? null : n.k === "noi" ? t2(n.a) || t2(n.b) : n.k === "bang" && lc(n.ten) === lc(dich.ten) ? n : null); nut = t2(q.tu); if (nut) muc = nut.bd || nut.ten; else { nut = dich; tu = { k: "noi", loai: "CROSS", a: dich, b: q.tu }; } } } else nut = di(dich) || dich;
      if (nut.k !== "bang") throw new Loi(ss ? 102 : 1288, "The target of the statement is not updatable", "Chỉ sửa, xóa được trên bảng hoặc view."); const x = this.dichSua(nut, o, viec); let v = null, b = x; const cotSua = viec === "UPDATE" ? new Set(q.G.filter((g) => g[0]).map((g) => lc(g[0]))) : null;
      const inst = x.view && ss && this.trig(x, "INSTEAD", viec).length; if (x.view && !inst) { v = this.viewSua(x, viec, cotSua); b = v.goc; } if (inst) { const mv = this.moView(x); b = { ...x, cot: mv.cot.map((c) => ({ ten: c.c, k: c.kieu, kieu: { ten: TENK(c.kieu), lop: c.kieu.lop, a: [] } })), fk: [], ck: [], uq: [], inst: mv.s }; }
      const goc = d.nguon.bind(d); let N0 = null; d.nguon = function (n) { if (n !== nut) return goc(n); const id = "u" + ++this.may.soX; N0 = { bd: n.bd || n.ten, id, cot: v ? v.cot : b.cot.map((c) => ({ c: c.ten, kieu: c.k })), goc: x }; return this.them(N0, v ? `(${v.s}) AS ${id}` : inst ? `(SELECT *, row_number() OVER () AS "_r" FROM (${b.inst})) AS ${id}` : `${q$(b.vl)} AS ${id}`); };
      d.pv = { N: [], cha: null }; if (q.cte.length) { const w = d.tv({ k: "tv", cte: q.cte, ops: [], L: [{ k: "chon", M: [{ a: { k: "so", v: "1" } }] }] }, {}); d.w = w.s.slice(0, w.s.lastIndexOf("SELECT 1 AS")); d.pv = { N: [], cha: null }; }
      const F = d.nguon(tu); d.quyen = "SELECT"; const E = them ? them(d, N0, b, v) : []; let W = ""; if (q.loc) { d.cam = "WHERE"; W = ` WHERE ${d.dk(q.loc)}`; d.cam = null; } const S = q.thutu ? " ORDER BY " + d.tt(q.thutu).join(",") : "", G = q.gh ? " LIMIT " + this.tinh(q.gh, o).v : "";
      const R = this.sql(`${d.w || ""}SELECT ${N0.id}."_r"${E.map((e) => "," + e.s).join("")}${inst ? "," + b.cot.map((c) => N0.id + "." + q$(c.ten)).join(",") : ""} FROM ${F}${W}${S}${G}`), da = new Set(), D = []; let cu; if (!inst) { cu = new Map(this.docR(b).map((r) => [r.r, r.cu])); } for (const r of R) { if (r[0] == null || da.has(r[0])) continue; da.add(r[0]); D.push({ r: r[0], cu: inst ? r.slice(1 + E.length) : cu.get(r[0]), gt: r.slice(1, 1 + E.length) }); }
      if (!q.loc && this.caidat.SQL_SAFE_UPDATES !== false && !ss && this.caidat.SAFE) throw new Loi(1175, "You are using safe update mode and you tried to update a table without a WHERE that uses a KEY column.", "Workbench bật chế độ an toàn. Thêm WHERE theo khóa hoặc SET SQL_SAFE_UPDATES = 0;"); return { x, v, b, D, E };
    }
    update(q, o) {
      const x0 = (N) => N.goc.ten;
      const P = []; const { x, v, b, D, E } = this.chonDong(q, o, "UPDATE", (d, N, b1, v1) => q.G.map(([c, a, bi]) => { if (!c) { P.push({ bi }); return d.bt(a); } let u = c; if (v1) { const i = v1.cot.findIndex((y) => lc(y.c) === lc(c)); if (i >= 0) { u = v1.map[i]; if (!u) throw this.ss ? new Loi(4406, `Update or insert of view or function '${x0(N)}' failed because it contains a derived or constant field.`, `Cột ${c} là cột tính toán.`) : new Loi(1348, `Column '${c}' is not updatable`, `Cột ${c} là cột tính toán.`); } } const i = b1.cot.findIndex((y) => lc(y.ten) === lc(u)); if (i < 0) { const g = root.MSQL.gan(c, b1.cot.map((y) => y.ten)); throw this.ss ? new Loi(207, `Invalid column name '${c}'.`, g ? `Có phải bạn định viết ${g}?` : "") : new Loi(1054, `Unknown column '${c}' in 'field list'`, g ? `Có phải bạn định viết ${g}?` : ""); } if (this.ss && b1.cot[i].tang) throw new Loi(8102, `Cannot update identity column '${c}'.`, "Cột IDENTITY không sửa được."); this.xetQuyen("UPDATE", N.goc, v1 ? c : b1.cot[i].ten, o); P.push({ i }); if (a.k === "macdinh") return b1.cot[i].md ? d.bt(b1.cot[i].md) : { s: "NULL", t: K.null }; return d.bt(a); }));
      const doi = new Set(P.filter((p) => p.i != null).map((p) => lc(b.cot[p.i].ten)));
      D.forEach((d, n) => { d.moi = d.cu.slice(); P.forEach((p, j) => { if (p.bi) this.datBien(p.bi, d.gt[j], E[j].t, o); else { const c = b.cot[p.i]; d.moi[p.i] = this.ep(d.gt[j], E[j].t, c.kieu, { bang: b.ten, cot: c.ten, dong: n + 1 }); } }); });
      const S = this.ss ? D : D.filter((d) => d.moi.some((y, i) => y !== d.cu[i])); if (S.length || this.ss) this.sua(b, S, false, doi); if (v) this.kiemView(x, v, D.map((d) => d.r)); this.xuat(q, D, o, b); this.khop = D.length; return S.length;
    }
    delete(q, o) { const { b, D } = this.chonDong(q, o, "DELETE"); this.xoa(b, D); this.xuat(q, D.map((d) => ({ cu: d.cu })), o, b); return D.length; }

    /* ----- Chạy câu lệnh ----- */
    bangRa(cot, R) { this.ra.push({ k: "bang", cot: cot.map((c) => ({ ten: c.c, kieu: c.kieu })), dong: R }); }
    khoi(L, o, tt) { for (const l of L) { try { this.lenh(l, o); } catch (e) { if (e instanceof Loi && tt && !e.tt) e.tt = tt.ten; throw e; } } }
    lenh(l, o) {
      if (++this.buoc > 100000 || (this.buoc % 200 === 0 && Date.now() - this.t0 > 8000)) throw new Loi("web", "Chương trình chạy quá lâu nên máy SQL trên web đã dừng.", "Kiểm tra điều kiện dừng của vòng lặp: biến đếm có tăng không?", { dung: true });
      try { this["c_" + l.k](l, o); if (!["khoi", "neu", "lap", "try", "khai"].includes(l.k)) this.dem.err = 0; }
      catch (e) { if (!(e instanceof Loi)) throw e; if (e.dong == null) e.dong = l.dong; this.dem.err = typeof e.ma === "number" ? e.ma : 1;
        if (!this.ss || e.dung || e.cuphap) throw e; if ([245, 241, 242, 8114].includes(e.ma) && !this.trongTry) { this.huyTran(); throw e; }
        /* SQL Server báo lỗi rồi chạy tiếp câu sau, trừ các lỗi làm dừng cả lô */
        if (!this.trongTry && !this.sauHam && [547, 2627, 2601, 515, 8134, 8115, 220, 2628, 512, 229, 230, 544, 550, 8152, 201, 2812, 15151, 15023, 15025, 15247, 262, 4403, 4405, 4406, 3701, 2714].includes(e.ma) && !e.nem && (!this.dangTrig || !this.dangTrig.length)) { this.baoLoi(e); if ([547, 2627, 2601, 515, 8115, 220, 2628, 512, 550].includes(e.ma)) this.ra.push({ k: "tin", chu: "The statement has been terminated." }); this.dem.rc = 0; return; } throw e; }
    }
    baoLoi(e) { this.ra.push({ k: "loi", ma: e.ma, chu: e.message, goi: e.goi, dong: e.dong, tt: e.tt, lite: e.lite }); }
    c_khong() {}
    c_khoi(l, o) {
      if (this.ss) { for (const x of l.L) this.lenh(x, o); return; }
      const B = {}, k = { ...o.khung, B: [B, ...((o.khung || {}).B || [])] }, o2 = { ...o, khung: k }, bay = [];
      const xu = (e, i) => { const h = bay.find((x) => x.dk.includes(String(e.ma)) || (e.st && x.dk.includes(e.st))) || (e.ma === 1329 ? bay.find((x) => /NOT FOUND/.test(x.dk)) : bay.find((x) => /SQLEXCEPTION/.test(x.dk))); if (!h) return false; const cu = this.loiBat; this.loiBat = e; try { this.lenh(h.L, o2); } finally { this.loiBat = cu; } return h.loai === "EXIT" ? "ra" : true; };
      this.lopBay = this.lopBay || []; this.lopBay.push(bay); try { for (const x of l.L) { if (x.k === "bay") { bay.push(x); continue; } try { this.lenh(x, o2); } catch (e) { if (!(e instanceof Loi)) throw e; const r = xu(e); if (!r) throw e; if (r === "ra") return; } } } catch (e) { if (e instanceof Thoat && l.nhan && e.n === l.nhan) return; throw e; } finally { this.lopBay.pop(); }
    }
    c_neu(l, o) { for (const [d, a] of l.N) if (this.dung(d, o)) return this.lenh(a, o); if (l.b) this.lenh(l.b, o); }
    c_lap(l, o) { for (;;) { if (l.dk && !this.dung(l.dk, o)) return; if (++this.buoc > 100000) this.lenh({ k: "khong" }, o); try { for (const x of l.L) this.lenh(x, o); } catch (e) { if (e instanceof Thoat && (!e.n || e.n === l.nhan)) return; if (!(e instanceof Tiep && (!e.n || e.n === l.nhan))) throw e; } if (l.den && this.dung(l.den, o)) return; } }
    c_thoat(l) { throw new Thoat(l.nhan); } c_tiep(l) { throw new Tiep(l.nhan); }
    c_try(l, o) { const c = this.trongTry; this.trongTry = (c || 0) + 1; let e = null; try { for (const x of l.a) this.lenh(x, o); } catch (x) { if (!(x instanceof Loi) || x.cuphap || x.dung) throw x; e = x; } finally { this.trongTry = c; } if (e) { const cu = this.loiBat; this.loiBat = e; try { for (const x of l.b) this.lenh(x, o); } finally { this.loiBat = cu; } } }
    c_tran(l, o) {
      if (l.op === "BEGIN") { if (!this.ss && this.tran) { this.dongTran(); } this.moTran(); }
      else if (l.op === "COMMIT") { if (this.dang.length && !this.ss) throw new Loi(1422, "Explicit or implicit commit is not allowed in stored function or trigger.", ""); if (!this.dongTran() && this.ss) throw new Loi(3902, "The COMMIT TRANSACTION request has no corresponding BEGIN TRANSACTION.", "Chưa có BEGIN TRANSACTION, hoặc giao dịch đã kết thúc."); }
      else if (l.op === "SAVE") { if (!this.tran) { if (this.ss) throw new Loi(628, "Cannot issue SAVE TRANSACTION when there is no active transaction.", ""); return; } this.lenhG("SAVEPOINT " + q$("d_" + l.ten)); }
      else if (l.ten) { try { this.lenhG("ROLLBACK TO " + q$("d_" + l.ten)); } catch (e) { if (this.ss) throw new Loi(6401, `Cannot roll back ${l.ten}. No transaction or savepoint of that name was found.`, ""); throw new Loi(1305, `SAVEPOINT ${l.ten} does not exist`, ""); } }
      else { if (this.dang.length && !this.ss) throw new Loi(1422, "Explicit or implicit commit is not allowed in stored function or trigger.", "Trong trigger MySQL, hủy thao tác bằng SIGNAL SQLSTATE '45000'."); const co = this.huyTran(); if (!co && this.ss) { if (this.dangTrig && this.dangTrig.length) { this.huyCau = true; return; } throw new Loi(3903, "The ROLLBACK TRANSACTION request has no corresponding BEGIN TRANSACTION.", "Chưa có BEGIN TRANSACTION, hoặc giao dịch đã kết thúc."); } } void o;
    }
    c_khai(l, o) { const B = o.khung.B[0]; for (const v of l.V) { if (this.ss && v.ten in B && !this.trongLap) { if (B[v.ten].l === v) { if (!v.gt) continue; } else throw new Loi(134, `The variable name '${v.ten}' has already been declared. Variable names must be unique within a query batch or stored procedure.`, ""); } const b = (B[v.ten] = { v: null, kieu: this.kieu(v.kieu), raw: { ...v.kieu, bien: v.ten }, l: v }); if (v.gt) { const r = this.tinh(v.gt, o); b.v = this.ep(r.v, r.t, v.kieu); } } }
    c_gan(l, o) { for (const [t, a] of l.G) { const r = this.tinh(a, o); this.datBien(t, r.v, r.t, o); } }
    c_in(l, o) { const d = new Dich(this, o), r = d.bt(l.a); this.ra.push({ k: "tin", in: true, chu: this.sql(`SELECT ${d.chu(r)}`)[0][0] ?? "" }); }
    c_tra(l, o) { if (l.a) { const r = this.tinh(l.a, o); const e = new Tra(r.v); e.t = r.t; throw e; } throw new Tra(null); }
    c_nem(l, o) { if (!l.P.length) { if (!this.loiBat) throw new Loi(10704, "To rethrow an error, a THROW statement must be used inside a CATCH block.", "Ngoài CATCH thì THROW cần 3 đối số: THROW 50001, N'nội dung', 1;"); throw this.loiBat; } const [n, m, s] = l.P.map((p) => this.tinh(p, o).v); if (n < 50000) throw new Loi(35100, `Error number ${n} in the THROW statement is outside the valid range. Specify an error number in the valid range of 50000 to 2147483647.`, ""); throw new Loi(n, m, "", { nem: true, st: s }); }
    c_bao(l, o) { const V = l.P.map((p) => this.tinh(p, o).v); let i = 3; const m = String(V[0]).replace(/%[sdi]/g, () => String(V[i++] ?? "(null)")); if (V.length < 3) throw new Loi(102, "Incorrect syntax near ')'.", "RAISERROR cần nội dung, mức độ, trạng thái: RAISERROR(N'...', 16, 1)."); if (V[1] <= 10) { this.ra.push({ k: "tin", chu: m }); return; } const e = new Loi(50000, m, "", { nem: true, st: V[2], dong: l.dong }); if (this.trongTry) throw e; this.baoLoi(e); this.dem.err = 50000; this.giuErr = true; }
    c_hieu(l, o) { throw new Loi(1644, l.a ? String(this.tinh(l.a, o).v) : "Unhandled user-defined exception condition", "", { nem: true, st: l.st }); }
    c_caidat(l) { if (l.ten === "IDENTITY_INSERT") this.caidat.IDENTITY_INSERT = l.bat ? lc(l.bang) : null; else { this.caidat[l.ten] = l.bat; if (l.ten === "AUTOCOMMIT" && l.bat) this.dongTran(); } }
    c_dung(l) { const c = this.CS[lc(l.ten)]; if (!c) { const g = root.MSQL.gan(l.ten, Object.values(this.CS).map((x) => x.ten)); throw this.ss ? new Loi(911, `Database '${l.ten}' does not exist. Make sure that the name is entered correctly.`, g ? `Đang có CSDL ${g}.` : "Tạo bằng CREATE DATABASE trước.") : new Loi(1049, `Unknown database '${l.ten}'`, g ? `Đang có CSDL ${g}.` : "Tạo bằng CREATE DATABASE trước."); } this.vaoCSDL(c); this.cur = c.ten; this.ra.push({ k: "tin", chu: this.ss ? `Changed database context to '${c.ten}'.` : "Database changed", nho: true }); }
    c_goi(l, o) {
      const t = lc(l.ten); if (/^(sp|xp)_/.test(t)) { const c0 = this.CS[lc((o.csdl || this.cur) ?? "")]; if (!(c0 && c0.tt[t])) return this.spHe(t, l, o); } const c = this.cs(o), p = c.tt[t];
      if (!p) { const g = root.MSQL.gan(l.ten, Object.values(c.tt).map((x) => x.ten)); throw this.ss ? new Loi(2812, `Could not find stored procedure '${l.ten}'.`, g ? `Có phải bạn định gọi ${g}?` : `CSDL ${c.ten} chưa có thủ tục này.`) : new Loi(1305, `PROCEDURE ${c.ten}.${l.ten} does not exist`, g ? `Có phải bạn định gọi ${g}?` : `CSDL ${c.ten} chưa có thủ tục này.`); }
      this.xetQuyen("EXECUTE", p, null, o); const B = {}, ra = [];
      if (!this.ss && l.P.length !== p.P.length) throw new Loi(1318, `Incorrect number of arguments for PROCEDURE ${c.ten}.${p.ten}; expected ${p.P.length}, got ${l.P.length}`, `Thủ tục cần: ${p.P.map((x) => x.ten).join(", ") || "không tham số"}.`); if (l.P.length > p.P.length) throw new Loi(8144, `Procedure or function ${p.ten} has too many arguments specified.`, "");
      p.P.forEach((q, i) => { const a = l.P.find((x) => x.ten === q.ten) || (l.P[i] && !l.P[i].ten ? l.P[i] : null); let v = null; const kieu = this.kieu(q.kieu); if (a) { if (!this.ss && q.ra) { if (!["bien", "cot"].includes(a.a.k)) throw new Loi(1414, `OUT or INOUT argument ${i + 1} for routine ${c.ten}.${p.ten} is not a variable or NEW pseudo-variable in BEFORE trigger`, "Tham số OUT phải nhận một biến, ví dụ @kq."); ra.push([a.a.k === "bien" ? a.a.ten : lc(a.a.c), q.ten]); } if (this.ss && a.ra) { if (!q.ra) throw new Loi(8162, `The formal parameter "${q.ten}" was not declared as an OUTPUT parameter, but the actual parameter passed in requested output.`, ""); ra.push([a.a.ten, q.ten]); } if (this.ss || q.vao) { const r = this.tinh(a.a, o); v = this.ep(r.v, r.t, q.kieu, this.ss ? null : { cot: q.ten, dong: 1 }); } } else if (q.md) { const r = this.tinh(q.md, o); v = this.ep(r.v, r.t, q.kieu); } else if (this.ss) throw new Loi(201, `Procedure or function '${p.ten}' expects parameter '${q.ten}', which was not supplied.`, `Gọi: EXEC ${p.ten} ${p.P.map((x) => x.ten + " = ...").join(", ")}.`); B[q.ten] = { v, kieu, raw: { ...q.kieu, bien: q.ten } }; });
      const la = l.P.find((a) => a.ten && !p.P.some((q) => q.ten === a.ten)); if (la) throw new Loi(8145, `${la.ten} is not a parameter for procedure ${p.ten}.`, `Các tham số: ${p.P.map((x) => x.ten).join(", ")}.`);
      if (this.sau >= 32) throw this.ss ? new Loi(217, "Maximum stored procedure, function, trigger, or view nesting level exceeded (limit 32).", "Thủ tục tự gọi lại chính nó quá 32 lần.") : new Loi(1456, "Recursive limit 0 (as set by the max_sp_recursion_depth variable) was exceeded for routine " + p.ten, ""); let v = 0; this.sau++; const tr = this.tran;
      try { this.khoi(p.L, { csdl: p.csdl, an: true, khung: { B: [B] } }, p); } catch (e) { if (!(e instanceof Tra)) throw e; v = e.v ?? 0; } finally { this.sau--; } if (this.ss && this.tran !== tr && this.sau === 0 && this.tran > tr) this.nhac("Thủ tục kết thúc mà giao dịch vẫn mở (thiếu COMMIT hoặc ROLLBACK).");
      for (const [a, b] of ra) this.datBien(a, B[b].v, B[b].kieu, o); if (l.nhan) this.datBien(l.nhan, v, K.int, o); this.dem.err = 0; if (!this.ss) this.ra.push({ k: "xong", ok: true });
    }
    goiHam(f, a) {
      if (this.sau >= 32) throw new Loi(217, "Maximum stored procedure, function, trigger, or view nesting level exceeded (limit 32).", ""); const B = {}; f.P.forEach((p, i) => (B[p.ten] = { v: this.ep(a[i], typeof a[i] === "number" ? { lop: Number.isInteger(a[i]) ? "int" : "real" } : K.text, p.kieu), kieu: this.kieu(p.kieu), raw: { ...p.kieu, bien: p.ten } }));
      this.sau++; const c = this.sauHam; this.sauHam = true; try { this.khoi(f.L, { csdl: f.csdl, an: true, ham: true, khung: { B: [B] } }, f); } catch (e) { if (e instanceof Tra) return e.v == null ? null : this.ep(e.v, e.t, f.kieu); throw e; } finally { this.sau--; this.sauHam = c; } if (!this.ss) throw new Loi(1321, `FUNCTION ${f.ten} ended without RETURN`, "Mọi nhánh của hàm phải có RETURN."); return null;
    }
    c_dong(l, o) { const s = this.tinh(l.a, o).v; this.chayChu(String(s), { ...o, khung: { B: [{}] } }); }
    c_ps(l, o) { this.ps[l.ten] = String(this.tinh(l.a, o).v); }
    c_chayps(l, o) { const s = this.ps[l.ten]; if (s == null) throw new Loi(1243, `Unknown prepared statement handler (${l.ten}) given to EXECUTE`, ""); const V = l.P.map((p) => this.tinh(p, o)); const T = tach(s, this.he); let i = 0; T.forEach((t, j) => { if (t.v === "?" && t.t === "op") { const v = V[i++]; if (!v) throw new Loi(1210, "Incorrect arguments to EXECUTE", ""); T[j] = v.v == null ? { ...t, t: "id", v: "NULL", u: "NULL" } : { ...t, t: typeof v.v === "number" ? "num" : "str", v: String(v.v) }; } }); const d = new Doc(T, this.he, s); this.lenh(d.lenh(), o); }
    chayChu(s, o) { const d = new Doc(tach(s, this.he), this.he, s), L = []; while (d.x.t !== "het") { const l = d.lenh(); if (l) L.push(l); } for (const l of L) { l.dong = null; this.lenh(l, o); } }
    /* SELECT @t = @t + cột: cộng dồn từng dòng */
    gonDan(q, o) {
      const c = q.L[0], C = [], thay = (x) => { if (!x || typeof x !== "object") return x; if (x.k === "cot") { let i = C.findIndex((y) => lc(y.c) === lc(x.c) && lc(y.b || "") === lc(x.b || "")); if (i < 0) i = C.push(x) - 1; return { k: "gt", i }; } if (Array.isArray(x)) return x.map(thay); const r = {}; for (const k in x) r[k] = thay(x[k]); return r; }, M = c.M.map((m) => ({ g: m.gan, a: thay(m.a) }));
      const r = new Dich(this, o).tv({ ...q, L: [{ ...c, M: C.length ? C.map((a) => ({ a })) : [{ a: { k: "so", v: "1" } }] }] }, {}), R = this.sql(r.s), dien = (x, d) => { if (!x || typeof x !== "object") return x; if (x.k === "gt") return { k: "gtri", v: d[x.i], t: r.cot[x.i].kieu }; if (Array.isArray(x)) return x.map((y) => dien(y, d)); const z = {}; for (const k in x) z[k] = dien(x[k], d); return z; };
      for (const d of R) for (const m of M) { const v = this.tinh(dien(m.a, d), o); this.datBien(m.g, v.v, v.t, o); } this.dem.rc = R.length;
    }
    /* SELECT và các lệnh dữ liệu */
    c_sql(l, o) {
      const q = l.q; if (q.k === "dml") { if (o.ham && this.ss) throw new Loi(443, `Invalid use of a side-effecting operator '${q.loai}' within a function.`, "Hàm chỉ tính toán. Muốn ghi dữ liệu thì dùng stored procedure."); this.khop = null; const n = this.dml(q, o); this.dem.rc = n; if (!this.ss || this.caidat.NOCOUNT !== true) this.ra.push({ k: "xong", so: n, loai: q.loai, khop: this.khop }); return; }
      if (this.ss && q.L.length === 1 && q.L[0].k === "chon" && q.L[0].tu && !q.L[0].nhom && q.L[0].M.some((m) => m.gan && JSON.stringify(m.a).includes(`"k":"bien","ten":"${m.gan}"`))) return this.gonDan(q, o);
      const c = q.L[0], vao = q.vao || c.vao, d = new Dich(this, o), r = d.tv(q, {});
      if (c.vaobang) return this.taoTu(c.vaobang, r, o);
      const R = this.sql(r.s);
      if (r.gan) { if (r.gan.some((g) => !g)) throw new Loi(141, "A SELECT statement that assigns a value to a variable must not be combined with data-retrieval operations.", "Câu SELECT gán biến thì mọi cột đều phải gán."); if (R.length) { const x = R[R.length - 1]; r.gan.forEach((g, i) => this.datBien(g, x[i], r.cot[i].kieu, o)); if (R.length > 1) this.nhac(`Câu SELECT gán biến trả về ${R.length} dòng, biến chỉ giữ giá trị của dòng cuối.`, l.dong); } this.dem.rc = R.length; return; }
      if (vao) { if (vao.length !== r.cot.length) throw new Loi(1222, "The used SELECT statements have a different number of columns", `INTO có ${vao.length} biến, SELECT có ${r.cot.length} cột.`); if (R.length > 1) throw new Loi(1172, "Result consisted of more than one row", "SELECT ... INTO chỉ nhận một dòng. Thêm điều kiện hoặc LIMIT 1."); if (!R.length) { if ((this.lopBay || []).some((b) => b.some((h) => /NOT FOUND|1329|02000/.test(h.dk)))) throw new Loi(1329, "No data - zero rows fetched, selected, or processed", ""); this.nhac("SELECT ... INTO không tìm thấy dòng nào, biến giữ nguyên giá trị cũ.", l.dong); return; } vao.forEach((g, i) => this.datBien(g, R[0][i], r.cot[i].kieu, o)); return; }
      if (o.ham) throw this.ss ? new Loi(444, "Select statements included within a function cannot return data to a client.", "Trong hàm, gán kết quả vào biến: SELECT @x = ...") : new Loi(1415, "Not allowed to return a result set from a function", "Trong hàm, dùng SELECT ... INTO biến."); if (!this.ss && this.dang.length) throw new Loi(1415, "Not allowed to return a result set from a trigger", "Trigger MySQL không in kết quả ra được.");
      this.dem.rc = R.length; this.bangRa(r.cot, R);
    }
  }
  Object.assign(root.MSQL, { May, Tra, ma6 });
})(typeof window !== "undefined" ? window : globalThis);
