/* Trang làm bài kiểm tra.
   Giờ mở đề, giờ hết hạn, số lần rời trang và việc khóa bài do quy tắc Firestore kiểm soát;
   mã ở đây chỉ phát hiện, ghi lại và hiển thị. */
(function () {
  "use strict";
  const F = Fire(KT.ses + "-sv"), NOW = Fire.NOW, el = De.el, $ = (s) => document.querySelector(s);
  const views = ["login", "lobby", "exam"];
  const show = (v) => { views.forEach((x) => ($("#v-" + x).hidden = x !== v)); const inn = v !== "login"; $("#out").hidden = $("#pw").hidden = !inn; $("#me").textContent = inn && me ? `${me.name}, ${KT.hien(me.id)}` : ""; document.body.classList.toggle("doing", v === "exam"); };
  const box = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; };
  const dev = box("kpdl-dev") || Fire.uid(); box("kpdl-dev", dev);
  const hm = (t) => new Date(t).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const desk = matchMedia("(pointer:fine)").matches;
  const KIND = { an: "chuyển sang thẻ khác, ứng dụng khác hoặc tắt màn hình", "cua-so": "chuyển sang cửa sổ khác", "dong-trang": "đóng hoặc tải lại trang" };
  let me = null, ex = null, at = null, poll = 0;

  /* ---------- Đăng nhập ---------- */
  function bye(msg) { clearTimeout(poll); stop(); F.signOut(); me = ex = at = null; show("login"); $("#lerr").textContent = msg || ""; }
  $("#out").onclick = () => bye();
  $("#v-login form").onsubmit = async (e) => {
    e.preventDefault(); const er = $("#lerr"), b = e.target.querySelector("[type=submit]"), sid = Fire.cleanSid($("#sid").value); let p = $("#pass").value;
    if (!/^[0-9A-Z]{5,15}$/.test(sid) || !p) { er.textContent = "Hãy nhập mã sinh viên và mật khẩu."; return; }
    if (Fire.cleanSid(p) === sid) p = sid;
    er.textContent = "Đang đăng nhập…"; b.disabled = true;
    try {
      const id = KT.pre + sid, l = await F.get("logins/" + id, true), mail = Fire.email(id, l ? l.n : 0);
      try { await F.signIn(mail, p, { sid: id }); }
      catch (x) {
        /* Lần đầu vào: có tên trong danh sách nhưng chưa có tài khoản thì tạo ngay với mật khẩu là mã SV */
        if (!KT.tuTao || !l || p !== sid || !/INVALID_LOGIN|EMAIL_NOT_FOUND/.test(x.message)) throw x;
        await F.signUp(mail, p).catch((y) => { throw /EMAIL_EXISTS/.test(y.message) ? x : y; }); await F.signIn(mail, p, { sid: id });
      } $("#pass").value = ""; er.textContent = ""; await enter();
    } catch (x) { er.textContent = Fire.explain(x); }
    b.disabled = false;
  };
  const pwb = $("#pwbox"); $("#pw").onclick = () => { pwb.querySelector(".err").textContent = ""; $("#p1").value = $("#p2").value = ""; pwb.showModal(); };
  pwb.querySelector("[data-x]").onclick = () => pwb.close();
  pwb.querySelector("form").onsubmit = async (e) => {
    e.preventDefault(); const er = pwb.querySelector(".err"), a = $("#p1").value;
    if (a.length < 6) return (er.textContent = "Mật khẩu phải có ít nhất 6 ký tự.");
    if (a !== $("#p2").value) return (er.textContent = "Hai lần nhập chưa giống nhau.");
    if (Fire.cleanSid(a) === KT.hien(me.id)) return (er.textContent = "Hãy chọn mật khẩu khác mã sinh viên.");
    er.textContent = "Đang lưu…";
    try { await F.setPass(a); pwb.close(); note("Đã đổi mật khẩu."); } catch (x) { er.textContent = Fire.explain(x); }
  };

  /* ---------- Phòng chờ ---------- */
  const note = (t) => { const n = $("#v-lobby .note"); if (n) n.textContent = t; };
  async function enter() {
    me = await F.get("roster/" + F.ses.sid);
    if (!me) throw new Error("Mã sinh viên này không có trong danh sách. Hãy báo giảng viên.");
    show("lobby"); await lobby();
  }
  let form = { ok: false, code: "" }, stamp = "";
  async function lobby() {
    clearTimeout(poll); let wait = 10000;
    try {
      /* Chỉ lấy đợt của lớp mình, để không tốn lượt đọc cho lớp khác, môn khác */
      const all = KT.cua(await F.list("exams", { where: [["lop", "EQUAL", me.lop || ""]] })).filter((x) => (!x.lop || x.lop === me.lop) && (!x.thu || me.thu));
      /* Một lớp có thể có nhiều đợt: ưu tiên đợt đang mở mà mình còn làm được, rồi đợt vừa nộp, rồi đợt sắp phát */
      const open = [];
      for (const x of all.filter((x) => x.status === "mo").sort((a, b) => b.startedAt - a.startedAt)) {
        const a = await F.get(`exams/${x.id}/attempts/${me.id}`), late = F.now() > +x.startedAt + (x.minutes + ((a && a.extra) || 0)) * 60000;
        open.push({ x, a, rank: late ? 3 : a && a.status === "nop" ? 1 : 0 }); if (!open[open.length - 1].rank) break;
      }
      const next = all.filter((x) => x.status === "cho").sort((a, b) => b.made - a.made)[0]; if (next) open.push({ x: next, a: null, rank: 2 });
      open.sort((a, b) => a.rank - b.rank); ex = open.length ? open[0].x : null; at = open.length ? open[0].a : null;
      const s = JSON.stringify([ex, at, open.length && open[0].rank]);
      if (s !== stamp || !$("#v-lobby").childElementCount) { stamp = s; paint(); }
      if (!ex) wait = 30000;
    } catch (e) { if (e.status === 401) return bye(Fire.explain(e)); $("#v-lobby").childElementCount ? note(Fire.explain(e)) : $("#v-lobby").replaceChildren(el("p", { class: "note" }, Fire.explain(e))); }
    if (!$("#v-lobby").hidden) poll = setTimeout(lobby, wait + Math.random() * 1500);
  }
  function paint() {
    const L = $("#v-lobby"), out = [];
    if (!ex) out.push(el("h1", {}, "Chưa có bài kiểm tra"), el("p", {}, "Giảng viên chưa tạo bài kiểm tra cho lớp của bạn. Trang tự cập nhật, bạn không cần tải lại."));
    else {
      const end = ex.status === "mo" ? +ex.startedAt + (ex.minutes + ((at && at.extra) || 0)) * 60000 : 0, over = end && F.now() > end;
      out.push(el("h1", {}, ex.title));
      if (at && at.status === "nop") out.push(el("div", { class: "lab" }, el("p", { class: "wait" }, `Bạn đã nộp bài lúc ${hm(at.done)}.`), el("p", {}, "Giảng viên đã nhận bài của bạn. Trang này không hiển thị điểm và đáp án.")));
      else if (at && at.status === "khoa") { out.push(el("div", { class: "lab" }, el("p", { class: "wait" }, "Bài của bạn đang bị khóa vì đã rời trang thi hai lần."), el("p", {}, "Báo giảng viên nếu đây là sự cố. Khi giảng viên mở lại, trang này tự cho bạn vào làm tiếp."))); }
      else if (over) out.push(el("div", { class: "lab" }, el("p", { class: "wait" }, "Bài kiểm tra đã hết giờ.")));
      else if (at && at.dev && at.dev !== dev) out.push(el("div", { class: "lab" }, el("p", { class: "wait" }, "Bài này đang được làm trên một thiết bị hoặc trình duyệt khác."), el("p", {}, "Hãy quay lại thiết bị đó. Nếu thiết bị hỏng, báo giảng viên bấm “Cho làm tiếp” để chuyển sang máy này.")));
      else {
        const open = ex.status === "mo", go = el("button", { type: "button", class: "btn main" }, at ? "Làm tiếp" : open ? "Vào làm bài" : "Chờ giảng viên phát đề"), er = el("p", { class: "err", role: "alert" });
        const chk = el("input", { type: "checkbox", id: "agree" }), code = el("input", { type: "text", id: "code", inputmode: "numeric", autocomplete: "off", maxlength: "12" });
        chk.checked = form.ok; code.value = form.code;
        const upd = () => { form = { ok: chk.checked, code: code.value.trim() }; go.disabled = !open || !chk.checked; }; chk.onchange = code.oninput = upd;
        go.onclick = async () => { er.textContent = ""; if (!at && ex.hasCode && !form.code) { er.textContent = "Nhập mã phòng thi giảng viên đọc hoặc chiếu trên bảng."; return; } go.disabled = true; full(); try { await start(); } catch (e) { leaveFull(); er.textContent = e.status === 403 ? (ex.hasCode && !at ? "Không vào được. Kiểm tra lại mã phòng thi; nếu mã đúng thì báo giảng viên vì có thể bạn chưa có đề." : "Không vào được. Hãy báo giảng viên.") : Fire.explain(e); go.disabled = false; } };
        out.push(el("p", {}, open ? `Đã phát đề lúc ${hm(ex.startedAt)}, hết giờ lúc ${hm(end)}.` : `Thời gian làm bài ${ex.minutes} phút, tính từ lúc giảng viên phát đề. Cứ để trang này mở, nút vào làm bài sẽ sáng lên khi có đề.`),
          el("div", { class: "lab" }, el("h2", { style: "font-size:1.25rem" }, "Đọc kỹ trước khi làm"), el("ul", {},
            el("li", {}, `Đề gồm ${ex.info || "20 câu trắc nghiệm, 6 bài tương tác, 2 trò chơi"}, tổng 10 điểm. Mỗi bạn một đề.`),
            el("li", {}, "Trong lúc làm bài không mở thẻ khác, ứng dụng khác, không tắt màn hình, không tải lại trang."),
            el("li", {}, el("b", {}, "Rời trang lần 1 bị nhắc nhở, lần 2 bị khóa bài."), " Giảng viên thấy ngay thời điểm và thời lượng rời trang."),
            el("li", {}, "Tắt thông báo, bật chế độ không làm phiền và sạc máy trước. Cuộc gọi đến cũng có thể làm bạn rời trang."),
            el("li", {}, "Bài tự lưu khi bạn chọn đáp án và tự nộp khi hết giờ."))),
          !at && ex.hasCode ? el("div", { class: "code" }, el("label", { class: "f", for: "code" }, "Mã phòng thi"), code) : null,
          el("p", {}, el("label", { for: "agree" }, chk, " Tôi đã đọc và đồng ý với các quy định trên.")), er, go);
        upd();
      }
    }
    out.push(el("p", { class: "note tip", role: "status" }));
    if (!me.changed) out.push(el("p", { class: "tip" }, "Nếu mật khẩu vẫn là mã sinh viên, hãy bấm Đổi mật khẩu ở góc trên để người khác không vào được tài khoản của bạn."));
    L.replaceChildren(...out.filter(Boolean));
  }

  /* ---------- Làm bài ---------- */
  let paper = null, ans = {}, flags = new Set(), cur = 0, T = null, base = 0, queue = [], away = null, dirty = false, saving = null, last = 0, run = false, ending = false;
  const K = () => `kpdl-thi-${ex.id}-${me.id}`, path = () => `exams/${ex.id}/attempts/${me.id}`;
  const keepLocal = () => box(K(), { ans, flags: [...flags], cur, queue, away, dirty, run });
  const count = () => paper.items.filter((it) => De.done(it, ans[it.id])).length;
  const endAt = () => +ex.startedAt + (ex.minutes + (at.extra || 0)) * 60000;

  async function start() {
    if (!at) {
      await F.commit([{ set: path(), exists: false, data: { sid: me.id, name: me.name, email: F.ses.email, code: form.code, dev, status: "lam", v: 0, n: 0, extra: 0, ans: "{}", started: NOW, at: NOW } }]);
      box(K(), null);
    } else if (at.dev !== dev) await F.commit([{ set: path(), merge: true, exists: true, data: { dev, at: NOW } }]);
    at = await F.get(path()); paper = JSON.parse((await F.get(`exams/${ex.id}/papers/${me.id}`)).json);
    const s = box(K()) || {}; base = at.v; queue = (s.queue || []).map(({ f, ...q }) => q); flags = new Set(s.flags || []); cur = s.cur || 0; away = s.away || null;
    ans = s.dirty && s.ans ? s.ans : JSON.parse(at.ans); dirty = !!s.dirty; ending = false;
    /* Trang có thể đóng trước khi nhận trả lời của lần gửi cuối: đối chiếu với máy chủ để không tính trùng */
    if (queue.length) { try { await split(queue.slice()); } catch (e) { if (!e.net) throw e; } if (at.status !== "lam") { stamp = ""; return lobby(); } }
    clearTimeout(poll); show("exam"); mark(); draw(); wake();
    const cut = s.run && !away; run = true; last = Date.now(); T = setInterval(tick, 1000); tick(); history.pushState(1, "");
    if (cut) { away = { k: "dong-trang", t: F.now(), n: true }; add(); }
    if (away) back(); else { keepLocal(); if (v() >= 2) locked(); }
  }
  function stop() { clearInterval(T); T = null; run = false; if (lock) { lock.release().catch(() => {}); lock = null; } $("#cover").hidden = true; leaveFull(); }
  const v = () => base + queue.filter((q) => q.c).length;

  /* Hình chìm mang mã sinh viên, để ảnh chụp màn hình lộ người chụp */
  function mark() {
    const s = `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="150"><text x="20" y="100" transform="rotate(-24 130 75)" font-family="sans-serif" font-size="19" fill="#16233f" fill-opacity=".07">${KT.hien(me.id)}</text></svg>`;
    $("#q").style.setProperty("--mark", `url("data:image/svg+xml,${encodeURIComponent(s)}")`);
  }
  function draw() {
    const it = paper.items[cur], q = $("#q"), P = paper.parts[it.part], body = el("div");
    De.render(body, it, ans[it.id], (a) => { ans[it.id] = a; dirty = true; keepLocal(); grid(); });
    q.replaceChildren(el("p", { class: "tip" }, `Câu ${cur + 1}/${paper.items.length}. ${P.n}, ${De.vn(P.pts, 2).replace(/,00$|0$/, "")} điểm. Chương ${it.ch}.`), body);
    $("#prev").disabled = cur === 0; $("#next").disabled = cur === paper.items.length - 1; $("#flag").setAttribute("aria-pressed", flags.has(it.id)); grid();
  }
  function grid() {
    $("#grid").replaceChildren(...paper.parts.map((p, k) => [el("h3", {}, p.n), el("div", {}, paper.items.map((it, i) => it.part !== k ? null : el("button", { type: "button", class: (De.done(it, ans[it.id]) ? "full" : De.filled(it, ans[it.id]) ? "part" : "") + (flags.has(it.id) ? " fl" : ""), "aria-current": String(i === cur), "aria-label": `Câu ${i + 1}` + (De.done(it, ans[it.id]) ? ", đã làm" : ", chưa xong") + (flags.has(it.id) ? ", đánh dấu xem lại" : ""), onclick: () => go(i) }, String(i + 1))))]).flat());
    $("#where").textContent = `Đã làm ${count()}/${paper.items.length}`;
  }
  const go = (i) => { cur = i; draw(); keepLocal(); scrollTo(0, 0); };
  $("#prev").onclick = () => cur > 0 && go(cur - 1); $("#next").onclick = () => cur < paper.items.length - 1 && go(cur + 1);
  $("#flag").onclick = () => { const id = paper.items[cur].id; flags.has(id) ? flags.delete(id) : flags.add(id); $("#flag").setAttribute("aria-pressed", flags.has(id)); grid(); keepLocal(); };

  function net(t, bad) { const n = $("#net"); n.textContent = t; n.classList.toggle("bad", !!bad); }
  let checked = 0;
  function tick() {
    const left = Math.max(0, endAt() - F.now()), s = Math.ceil(left / 1000), c = $("#clock");
    c.textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; c.classList.toggle("low", s <= 300);
    if (ending) return;
    if (!left) return finish("Hết giờ. Bài của bạn đã được nộp.");
    const t = Date.now();
    if (at.status === "lam" && !saving && ((dirty || queue.length) && t - last > KT.luu || t - last > 60000)) save();
    if (t - checked > (at.status === "khoa" ? 8000 : KT.xem)) { checked = t; look(); }
  }
  /* Xem giảng viên có thu bài, cộng giờ, khóa hay mở lại không */
  async function look() {
    try {
      const x = await F.get("exams/" + ex.id); if (!x) return; ex = x;
      if (ex.status === "dong") return finish("Giảng viên đã thu bài. Bài của bạn đã được nộp.");
      if (at.status === "khoa") await sync();
    } catch (e) { if (e.status === 401) lost(); }
  }
  async function sync() {
    const a = await F.get(path()); if (!a || ending) return;
    const was = at.status; at = a; base = a.v;
    if (a.status === "nop") return over("Bài đã được nộp.");
    if (a.status === "khoa") { queue = []; keepLocal(); return locked(); }
    if (a.dev && a.dev !== dev) { stop(); box(K(), null); show("lobby"); stamp = ""; return lobby(); }
    if (was === "khoa") { queue = []; away = null; if (a.dev !== dev) { await F.commit([{ set: path(), merge: true, exists: true, data: { dev, at: NOW } }]); at.dev = dev; } keepLocal(); resume(); }
  }
  const evDoc = (q) => ({ set: `exams/${ex.id}/events/${q.id}`, exists: false, data: { sid: me.id, name: me.name, kind: q.k, left: new Date(q.t), secs: q.s || 0, at: NOW } });
  const state = (st) => ({ set: path(), merge: true, exists: true, data: { ans: JSON.stringify(ans), n: count(), v: v(), dev, status: st || (v() >= 2 ? "khoa" : "lam"), at: NOW, ...(st === "nop" ? { done: NOW } : {}) } });
  function save(now) {
    const sent = queue.filter((q) => !q.f), snap = JSON.stringify(ans), nv = v(), st = at.status === "khoa";
    last = Date.now(); sent.forEach((q) => (q.f = true));
    const p = (st ? F.commit(sent.map(evDoc), now) : F.commit([state(), ...sent.map(evDoc)], now)).then(() => {
      queue = queue.filter((q) => !sent.includes(q)); if (!st) { base = Math.max(base, nv); if (base >= 2) at.status = "khoa"; if (snap === JSON.stringify(ans)) dirty = false; }
      net("Đã lưu lúc " + hm(F.now()).slice(0, 5)); keepLocal(); if (!st && base >= 2) locked();
    }).catch(async (e) => {
      if (e.net || e.status >= 500 || e.status === 429) return net("Chưa lưu được, bài đang giữ trên máy này", true);
      if (e.status === 401) return lost();
      net("Đang đồng bộ lại…", true);
      try { if (e.status === 409) return await split(sent); const x = await F.get("exams/" + ex.id); if (x) ex = x; if (ex.status === "dong") return finish("Giảng viên đã thu bài."); if (e.status === 403) queue = queue.filter((q) => !(sent.includes(q) && !q.c)); await sync(); } catch (x) { net("Chưa lưu được, bài đang giữ trên máy này", true); }
    }).finally(() => { sent.forEach((q) => delete q.f); if (saving === p) saving = null; });
    saving = p; return p;
  }
  /* Lần gửi trước đã tới máy chủ mà trang không nhận được trả lời: gửi lại từng mục, mục nào có rồi thì bỏ qua */
  async function split(sent) {
    let more = 0;
    for (const q of sent) { try { await F.commit([evDoc(q)]); if (q.c) more++; } catch (e) { if (e.status !== 409 && e.status !== 403) throw e; } queue = queue.filter((x) => x !== q); }
    await sync(); if (at.status === "lam" && !ending) { base += more; dirty = true; last = 0; }
  }
  function lost() { const m = "Phiên đăng nhập đã hết hạn. Đăng nhập lại để làm tiếp, bài vẫn được giữ."; run = false; keepLocal(); bye(m); }

  /* ---------- Rời trang ---------- */
  function add() { queue.push({ id: Fire.uid(), k: away.k, t: away.t, c: 1 }); }
  function leave(k, t) {
    if (!run || ending || away || at.status !== "lam") return;
    away = { k, t: t || F.now() }; add(); keepLocal(); save(true);
  }
  function back() {
    if (!run || !away) return;
    const a = away, s = Math.max(0, Math.round((F.now() - a.t) / 1000)); away = null;
    if (!a.n) queue.push({ id: Fire.uid(), k: "quay-lai", t: a.t, s });
    keepLocal(); (saving || Promise.resolve()).then(() => !ending && run && queue.length && save());
    if (v() >= 2 || at.status === "khoa") return locked();
    cover("Nhắc nhở lần 1", [`Bạn vừa ${KIND[a.k]} lúc ${hm(a.t)}` + (a.n ? "." : `, trong ${s} giây.`) + " Hệ thống đã báo cho giảng viên.", "Rời trang thêm một lần nữa, bài của bạn sẽ bị khóa."], "Tôi hiểu, làm tiếp", () => { full(); resume(); });
  }
  function cover(h, ps, btn, fn) { $("#cv").replaceChildren(el("h2", { id: "cv-h" }, h), ...ps.map((p) => el("p", {}, p)), btn ? el("div", { class: "row" }, el("button", { type: "button", class: "btn main", onclick: fn }, btn), fn.alt ? el("button", { type: "button", class: "btn", onclick: fn.alt }, "Quay lại làm bài") : null) : ""); $("#cover").hidden = false; const b = $("#cv button"); if (b) b.focus(); }
  const resume = () => { $("#cover").hidden = true; };
  function locked() { cover("Bài thi đã bị khóa", ["Bạn đã rời trang thi hai lần nên không được làm tiếp. Các câu đã làm vẫn được lưu.", "Nếu đây là sự cố, hãy giơ tay báo giảng viên. Giữ nguyên trang này: khi giảng viên mở lại, bạn làm tiếp được ngay."]); }
  document.addEventListener("visibilitychange", () => { if (document.hidden) leave("an"); else { back(); wake(); } });
  addEventListener("pagehide", () => leave("an"));
  let bt = 0;
  addEventListener("blur", () => {
    clearTimeout(bt); if (!run) return; const t = F.now();
    /* Máy tính: mất tiêu điểm quá 2 giây là đang ở cửa sổ khác. Điện thoại: thanh thông báo, bàn phím nổi cũng gây ra, nên chỉ ghi lại. */
    bt = setTimeout(() => { if (document.hidden || document.hasFocus() || !run) return; if (desk) leave("cua-so", t); else if (at.status === "lam") { queue.push({ id: Fire.uid(), k: "mat-focus", t }); keepLocal(); } }, 2000);
  });
  addEventListener("focus", () => { clearTimeout(bt); if (!document.hidden) back(); });
  addEventListener("popstate", () => { if (run) history.pushState(1, ""); });
  ["copy", "cut", "contextmenu", "dragstart"].forEach((t) => document.addEventListener(t, (e) => { if (run) e.preventDefault(); }));
  addEventListener("keydown", (e) => { if (run && (e.ctrlKey || e.metaKey) && /^[pscu]$/i.test(e.key)) e.preventDefault(); });

  /* Toàn màn hình trên máy tính, giữ màn hình sáng trên điện thoại */
  let lock = null;
  async function wake() { try { if (run && navigator.wakeLock) lock = await navigator.wakeLock.request("screen"); } catch (e) {} }
  function full() { const d = document.documentElement; if (desk && d.requestFullscreen && !document.fullscreenElement) d.requestFullscreen().catch(() => {}); }
  function leaveFull() { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
  document.addEventListener("fullscreenchange", () => {
    if (!run || ending || document.fullscreenElement || at.status !== "lam" || !desk) return;
    queue.push({ id: Fire.uid(), k: "toan-man-hinh", t: F.now() }); keepLocal();
    if ($("#cover").hidden) cover("Bạn vừa thoát toàn màn hình", ["Đề chỉ hiện khi trang ở chế độ toàn màn hình. Lần này chưa tính là rời trang."], "Quay lại toàn màn hình", () => { full(); resume(); });
  });

  /* ---------- Nộp bài ---------- */
  $("#submit").onclick = () => {
    const left = paper.items.length - count(), fn = () => finish("Đã nộp bài."); fn.alt = resume;
    cover("Nộp bài?", [left ? `Còn ${left} câu chưa làm xong.` : "Bạn đã làm đủ các câu.", "Nộp rồi thì không sửa được nữa."], "Nộp bài", fn);
  };
  async function finish(msg) {
    if (ending) return; ending = true; const T0 = Date.now(); keepLocal();
    cover("Đang nộp bài…", ["Đừng đóng trang này."]);
    if (saving) await saving;
    if (at.status === "khoa") return over(msg.replace(" Bài của bạn đã được nộp.", "") + " Bài đang bị khóa, các câu đã lưu vẫn được giữ.");
    for (let i = 0; ; i++) {
      const s = queue.slice();
      try { if (s.length) { await F.commit(s.map(evDoc)).catch((e) => { if (e.net) throw e; }); queue = []; } base = Math.min(1, v()); await F.commit([state("nop")]); return over(msg); }
      catch (e) {
        if (!e.net && e.status !== 429 && !(e.status >= 500)) {
          const a = await F.get(path()).catch(() => null);
          if (a && a.status === "nop") return over(msg);
          if (a && a.status === "khoa") { at = a; return over("Bài đang bị khóa, các câu đã lưu vẫn được giữ."); }
          return over("Đã hết hạn nộp. Giảng viên chấm theo lần tự lưu cuối cùng của bạn" + (a ? `, lúc ${hm(a.at)}.` : "."));
        }
        cover("Chưa nộp được", ["Mạng đang bị ngắt. Trang tự thử lại, đừng đóng trang.", `Đã thử ${i + 1} lần trong ${Math.round((Date.now() - T0) / 1000)} giây. Nếu kéo dài, báo ngay cho giảng viên.`]);
        await new Promise((r) => setTimeout(r, 4000));
      }
    }
  }
  function over(msg) { ending = true; stop(); box(K(), null); stamp = ""; show("lobby"); $("#v-lobby").replaceChildren(el("h1", {}, msg)); poll = setTimeout(lobby, 2500); }

  if (F.ses) enter().catch((e) => bye(e.net ? e.message : Fire.explain(e))); else show("login");
})();
