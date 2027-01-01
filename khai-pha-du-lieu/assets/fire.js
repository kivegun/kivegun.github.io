/* Gọi Firebase bằng REST: đăng nhập, đọc, ghi Firestore, giờ máy chủ.
   Dùng cho trang kiểm tra và trang quản lý kiểm tra. */
/* Mỗi môn một cấu hình, đặt trong window.KT trước khi nạp tệp này; không đặt thì là Khai phá dữ liệu.
   mon: mã môn ghi trong lớp và đợt thi; pre: tiền tố mã SV trên máy chủ, để tài khoản các môn tách hẳn nhau;
   ses: tên phiên; bank: tiền tố bộ đề; tuTao: tài khoản tạo khi SV đăng nhập lần đầu; luu, xem: giãn cách tự lưu và hỏi máy chủ (ms). */
window.KT = { mon: "", pre: "", ses: "kpdl", bank: "", tuTao: false, luu: 20000, xem: 40000, ...window.KT };
KT.hien = (id) => (KT.pre && id.startsWith(KT.pre) ? id.slice(KT.pre.length) : id);
KT.cua = (L) => L.filter((x) => (x.mon || "") === KT.mon);
(function () {
  "use strict";
  const cfg = window.KPDL_CONFIG || {};
  const FS = cfg.firestore || "https://firestore.googleapis.com", AU = cfg.auth || "https://identitytoolkit.googleapis.com", TK = cfg.token || "https://securetoken.googleapis.com";
  const DB = `projects/${cfg.projectId}/databases/(default)/documents`, DOMAIN = "sv.kpdl-f2330.firebaseapp.com";

  /* ---------- Kiểu dữ liệu của Firestore ---------- */
  const NOW = { now: true };
  const enc = (v) => v === null ? { nullValue: null } : typeof v === "string" ? { stringValue: v } : typeof v === "boolean" ? { booleanValue: v }
    : v instanceof Date ? { timestampValue: v.toISOString() } : Number.isInteger(v) ? { integerValue: String(v) } : typeof v === "number" ? { doubleValue: v }
    : Array.isArray(v) ? { arrayValue: { values: v.map(enc) } } : { mapValue: { fields: fields(v) } };
  const fields = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, enc(v)]));
  const dec = (v) => "stringValue" in v ? v.stringValue : "integerValue" in v ? +v.integerValue : "doubleValue" in v ? v.doubleValue : "booleanValue" in v ? v.booleanValue
    : "timestampValue" in v ? new Date(v.timestampValue) : "arrayValue" in v ? (v.arrayValue.values || []).map(dec) : "mapValue" in v ? plain(v.mapValue.fields || {}) : null;
  const plain = (f) => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, dec(v)]));
  const parse = (d) => ({ id: d.name.split("/").pop(), raw: d.fields && d.fields.at && d.fields.at.timestampValue, ...plain(d.fields) });

  /* ---------- Gọi máy chủ ---------- */
  async function call(url, o) {
    let r;
    try { r = await fetch(url, o); } catch (e) { const x = new Error("Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại."); x.net = true; throw x; }
    const j = await r.json().catch(() => ({}));
    if (r.ok) return j;
    const er = (Array.isArray(j) ? j[0] && j[0].error : j.error) || {}, x = new Error(er.message || "Lỗi " + r.status);
    x.status = r.status; x.code = er.status || ""; throw x;
  }
  const json = (body, h) => ({ method: "POST", headers: { "content-type": "application/json", ...h }, body: JSON.stringify(body) });

  /* Mỗi trang giữ phiên dưới một tên riêng, chỉ trong thẻ trình duyệt đang mở */
  function Fire(key) {
    let ses = null, renew = null, off = 0;
    try { ses = JSON.parse(sessionStorage.getItem(key)); } catch (e) {}
    const keep = () => { try { ses ? sessionStorage.setItem(key, JSON.stringify(ses)) : sessionStorage.removeItem(key); } catch (e) {} };
    const take = (j, more) => { ses = { ...(ses || {}), id: j.idToken, refresh: j.refreshToken, exp: Date.now() + j.expiresIn * 1000, ...more }; keep(); };
    const clock = (t) => { if (t) off = new Date(t).getTime() - Date.now(); };
    async function token() {
      if (!ses) { const e = new Error("Chưa đăng nhập."); e.status = 401; throw e; }
      if (ses.exp - Date.now() > 120000) return ses.id;
      renew = renew || call(`${TK}/v1/token?key=${cfg.apiKey}`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(ses.refresh)}` })
        .then((j) => { ses.id = j.id_token; ses.refresh = j.refresh_token; ses.exp = Date.now() + j.expires_in * 1000; keep(); }).finally(() => (renew = null));
      try { await renew; } catch (e) { if (ses.exp > Date.now()) return ses.id; if (!e.net) e.status = 401; throw e; }
      return ses.id;
    }
    const auth = async () => ({ authorization: "Bearer " + (await token()) });
    const wr = (w) => {
      if (w.del) return { delete: `${DB}/${w.del}` };
      const now = Object.keys(w.data).filter((k) => w.data[k] === NOW), rest = Object.fromEntries(Object.entries(w.data).filter(([, v]) => v !== NOW));
      const o = { update: { name: `${DB}/${w.set}`, fields: fields(rest) } };
      if (w.merge) o.updateMask = { fieldPaths: [...Object.keys(rest), ...(w.drop || [])] };
      if (now.length) o.updateTransforms = now.map((k) => ({ fieldPath: k, setToServerValue: "REQUEST_TIME" }));
      if (w.exists != null) o.currentDocument = { exists: w.exists };
      return o;
    };
    return {
      get ses() { return ses; }, set(more) { Object.assign(ses, more); keep(); },
      now: () => Date.now() + off,
      async signIn(email, pass, more) { ses = null; take(await call(`${AU}/v1/accounts:signInWithPassword?key=${cfg.apiKey}`, json({ email, password: pass, returnSecureToken: true })), { email, ...more }); },
      signOut() { ses = null; keep(); },
      signUp: (email, pass) => call(`${AU}/v1/accounts:signUp?key=${cfg.apiKey}`, json({ email, password: pass, returnSecureToken: true })),
      async setPass(pass) { take(await call(`${AU}/v1/accounts:update?key=${cfg.apiKey}`, json({ idToken: await token(), password: pass, returnSecureToken: true }))); },
      async get(path, open) {
        try { return parse(await call(`${FS}/v1/${DB}/${path}${open ? "?key=" + cfg.apiKey : ""}`, open ? {} : { headers: await auth() })); }
        catch (e) { if (e.status === 404) return null; throw e; }
      },
      /* q: {where: [[trường, phép, giá trị]], order: [[trường, "DESCENDING"]], limit} */
      async list(path, q) {
        q = q || {}; const p = path.split("/"), id = p.pop(), s = { from: [{ collectionId: id }] };
        const f = (q.where || []).map(([k, op, v]) => ({ fieldFilter: { field: { fieldPath: k }, op, value: v && v.raw ? { timestampValue: v.raw } : enc(v) } }));
        if (f.length) s.where = f.length === 1 ? f[0] : { compositeFilter: { op: "AND", filters: f } };
        if (q.order) s.orderBy = q.order.map(([k, d]) => ({ field: { fieldPath: k }, direction: d || "ASCENDING" }));
        if (q.limit) s.limit = q.limit;
        const r = await call(`${FS}/v1/${DB}${p.length ? "/" + p.join("/") : ""}:runQuery`, json({ structuredQuery: s }, await auth()));
        clock((r.find((x) => x.readTime) || {}).readTime);
        return r.filter((x) => x.document).map((x) => parse(x.document));
      },
      /* Các lệnh ghi trong một lần gọi cùng thành công hoặc cùng thất bại */
      async commit(ws, now) {
        const body = JSON.stringify({ writes: ws.map(wr) });
        const h = now && ses ? { authorization: "Bearer " + ses.id } : await auth();
        const j = await call(`${FS}/v1/${DB}:commit`, { method: "POST", keepalive: !!now && body.length < 60000, headers: { "content-type": "application/json", ...h }, body });
        clock(j.commitTime); return j;
      },
    };
  }
  function explain(e) {
    const m = e.message || "";
    if (/INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND|INVALID_EMAIL|MISSING_/.test(m)) return "Tên đăng nhập hoặc mật khẩu không đúng.";
    if (/WEAK_PASSWORD/.test(m)) return "Mật khẩu phải có ít nhất 6 ký tự.";
    if (/TOO_MANY/.test(m)) return "Máy chủ tạm chặn vì có quá nhiều yêu cầu từ mạng này. Đợi vài phút rồi thử lại.";
    if (/CREDENTIAL_TOO_OLD|TOKEN_EXPIRED|INVALID_ID_TOKEN/.test(m) || e.status === 401) return "Phiên đăng nhập đã hết hạn, hãy đăng nhập lại.";
    if (e.status === 429) return "Đã hết lượt đọc, ghi miễn phí trong ngày của Firebase.";
    if (e.status === 403) return "Máy chủ từ chối. Tài khoản này không có quyền, hoặc quy tắc Firestore chưa được cập nhật.";
    return m;
  }
  const cleanSid = (s) => s.normalize("NFC").replace(/[\s.\-]/g, "").toUpperCase();
  const email = (sid, n) => `${sid.toLowerCase()}${n ? "." + n : ""}@${DOMAIN}`;
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join(""));
  window.Fire = Object.assign(Fire, { NOW, explain, cleanSid, email, uid });
})();
