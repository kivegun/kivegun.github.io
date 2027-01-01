/* Quản lý bài kiểm tra: tài khoản sinh viên, bộ đề, phát đề, giám sát, chấm điểm.
   Việc chấm chạy trên máy giảng viên, vì chỉ tài khoản này đọc được đáp án. */
(function () {
  "use strict";
  const F = Fire("kpdl-admin"), NOW = Fire.NOW, { el, vn } = De, $ = (s) => document.querySelector(s);
  const hms = (d) => new Date(d).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const full = (d) => hms(d) + " " + new Date(d).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
  const last = (n) => n.trim().split(" ").pop() + " " + n, byName = (a, b) => last(a.name).localeCompare(last(b.name), "vi");
  const say = (t) => ($("#state").textContent = t || "");
  const KIND = { an: "chuyển thẻ, chuyển ứng dụng hoặc tắt màn hình", "cua-so": "chuyển sang cửa sổ khác", "dong-trang": "đóng hoặc tải lại trang", "mat-focus": "mở thanh thông báo hoặc cửa sổ nổi (chưa tính)", "toan-man-hinh": "thoát toàn màn hình (chưa tính)", "mo-lai": "được giảng viên cho làm tiếp", "gv-khoa": "bị giảng viên khóa bài" };
  const HOT = ["an", "cua-so", "dong-trang"];
  const BK = "bank/" + KT.bank, hien = KT.hien;
  const load1 = (c) => F.list(c, KT.mon ? { where: [["mon", "EQUAL", KT.mon]] } : {}).then(KT.cua), owner = KT.mon ? { mon: KT.mon } : {};
  let roster = [], exams = [], banks = {}, menu = [], ex = null, code = "", bo = "", tab = "gs", att = new Map(), evs = new Map(), lastA = null, lastE = null, tm = 0, tk = 0, keys = null, papers = null, sound = true, busy = false;

  /* ---------- Đăng nhập ---------- */
  function signOut(msg) { clearTimeout(tm); clearInterval(tk); F.signOut(); $("#app").hidden = true; $("#login").hidden = false; $("#out").hidden = true; $("#me").textContent = ""; $("#lerr").textContent = msg || ""; }
  $("#out").onclick = () => signOut();
  $("#login form").onsubmit = async (e) => {
    e.preventDefault(); $("#lerr").textContent = "Đang đăng nhập…";
    try { await F.signIn($("#email").value.trim(), $("#pass").value); $("#pass").value = ""; $("#lerr").textContent = ""; open(); } catch (x) { $("#lerr").textContent = Fire.explain(x); }
  };
  async function open() {
    $("#login").hidden = true; $("#app").hidden = false; $("#out").hidden = false; $("#me").textContent = F.ses.email; say("Đang tải…");
    try {
      let m; [roster, exams, m] = await Promise.all([load1("roster"), load1("exams"), F.get(BK + "muc-luc")]); menu = m ? JSON.parse(m.json) : []; roster.sort(byName); exams.sort((a, b) => b.made - a.made);
      const t = await sync(m && m.v); say(t); tab = exams.some((x) => x.status === "mo") ? "gs" : "ky"; await choose((exams.find((x) => x.status === "mo") || exams[0] || {}).id);
    } catch (x) { fail(x); }
  }
  /* Bộ đề nằm sẵn trên web ở dạng mã hóa (bo-de.bin). Khóa chỉ có trong Firestore, chỉ giảng viên đọc được.
     Liên kết thiết lập #nap=... mang khóa và tài khoản thi thử, dùng một lần; phần sau dấu # không gửi tới máy chủ. */
  const bytes = (t) => Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  const unzip = (b) => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).json();
  if (location.hash.startsWith("#nap=")) { sessionStorage.setItem(KT.ses + "-nap", location.hash.slice(5)); window.history.replaceState(null, "", location.pathname); }
  async function sync(have) {
    const seed = sessionStorage.getItem(KT.ses + "-nap"); let k = null, made = 0, out = "";
    if (seed) {
      const S = await unzip(bytes(seed)); k = S.k; await F.commit([{ set: "bank/khoa", data: { k, at: NOW } }]);
      for (const [lop, L] of S.r) made += await enroll(L.map(([id, name, pass]) => ({ id: KT.pre + id, name, ...(pass ? { pass, thu: true } : {}) })), lop);
      out = `Đã thiết lập xong, thêm ${made} tài khoản thi thử. `;
    }
    try {
      const { v } = await (await fetch("bo-de.ban", { cache: "no-cache" })).json();
      if (v !== have) {
        if (!k) { const d = await F.get("bank/khoa"); k = d && d.k; } if (!k) return "";
        say("Đang cập nhật bộ đề…"); const b = new Uint8Array(await (await fetch("bo-de.bin?v=" + v)).arrayBuffer()), key = await crypto.subtle.importKey("raw", bytes(k), "AES-GCM", false, ["decrypt"]);
        const L = await unzip(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, key, b.slice(12))); await saveBanks(L, v); out += `Đã cập nhật ${L.length} bộ đề.`;
      }
    } catch (x) { if (x.status) throw x; return out + "Chưa tải được bản mới của bộ đề, hãy tải lại trang."; }
    sessionStorage.removeItem(KT.ses + "-nap"); return out;
  }
  function fail(x) { if (x.status === 401) return signOut(Fire.explain(x)); say(Fire.explain(x)); }
  /* Chạy một việc, khóa nút trong lúc chờ và báo lỗi nếu có */
  const act = (fn) => async (e) => { const b = e.currentTarget; if (busy) return; busy = true; b.disabled = true; try { await fn(b); } catch (x) { fail(x); } busy = false; b.disabled = false; };
  const sure = (text, fn) => { const f = act(fn); return (e) => { const b = e.currentTarget; if (b.dataset.sure) { b.textContent = b.dataset.old; delete b.dataset.sure; return f(e); } b.dataset.sure = 1; b.dataset.old = b.textContent; b.textContent = text; setTimeout(() => { if (b.dataset.sure) { delete b.dataset.sure; b.textContent = b.dataset.old; } }, 5000); }; };
  const btn = (t, fn, cls) => el("button", { type: "button", class: cls || "btn", onclick: fn }, t);
  const table = (head, rows) => el("div", { class: "lab tb" }, el("table", {}, el("thead", {}, el("tr", {}, head.map(([h, n]) => el("th", { class: n ? "n" : "" }, h)))), el("tbody", {}, rows)));
  const inRoom = (s, x) => (!x.lop || s.lop === x.lop) && (!x.thu || !!s.thu);
  const klass = () => (ex ? roster.filter((s) => inRoom(s, ex)) : []);
  const lops = () => [...new Set(roster.map((s) => s.lop).filter(Boolean))].sort();

  /* ---------- Chọn kỳ, theo dõi ---------- */
  async function choose(id) {
    clearTimeout(tm); ex = exams.find((x) => x.id === id) || null; att = new Map(); evs = new Map(); lastA = lastE = keys = papers = null; code = "";
    $("#ex").replaceChildren(...(exams.length ? exams.map((x) => el("option", { value: x.id, selected: x === ex }, `${x.title}${x.lop ? ", " + x.lop : ""} (${{ cho: "chưa phát đề", mo: "đang thi", dong: "đã thu bài" }[x.status]})`)) : [el("option", {}, "Chưa có đợt nào")]));
    if (ex) { const c = await F.get(`exams/${ex.id}/private/code`); code = c ? c.code : ""; bo = (c && c.bo) || ""; await pull(); }
    paint(); loop();
  }
  $("#ex").onchange = (e) => choose(e.target.value).catch(fail);
  async function pull() {
    const q = (l) => ({ order: [["at"]], ...(l ? { where: [["at", "GREATER_THAN", { raw: l }]] } : {}) }), first = !lastA && !lastE, p = `exams/${ex.id}/`, id = ex.id;
    const [A, E] = await Promise.all([F.list(p + "attempts", q(lastA)), F.list(p + "events", q(lastE))]);
    if (!ex || ex.id !== id) return false;
    A.forEach((a) => { att.set(a.id, a); lastA = a.raw; }); E.forEach((v) => { evs.set(v.id, v); lastE = v.raw; });
    if (!first && E.some((v) => HOT.includes(v.kind))) ring();
    return A.length + E.length > 0;
  }
  function loop() {
    clearTimeout(tm); if (!ex || ex.status !== "mo") return;
    tm = setTimeout(async () => { try { const ch = await pull(); if (tab === "gs") paint(ch); say(""); } catch (x) { fail(x); if (!F.ses) return; } loop(); }, 10000);
  }
  let ac = null;
  function ring() { if (!sound) return; try { ac = ac || new AudioContext(); [0, 0.25].forEach((t) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; g.gain.value = 0.15; o.connect(g).connect(ac.destination); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + 0.15); }); } catch (e) {} }
  $("#sound").onclick = (e) => { sound = !sound; e.target.setAttribute("aria-pressed", sound); e.target.textContent = `Chuông báo: ${sound ? "bật" : "tắt"}`; ring(); };
  document.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { tab = b.dataset.tab; say(""); paint(); }));
  function paint() {
    document.querySelectorAll("[data-tab]").forEach((x) => x.setAttribute("aria-selected", x.dataset.tab === tab)); clearInterval(tk); $("#app .tools").style.display = tab === "gs" || tab === "diem" ? "" : "none";
    const v = $("#view2"), f = { gs: watch, diem: marks, ky: setup, de: shelf, sv: people }[tab];
    if (!ex && (tab === "gs" || tab === "diem")) return v.replaceChildren(el("p", {}, "Chưa có đợt kiểm tra. Tạo ở thẻ Tạo bài kiểm tra."));
    f(v);
  }
  const patch = async (o) => { await F.commit([{ set: "exams/" + ex.id, merge: true, exists: true, data: o }]); const x = await F.get("exams/" + ex.id); exams[exams.indexOf(ex)] = x; ex = x; await choose(x.id); };

  /* ---------- Giám sát ---------- */
  const endAt = (a) => +ex.startedAt + (ex.minutes + ((a && a.extra) || 0)) * 60000;
  function status(a) {
    if (!a) return ["", "Chưa vào", 3]; if (a.status === "nop") return ["nop", "Đã nộp", 4]; if (a.status === "khoa") return ["khoa", "Bị khóa", 0];
    if (ex.status === "dong" || F.now() > endAt(a) + 60000) return ["nop", "Hết giờ, tính bài đã lưu", 4];
    const gone = F.now() - a.at > 150000; return a.v ? ["w1", "Đã nhắc 1 lần" + (gone ? ", mất liên lạc" : ""), 1] : gone ? ["w1", "Mất liên lạc", 1] : ["lam", "Đang làm", 2];
  }
  /* Ghép lần rời với lần quay lại theo thời điểm rời */
  const trail = (sid) => { const E = [...evs.values()].filter((e) => !sid || e.sid === sid), B = E.filter((e) => e.kind === "quay-lai"); return E.filter((e) => e.kind !== "quay-lai").map((e) => ({ ...e, back: B.find((b) => b.sid === e.sid && +b.left === +e.left) })).sort((a, b) => b.left - a.left); };
  const line = (e, who) => el("li", { class: HOT.includes(e.kind) ? "hot" : "" }, el("time", {}, who ? hms(e.left) : full(e.left)), `${who ? `${e.name} (${hien(e.sid)}) ` : ""}${KIND[e.kind] || e.kind}${e.back ? `, quay lại sau ${e.back.secs} giây` : ""}${e.kind === "mo-lai" && e.secs ? `, cộng ${e.secs} phút` : ""}`);
  function watch(v) {
    const L = klass(), all = [...L, ...[...att.values()].filter((a) => !L.some((s) => s.id === a.id)).map((a) => ({ id: a.id, name: a.name }))];
    const rows = all.map((s) => ({ s, a: att.get(s.id), st: status(att.get(s.id)), T: trail(s.id).filter((e) => HOT.includes(e.kind)) })).sort((x, y) => x.st[2] - y.st[2] || byName(x.s, y.s));
    const n = (f) => rows.filter(f).length, clock = el("span", { class: "t" }), R = el("div", { class: "row" }), old = $(".feed") && $(".feed").scrollTop;
    const tick = () => (clock.textContent = ex.status === "mo" ? (() => { const s = Math.max(0, Math.ceil((endAt() - F.now()) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; })() : `${ex.minutes}:00`);
    if (ex.status === "cho") R.append(btn("Bắt đầu làm bài", sure(`Bấm lần nữa để phát đề cho ${L.length} tài khoản`, begin), "btn main"));
    if (ex.status === "mo") R.append(btn("Thêm 5 phút", act(() => patch({ minutes: ex.minutes + 5 }))), btn("Thu bài", sure("Bấm lần nữa để thu bài cả lớp", () => patch({ status: "dong", closedAt: NOW })), "btn main"));
    if (ex.status === "dong") R.append(btn("Mở lại đợt này", sure("Bấm lần nữa để mở lại", () => patch({ status: "mo" }))));
    v.replaceChildren(el("div", { class: "lab head" }, el("div", {}, clock, el("small", {}, { cho: "chưa bắt đầu", mo: "còn lại", dong: "đã thu bài" }[ex.status])), code ? el("div", {}, el("span", { class: "c" }, code), el("small", {}, "mã phòng thi, đọc cho cả lớp")) : null, R),
      el("div", { class: "sum" }, [[L.filter((s) => !s.thu).length, "sinh viên"], [n((r) => r.a), "đã vào"], [n((r) => r.st[0] === "nop"), "đã nộp"], [n((r) => r.T.length), "từng rời trang"], [n((r) => r.st[0] === "khoa"), "đang bị khóa"]].map(([b, t]) => el("div", {}, el("b", {}, vn(b)), el("span", {}, t)))),
      el("div", { class: "lab" }, el("h2", {}, "Cảnh báo"), evs.size ? el("ul", { class: "feed" }, trail().slice(0, 200).map((e) => line(e, 1))) : el("p", {}, "Chưa có ai rời trang thi.")),
      table([["Mã SV"], ["Họ tên"], ["Trạng thái"], ["Đã làm", 1], ["Lần rời", 1], ["Rời gần nhất"], ["Lưu gần nhất"], [""]], rows.map(({ s, a, st, T }) => el("tr", { class: st[0] === "khoa" ? "khoa" : "" }, el("td", {}, hien(s.id)), el("td", {}, el("button", { type: "button", class: "link", onclick: () => history(s) }, s.name)), el("td", {}, el("span", { class: "st " + st[0] }, st[1])), el("td", { class: "n" }, a ? `${a.n}/${ex.q || 28}` : "–"), el("td", { class: "n" }, String(T.length)), el("td", {}, T[0] ? full(T[0].left) : "–"), el("td", {}, a ? hms(a.at) : "–"),
        el("td", {}, a && ex.status === "mo" ? el("div", { class: "acts" }, el("button", { type: "button", class: "link", onclick: () => unlock(a) }, "Cho làm tiếp"), a.status === "lam" ? el("button", { type: "button", class: "link del", onclick: sure("Chắc chắn khóa?", () => lockOne(a)) }, "Khóa") : null) : "")))));
    if (old) $(".feed").scrollTop = old; tick(); if (ex.status === "mo") tk = setInterval(tick, 1000);
  }
  function history(s) { const T = trail(s.id); $("#dbody").replaceChildren(el("h2", {}, `${s.name}, ${hien(s.id)}`), T.length ? el("ul", { class: "feed", style: "max-height:none" }, T.map((e) => line(e))) : el("p", {}, "Không có lần rời trang nào.")); $("#dlg").showModal(); }
  $("#dclose").onclick = () => $("#dlg").close(); $("#dlg").onclick = (e) => { if (e.target === $("#dlg")) $("#dlg").close(); };
  const log = (a, kind, secs) => ({ set: `exams/${ex.id}/events/${Fire.uid()}`, exists: false, data: { sid: a.id, name: a.name, kind, left: new Date(F.now()), secs: secs || 0, at: NOW } });
  const lockOne = async (a) => { await F.commit([{ set: `exams/${ex.id}/attempts/${a.id}`, merge: true, exists: true, data: { status: "khoa", v: Math.max(2, a.v), at: NOW } }, log(a, "gv-khoa")]); await pull(); paint(); };
  function unlock(a) {
    const lost = a.status === "lam" ? 0 : Math.max(0, Math.ceil((F.now() - (a.done || a.at)) / 60000)), inp = el("input", { type: "number", min: "0", max: "120", id: "plus", style: "max-width:8rem" }); inp.value = lost;
    $("#dbody").replaceChildren(el("h2", {}, `Cho ${a.name} làm tiếp`), el("p", {}, { khoa: `Bài bị khóa lúc ${hms(a.at)}.`, nop: `Bài đã nộp lúc ${a.done ? hms(a.done) : ""}, sẽ được mở lại.`, lam: "Bài đang mở. Dùng khi sinh viên phải đổi sang máy khác." }[a.status] + " Số lần nhắc nhở về 0, câu đã làm được giữ nguyên, sinh viên vào lại được từ máy khác. Nhật ký rời trang vẫn còn."),
      el("label", { class: "f", for: "plus" }, "Cộng thêm phút cho riêng sinh viên này"), inp,
      el("div", { class: "row" }, btn("Cho làm tiếp", act(async () => { const m = Math.min(120, Math.max(0, Math.round(+inp.value || 0))); await F.commit([{ set: `exams/${ex.id}/attempts/${a.id}`, merge: true, exists: true, drop: ["done"], data: { status: "lam", v: 0, dev: "", extra: (a.extra || 0) + m, at: NOW } }, log(a, "mo-lai", m)]); $("#dlg").close(); await pull(); paint(); }), "btn main")));
    $("#dlg").showModal();
  }
  async function begin() {
    if (!klass().length) return say("Lớp này chưa có sinh viên nào.");
    const n = await fill(); await patch({ status: "mo", startedAt: NOW }); say(n ? `Đã soạn bổ sung ${n} đề và phát đề.` : "Đã phát đề.");
  }

  /* ---------- Điểm ---------- */
  async function load() { if (!keys || !papers) { const [K, P] = await Promise.all([F.list(`exams/${ex.id}/keys`), F.list(`exams/${ex.id}/papers`)]); keys = new Map(K.map((x) => [x.id, JSON.parse(x.json)])); papers = new Map(P.map((x) => [x.id, JSON.parse(x.json)])); } await pull(); }
  const graded = () => klass().map((s) => { const a = att.get(s.id), p = papers.get(s.id), k = keys.get(s.id); return { s, a, r: a && p && k ? De.score(p, k, JSON.parse(a.ans)) : null, T: trail(s.id).filter((e) => HOT.includes(e.kind)).length }; });
  function marks(v) {
    v.replaceChildren(el("p", {}, "Đang chấm…"));
    load().then(() => {
      if (tab !== "diem") return; const all = graded(), G = all.filter((g) => !g.s.thu), X = all.filter((g) => g.s.thu && g.r), D = G.filter((g) => g.r), C = CHS, P = names(), avg = D.length ? D.reduce((t, g) => t + g.r.total, 0) / D.length : 0;
      const row = ({ s, a, r, T }) => el("tr", {}, el("td", {}, hien(s.id)), el("td", {}, r ? el("button", { type: "button", class: "link", onclick: () => detail(s, r) }, s.name) : s.name), el("td", { class: "n" }, el("b", {}, r ? vn(r.total, 2) : "–")), C.map((c) => el("td", { class: "n" }, r && r.max[c] ? vn(r.ch[c], 2) : "–")), P.map((_, i) => el("td", { class: "n" }, r ? vn(r.part[i], 2) : "–")), el("td", { class: "n" }, String(T)), el("td", {}, el("span", { class: "st " + status(a)[0] }, a ? status(a)[1] : "Không làm bài")));
      const head = [["Mã SV"], ["Họ tên"], ["Điểm", 1], ...C.map((c) => ["Ch. " + c, 1]), ...P.map((n) => [n, 1]), ["Lần rời", 1], ["Trạng thái"]];
      v.replaceChildren(el("div", { class: "sum" }, [[vn(D.length), "bài có điểm"], [vn(avg, 2), "điểm trung bình"], [vn(D.filter((g) => g.r.total >= 5).length), "bài từ 5 điểm"]].map(([b, t]) => el("div", {}, el("b", {}, b), el("span", {}, t)))),
        el("p", { class: "tip" }, "Chỉ giảng viên xem được điểm và đáp án. Sinh viên nộp bài xong chỉ thấy thông báo đã nộp." + (ex.status === "mo" ? " Đang trong giờ thi, điểm tạm tính theo lần lưu gần nhất." : "")),
        el("div", { class: "row" }, btn("Chấm lại", act(async () => paint())), btn("Xuất Excel", () => excel(G))),
        table(head, G.map(row)), ...(X.length ? [el("h2", {}, "Tài khoản thi thử"), el("p", { class: "tip" }, "Không tính vào thống kê và tệp Excel."), table(head, X.map(row))] : []));
    }).catch(fail);
  }
  const CHS = De.CH.map((_, i) => i).slice(1);
  const names = () => { const p = [...papers.values()][0]; return p ? p.parts.map((x) => x.n) : []; };
  function detail(s, r) {
    const p = papers.get(s.id), k = keys.get(s.id), a = JSON.parse(att.get(s.id).ans);
    $("#dbody").replaceChildren(el("h2", {}, `${s.name}, ${hien(s.id)}: ${vn(r.total, 2)}/10`), ...p.items.map((it, i) => el("div", { class: "pv" }, el("b", {}, `Câu ${i + 1}, chương ${it.ch}: ${vn(r.items[it.id] * p.parts[it.part].pts, 2)}/${vn(p.parts[it.part].pts, 2)}`), De.explain(it, k[it.id].k, a[it.id]).map(([q, x, y, ok]) => el("p", { class: "tip" }, q, el("br"), el("span", { class: ok ? "ok-t" : "bad-t" }, x), ok ? null : `. Đáp án: ${y}`)))));
    $("#dlg").showModal();
  }
  function excel(G) {
    const rows = [["Mã SV", "Họ tên", "Lớp", "Điểm", ...CHS.map((c) => `Chương ${c}: ${De.CH[c]}`), ...names(), "Số lần rời trang", "Thời điểm rời trang", "Bắt đầu", "Nộp bài", "Trạng thái"], ...G.map(({ s, a, r, T }) => [hien(s.id), s.name, s.lop || "", r ? r.total : "", ...CHS.map((c) => (r && r.max[c] ? r.ch[c] : "")), ...names().map((_, i) => (r ? r.part[i] : "")), T, trail(s.id).filter((e) => HOT.includes(e.kind)).reverse().map((e) => full(e.left) + (e.back ? ` (${e.back.secs} giây)` : "")).join("; "), a ? full(a.started) : "", a && a.done ? full(a.done) : "", a ? status(a)[1] : "Không làm bài"])];
    const url = URL.createObjectURL(window.toXlsx(rows, "Điểm kiểm tra")); el("a", { href: url, download: `diem-kiem-tra-${ex.lop || "tat-ca"}-${new Date().toLocaleDateString("sv")}.xlsx` }).click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  /* ---------- Đợt kiểm tra và bộ đề ---------- */
  const setOf = (id) => menu.find((x) => x.id === id);
  const getBank = async (id) => { if (!banks[id]) { const b = await F.get(BK + id); if (!b) throw new Error("Chưa nạp bộ đề này."); banks[id] = JSON.parse(b.json); } return banks[id]; };
  const total = (b) => b.parts.reduce((s, p) => s + p.slots.length, 0);
  const info = (b) => b.parts.map((p) => `${p.slots.length} ${{ "Trắc nghiệm": "câu trắc nghiệm", "Điền chỗ trống": "câu điền chỗ trống", "Bài tương tác": "bài tương tác", "Trò chơi": "trò chơi", "Ghép nối": "câu ghép nối", "Viết code và công thức": "câu viết code, công thức", "Phân loại": "câu phân loại" }[p.n] || p.n}`).join(", ");
  /* Soạn đề cho những ai trong lớp chưa có */
  async function fill() {
    const have = new Set((await F.list(`exams/${ex.id}/keys`)).map((x) => x.id)), todo = De.mix(klass().filter((s) => !have.has(s.id))); if (!todo.length) return 0;
    if (!bo) throw new Error("Đợt này tạo từ đề cũ nên không soạn thêm đề được. Hãy tạo đợt mới và chọn bộ đề.");
    const B = await getBank(bo), O = De.orders(B, todo.length);
    for (let i = 0; i < todo.length; i += 40) { say(`Đang soạn đề, ${i}/${todo.length}…`); await F.commit(todo.slice(i, i + 40).flatMap((s, j) => { const m = De.make(B, O[i + j]); return [{ set: `exams/${ex.id}/papers/${s.id}`, data: { json: JSON.stringify(m.paper) } }, { set: `exams/${ex.id}/keys/${s.id}`, data: { json: JSON.stringify(m.key) } }]; })); }
    keys = papers = null; return todo.length;
  }
  const pin = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 9000 + 1000);
  /* Tạo một đợt cho một lớp rồi soạn đề, trả về số đề đã soạn */
  async function room(title, lop, minutes, pass, set, thu) {
    const id = Fire.uid(), B = await getBank(set), m = Math.min(180, Math.max(5, Math.round(+minutes || B.phut)));
    await F.commit([{ set: "exams/" + id, data: { title: title || "Kiểm tra", lop, minutes: m, status: "cho", hasCode: !!pass, show: false, thu: !!thu, q: total(B), info: info(B), made: NOW, ...owner } }, { set: `exams/${id}/private/code`, data: { code: pass, bo: set } }]);
    exams.unshift(await F.get("exams/" + id)); await choose(id); return fill();
  }
  async function saveBanks(L, v) {
    const left = menu.filter((x) => !L.some((b) => b.id === x.id)), M = [...left, ...L.map((b) => ({ id: b.id, ten: b.ten, muc: b.muc, mota: b.mota, phut: b.phut, info: info(b) }))].sort((a, b) => (a.id === "mau") - (b.id === "mau") || a.id.localeCompare(b.id));
    for (const b of L) { say(`Đang nạp ${b.ten}…`); await F.commit([{ set: BK + b.id, data: { json: JSON.stringify(b), at: NOW } }]); banks[b.id] = b; }
    await F.commit([{ set: BK + "muc-luc", data: { json: JSON.stringify(M), v: v || "", at: NOW } }]); menu = M;
  }
  /* Thẻ tạo bài kiểm tra: chọn lớp, chọn đề. Mọi thứ khác có sẵn giá trị, chỉ mở ra khi cần */
  function setup(v) {
    if (!menu.length || !lops().length) return v.replaceChildren(el("div", { class: "lab" }, el("h2", {}, "Chưa thiết lập"), el("p", {}, !menu.length ? "Tài khoản này chưa có bộ đề. Mở liên kết thiết lập một lần, bộ đề sẽ tự vào đây." : "Chưa có lớp nào. Thêm sinh viên ở thẻ Sinh viên.")));
    const count = (l) => roster.filter((s) => s.lop === l && !s.thu).length;
    const K = el("select", { id: "n-k" }, lops().map((l) => el("option", { value: l }, `${l} (${count(l)} SV)`))), S = el("select", { id: "n-b" }, menu.map((b) => el("option", { value: b.id }, `${b.ten} (${b.phut} phút)`)));
    const T = el("input", { type: "text", id: "n-t", maxlength: "80" }), M = el("input", { type: "number", id: "n-m", min: "5", max: "180" }), C = el("input", { type: "text", id: "n-c", maxlength: "12" }), H = el("input", { type: "checkbox", id: "n-h" }), list = el("div"), note = el("p", { class: "tip" });
    const only = el("p", {}, el("label", { for: "n-h" }, H, " Chỉ để tôi làm thử, sinh viên không nhìn thấy"));
    const auto = () => { only.hidden = !roster.some((s) => s.lop === K.value && s.thu); if (only.hidden) H.checked = false; const b = setOf(S.value), n = exams.filter((x) => x.lop === K.value && x.q && !x.thu && !/^Làm thử/.test(x.title)).length + 1; M.value = b.phut; T.value = b.id === "mau" ? `Làm thử ${b.phut} phút` : `Kiểm tra lần ${n}`; note.textContent = `${b.muc}. ${b.mota} Gồm ${b.info}, tổng 10 điểm.`; draw(); };
    const draw = () => { const L = exams.filter((x) => x.lop === K.value); list.replaceChildren(el("h2", {}, `Các lần kiểm tra của lớp này (${L.length})`), L.length ? table([["Tên"], ["Tạo lúc"], ["Phút", 1], ["Trạng thái"], [""]], L.map((x) => el("tr", {}, el("td", {}, x.title + (x.thu ? " (chỉ tài khoản thi thử)" : "")), el("td", {}, full(x.made)), el("td", { class: "n" }, String(x.minutes)), el("td", {}, { cho: "Chưa phát đề", mo: "Đang thi", dong: "Đã thu bài" }[x.status]),
      el("td", {}, el("div", { class: "acts" }, el("button", { type: "button", class: "link", onclick: act(async () => { tab = x.status === "dong" ? "diem" : "gs"; await choose(x.id); }) }, x.status === "dong" ? "Xem điểm" : "Mở"), x.status === "mo" ? null : el("button", { type: "button", class: "link del", onclick: sure("Xóa cả bài làm và điểm?", async () => { await choose(x.id); await wipe(); }) }, "Xóa")))))) : el("p", {}, "Chưa có lần nào.")); };
    if (ex && lops().includes(ex.lop)) K.value = ex.lop; K.onchange = S.onchange = auto; C.value = pin(); auto();
    v.replaceChildren(el("div", { class: "lab" }, el("div", { class: "form two" }, el("label", {}, "Lớp", K), el("label", {}, "Đề", S), btn("Tạo bài kiểm tra", act(async () => {
        if (!roster.some((s) => s.lop === K.value && (!H.checked || s.thu))) return say(H.checked ? "Lớp này chưa có tài khoản thi thử." : "Lớp này chưa có sinh viên.");
        const n = await room(T.value.trim(), K.value, M.value, C.value.trim(), S.value, H.checked); tab = "gs"; paint(); say(`Đã soạn ${n} đề. Đọc mã phòng cho lớp rồi bấm Bắt đầu làm bài khi sẵn sàng.`);
      }), "btn main")), note,
      only,
      el("details", {}, el("summary", {}, "Đổi tên, số phút, mã phòng"), el("div", { class: "form" }, el("label", {}, "Tên bài", T), el("label", {}, "Số phút", M), el("label", {}, "Mã phòng (bỏ trống nếu không dùng)", C)))), list);
  }
  /* Thẻ bộ đề: xem từng bộ, đáp án, và lớp nào đã dùng */
  function shelf(v) {
    if (!menu.length) return setup(v);
    const prev = el("div"), body = el("div", {}, el("p", {}, "Đang tải…"));
    v.replaceChildren(body, prev);
    Promise.all(exams.map((x) => F.get(`exams/${x.id}/private/code`).then((c) => [x, (c && c.bo) || ""]))).then((U) => {
      if (tab !== "de") return;
      body.replaceChildren(table([["Bộ đề"], ["Mức"], ["Phút", 1], ["Gồm"], ["Đã dùng cho"], [""]], menu.map((b) => { const used = U.filter(([x, i]) => i === b.id && !x.thu).map(([x]) => `${x.lop}: ${x.title}`); return el("tr", {}, el("td", {}, el("b", {}, b.ten), el("br"), b.mota || ""), el("td", {}, b.muc || ""), el("td", { class: "n" }, String(b.phut)), el("td", {}, b.info), el("td", {}, used.length ? used.join("; ") : "Chưa dùng"), el("td", {}, el("button", { type: "button", class: "link", onclick: act(async () => { sample(prev, await getBank(b.id)); prev.scrollIntoView({ behavior: "smooth" }); }) }, "Xem đề và đáp án"))); })),
        el("p", { class: "tip" }, KT.ghiDe || "Cả lớp làm chung một bộ đề. Mỗi sinh viên có thứ tự câu, thứ tự đáp án và số liệu khác nhau, còn dạng câu, độ khó và thang điểm giống nhau."));
    }).catch(fail);
  }
  function sample(box, B) {
    const m = De.make(B); box.replaceChildren(el("h2", {}, B.ten), el("p", { class: "tip" }, "Một đề lấy ngẫu nhiên từ bộ này, kèm đáp án. Mỗi sinh viên nhận một đề như vậy, khác nhau ở thứ tự câu" + (KT.mon ? " và thứ tự đáp án." : ", thứ tự đáp án và số liệu.")), ...m.paper.items.map((it, i) => { const b = el("div"); De.render(b, it, null); return el("div", { class: "pv" }, el("p", { class: "tip" }, `Câu ${i + 1}, chương ${it.ch}, ${vn(m.paper.parts[it.part].pts, 2)} điểm`), b, el("div", { class: "a" }, "Đáp án: " + De.explain(it, m.key[it.id].k, null).map((x, j) => (it.type === "mc" ? x[2] : `${it.type === "dien" ? `(${j + 1})` : x[0].length > 60 ? x[0].slice(0, 57) + "…" : x[0]}: ${x[2]}`)).join("; "))); }));
  }
  async function wipe() {
    for (const c of ["papers", "keys", "attempts", "events", "results", "private"]) { const L = await F.list(`exams/${ex.id}/${c}`); for (let i = 0; i < L.length; i += 300) await F.commit(L.slice(i, i + 300).map((x) => ({ del: `exams/${ex.id}/${c}/${x.id}` }))); }
    await F.commit([{ del: "exams/" + ex.id }]); exams = exams.filter((x) => x !== ex); await choose((exams[0] || {}).id); say("Đã xóa đợt kiểm tra.");
  }

  /* ---------- Sinh viên ---------- */
  /* Dán từ Excel: tìm ô mã SV, họ tên là các ô chữ liền sau (hoặc liền trước) nó */
  function read(text) {
    const out = [], bad = [];
    text.split(/\r?\n/).forEach((ln) => {
      if (!ln.trim()) return; const c = ln.split(/\t|;|,/).map((x) => x.normalize("NFC").replace(/\s+/g, " ").trim()).filter(Boolean);
      const isId = (x) => { const s = Fire.cleanSid(x); return /^[0-9A-Z]{6,15}$/.test(s) && (s.match(/\d/g) || []).length >= 4 && !/^\d{1,2}[./-]\d{1,2}[./-]\d{4}$/.test(x); };
      const word = (x) => /^[\p{L}\p{M}' ]+$/u.test(x), i = c.findIndex(isId); if (i < 0) { if (/\d/.test(ln)) bad.push(ln.trim()); return; }
      let n = []; for (let j = i + 1; j < c.length && word(c[j]); j++) n.push(c[j]); if (!n.length) for (let j = i - 1; j >= 0 && word(c[j]); j--) n.unshift(c[j]);
      while (n.length > 1 && /^(nam|nữ)$/i.test(n[n.length - 1]) && n.slice(0, -1).join(" ").includes(" ")) n.pop();
      const name = n.join(" ").slice(0, 60); name.length >= 2 ? out.push({ id: KT.pre + Fire.cleanSid(c[i]), name }) : bad.push(ln.trim());
    });
    return { out: [...new Map(out.map((s) => [s.id, s])).values()], bad };
  }
  /* Tạo tài khoản; nếu địa chỉ đã có người chiếm trước thì dùng số thứ tự kế tiếp */
  async function account(sid, from, pass) {
    for (let n = from; n < from + 20; n++) { try { await F.signUp(Fire.email(sid, n), pass || hien(sid)); return n; } catch (e) { if (!/EMAIL_EXISTS/.test(e.message)) throw e; } }
    throw new Error("Không tạo được tài khoản cho " + sid);
  }
  /* Tạo tài khoản cho cả lớp, trả về số tài khoản mới. Chạy lại được: ai có rồi thì chỉ cập nhật tên và lớp */
  async function enroll(list, lop) {
    let done = 0, made = 0;
    try {
      /* Lớp đông: chỉ ghi danh sách, tài khoản tự tạo khi sinh viên đăng nhập lần đầu */
      if (KT.tuTao) {
        const plain = list.filter((s) => !s.pass), W = [];
        for (const s of plain) { const r = roster.find((x) => x.id === s.id); if (!r) { W.push({ set: "roster/" + s.id, data: { name: s.name, lop, email: Fire.email(s.id, 0), n: 0, ...owner } }, { set: "logins/" + s.id, data: { n: 0 } }); made++; } else if (r.name !== s.name || r.lop !== lop) W.push({ set: "roster/" + s.id, merge: true, exists: true, data: { name: s.name, lop } }); }
        for (let i = 0; i < W.length; i += 300) { say(`${lop}: đang ghi danh sách…`); await F.commit(W.slice(i, i + 300)); }
        list = list.filter((s) => s.pass);
      }
      for (const s of list) {
        const r = roster.find((x) => x.id === s.id); say(`${lop}: đang tạo tài khoản ${done + 1}/${list.length}…`);
        if (!r) { const n = await account(s.id, 0, s.pass); await F.commit([{ set: "roster/" + s.id, data: { name: s.name, lop, email: Fire.email(s.id, n), n, ...owner, ...(s.thu ? { thu: true } : {}) } }, { set: "logins/" + s.id, data: { n } }]); made++; }
        else if (r.name !== s.name || r.lop !== lop) await F.commit([{ set: "roster/" + s.id, merge: true, exists: true, data: { name: s.name, lop } }]);
        done++;
      }
    } catch (e) {
      if (!/TOO_MANY/.test(e.message)) throw e;
      throw new Error(`${lop}: đã xong ${done}/${list.length}. Firebase chỉ cho tạo 100 tài khoản mỗi giờ từ một mạng. Bấm lại sau khoảng một giờ, hoặc đổi sang mạng điện thoại.`);
    } finally { roster = (await load1("roster")).sort(byName); }
    return made;
  }
  function people(v) {
    const L = el("input", { type: "text", id: "lop", maxlength: "40", list: "lops" }), T = el("textarea", { id: "ds", spellcheck: "false" }), P = el("div");
    const check = () => {
      const { out, bad } = read(T.value), lop = L.value.replace(/\s+/g, " ").trim(); if (!out.length) return P.replaceChildren(T.value.trim() ? el("p", { class: "bad-t" }, "Chưa nhận ra mã sinh viên nào.") : "");
      P.replaceChildren(el("p", {}, `Nhận ra ${out.length} sinh viên, ${out.filter((s) => !roster.some((r) => r.id === s.id)).length} người chưa có tài khoản. Kiểm tra lại họ tên rồi bấm tạo.`), bad.length ? el("p", { class: "bad-t" }, `Bỏ qua ${bad.length} dòng: ${bad.slice(0, 3).join(" | ")}`) : null || "", table([["Mã SV"], ["Họ tên"]], out.map((s) => el("tr", {}, el("td", {}, hien(s.id)), el("td", {}, s.name)))), btn(`Tạo tài khoản cho ${out.length} sinh viên`, act(async () => {
        if (!lop) return say("Hãy nhập tên lớp."); const made = await enroll(out, lop), done = out.length;
        T.value = ""; paint(); say(`Xong: ${made} tài khoản mới, ${done - made} người cập nhật thông tin. Tên đăng nhập và mật khẩu ban đầu là mã sinh viên.`);
      }), "btn main"));
    };
    T.oninput = L.oninput = check;
    v.replaceChildren(el("div", { class: "lab" }, el("h2", {}, "Thêm sinh viên"), el("div", { class: "form" }, el("label", {}, "Tên lớp", L)), el("datalist", { id: "lops" }, lops().map((l) => el("option", { value: l }))), el("label", { class: "f", for: "ds" }, "Chép các cột mã sinh viên và họ tên trong Excel rồi dán vào đây"), T, P),
      roster.length ? table([["Mã SV"], ["Họ tên"], ["Lớp"], [""]], roster.map((s) => el("tr", {}, el("td", {}, hien(s.id)), el("td", {}, s.name), el("td", {}, (s.lop || "") + (s.thu ? " (tài khoản thi thử)" : "")), el("td", {}, el("div", { class: "acts" },
        el("button", { type: "button", class: "link", onclick: sure("Bấm lần nữa để đặt lại", async () => { const n = KT.tuTao && !s.thu ? s.n + 1 : await account(s.id, s.n + 1), email = Fire.email(s.id, n); await F.commit([{ set: "roster/" + s.id, merge: true, exists: true, data: { email, n } }, { set: "logins/" + s.id, data: { n } }]); Object.assign(s, { email, n }); for (const x of exams.filter((x) => x.status === "mo")) await F.commit([{ set: `exams/${x.id}/attempts/${s.id}`, merge: true, exists: true, data: { email } }]).catch((e) => { if (e.status !== 404) throw e; }); say(`Mật khẩu của ${s.name} đã về mã sinh viên.`); }) }, "Đặt lại mật khẩu"),
        el("button", { type: "button", class: "link del", onclick: sure("Chắc chắn xóa?", async () => { await F.commit([{ del: "roster/" + s.id }, { del: "logins/" + s.id }]); roster = roster.filter((x) => x !== s); paint(); }) }, "Xóa")))))) : el("p", {}, "Chưa có sinh viên nào."));
  }

  if (F.ses) open(); else signOut();
})();
