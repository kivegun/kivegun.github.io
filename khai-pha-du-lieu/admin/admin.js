/* Trang quản trị: đăng nhập bằng Firebase Authentication, đọc bộ sưu tập plays.
   Họ tên do sinh viên nhập nên mọi nội dung đều đưa vào trang bằng textContent. */
(function () {
  "use strict";
  const cfg = window.KPDL_CONFIG || {}, BANK = window.KPDL || {};
  const FS = cfg.firestore || "https://firestore.googleapis.com", AU = cfg.auth || "https://identitytoolkit.googleapis.com", TK = cfg.token || "https://securetoken.googleapis.com";
  const DB = `projects/${cfg.projectId}/databases/(default)/documents`, KEY = "kpdl-admin";
  const $ = (s) => document.querySelector(s);
  const vn = (x, d) => Number(x).toLocaleString("vi-VN", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }).replace("-", "−");
  const when = (d) => d.toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" });
  const dur = (s) => (!s ? "–" : s < 60 ? `${s} giây` : `${Math.floor(s / 60)} phút ${s % 60} giây`);
  function el(tag, props, ...kids) {
    const e = document.createElement(tag);
    Object.entries(props || {}).forEach(([k, v]) => (k === "class" ? (e.className = v) : k.startsWith("on") ? (e[k] = v) : e.setAttribute(k, v)));
    kids.flat().forEach((k) => k != null && e.append(k));
    return e;
  }

  /* ---------- Đăng nhập ---------- */
  let ses = null;
  try { ses = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) {}
  const keep = () => { try { ses ? sessionStorage.setItem(KEY, JSON.stringify(ses)) : sessionStorage.removeItem(KEY); } catch (e) {} };
  async function post(url, body, headers) {
    const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error((j.error && j.error.message) || (Array.isArray(j) && j[0] && j[0].error && j[0].error.message) || "Lỗi " + r.status); e.status = r.status; throw e; }
    return j;
  }
  async function token() {
    if (ses.exp - Date.now() < 60000) {
      const r = await fetch(`${TK}/v1/token?key=${cfg.apiKey}`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(ses.refresh)}` });
      if (!r.ok) { signOut("Phiên đăng nhập đã hết hạn."); throw new Error("Phiên đăng nhập đã hết hạn."); }
      const j = await r.json(); ses.id = j.id_token; ses.refresh = j.refresh_token; ses.exp = Date.now() + j.expires_in * 1000; keep();
    }
    return ses.id;
  }
  function explain(m) {
    if (/INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND|INVALID_EMAIL|MISSING_PASSWORD|MISSING_EMAIL/.test(m)) return "Email hoặc mật khẩu không đúng.";
    if (/TOO_MANY/.test(m)) return "Đăng nhập sai quá nhiều lần. Hãy đợi vài phút rồi thử lại.";
    if (/Failed to fetch|NetworkError/.test(m)) return "Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.";
    if (/CONFIGURATION_NOT_FOUND|OPERATION_NOT_ALLOWED|PASSWORD_LOGIN_DISABLED/.test(m)) return "Chưa bật đăng nhập bằng Email/Password trong Firebase Authentication.";
    return m;
  }
  function signOut(msg) { ses = null; keep(); plays = new Map(); $("#app").hidden = true; $("#login").hidden = false; $("#out").hidden = true; $("#me").textContent = ""; $("#lerr").textContent = msg || ""; }
  $("#out").onclick = () => signOut();
  $("#login form").onsubmit = async (e) => {
    e.preventDefault(); $("#lerr").textContent = "Đang đăng nhập…";
    try {
      const j = await post(`${AU}/v1/accounts:signInWithPassword?key=${cfg.apiKey}`, { email: $("#email").value.trim(), password: $("#pass").value, returnSecureToken: true });
      ses = { id: j.idToken, refresh: j.refreshToken, exp: Date.now() + j.expiresIn * 1000, email: j.email }; keep(); $("#pass").value = ""; $("#lerr").textContent = ""; open();
    } catch (err) { $("#lerr").textContent = explain(err.message); }
  };
  $("#forgot").onclick = async () => {
    const m = $("#email").value.trim();
    if (!m) { $("#lerr").textContent = "Nhập email trước, rồi bấm Quên mật khẩu."; return; }
    try { await post(`${AU}/v1/accounts:sendOobCode?key=${cfg.apiKey}`, { requestType: "PASSWORD_RESET", email: m }); $("#lerr").textContent = "Nếu email này có tài khoản, thư đặt lại mật khẩu đã được gửi. Hãy xem cả hộp thư rác."; }
    catch (err) { $("#lerr").textContent = explain(err.message); }
  };

  /* ---------- Dữ liệu ---------- */
  let plays = new Map(), loaded = null, tab = "sv", sort = { k: "last", up: false };
  const val = (f, k, d) => { const v = f[k]; return v == null ? d : v.stringValue != null ? v.stringValue : v.integerValue != null ? +v.integerValue : v.doubleValue != null ? v.doubleValue : v.timestampValue != null ? new Date(v.timestampValue) : v.arrayValue ? (v.arrayValue.values || []).map((x) => x.stringValue) : d; };
  function parse(doc) {
    const f = doc.fields;
    return { id: doc.name.split("/").pop(), name: val(f, "name", ""), sid: val(f, "sid", ""), ch: val(f, "ch", 0), act: val(f, "act", ""), score: val(f, "score", 0), ok: val(f, "ok", 0), total: val(f, "total", 0),
      secs: val(f, "secs", 0), miss: val(f, "miss", []), played: val(f, "played"), at: val(f, "at"), raw: f.at.timestampValue, ref: doc.name };
  }
  /* Chỉ hỏi máy chủ phần chưa có, vì gói miễn phí tính theo số tài liệu đọc */
  async function query(from, after) {
    const PAGE = cfg.page || 1000; let cur = null, n = 0;
    for (;;) {
      const fl = after ? { op: "GREATER_THAN", v: after } : from ? { op: "GREATER_THAN_OR_EQUAL", v: from } : null;
      const q = { from: [{ collectionId: "plays" }], orderBy: [{ field: { fieldPath: "at" }, direction: "DESCENDING" }, { field: { fieldPath: "__name__" }, direction: "DESCENDING" }], limit: PAGE };
      if (fl) q.where = { fieldFilter: { field: { fieldPath: "at" }, op: fl.op, value: { timestampValue: fl.v } } };
      if (cur) q.startAt = { values: [{ timestampValue: cur.raw }, { referenceValue: cur.ref }], before: false };
      const rows = (await post(`${FS}/v1/${DB}:runQuery`, { structuredQuery: q }, { authorization: "Bearer " + (await token()) })).filter((r) => r.document).map((r) => parse(r.document));
      rows.forEach((r) => plays.set(r.id, r)); n += rows.length;
      if (rows.length < PAGE) return n;
      cur = rows[rows.length - 1]; $("#state").textContent = `Đang tải, đã nhận ${vn(n)} lượt chơi…`;
    }
  }
  const since = () => { const d = +$("#range").value; if (!d) return null; const t = new Date(); t.setHours(0, 0, 0, 0); t.setDate(t.getDate() - d + 1); return t; };
  async function refresh(full) {
    const s = since(), st = $("#state"); st.textContent = "Đang tải…"; $("#reload").disabled = true;
    try {
      const covered = loaded && (loaded.from === null || (s && loaded.from <= +s));
      let n;
      if (full || !covered) { plays = new Map(); n = await query(s && s.toISOString()); loaded = { from: s && +s }; }
      else { const last = [...plays.values()].reduce((m, p) => (p.raw > m ? p.raw : m), ""); n = await query(s && s.toISOString(), last || null); }
      st.textContent = `Cập nhật lúc ${new Date().toLocaleTimeString("vi-VN")}` + (covered && !full ? `, có thêm ${vn(n)} lượt chơi mới.` : ".");
      paint();
    } catch (err) {
      st.textContent = err.status === 403 ? "Tài khoản này không có quyền xem kết quả. Kiểm tra email trong thẻ Rules của Firestore." : err.status === 429 ? "Đã hết lượt đọc miễn phí trong ngày. Thử lại vào ngày mai." : explain(err.message);
    }
    $("#reload").disabled = false;
  }
  async function remove(list) {
    for (const p of list) {
      const r = await fetch(`${FS}/v1/${p.ref}`, { method: "DELETE", headers: { authorization: "Bearer " + (await token()) } });
      if (!r.ok) { $("#state").textContent = "Không xóa được, hãy thử lại."; return; }
      plays.delete(p.id);
    }
    $("#state").textContent = `Đã xóa ${list.length} lượt chơi.`; paint();
  }

  /* ---------- Hiển thị ---------- */
  const acts = (ch) => (BANK[ch] ? BANK[ch].acts : []);
  const actName = (ch, id) => (acts(ch).find((a) => a.id === id) || { n: id }).n;
  const short = (n) => n.replace(/^(Trò chơi \d+|Bài tập( \d+)?).*/, "$1").replace(/ cuối chương| cuối mục/, "");
  const norm = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase();
  function filtered() {
    const s = since(), c = +$("#ch").value, q = norm($("#find").value.trim());
    return [...plays.values()].filter((p) => (!s || p.at >= s) && p.ch === c && (!q || norm(p.name + " " + p.sid).includes(q)));
  }
  function students(list) {
    const m = new Map();
    list.slice().sort((a, b) => a.at - b.at).forEach((p) => {
      const s = m.get(p.sid) || m.set(p.sid, { sid: p.sid, names: new Map(), plays: [], best: {}, n: {}, secs: 0 }).get(p.sid);
      s.name = p.name; s.names.set(norm(p.name), p.name); s.plays.push(p); s.last = p.at; s.secs += p.secs;
      s.best[p.act] = Math.max(s.best[p.act] == null ? 0 : s.best[p.act], p.score); s.n[p.act] = (s.n[p.act] || 0) + 1;
    });
    const A = acts(+$("#ch").value);
    return [...m.values()].map((s) => ({ ...s, cnt: s.plays.length, done: A.filter((a) => s.n[a.id]).length, avg: A.reduce((t, a) => t + (s.best[a.id] || 0), 0) / (A.length || 1) }));
  }
  const last = (n) => n.split(" ").pop() + " " + n;
  function table(cols, rows) {
    const get = (c, r) => (c.s ? c.s(r) : ""), c = cols.find((x) => x.k === sort.k);
    if (c) rows.sort((a, b) => { const x = get(c, a), y = get(c, b), t = typeof x === "string" ? x.localeCompare(y, "vi") : x - y; return sort.up ? t : -t; });
    return el("table", {}, el("thead", {}, el("tr", {}, cols.map((h) => el("th", { class: h.num ? "n" : "", ...(h.t ? { title: h.t } : {}), "aria-sort": h.k && h.k === sort.k ? (sort.up ? "ascending" : "descending") : "none" },
      h.k ? el("button", { type: "button", onclick: () => { sort = { k: h.k, up: sort.k === h.k ? !sort.up : !h.num && h.k !== "last" }; paint(); } }, h.h + (h.k === sort.k ? (sort.up ? " ↑" : " ↓") : "")) : h.h)))),
      el("tbody", {}, rows.map((r) => el("tr", {}, cols.map((h) => el("td", { class: h.num ? "n" : "" }, h.v(r)))))));
  }
  function askDelete(btn, label, fn) {
    if (btn.dataset.sure) return fn();
    btn.dataset.sure = 1; btn.textContent = label; setTimeout(() => { delete btn.dataset.sure; btn.textContent = "Xóa"; }, 4000);
  }
  function detail(s) {
    const b = $("#dbody"); b.replaceChildren(el("h2", {}, `${s.name}, ${s.sid}`),
      s.names.size > 1 ? el("p", { class: "warn" }, `Mã SV này đã dùng ${s.names.size} họ tên: ${[...s.names.values()].join("; ")}.`) : "",
      el("div", { class: "scroll" }, el("table", {}, el("tr", {}, ["Thời điểm", "Hoạt động", "Điểm", "Đúng", "Thời gian làm"].map((h) => el("th", {}, h))),
        s.plays.slice().reverse().map((p) => el("tr", {}, [when(p.played || p.at), actName(p.ch, p.act), vn(p.score, 1), p.total ? `${p.ok}/${p.total}` : "–", dur(p.secs)].map((v) => el("td", {}, v)))))));
    $("#dlg").showModal();
  }
  $("#dclose").onclick = () => $("#dlg").close();
  $("#dlg").onclick = (e) => { if (e.target === $("#dlg")) $("#dlg").close(); };
  function paint() {
    const list = filtered(), S = students(list), A = acts(+$("#ch").value), v = $("#view");
    const played = S.length ? S.reduce((t, s) => t + s.avg, 0) / S.length : 0;
    $("#sum").replaceChildren(...[[vn(S.length), "sinh viên đã chơi"], [vn(list.length), "lượt chơi"], [vn(S.length ? list.length / S.length : 0, 1), "lượt mỗi sinh viên"], [vn(played, 1), "điểm trung bình lớp"]].map(([b, t]) => el("div", {}, el("b", {}, b), el("span", {}, t))));
    if (!list.length) return v.replaceChildren(el("p", {}, plays.size ? "Không có kết quả nào khớp bộ lọc." : "Chưa có lượt chơi nào trong khoảng thời gian này."));
    if (tab === "sv") v.replaceChildren(table([
      { h: "Mã SV", k: "sid", s: (r) => r.sid, v: (r) => r.sid },
      { h: "Họ tên", k: "name", s: (r) => last(r.name), v: (r) => [el("button", { class: "link", type: "button", onclick: () => detail(r) }, r.name), r.names.size > 1 ? el("span", { class: "warn" }, `dùng ${r.names.size} họ tên`) : null].filter(Boolean).reduce((f, x) => (f.append(x), f), document.createDocumentFragment()) },
      { h: "Số lượt", k: "cnt", num: 1, s: (r) => r.cnt, v: (r) => vn(r.cnt) },
      { h: "Đã làm", k: "done", num: 1, s: (r) => r.done, v: (r) => `${r.done}/${A.length}` },
      { h: "Trung bình", k: "avg", num: 1, t: "Trung bình điểm cao nhất của các hoạt động, chưa chơi tính 0", s: (r) => r.avg, v: (r) => vn(r.avg, 1) },
      ...A.map((a) => ({ h: short(a.n), t: a.n, k: "a-" + a.id, num: 1, s: (r) => (r.n[a.id] ? r.best[a.id] : -1), v: (r) => (r.n[a.id] ? el("span", {}, vn(r.best[a.id], 1), el("span", { class: "cnt" }, ` (${r.n[a.id]})`)) : "–") })),
      { h: "Chơi gần nhất", k: "last", s: (r) => +r.last, v: (r) => when(r.last) },
      { h: "", v: (r) => el("button", { class: "link del", type: "button", onclick: (e) => askDelete(e.currentTarget, `Xóa ${r.cnt} lượt?`, () => remove(r.plays)) }, "Xóa") },
    ], S));
    else if (tab === "log") v.replaceChildren(table([
      { h: "Thời điểm chơi", k: "last", s: (r) => +(r.played || r.at), v: (r) => when(r.played || r.at) },
      { h: "Mã SV", k: "sid", s: (r) => r.sid, v: (r) => r.sid }, { h: "Họ tên", k: "name", s: (r) => last(r.name), v: (r) => r.name },
      { h: "Hoạt động", k: "act", s: (r) => actName(r.ch, r.act), v: (r) => actName(r.ch, r.act) },
      { h: "Điểm", k: "score", num: 1, s: (r) => r.score, v: (r) => vn(r.score, 1) }, { h: "Đúng", num: 1, v: (r) => (r.total ? `${r.ok}/${r.total}` : "–") },
      { h: "Thời gian làm", k: "secs", num: 1, s: (r) => r.secs, v: (r) => dur(r.secs) },
      { h: "", v: (r) => el("button", { class: "link del", type: "button", onclick: (e) => askDelete(e.currentTarget, "Chắc chắn xóa?", () => remove([r])) }, "Xóa") },
    ], list.slice(0)));
    else {
      const c = +$("#ch").value, B = BANK[c] || {}, text = {};
      Object.values(B).forEach((x) => Array.isArray(x) && x.forEach((q) => q && q.id && q.q && (text[q.id] = q.q)));
      Object.assign(text, B.sinh || {}, { "loai-core": "Trò chơi 4: nhận ra điểm lõi", "loai-border": "Trò chơi 4: nhận ra điểm biên", "loai-noise": "Trò chơi 4: nhận ra nhiễu" });
      const m = {}; list.forEach((p) => p.miss.forEach((id) => { const r = m[id] || (m[id] = { id, act: p.act, n: 0, who: new Set() }); r.n++; r.who.add(p.sid); }));
      const rows = Object.values(m).sort((a, b) => b.n - a.n).slice(0, 50);
      if (!rows.length) return v.replaceChildren(el("p", {}, "Chưa có câu nào bị trả lời sai."));
      const keepSort = sort; sort = { k: "wrong", up: false };
      v.replaceChildren(table([{ h: "Câu hỏi", v: (r) => text[r.id] || r.id }, { h: "Hoạt động", v: (r) => actName(c, r.act) }, { h: "Lượt sai", num: 1, v: (r) => vn(r.n) }, { h: "Số sinh viên sai", num: 1, v: (r) => vn(r.who.size) }], rows));
      sort = keepSort;
    }
  }
  $("#xls").onclick = () => {
    const list = filtered(), A = acts(+$("#ch").value), r1 = (v) => Math.round(v * 10) / 10; let rows;
    if (tab === "log") rows = [["Thời điểm chơi", "Mã SV", "Họ tên", "Hoạt động", "Điểm", "Số câu đúng", "Tổng số câu", "Thời gian làm (giây)"], ...list.sort((a, b) => a.at - b.at).map((p) => [when(p.played || p.at), p.sid, p.name, actName(p.ch, p.act), r1(p.score), p.ok, p.total, p.secs])];
    else rows = [["Mã SV", "Họ tên", "Số lượt chơi", "Số hoạt động đã làm", "Trung bình", ...A.flatMap((a) => [a.n, "Số lượt: " + short(a.n)]), "Chơi gần nhất"], ...students(list).sort((a, b) => last(a.name).localeCompare(last(b.name), "vi")).map((s) => [s.sid, s.name, s.cnt, s.done, r1(s.avg), ...A.flatMap((a) => [s.n[a.id] ? r1(s.best[a.id]) : "", s.n[a.id] || 0]), when(s.last)])];
    const url = URL.createObjectURL(window.toXlsx(rows, tab === "log" ? "Từng lượt chơi" : "Theo sinh viên"));
    el("a", { href: url, download: `ket-qua-chuong-${$("#ch").value}-${new Date().toLocaleDateString("sv")}.xlsx` }).click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
  };
  $("#range").onchange = () => refresh(false); $("#reload").onclick = () => refresh(false);
  $("#ch").onchange = paint; $("#find").oninput = paint;
  document.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { tab = b.dataset.tab; sort = { k: "last", up: false }; document.querySelectorAll("[data-tab]").forEach((x) => x.setAttribute("aria-selected", x === b)); paint(); }));

  Object.keys(BANK).sort((a, b) => b - a).forEach((c) => $("#ch").append(el("option", { value: c }, BANK[c].title)));
  function open() { $("#login").hidden = true; $("#app").hidden = false; $("#out").hidden = false; $("#me").textContent = ses.email; loaded = null; refresh(true); }
  if (!cfg.projectId || !cfg.apiKey) { signOut("Trang này chưa được nối với Firebase nên chưa đăng nhập được."); $("#login .btn").disabled = true; }
  else if (ses) open(); else signOut();
})();
