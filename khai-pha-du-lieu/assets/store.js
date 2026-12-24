/* Người chơi, hàng đợi kết quả và việc gửi lên Firestore. */
(function () {
  "use strict";
  const cfg = window.KPDL_CONFIG || {};
  const FS = cfg.firestore || "https://firestore.googleapis.com";
  const ready = !!(cfg.projectId && cfg.apiKey);
  const Q = "kpdl-queue", P = "kpdl-player";
  const load = (box, k, d) => { try { return JSON.parse(box.getItem(k)) || d; } catch (e) { return d; } };
  const save = (box, k, v) => { try { box.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const emit = (n) => document.dispatchEvent(new Event(n));

  /* ---------- Người chơi: giữ trong phiên của thẻ trình duyệt, đóng thẻ là phải nhập lại ---------- */
  const Player = {
    cur: load(sessionStorage, P, null),
    clean(name, sid) {
      return { name: name.normalize("NFC").replace(/\s+/g, " ").trim().slice(0, 60), sid: sid.replace(/[\s.\-]/g, "").toUpperCase() };
    },
    error(p) {
      if (p.name.length < 2 || !/\p{L}/u.test(p.name)) return "Hãy nhập họ và tên.";
      if (!/^[0-9A-Z]{5,15}$/.test(p.sid) || !/\d/.test(p.sid)) return "Mã sinh viên gồm 5 đến 15 chữ và số, ví dụ 21K4280001.";
      return "";
    },
    set(p) { this.cur = p; save(sessionStorage, P, p); emit("player"); },
    clear() { this.cur = null; try { sessionStorage.removeItem(P); } catch (e) {} emit("player"); },
  };

  /* ---------- Gửi kết quả ---------- */
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2));
  function fields(r) {
    const s = (v) => ({ stringValue: v }), i = (v) => ({ integerValue: String(Math.round(v)) });
    return { name: s(r.name), sid: s(r.sid), ch: i(r.ch), act: s(r.act), score: { doubleValue: r.score }, ok: i(r.ok), total: i(r.total),
      secs: i(r.secs), miss: { arrayValue: { values: r.miss.map(s) } }, played: { timestampValue: r.played } };
  }
  async function send(r) {
    const db = `projects/${cfg.projectId}/databases/(default)/documents`;
    const res = await fetch(`${FS}/v1/${db}:commit?key=${cfg.apiKey}`, {
      method: "POST", keepalive: true, headers: { "content-type": "application/json" },
      body: JSON.stringify({ writes: [{ update: { name: `${db}/plays/${r.id}`, fields: fields(r) },
        updateTransforms: [{ fieldPath: "at", setToServerValue: "REQUEST_TIME" }], currentDocument: { exists: false } }] }),
    });
    return res.ok || res.status === 409; /* 409: lần trước đã ghi rồi */
  }
  let busy = false;
  const Store = {
    ready, failed: false,
    pending: () => load(localStorage, Q, []).length,
    add(r) {
      const q = load(localStorage, Q, []);
      q.push({ id: uuid(), played: new Date().toISOString(), miss: [], ok: 0, total: 0, secs: 0, ...r });
      save(localStorage, Q, q.slice(-500)); emit("sync"); this.flush();
    },
    async flush() {
      if (!ready || busy) return;
      busy = true; this.failed = false;
      for (const r of load(localStorage, Q, [])) {
        let ok = false;
        try { ok = await send(r); } catch (e) { this.failed = true; break; }
        if (ok) save(localStorage, Q, load(localStorage, Q, []).filter((x) => x.id !== r.id)); else this.failed = true;
        emit("sync");
      }
      busy = false; emit("sync");
    },
  };
  window.addEventListener("online", () => Store.flush());
  setInterval(() => { if (Store.pending()) Store.flush(); }, 45000);
  setTimeout(() => Store.flush(), 1500);
  window.Player = Player; window.Store = Store;
})();
