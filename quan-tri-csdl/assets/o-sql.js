/* Ô soạn lệnh SQL chạy ngay trên trang, và phần chấm bài tự động. Cần chung.js và các tệp sql-*.js, du-lieu.js */
(function () {
  "use strict";
  const { $, $$ } = UI, { esc, kho, say, vong } = CNS, GOC = document.currentScript.src.replace(/[^/]*$/, "");
  const TEN = { ss: "SQL Server", my: "MySQL" };
  /* Hệ đang chọn dùng chung cho mọi ô trên trang */
  const He = { cur: kho.doc("he", "ss") === "my" ? "my" : "ss", nghe: [], dat(h) { this.cur = h; kho.ghi("he", h); this.nghe.forEach((f) => f(h)); } };
  let hua = null; const nap = () => (hua = hua || initSqlJs({ locateFile: (f) => GOC + f }).catch((e) => { hua = null; throw e; }));
  const tao = async (he, db) => { const S = await nap(), m = new MSQL.May(S, he); if (db) m.chay(db.includes(" ") ? db : DULIEU[db](he)); return m; };

  /* ---------- Tô màu ---------- */
  const TU = new Set("SELECT TOP PERCENT TIES DISTINCT FROM WHERE GROUP BY HAVING ORDER ASC DESC LIMIT OFFSET FETCH NEXT ROWS ONLY JOIN INNER LEFT RIGHT FULL OUTER CROSS ON USING UNION ALL EXCEPT INTERSECT AS AND OR NOT IN IS NULL LIKE BETWEEN EXISTS ANY SOME CASE WHEN THEN ELSE END INSERT INTO VALUES UPDATE SET DELETE CREATE ALTER DROP TABLE DATABASE SCHEMA VIEW PROCEDURE PROC FUNCTION TRIGGER INDEX UNIQUE PRIMARY KEY FOREIGN REFERENCES CONSTRAINT CHECK DEFAULT IDENTITY AUTO_INCREMENT USE GO DELIMITER BEGIN COMMIT ROLLBACK TRAN TRANSACTION START SAVE SAVEPOINT IF ELSEIF WHILE LOOP REPEAT UNTIL DO LEAVE ITERATE BREAK CONTINUE RETURN RETURNS DECLARE EXEC EXECUTE CALL PRINT TRY CATCH THROW RAISERROR SIGNAL SQLSTATE HANDLER EXIT FOR EACH ROW AFTER BEFORE INSTEAD OF NEW OLD WITH ENCRYPTION OPTION OUTPUT OUT INOUT GRANT DENY REVOKE TO LOGIN USER ROLE MEMBER ADD PASSWORD IDENTIFIED BACKUP RESTORE DISK REPLACE CASCADE COLUMN MODIFY RENAME TRUNCATE SHOW DESC DESCRIBE INT BIGINT SMALLINT TINYINT BIT DECIMAL NUMERIC FLOAT REAL DOUBLE MONEY CHAR VARCHAR NCHAR NVARCHAR TEXT DATE TIME DATETIME DATETIME2 DETERMINISTIC READS SQL DATA OVER PARTITION SEPARATOR INTERVAL".split(" "));
  const to = (s) => { let r = "", i = 0; const R = /(--[^\n]*|#[^\n]*|\/\*[^]*?(?:\*\/|$))|(N?'(?:[^'\\]|''|\\.)*'?)|(@{0,2}[\p{L}_][\p{L}\p{M}\w$]*)|(\d+(?:\.\d+)?)/giu; for (let m; (m = R.exec(s)); ) { r += esc(s.slice(i, m.index)); const c = m[1] ? "c" : m[2] ? "s" : m[3] ? (TU.has(m[3].toUpperCase()) ? "k" : m[3][0] === "@" ? "n" : "") : "n"; r += c ? `<span class="h-${c}">${esc(m[0])}</span>` : esc(m[0]); i = m.index + m[0].length; } return r + esc(s.slice(i)); };
  const tatTo = (goc) => $$("pre.lenh", goc || document).forEach((p) => { if (!p.dataset.to) { p.dataset.to = 1; p.innerHTML = to(p.textContent); } });

  /* ---------- Hiện kết quả ---------- */
  function bang(r, he) {
    const n = r.dong.length, so = r.cot.map((c) => ["int", "dec", "real", "bit"].includes(c.kieu.lop)), D = r.dong.slice(0, 200);
    return `<div class="scroll" tabindex="0"><table><thead><tr>${r.cot.map((c, i) => `<th${so[i] ? ' class="so"' : ""}>${esc(c.ten || "(No column name)")}</th>`).join("")}</tr></thead><tbody>${D.map((d) => `<tr>${d.map((v, i) => (v == null ? '<td class="rong">NULL</td>' : `<td${so[i] ? ' class="so"' : ""}>${esc(MSQL.H.hien(v, r.cot[i].kieu, he))}</td>`)).join("")}</tr>`).join("")}</tbody></table></div><p class="xong">${n} dòng${n > 200 ? ", hiện 200 dòng đầu" : ""}</p>`;
  }
  function hien(R, he, dich) {
    const h = R.map((r) => r.k === "bang" ? bang(r, he) : r.k === "loi" ? `<div class="loi"><code>${r.ma === "web" ? "" : he === "ss" ? `Msg ${r.ma}, Line ${(r.dong || 1) + (dich || 0)}${r.tt ? `, Procedure ${esc(r.tt)}` : ""}\n` : `Error Code: ${r.ma}${r.dong ? `, dòng ${r.dong + (dich || 0)}` : ""}\n`}${esc(r.chu)}</code>${r.goi ? `<p>${esc(r.goi)}</p>` : ""}</div>` : r.k === "nhac" ? `<div class="nhac">${esc(r.chu)}</div>` : r.k === "tin" ? `<p class="${r.nho ? "xong" : "in"}">${esc(r.chu)}</p>` : r.ok ? `<p class="xong">${he === "ss" ? "Commands completed successfully." : "Query OK"}</p>` : `<p class="xong">${he === "ss" ? `(${r.so} ${r.so === 1 ? "row" : "rows"} affected)` : `Query OK, ${r.so} ${r.so === 1 ? "row" : "rows"} affected${r.khop != null && r.khop !== r.so ? `, ${r.khop} matched` : ""}`}</p>`);
    const g = []; for (const x of h) if (!(g.length && g[g.length - 1] === x && x.includes("successfully"))) g.push(x); return g.join("") || '<p class="xong">Không có lệnh nào để chạy.</p>';
  }

  /* ---------- Ô soạn lệnh ----------
     o: {s: chuỗi hoặc {ss, my}, db: tên CSDL mẫu, he: cố định một hệ, nut: [], luu: khóa nháp, sau(R, may), cao} */
  function o(el, c) {
    const lay = (h) => (typeof c.s === "string" ? c.s : (c.s && c.s[h]) || ""); let he = c.he || He.cur, may = null, ban = false; const nhap = { ss: null, my: null };
    if (c.luu) ["ss", "my"].forEach((h) => (nhap[h] = kho.doc("sql-" + c.luu + "-" + h, null)));
    el.classList.add("sql");
    el.innerHTML = `<div class="sql-t">${c.he ? `<span class="note">${TEN[he]}</span>` : `<div class="he" role="group" aria-label="Hệ quản trị">${["ss", "my"].map((h) => `<button type="button" data-h="${h}">${TEN[h]}</button>`).join("")}</div>`}<button class="btn main" type="button" data-b="chay">Chạy</button><button class="btn" type="button" data-b="lai">Làm lại dữ liệu</button><button class="btn" type="button" data-b="mau">Lệnh ban đầu</button><span class="note"></span></div><div class="soan"><div class="lop"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Ô soạn lệnh SQL"></textarea></div></div><div class="kq" aria-live="polite"></div>`;
    const ta = $("textarea", el), pre = $("pre", el), kq = $(".kq", el), nut = (b) => $(`[data-b=${b}]`, el), ghi = $(".sql-t .note:last-child", el);
    const ve = () => { pre.innerHTML = to(ta.value) + "\n"; }, dat = (s) => { ta.value = s; ve(); };
    const nhan = () => $$(".he button", el).forEach((b) => b.setAttribute("aria-pressed", b.dataset.h === he));
    ta.addEventListener("input", () => { ve(); nhap[he] = ta.value; if (c.luu) kho.ghi("sql-" + c.luu + "-" + he, ta.value); });
    ta.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); chay(); } else if (e.key === "Tab" && !e.shiftKey && !e.altKey && !e.ctrlKey && ta.dataset.tab !== "thoat") { e.preventDefault(); const a = ta.selectionStart; ta.setRangeText("  ", a, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input")); } else if (e.key === "Escape") { ta.dataset.tab = "thoat"; setTimeout(() => delete ta.dataset.tab, 2000); } });
    const lai = async () => { if (may) may.dongVe(); may = null; may = await tao(he, typeof c.db === "function" ? c.db(he) : c.db); if (c.moi) c.moi(may); return may; };
    async function chay() {
      if (ban) return; ban = true; nut("chay").disabled = true; const a = ta.selectionStart, b = ta.selectionEnd, doan = b > a, s = doan ? ta.value.slice(a, b) : ta.value;
      try { if (!window.MSQL || !hua) ghi.textContent = "Đang tải máy SQL..."; if (!may) await lai(); ghi.textContent = doan ? "Chỉ chạy phần đang bôi đen" : ""; await new Promise((r) => setTimeout(r)); const R = may.chay(s); kq.innerHTML = hien(R, he, doan ? ta.value.slice(0, a).split("\n").length - 1 : 0); if (c.sau) c.sau(R, may, s, kq); }
      catch (e) { console.error(e); kq.innerHTML = '<div class="loi"><p>Chưa tải được máy SQL. Kiểm tra mạng rồi bấm Chạy lại.</p></div>'; ghi.textContent = ""; }
      ban = false; nut("chay").disabled = false;
    }
    nut("chay").onclick = chay; nut("lai").onclick = async () => { try { await lai(); kq.innerHTML = '<p class="xong">Dữ liệu đã trở về ban đầu.</p>'; } catch (e) { kq.innerHTML = '<div class="loi"><p>Chưa tải được máy SQL. Kiểm tra mạng rồi thử lại.</p></div>'; } }; nut("mau").onclick = () => { nhap[he] = null; if (c.luu) kho.ghi("sql-" + c.luu + "-" + he, null); dat(lay(he)); kq.innerHTML = ""; }; if (c.giau) c.giau.forEach((b) => (nut(b).hidden = true));
    const doi = (h) => { if (h === he) return; he = h; if (may) may.dongVe(); may = null; dat(nhap[he] ?? lay(he)); kq.innerHTML = ""; nhan(); if (c.doi) c.doi(h); }; if (!c.he) { He.nghe.push(doi); $$(".he button", el).forEach((b) => (b.onclick = () => He.dat(b.dataset.h))); }
    nhan(); dat(nhap[he] ?? lay(he));
    return { chay, lai, dat: (s) => { nhap[he] = s; dat(s); if (c.luu) kho.ghi("sql-" + c.luu + "-" + he, s); }, get gt() { return ta.value; }, get he() { return he; }, get may() { return may; }, async san() { if (!may) await lai(); return may; }, kq, el, huy() { He.nghe = He.nghe.filter((f) => f !== doi); if (may) may.dongVe(); may = null; } };
  }

  /* ---------- Chấm ----------
     bài: {id, de, loi: {ss, my} | chuỗi, sap: có xét thứ tự, thu: lệnh kiểm tra chạy sau bài làm, vai: [[tài khoản, lệnh thử bằng tài khoản đó]], db, can: [[regex, lời nhắc]]} */
  const cua = (x, he) => (x == null ? "" : typeof x === "string" ? x : x[he]);
  const chuan = (v, k) => (v == null ? null : ["dec", "real", "int", "bit"].includes(k.lop) && typeof v === "number" ? +v.toFixed(2) : typeof v === "string" ? v.replace(/ +$/, "").replace(/ 00:00:00$/, "") : v);
  const dongs = (b) => b.dong.map((d) => JSON.stringify(d.map((v, i) => chuan(v, b.cot[i].kieu))));
  const doc = (j) => JSON.parse(j).map((v) => (v == null ? "NULL" : v)).join(" | ");
  function soBang(a, b, sap) {
    if (!a) return "Chưa có bảng kết quả nào. Câu lệnh cần trả về một bảng bằng SELECT.";
    if (a.cot.length !== b.cot.length) return `Kết quả có ${a.cot.length} cột, đề yêu cầu ${b.cot.length} cột${b.cot.every((c) => c.ten) ? ` (${b.cot.map((c) => c.ten).join(", ")})` : ""}.`;
    const x = dongs(a), y = dongs(b), X = x.slice().sort(), Y = y.slice().sort();
    if (X.join("\n") !== Y.join("\n")) { const c = Y.slice(), thua = X.filter((r) => { const i = c.indexOf(r); if (i >= 0) { c.splice(i, 1); return false; } return true; }); if (x.length !== y.length) return `Kết quả có ${x.length} dòng, cần ${y.length} dòng.${thua.length ? ` Dòng thừa hoặc sai: ${esc(doc(thua[0]))}.` : ""}${!thua.length && c.length ? ` Thiếu dòng: ${esc(doc(c[0]))}.` : ""}`; return `Đủ số dòng nhưng giá trị chưa đúng. Ví dụ dòng của bạn: ${esc(doc(thua[0]))}. Kiểm tra thứ tự các cột và phép tính.`; }
    if (sap && x.join("\n") !== y.join("\n")) return "Đủ dữ liệu nhưng chưa đúng thứ tự sắp xếp."; return "";
  }
  async function cham(b, s, he) {
    if (!s.replace(/--[^\n]*|\/\*[^]*?\*\//g, "").trim()) return { ok: false, loi: "Chưa có câu lệnh nào." };
    for (const [r, l, co] of b.can || []) if (r.test(s) === (co === false)) return { ok: false, loi: l };
    const DB = b.db || "QLSV", bo = DB === "QLSV" ? [1, 2] : [1], thu = cua(b.thu, he), he2 = he === "ss" ? "\nGO\n" : "\n";
    for (const k of bo) {
      const S = await nap(), a = new MSQL.May(S, he), z = new MSQL.May(S, he);
      try {
        const nen = (DB.includes(" ") ? DB : DULIEU[DB](he, k)) + cua(b.nen, he); a.chay(nen); z.chay(nen); const Ra = a.chay(s), Rz = z.chay(cua(b.loi, he)); const l = Ra.find((r) => r.k === "loi");
        if (l && !b.choloi) return { ok: false, loi: k === 2 ? `Câu lệnh chạy được trên dữ liệu đang thấy nhưng báo lỗi trên bộ dữ liệu khác: ${esc(l.chu)}` : `Câu lệnh còn lỗi: ${esc(l.chu)}${l.goi ? " " + esc(l.goi) : ""}` };
        let kt = "";
        if (thu || b.vai) { if (a.tran) return { ok: false, loi: "Giao dịch còn đang mở, chưa COMMIT hoặc ROLLBACK." }; const db0 = z.cur; a.cur = db0; const tung = (m, t) => (he === "ss" ? m.chay(he2 + t) : t.split(/;[ \t]*(?:\n|$)/).filter((x) => x.trim()).flatMap((x) => m.chay(x + ";"))), thuTung = (m) => [...(thu ? tung(m, thu) : []), ...(b.vai || []).flatMap(([t, q]) => { try { m.dangNhap(t); m.cur = db0; } catch (e) { return [{ k: "loi", ma: e.ma, chu: e.message, goi: `Chưa đăng nhập được bằng tài khoản ${t}.` }]; } return tung(m, cua(q, he)); })], Ta = thuTung(a), Tz = thuTung(z), L = (T) => T.filter((r) => r.k === "bang" || r.k === "loi" || (b.tin && r.k === "tin" && r.in)); const p = L(Ta), q = L(Tz); for (let i = 0; i < q.length && !kt; i++) { if (!p[i]) kt = "Kiểm tra sau khi chạy: thiếu kết quả."; else if (q[i].k === "loi") { if (p[i].k !== "loi") kt = b.nhac && b.nhac[i] ? b.nhac[i] : `Khi thử, đáng lẽ hệ phải báo lỗi (${esc(q[i].chu.slice(0, 110))}) nhưng bài của bạn để lọt.`; } else if (p[i].k === "loi") kt = `Khi thử thì báo lỗi: ${esc(p[i].chu)}${p[i].goi ? " " + esc(p[i].goi) : ""}`; else if (q[i].k === "bang") { const e = soBang(p[i], q[i], b.sap); if (e) kt = (b.nhac && b.nhac[i]) || "Kiểm tra dữ liệu sau khi chạy chưa khớp. " + e; } else if (p[i].chu !== q[i].chu) kt = "Nội dung in ra chưa đúng."; } if (!kt && p.length > q.length) kt = "Khi thử có thêm kết quả ngoài yêu cầu."; }
        else { const c = (R) => R.filter((r) => r.k === "bang"), p = c(Ra), q = c(Rz); kt = soBang(p[p.length - 1], q[q.length - 1], b.sap); if (kt && k === 2) kt = "Đúng trên dữ liệu đang thấy, nhưng sai trên bộ dữ liệu khác. Có thể bạn đã ghi cứng giá trị hoặc bỏ sót trường hợp NULL. " + kt; }
        if (kt) return { ok: false, loi: kt };
      } finally { a.dongVe(); z.dongVe(); }
    }
    return { ok: true };
  }
  /* Một bài trong lượt chơi */
  const baiVong = (b) => ({ ve(k, xong) {
    k.innerHTML = `<p class="card-q">${b.de}</p><div class="o"></div><div class="row"><button class="btn main" type="button">Chấm bài</button><button class="btn" type="button">Bỏ qua, xem lời giải</button></div><div class="say" hidden aria-live="polite"></div>`;
    const O = o($(".o", k), { s: b.dau || "", db: b.nen ? (h) => DULIEU[b.db || "QLSV"](h) + cua(b.nen, h) : b.db || "QLSV", giau: ["mau"] }), [c, x] = $$(":scope > .row .btn", k), s = $(":scope > .say", k); let sai = 0; const cua2 = $(".o [data-b=chay]", k); cua2.classList.remove("main"); cua2.textContent = "Chạy thử";
    const het = (d, t) => { c.parentElement.remove(); s.hidden = true; O.huy(); xong(d, `${t}<pre class="lenh">${to(cua(b.loi, O.he))}</pre>${b.why ? `<p>${b.why}</p>` : ""}`, b.id); };
    c.onclick = async () => { c.disabled = true; c.textContent = "Đang chấm"; let r; try { r = await cham(b, O.gt, O.he); } catch (e) { console.error(e); r = { ok: false, loi: "Chưa tải được máy SQL. Kiểm tra mạng rồi chấm lại.", mang: true }; } c.disabled = false; c.textContent = "Chấm bài"; if (r.ok) return het(sai ? Math.max(0.4, 1 - sai * 0.15) : 1, `<p>Đúng trên cả ${b.db && b.db !== "QLSV" ? "dữ liệu mẫu" : "hai bộ dữ liệu"}${sai ? `, sau ${sai} lần chấm chưa đạt` : ""}. Một cách viết:</p>`); if (!r.mang) sai++; s.hidden = false; say(s, r.loi, "no"); };
    x.onclick = () => het(0, "<p>Lời giải tham khảo:</p>");
  } });
  /* Trò viết lệnh: mỗi lượt n bài lấy từ các nhóm, ít trùng với lần trước */
  function viet(el, act, intro, nhom) { return vong(el, act, `${intro} Mỗi bài được chấm bằng cách chạy câu lệnh trên hai bộ dữ liệu khác nhau. Chấm chưa đạt thì sửa rồi chấm lại, mỗi lần trừ 15% điểm của bài đó.`, () => nhom.flatMap(([L, n], i) => UI.draw(act + i, L, n)).map(baiVong)); }
  /* Bài luyện không tính điểm: danh sách chọn */
  function luyen(el, L) {
    el.innerHTML = `<label class="f">Chọn bài<select>${L.map((b, i) => `<option value="${i}">${esc(b.ten || "Bài " + (i + 1))}</option>`).join("")}</select></label><div class="b"></div>`; const s = $("select", el), k = $(".b", el); let O = null;
    const ve = () => { const b = L[+s.value]; if (O) O.huy(); k.innerHTML = `<p class="de">${b.de}</p><div class="o"></div><div class="row"><button class="btn" type="button">Chấm thử</button><button class="btn" type="button">Xem lời giải</button></div><div class="say" hidden aria-live="polite"></div>`; O = o($(".o", k), { s: b.dau || "", db: b.nen ? (h) => DULIEU[b.db || "QLSV"](h) + cua(b.nen, h) : b.db || "QLSV", giau: ["mau"], luu: b.id }); const [c, x] = $$(":scope > .row .btn", k), t = $(":scope > .say", k); c.onclick = async () => { c.disabled = true; let r; try { r = await cham(b, O.gt, O.he); } catch (e) { r = { ok: false, loi: "Chưa tải được máy SQL." }; } c.disabled = false; t.hidden = false; say(t, r.ok ? "Đúng." : r.loi, r.ok ? "ok" : "no"); }; x.onclick = () => { t.hidden = false; say(t, `<p>Lời giải tham khảo:</p><pre class="lenh">${to(cua(b.loi, O.he))}</pre>${b.why ? `<p>${b.why}</p>` : ""}`); }; }; s.onchange = ve; ve();
  }
  /* Khối <div data-sql data-db="QLSV"><script type="text/plain" data-he="ss">...</script>...</div> trong trang */
  const tuTrang = () => { tatTo(); $$("[data-sql]").forEach((el) => { const S = $$("script[type='text/plain']", el), g = (h) => { const x = S.find((y) => y.dataset.he === h) || S.find((y) => !y.dataset.he); return x ? x.textContent.replace(/^\n/, "").trimEnd() : ""; }; const c = { s: { ss: g("ss"), my: g("my") }, db: el.dataset.db || null, he: el.dataset.coDinh || null }; el.sql = o(el, c); }); };
  window.SQLO = { o, He, nap, tao, cham, viet, luyen, hien, to, tatTo, tuTrang, TEN, cua, baiVong };
})();
