/* Quản lý bài kiểm tra: tài khoản sinh viên, soạn đề, phát đề, giám sát, chấm và công bố điểm.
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
  let roster = [], exams = [], bank = null, ex = null, code = "", tab = "gs", att = new Map(), evs = new Map(), lastA = null, lastE = null, tm = 0, tk = 0, keys = null, papers = null, sound = true, busy = false;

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
      [roster, exams] = await Promise.all([F.list("roster"), F.list("exams")]); roster.sort(byName); exams.sort((a, b) => b.made - a.made);
      say(""); tab = exams.length ? "gs" : roster.length ? "ky" : "sv"; await choose((exams.find((x) => x.status === "mo") || exams[0] || {}).id);
    } catch (x) { fail(x); }
  }
  function fail(x) { if (x.status === 401) return signOut(Fire.explain(x)); say(Fire.explain(x)); }
  /* Chạy một việc, khóa nút trong lúc chờ và báo lỗi nếu có */
  const act = (fn) => async (e) => { const b = e.currentTarget; if (busy) return; busy = true; b.disabled = true; try { await fn(b); } catch (x) { fail(x); } busy = false; b.disabled = false; };
  const sure = (text, fn) => { const f = act(fn); return (e) => { const b = e.currentTarget; if (b.dataset.sure) { b.textContent = b.dataset.old; delete b.dataset.sure; return f(e); } b.dataset.sure = 1; b.dataset.old = b.textContent; b.textContent = text; setTimeout(() => { if (b.dataset.sure) { delete b.dataset.sure; b.textContent = b.dataset.old; } }, 5000); }; };
  const btn = (t, fn, cls) => el("button", { type: "button", class: cls || "btn", onclick: fn }, t);
  const table = (head, rows) => el("div", { class: "lab tb" }, el("table", {}, el("thead", {}, el("tr", {}, head.map(([h, n]) => el("th", { class: n ? "n" : "" }, h)))), el("tbody", {}, rows)));
  const klass = () => (ex ? roster.filter((s) => !ex.lop || s.lop === ex.lop) : []);
  const lops = () => [...new Set(roster.map((s) => s.lop).filter(Boolean))].sort();

  /* ---------- Chọn kỳ, theo dõi ---------- */
  async function choose(id) {
    clearTimeout(tm); ex = exams.find((x) => x.id === id) || null; att = new Map(); evs = new Map(); lastA = lastE = keys = papers = null; code = "";
    $("#ex").replaceChildren(...(exams.length ? exams.map((x) => el("option", { value: x.id, selected: x === ex }, `${x.title}${x.lop ? ", " + x.lop : ""} (${{ cho: "chưa phát đề", mo: "đang thi", dong: "đã thu bài" }[x.status]})`)) : [el("option", {}, "Chưa có kỳ nào")]));
    if (ex) { const c = await F.get(`exams/${ex.id}/private/code`); code = c ? c.code : ""; await pull(); }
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
    document.querySelectorAll("[data-tab]").forEach((x) => x.setAttribute("aria-selected", x.dataset.tab === tab)); clearInterval(tk);
    const v = $("#view2"), f = { gs: watch, diem: marks, ky: setup, sv: people }[tab];
    if (!ex && (tab === "gs" || tab === "diem")) return v.replaceChildren(el("p", {}, "Chưa có kỳ kiểm tra. Tạo ở thẻ Kỳ kiểm tra và đề."));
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
  const line = (e, who) => el("li", { class: HOT.includes(e.kind) ? "hot" : "" }, el("time", {}, who ? hms(e.left) : full(e.left)), `${who ? `${e.name} (${e.sid}) ` : ""}${KIND[e.kind] || e.kind}${e.back ? `, quay lại sau ${e.back.secs} giây` : ""}${e.kind === "mo-lai" && e.secs ? `, cộng ${e.secs} phút` : ""}`);
  function watch(v) {
    const L = klass(), all = [...L, ...[...att.values()].filter((a) => !L.some((s) => s.id === a.id)).map((a) => ({ id: a.id, name: a.name }))];
    const rows = all.map((s) => ({ s, a: att.get(s.id), st: status(att.get(s.id)), T: trail(s.id).filter((e) => HOT.includes(e.kind)) })).sort((x, y) => x.st[2] - y.st[2] || byName(x.s, y.s));
    const n = (f) => rows.filter(f).length, clock = el("span", { class: "t" }), R = el("div", { class: "row" }), old = $(".feed") && $(".feed").scrollTop;
    const tick = () => (clock.textContent = ex.status === "mo" ? (() => { const s = Math.max(0, Math.ceil((endAt() - F.now()) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; })() : `${ex.minutes}:00`);
    if (ex.status === "cho") R.append(btn("Bắt đầu làm bài", sure(`Bấm lần nữa để phát đề cho ${L.length} sinh viên`, begin), "btn main"));
    if (ex.status === "mo") R.append(btn("Thêm 5 phút", act(() => patch({ minutes: ex.minutes + 5 }))), btn("Thu bài", sure("Bấm lần nữa để thu bài cả lớp", () => patch({ status: "dong", closedAt: NOW })), "btn main"));
    if (ex.status === "dong") R.append(btn("Mở lại kỳ này", sure("Bấm lần nữa để mở lại", () => patch({ status: "mo" }))));
    v.replaceChildren(el("div", { class: "lab head" }, el("div", {}, clock, el("small", {}, { cho: "chưa bắt đầu", mo: "còn lại", dong: "đã thu bài" }[ex.status])), code ? el("div", {}, el("span", { class: "c" }, code), el("small", {}, "mã phòng thi, đọc cho cả lớp")) : null, R),
      el("div", { class: "sum" }, [[L.length, "sinh viên"], [n((r) => r.a), "đã vào"], [n((r) => r.st[0] === "nop"), "đã nộp"], [n((r) => r.T.length), "từng rời trang"], [n((r) => r.st[0] === "khoa"), "đang bị khóa"]].map(([b, t]) => el("div", {}, el("b", {}, vn(b)), el("span", {}, t)))),
      el("div", { class: "lab" }, el("h2", {}, "Cảnh báo"), evs.size ? el("ul", { class: "feed" }, trail().slice(0, 200).map((e) => line(e, 1))) : el("p", {}, "Chưa có ai rời trang thi.")),
      table([["Mã SV"], ["Họ tên"], ["Trạng thái"], ["Đã làm", 1], ["Lần rời", 1], ["Rời gần nhất"], ["Lưu gần nhất"], [""]], rows.map(({ s, a, st, T }) => el("tr", { class: st[0] === "khoa" ? "khoa" : "" }, el("td", {}, s.id), el("td", {}, el("button", { type: "button", class: "link", onclick: () => history(s) }, s.name)), el("td", {}, el("span", { class: "st " + st[0] }, st[1])), el("td", { class: "n" }, a ? `${a.n}/28` : "–"), el("td", { class: "n" }, String(T.length)), el("td", {}, T[0] ? full(T[0].left) : "–"), el("td", {}, a ? hms(a.at) : "–"),
        el("td", {}, a && ex.status === "mo" ? el("div", { class: "acts" }, el("button", { type: "button", class: "link", onclick: () => unlock(a) }, "Cho làm tiếp"), a.status === "lam" ? el("button", { type: "button", class: "link del", onclick: sure("Chắc chắn khóa?", () => lockOne(a)) }, "Khóa") : null) : "")))));
    if (old) $(".feed").scrollTop = old; tick(); if (ex.status === "mo") tk = setInterval(tick, 1000);
  }
  function history(s) { const T = trail(s.id); $("#dbody").replaceChildren(el("h2", {}, `${s.name}, ${s.id}`), T.length ? el("ul", { class: "feed", style: "max-height:none" }, T.map((e) => line(e))) : el("p", {}, "Không có lần rời trang nào.")); $("#dlg").showModal(); }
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
      if (tab !== "diem") return; const G = graded(), D = G.filter((g) => g.r), C = [1, 2, 3, 4, 5, 6], avg = D.length ? D.reduce((t, g) => t + g.r.total, 0) / D.length : 0;
      v.replaceChildren(el("div", { class: "sum" }, [[vn(D.length), "bài có điểm"], [vn(avg, 2), "điểm trung bình"], [vn(D.filter((g) => g.r.total >= 5).length), "bài từ 5 điểm"], [ex.show ? "Có" : "Chưa", "công bố cho sinh viên"]].map(([b, t]) => el("div", {}, el("b", {}, b), el("span", {}, t)))),
        ex.status === "mo" ? el("p", { class: "tip" }, "Đang trong giờ thi, điểm tạm tính theo lần lưu gần nhất.") : "",
        el("div", { class: "row" }, btn("Chấm lại", act(async () => paint())), btn("Xuất Excel", () => excel(G)), ex.status === "dong" ? (ex.show ? btn("Ẩn điểm", act(() => patch({ show: false }))) : btn("Công bố điểm", sure("Bấm lần nữa để sinh viên xem được điểm", () => publish(D)), "btn main")) : null),
        table([["Mã SV"], ["Họ tên"], ["Điểm", 1], ...C.map((c) => ["Ch. " + c, 1]), ["Trắc nghiệm", 1], ["Tương tác", 1], ["Trò chơi", 1], ["Lần rời", 1], ["Trạng thái"]], G.map(({ s, a, r, T }) => el("tr", {}, el("td", {}, s.id), el("td", {}, r ? el("button", { type: "button", class: "link", onclick: () => detail(s, r) }, s.name) : s.name), el("td", { class: "n" }, el("b", {}, r ? vn(r.total, 2) : "–")), C.map((c) => el("td", { class: "n" }, r ? vn(r.ch[c], 2) : "–")), [0, 1, 2].map((i) => el("td", { class: "n" }, r ? vn(r.part[i], 2) : "–")), el("td", { class: "n" }, String(T)), el("td", {}, el("span", { class: "st " + status(a)[0] }, a ? status(a)[1] : "Không làm bài"))))));
    }).catch(fail);
  }
  function detail(s, r) {
    const p = papers.get(s.id), k = keys.get(s.id), a = JSON.parse(att.get(s.id).ans);
    $("#dbody").replaceChildren(el("h2", {}, `${s.name}, ${s.id}: ${vn(r.total, 2)}/10`), ...p.items.map((it, i) => el("div", { class: "pv" }, el("b", {}, `Câu ${i + 1}, chương ${it.ch}: ${vn(r.items[it.id] * p.parts[it.part].pts, 2)}/${vn(p.parts[it.part].pts, 2)}`), De.explain(it, k[it.id].k, a[it.id]).map(([q, x, y, ok]) => el("p", { class: "tip" }, q, el("br"), el("span", { class: ok ? "ok-t" : "bad-t" }, x), ok ? null : `. Đáp án: ${y}`)))));
    $("#dlg").showModal();
  }
  async function publish(D) {
    for (let i = 0; i < D.length; i += 200) await F.commit(D.slice(i, i + 200).map(({ s, r }) => ({ set: `exams/${ex.id}/results/${s.id}`, data: { total: r.total, ch: r.ch, max: r.max, at: NOW } })));
    await patch({ show: true }); say("Đã công bố. Sinh viên đăng nhập trang kiểm tra để xem điểm.");
  }
  function excel(G) {
    const rows = [["Mã SV", "Họ tên", "Lớp", "Điểm", ...[1, 2, 3, 4, 5, 6].map((c) => `Chương ${c}: ${De.CH[c]}`), "Trắc nghiệm", "Tương tác", "Trò chơi", "Số lần rời trang", "Thời điểm rời trang", "Bắt đầu", "Nộp bài", "Trạng thái"], ...G.map(({ s, a, r, T }) => [s.id, s.name, s.lop || "", r ? r.total : "", ...[1, 2, 3, 4, 5, 6].map((c) => (r ? r.ch[c] : "")), ...[0, 1, 2].map((i) => (r ? r.part[i] : "")), T, trail(s.id).filter((e) => HOT.includes(e.kind)).reverse().map((e) => full(e.left) + (e.back ? ` (${e.back.secs} giây)` : "")).join("; "), a ? full(a.started) : "", a && a.done ? full(a.done) : "", a ? status(a)[1] : "Không làm bài"])];
    const url = URL.createObjectURL(window.toXlsx(rows, "Điểm kiểm tra")); el("a", { href: url, download: `diem-kiem-tra-${ex.lop || "tat-ca"}-${new Date().toLocaleDateString("sv")}.xlsx` }).click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  /* ---------- Kỳ kiểm tra và đề ---------- */
  const getBank = async () => { if (!bank) { const b = await F.get("bank/main"); bank = b ? JSON.parse(b.json) : null; } return bank; };
  /* Soạn đề cho những ai trong lớp chưa có */
  async function fill() {
    const B = await getBank(); if (!B) throw new Error("Chưa nạp ngân hàng câu hỏi.");
    const have = new Set((await F.list(`exams/${ex.id}/keys`)).map((x) => x.id)), todo = De.mix(klass().filter((s) => !have.has(s.id))), O = De.orders(B, todo.length);
    for (let i = 0; i < todo.length; i += 40) { say(`Đang soạn đề, ${i}/${todo.length}…`); await F.commit(todo.slice(i, i + 40).flatMap((s, j) => { const m = De.make(B, O[i + j]); return [{ set: `exams/${ex.id}/papers/${s.id}`, data: { json: JSON.stringify(m.paper) } }, { set: `exams/${ex.id}/keys/${s.id}`, data: { json: JSON.stringify(m.key) } }]; })); }
    keys = papers = null; return todo.length;
  }
  const pin = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 9000 + 1000);
  /* Tạo một kỳ cho một lớp rồi soạn đề, trả về số đề đã soạn */
  async function room(title, lop, minutes, pass) {
    const id = Fire.uid(), m = Math.min(180, Math.max(5, Math.round(+minutes || 60)));
    await F.commit([{ set: "exams/" + id, data: { title: title || "Kiểm tra", lop, minutes: m, status: "cho", hasCode: !!pass, show: false, made: NOW } }, { set: `exams/${id}/private/code`, data: { code: pass } }]);
    exams.unshift(await F.get("exams/" + id)); await choose(id); return fill();
  }
  const saveBank = async (b) => { await F.commit([{ set: "bank/main", data: { json: JSON.stringify(b), at: NOW } }]); bank = b; };
  const isBank = (b) => { try { De.make(b); return !!b.plan; } catch (e) { return false; } };
  /* Tệp phòng thi { bank?, rooms: [{ lop, title, minutes, students: [{ id, name }] }] }: tạo tài khoản, kỳ kiểm tra và đề cho nhiều lớp một lượt */
  function pack(box, f) {
    const R = f.rooms, ids = R.flatMap((r) => r.students.map((s) => s.id)), move = R.flatMap((r) => r.students.filter((s) => { const o = roster.find((x) => x.id === s.id); return o && o.lop && o.lop !== r.lop; }));
    if (new Set(ids).size < ids.length) return box.replaceChildren(el("p", { class: "bad-t" }, "Có sinh viên nằm ở hai lớp trong tệp này."));
    box.replaceChildren(...R.map((r) => el("details", {}, el("summary", {}, `${r.title}, lớp ${r.lop}: ${r.students.length} sinh viên, ${r.minutes} phút`), table([["Mã SV"], ["Họ tên"]], r.students.map((s) => el("tr", {}, el("td", {}, s.id), el("td", {}, s.name)))))),
      move.length ? el("p", { class: "bad-t" }, `${move.length} sinh viên đang ở lớp khác sẽ chuyển sang lớp trong tệp: ${move.slice(0, 5).map((s) => s.name).join(", ")}${move.length > 5 ? "…" : ""}`) : "",
      el("div", { class: "row" }, btn(`Tạo ${R.length} phòng thi`, act(async () => {
        if (!(await getBank())) { if (!isBank(f.bank)) return say("Hãy nạp ngân hàng câu hỏi trước."); say("Đang nạp ngân hàng câu hỏi…"); await saveBank(f.bank); }
        let made = 0, n = 0;
        for (const r of R) {
          made += await enroll(r.students, r.lop);
          const old = exams.find((x) => x.status === "cho" && x.lop === r.lop && x.title === r.title);
          if (old) { await choose(old.id); n += await fill(); } else n += await room(r.title, r.lop, r.minutes, pin());
        }
        tab = "gs"; paint(); say(`Đã có ${R.length} phòng thi, thêm ${made} tài khoản và ${n} đề. Chọn phòng ở ô Kỳ kiểm tra; đề chỉ mở khi bấm Bắt đầu làm bài.`);
      }), "btn main")));
  }
  function setup(v) {
    const file = el("input", { type: "file", accept: ".json", id: "bk" }), info = el("p", { role: "status" }, "Đang kiểm tra ngân hàng câu hỏi…"), prev = el("div");
    const T = el("input", { type: "text", id: "n-t", maxlength: "80" }), M = el("input", { type: "number", id: "n-m", min: "5", max: "180" }), C = el("input", { type: "text", id: "n-c", maxlength: "12" }), K = el("select", { id: "n-k" }, lops().map((l) => el("option", { value: l }, `${l} (${roster.filter((s) => s.lop === l).length} SV)`)), el("option", { value: "" }, `Tất cả (${roster.length} SV)`));
    T.value = "Kiểm tra Khai phá dữ liệu"; M.value = 60; C.value = pin();
    const tell = () => (info.textContent = bank ? `Đã có ${bank.mc.length} câu trắc nghiệm và ${Object.values(bank.tasks).reduce((s, t) => s + t.length, 0)} bài tương tác, trò chơi.` : "Chưa có ngân hàng câu hỏi. Chọn tệp ngan-hang-de.json để nạp.");
    file.onchange = async () => { try { const b = JSON.parse(await file.files[0].text()); if (!isBank(b)) throw new Error(); info.textContent = "Đang nạp…"; await saveBank(b); tell(); } catch (x) { info.textContent = x.status || x.net ? Fire.explain(x) : "Tệp này không phải ngân hàng câu hỏi."; } };
    const many = el("input", { type: "file", accept: ".json", id: "rooms" }), plan = el("div");
    many.onchange = async () => {
      let f = null; try { f = JSON.parse(await many.files[0].text()); } catch (e) {}
      const fine = f && Array.isArray(f.rooms) && f.rooms.length && f.rooms.every((r) => r.lop && r.title && r.minutes && Array.isArray(r.students) && r.students.length && r.students.every((s) => s.name && s.id && Fire.cleanSid(s.id) === s.id));
      fine ? pack(plan, f) : plan.replaceChildren(el("p", { class: "bad-t" }, "Tệp này không phải danh sách phòng thi."));
    };
    v.replaceChildren(el("div", { class: "lab" }, el("h2", {}, "Tạo nhiều phòng thi từ tệp"), el("p", {}, "Một tệp chứa sẵn danh sách từng lớp. Trang sẽ tạo tài khoản, mỗi lớp một phòng, và đề riêng cho từng sinh viên."), el("label", { class: "f", for: "rooms" }, "Chọn tệp phòng thi"), many, plan),
      el("div", { class: "lab" }, el("h2", {}, "Ngân hàng câu hỏi"), info, el("label", { class: "f", for: "bk" }, "Nạp hoặc thay ngân hàng"), file,
      el("div", { class: "row" }, btn("Xem thử một đề", act(async () => { if (await getBank()) sample(prev); })), btn("Xem mọi câu trắc nghiệm", act(async () => { const b = await getBank(); if (b) prev.replaceChildren(...[1, 2, 3, 4, 5, 6].map((c) => el("div", { class: "pv" }, el("h2", {}, `Chương ${c}. ${De.CH[c]}`), b.mc.filter((q) => q.ch === c).map((q) => el("p", {}, `${q.q} `, el("br"), el("span", { class: "ok-t" }, q.o[0]), " / " + q.o.slice(1).join(" / ")))))); }))), prev),
      el("div", { class: "lab" }, el("h2", {}, "Tạo kỳ kiểm tra"), el("div", { class: "form" }, el("label", {}, "Tên bài", T), el("label", {}, "Lớp", K), el("label", {}, "Số phút", M), el("label", {}, "Mã phòng thi (bỏ trống nếu không dùng)", C), btn("Tạo và soạn đề", act(async () => {
        if (!(await getBank())) return say("Hãy nạp ngân hàng câu hỏi trước."); if (!roster.some((s) => !K.value || s.lop === K.value)) return say("Chưa có sinh viên. Tạo ở thẻ Sinh viên trước.");
        const n = await room(T.value.trim(), K.value, M.value, C.value.trim()); tab = "gs"; paint(); say(`Đã soạn ${n} đề riêng. Đề chỉ mở khi bấm Bắt đầu làm bài.`);
      }), "btn main")), el("p", { class: "tip" }, "Mã phòng thi giúp người không có mặt trong phòng không vào thi được, kể cả khi biết mật khẩu của bạn mình.")),
      ex ? el("div", { class: "lab" }, el("h2", {}, "Kỳ đang chọn"), el("p", {}, `${ex.title}${ex.lop ? ", " + ex.lop : ""}. Xóa kỳ sẽ xóa đề, bài làm, điểm và nhật ký của kỳ này.`), btn("Xóa kỳ này", sure("Bấm lần nữa để xóa vĩnh viễn", wipe))) : "");
    getBank().then(tell).catch(fail);
  }
  function sample(box) {
    const m = De.make(bank); box.replaceChildren(el("p", { class: "tip" }, "Một đề mẫu lấy ngẫu nhiên, kèm đáp án. Bấm lại để xem đề khác."), ...m.paper.items.map((it, i) => { const b = el("div"); De.render(b, it, null); return el("div", { class: "pv" }, el("p", { class: "tip" }, `Câu ${i + 1}, chương ${it.ch}, ${vn(m.paper.parts[it.part].pts, 2)} điểm`), b, el("div", { class: "a" }, "Đáp án: " + De.explain(it, m.key[it.id].k, null).map((x) => (it.type === "mc" ? x[2] : `${x[0].length > 60 ? x[0].slice(0, 57) + "…" : x[0]}: ${x[2]}`)).join("; "))); }));
  }
  async function wipe() {
    for (const c of ["papers", "keys", "attempts", "events", "results", "private"]) { const L = await F.list(`exams/${ex.id}/${c}`); for (let i = 0; i < L.length; i += 300) await F.commit(L.slice(i, i + 300).map((x) => ({ del: `exams/${ex.id}/${c}/${x.id}` }))); }
    await F.commit([{ del: "exams/" + ex.id }]); exams = exams.filter((x) => x !== ex); await choose((exams[0] || {}).id); say("Đã xóa kỳ kiểm tra.");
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
      const name = n.join(" ").slice(0, 60); name.length >= 2 ? out.push({ id: Fire.cleanSid(c[i]), name }) : bad.push(ln.trim());
    });
    return { out: [...new Map(out.map((s) => [s.id, s])).values()], bad };
  }
  /* Tạo tài khoản; nếu địa chỉ đã có người chiếm trước thì dùng số thứ tự kế tiếp */
  async function account(sid, from) {
    for (let n = from; n < from + 20; n++) { try { await F.signUp(Fire.email(sid, n), sid); return n; } catch (e) { if (!/EMAIL_EXISTS/.test(e.message)) throw e; } }
    throw new Error("Không tạo được tài khoản cho " + sid);
  }
  /* Tạo tài khoản cho cả lớp, trả về số tài khoản mới. Chạy lại được: ai có rồi thì chỉ cập nhật tên và lớp */
  async function enroll(list, lop) {
    let done = 0, made = 0;
    try {
      for (const s of list) {
        const r = roster.find((x) => x.id === s.id); say(`${lop}: đang tạo tài khoản ${done + 1}/${list.length}…`);
        if (!r) { const n = await account(s.id, 0); await F.commit([{ set: "roster/" + s.id, data: { name: s.name, lop, email: Fire.email(s.id, n), n } }, { set: "logins/" + s.id, data: { n } }]); made++; }
        else if (r.name !== s.name || r.lop !== lop) await F.commit([{ set: "roster/" + s.id, merge: true, exists: true, data: { name: s.name, lop } }]);
        done++;
      }
    } catch (e) {
      if (!/TOO_MANY/.test(e.message)) throw e;
      throw new Error(`${lop}: đã xong ${done}/${list.length}. Firebase chỉ cho tạo 100 tài khoản mỗi giờ từ một mạng. Bấm lại sau khoảng một giờ, hoặc đổi sang mạng điện thoại.`);
    } finally { roster = (await F.list("roster")).sort(byName); }
    return made;
  }
  function people(v) {
    const L = el("input", { type: "text", id: "lop", maxlength: "40", list: "lops" }), T = el("textarea", { id: "ds", spellcheck: "false" }), P = el("div");
    const check = () => {
      const { out, bad } = read(T.value), lop = L.value.replace(/\s+/g, " ").trim(); if (!out.length) return P.replaceChildren(T.value.trim() ? el("p", { class: "bad-t" }, "Chưa nhận ra mã sinh viên nào.") : "");
      P.replaceChildren(el("p", {}, `Nhận ra ${out.length} sinh viên, ${out.filter((s) => !roster.some((r) => r.id === s.id)).length} người chưa có tài khoản. Kiểm tra lại họ tên rồi bấm tạo.`), bad.length ? el("p", { class: "bad-t" }, `Bỏ qua ${bad.length} dòng: ${bad.slice(0, 3).join(" | ")}`) : null || "", table([["Mã SV"], ["Họ tên"]], out.map((s) => el("tr", {}, el("td", {}, s.id), el("td", {}, s.name)))), btn(`Tạo tài khoản cho ${out.length} sinh viên`, act(async () => {
        if (!lop) return say("Hãy nhập tên lớp."); const made = await enroll(out, lop), done = out.length;
        T.value = ""; paint(); say(`Xong: ${made} tài khoản mới, ${done - made} người cập nhật thông tin. Tên đăng nhập và mật khẩu ban đầu là mã sinh viên.`);
      }), "btn main"));
    };
    T.oninput = L.oninput = check;
    v.replaceChildren(el("div", { class: "lab" }, el("h2", {}, "Thêm sinh viên"), el("div", { class: "form" }, el("label", {}, "Tên lớp", L)), el("datalist", { id: "lops" }, lops().map((l) => el("option", { value: l }))), el("label", { class: "f", for: "ds" }, "Chép các cột mã sinh viên và họ tên trong Excel rồi dán vào đây"), T, P),
      roster.length ? table([["Mã SV"], ["Họ tên"], ["Lớp"], [""]], roster.map((s) => el("tr", {}, el("td", {}, s.id), el("td", {}, s.name), el("td", {}, s.lop || ""), el("td", {}, el("div", { class: "acts" },
        el("button", { type: "button", class: "link", onclick: sure("Bấm lần nữa để đặt lại", async () => { const n = await account(s.id, s.n + 1), email = Fire.email(s.id, n); await F.commit([{ set: "roster/" + s.id, merge: true, exists: true, data: { email, n } }, { set: "logins/" + s.id, data: { n } }]); Object.assign(s, { email, n }); for (const x of exams.filter((x) => x.status === "mo")) await F.commit([{ set: `exams/${x.id}/attempts/${s.id}`, merge: true, exists: true, data: { email } }]).catch((e) => { if (e.status !== 404) throw e; }); say(`Mật khẩu của ${s.name} đã về mã sinh viên.`); }) }, "Đặt lại mật khẩu"),
        el("button", { type: "button", class: "link del", onclick: sure("Chắc chắn xóa?", async () => { await F.commit([{ del: "roster/" + s.id }, { del: "logins/" + s.id }]); roster = roster.filter((x) => x !== s); paint(); }) }, "Xóa")))))) : el("p", {}, "Chưa có sinh viên nào."));
  }

  if (F.ses) open(); else signOut();
})();
