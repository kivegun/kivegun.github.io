/* Rút đề, hiện câu, chấm câu; ba đề có đồng hồ, luyện theo phần, sổ câu sai. */
(function () {
  "use strict";
  const { $, $$, vn, game, Score, shuffle, part } = UI, { esc, kho, vong, rand, pick } = CNS;
  const N = KPDL[29], P = ONTHI.PHAN, D = Object.keys(P);
  const sid = () => Score.key().split("-").pop() || "x";
  const DAI = (q) => q.kieu === "mot" && q.o.indexOf(q.a) >= 0 && q.a.length > Math.max(...q.o.filter((x) => x !== q.a).map((x) => x.length));
  const NGAN = (q) => q.kieu === "mot" && q.a.length < Math.min(...q.o.filter((x) => x !== q.a).map((x) => x.length));
  const TEN = { mot: "Một đáp án", nhieu: "Chọn mọi ý đúng", dien: "Điền chỗ trống" };

  /* ---------- Rút đề ---------- */
  const gap = () => Score.data.seen.kho || (Score.data.seen.kho = {});
  function lay(ds, n) { const s = gap(); return shuffle(ds).sort((a, b) => (s[a.id] || 0) - (s[b.id] || 0)).slice(0, n); }
  const nho = (ds) => { const s = gap(); ds.forEach((q) => { if (!/^s-/.test(q.id)) s[q.id] = (s[q.id] || 0) + 1; }); };
  /* Giữ số câu có đáp án đúng dài nhất, ngắn nhất dưới mức cho phép để không đoán được theo độ dài */
  function can(de) {
    const m = de.filter((q) => q.kieu === "mot").length;
    [[DAI, 0.2], [NGAN, 0.3]].forEach(([f, tl]) => {
      for (let i = 0; i < de.length && de.filter(f).length > m * tl; i++) {
        if (!f(de[i]) || /^s-/.test(de[i].id)) continue;
        const co = new Set(de.map((q) => q.id)), th = lay(N.mot.filter((q) => q.d === de[i].d && !co.has(q.id) && !DAI(q) && !NGAN(q)), 1)[0];
        if (th) de[i] = th;
      }
    });
    return de;
  }
  const xao = (q) => (q.kieu === "mot" ? { ...q, o: shuffle(q.o) } : q.kieu === "nhieu" ? { ...q, o: shuffle([...q.dung, ...q.sai]) } : { ...q, doan: q.doan.map((x) => (x.chon ? { ...x, xep: shuffle(x.chon) } : x)) });
  function rut(loai) {
    let de = [];
    if (loai === "thi") { D.forEach((d) => { const s = d === "d5" ? 2 : d === "d8" || d === "d10" || d === "d2" ? 1 : 0; de.push(...lay(N.mot.filter((q) => q.d === d), P[d][1] - s)); for (let i = 0; i < s; i++) de.push(d === "d5" ? TUSINH.cc() : TUSINH.so(d)); }); }
    if (loai === "nhanh") { D.forEach((d) => de.push(...lay(N.mot.filter((q) => q.d === d), d === "d5" || d === "d8" ? 1 : 2))); de.push(TUSINH.cc(), TUSINH.so("d8")); }
    if (loai === "dudang") D.forEach((d) => de.push(...["mot", "nhieu", "dien"].flatMap((k) => lay(N[k].filter((q) => q.d === d), 1))));
    can(de); nho(de); Score.save();
    return shuffle(de).map(xao);
  }

  /* ---------- Hiện và chấm một câu ---------- */
  const bo = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[\s."'%]+/g, "");
  /* "đ" và "d" là hai điểm khác nhau của khoản 2 Điều 10, nên ô có đáp án một chữ cái thì giữ dấu */
  const go = (tl, da) => { const t = String(tl || "").trim(); return !!t && da.some((x) => (x.length === 1 && /[a-zđ]/i.test(x) ? t.toLowerCase().replace(/^điểm\s+/, "").normalize("NFC") === x.toLowerCase().normalize("NFC") : bo(x) === bo(t))); };
  const trong = (q, t) => t == null || (Array.isArray(t) && !t.some((x) => x !== "" && x != null));
  const xong = (q, t) => !trong(q, t) && (q.kieu !== "dien" || q.doan.filter((x) => typeof x !== "string").every((_, i) => t[i] !== "" && t[i] != null));
  function cham(q, t) {
    if (trong(q, t)) return 0;
    if (q.kieu === "mot") return t === q.a ? 1 : 0;
    if (q.kieu === "nhieu") { const d = t.filter((x) => q.dung.includes(x)).length; return Math.max(0, (d - (t.length - d)) / q.dung.length); }
    const o = q.doan.filter((x) => typeof x !== "string"); return o.filter((x, i) => (x.chon ? t[i] === x.chon[0] : go(t[i], x.go))).length / o.length;
  }
  /* khoa: đã chấm, tô đúng sai. doi(t) gọi mỗi khi đổi câu trả lời */
  function ve(k, q, t, khoa, doi) {
    const loai = `<span class="loai">${TEN[q.kieu]}</span>`;
    if (q.kieu === "dien") {
      let i = 0;
      k.innerHTML = `${loai}<p class="cho">${q.doan.map((x) => {
        if (typeof x === "string") return esc(x);
        const v = (t && t[i]) || "", c = khoa ? ((x.chon ? v === x.chon[0] : go(v, x.go)) ? "r" : "w") : "", n = i++;
        return (x.chon ? `<select class="${c}" data-i="${n}" aria-label="Chỗ trống ${n + 1}" ${khoa ? "disabled" : ""}><option value="">chọn</option>${x.xep.map((o) => `<option ${o === v ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>` : `<input type="text" class="${c}" data-i="${n}" aria-label="Chỗ trống ${n + 1}" value="${esc(v)}" autocomplete="off" autocapitalize="off" spellcheck="false" ${khoa ? "disabled" : ""}>`) + (khoa && c === "w" ? ` <b class="da">${esc((x.chon || x.go)[0])}</b>` : "");
      }).join("")}</p>`;
      $$("[data-i]", k).forEach((e) => (e.oninput = () => { const m = Array.from({ length: i }, (_, j) => $(`[data-i="${j}"]`, k).value); doi(m); }));
      return;
    }
    const nhieu = q.kieu === "nhieu", chon = nhieu ? t || [] : t == null ? [] : [t];
    k.innerHTML = `${loai}<p class="card-q">${esc(q.q)}</p>${nhieu && !khoa ? `<p class="note">Chọn mọi ý đúng. Chọn nhầm một ý thì mất phần điểm của một ý đúng.</p>` : ""}<div class="opts chu">${q.o.map((o, i) => {
      const c = chon.includes(o), d = nhieu ? q.dung.includes(o) : o === q.a;
      return `<button class="btn ${khoa ? (d ? "right" : c ? "wrong" : "") : ""}" type="button" aria-pressed="${c}" data-o="${i}" ${khoa ? "disabled" : ""}><i>${"ABCDEFG"[i]}</i><span>${esc(o)}${khoa && c ? `<small>bạn chọn</small>` : ""}</span></button>`;
    }).join("")}</div>`;
    $$("[data-o]", k).forEach((b) => (b.onclick = () => {
      const o = q.o[+b.dataset.o];
      if (nhieu) { const i = chon.indexOf(o); if (i >= 0) chon.splice(i, 1); else chon.push(o); b.setAttribute("aria-pressed", i < 0); doi(chon.slice()); }
      else { $$("[data-o]", k).forEach((x) => x.setAttribute("aria-pressed", x === b)); doi(o); }
    }));
  }

  /* ---------- Sổ câu sai, chỉ lưu trên máy ---------- */
  const so = { doc: () => kho.doc("sai-" + sid(), []), ghi(v) { kho.ghi("sai-" + sid(), v); document.dispatchEvent(new Event("so-sai")); },
    ket(q, d) { if (/^s-/.test(q.id)) return; const s = so.doc(), c = s.includes(q.id); if (d < 0.99 && !c) so.ghi([...s, q.id].slice(-200)); if (d >= 0.99 && c) so.ghi(s.filter((x) => x !== q.id)); } };
  const tim = (id) => N.mot.concat(N.nhieu, N.dien).find((q) => q.id === id);

  /* Thanh trên cao hai dòng ở điện thoại, đồng hồ phải nằm ngay dưới nó */
  const doThanh = () => document.documentElement.style.setProperty("--thanh", $(".bar").offsetHeight + "px");
  doThanh(); addEventListener("resize", doThanh); document.addEventListener("DOMContentLoaded", doThanh);
  /* ---------- Đề có đồng hồ ---------- */
  const DE = { thi: [60, 75], nhanh: [20, 25], dudang: [30, 40] };
  let dongHo = 0, dang = null; /* mỗi lúc chỉ một đề đang mở */
  const gio = (s) => { s = Math.max(0, Math.ceil(s)); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
  function de(el, act, loi) {
    const khoa = () => `de-${act}-${sid()}`, G = {};
    const tat = () => { if (dang === act) { clearInterval(dongHo); dang = null; } };
    function idle() {
      tat(); const c = kho.doc(khoa(), null);
      el.innerHTML = `<p>${loi}</p>${c ? `<p class="note">Bạn có một đề đang làm dở, đã trả lời ${c.tl.filter((t, i) => xong(c.de[i], t)).length}/${c.de.length} câu, ${c.han > Date.now() ? `còn ${gio((c.han - Date.now()) / 1000)}. Đồng hồ vẫn chạy khi bạn rời trang.` : "đã hết giờ."}</p>` : ""}<div class="row">${c ? `<button class="btn main" type="button" data-tiep>${c.han > Date.now() ? "Làm tiếp" : "Xem kết quả"}</button>` : ""}<button class="btn ${c ? "" : "main"}" type="button" data-moi>${c ? "Bỏ đề cũ, rút đề mới" : "Rút đề và bắt đầu"}</button></div>`;
      if (c) $("[data-tiep]", el).onclick = () => (c.han > Date.now() ? chay(c, false) : nop(c));
      $("[data-moi]", el).onclick = () => { const L = rut(act), t = Date.now(); chay({ de: L, tl: L.map(() => null), co: [], at: 0, bd: t, han: t + DE[act][1] * 6e4 }, true); };
    }
    function chay(c, moi) {
      if (dang && dang !== act) document.dispatchEvent(new CustomEvent("dung-de", { detail: dang }));
      clearInterval(dongHo); dang = act; let luuDuoc = kho.ghi(khoa(), c);
      const luu = () => (luuDuoc = kho.ghi(khoa(), c));
      el.innerHTML = `<div class="thi-dau"><b class="num dh" role="timer"></b><span class="num dem"></span><button class="btn" type="button" data-nop>Nộp bài</button></div><div class="hoi" hidden role="alertdialog" aria-label="Xác nhận nộp bài"></div><p class="num stt"></p><div class="k"></div>
        <div class="row dieu"><button class="btn" type="button" data-t>Câu trước</button><button class="btn main" type="button" data-s>Câu sau</button><button class="btn" type="button" data-co aria-pressed="false">Đánh dấu xem lại</button></div>
        <div class="o-so" role="group" aria-label="Chọn câu"></div><p class="note">Ô đậm là đã trả lời, ô có góc cam là đánh dấu xem lại.${luuDuoc ? " Bài được giữ trên trình duyệt này, lỡ đóng trang thì mở lại làm tiếp." : " Trình duyệt không cho lưu, đừng đóng trang khi đang làm."}</p>`;
      const os = $(".o-so", el); os.innerHTML = c.de.map((_, i) => `<button type="button">${i + 1}</button>`).join("");
      const O = $$("button", os);
      const son = (i) => { const x = xong(c.de[i], c.tl[i]), d = c.co.includes(i); O[i].className = `${x ? "x" : trong(c.de[i], c.tl[i]) ? "" : "n"} ${d ? "co" : ""}`; O[i].setAttribute("aria-label", `Câu ${i + 1}${x ? ", đã trả lời" : ""}${d ? ", xem lại" : ""}`); if (i === c.at) O[i].setAttribute("aria-current", "true"); else O[i].removeAttribute("aria-current"); };
      const dem = () => { $(".dem", el).textContent = `${c.tl.filter((t, i) => xong(c.de[i], t)).length}/${c.de.length} câu`; };
      const toi = (i, cuon) => {
        const cu = c.at; c.at = i; son(cu); son(i); luu();
        $(".stt", el).textContent = `Câu ${i + 1}/${c.de.length}`;
        ve($(".k", el), c.de[i], c.tl[i], false, (t) => { c.tl[i] = t; son(i); dem(); luu(); });
        $("[data-t]", el).disabled = i === 0; $("[data-s]", el).disabled = i === c.de.length - 1; $("[data-co]", el).setAttribute("aria-pressed", c.co.includes(i));
        if (cuon && el.getBoundingClientRect().top < 0) el.closest(".lab").scrollIntoView();
      };
      O.forEach((b, i) => { b.onclick = () => toi(i, true); son(i); });
      $("[data-t]", el).onclick = () => toi(c.at - 1, true); $("[data-s]", el).onclick = () => toi(c.at + 1, true);
      $("[data-co]", el).onclick = (e) => { const i = c.co.indexOf(c.at); if (i >= 0) c.co.splice(i, 1); else c.co.push(c.at); e.currentTarget.setAttribute("aria-pressed", i < 0); son(c.at); luu(); };
      $("[data-nop]", el).onclick = () => {
        const con = c.de.filter((q, i) => !xong(q, c.tl[i])).length, h = $(".hoi", el); h.hidden = false;
        h.innerHTML = `<p>${con ? `Còn ${con} câu chưa trả lời xong. ` : ""}${c.co.length ? `Bạn đánh dấu xem lại ${c.co.length} câu. ` : ""}Nộp bài bây giờ?</p><div class="row"><button class="btn main" type="button">Nộp</button><button class="btn" type="button">Làm tiếp</button></div>`;
        const [a, b] = $$(".btn", h); a.onclick = () => nop(c); b.onclick = () => { h.hidden = true; }; a.focus({ preventScroll: true });
      };
      const tik = () => { const s = (c.han - Date.now()) / 1000, d = $(".dh", el); if (!d) return tat(); d.textContent = gio(s); d.classList.toggle("gap", s < 300); if (s <= 0) nop(c, true); };
      dongHo = setInterval(tik, 500); tik(); dem(); toi(c.at); if (moi) el.closest(".lab").scrollIntoView();
    }
    function nop(c, het) {
      tat(); kho.ghi(khoa(), null);
      const d = c.de.map((q, i) => cham(q, c.tl[i])), n = c.de.length, sc = (d.reduce((a, b) => a + b, 0) / n) * 10, dung = d.filter((x) => x > 0.99).length;
      c.de.forEach((q, i) => so.ket(q, d[i])); G.g.t0 = Math.max(c.bd, Date.now() - DE[act][1] * 6e4);
      const theo = D.map((k) => { const I = c.de.map((q, i) => i).filter((i) => c.de[i].d === k); return { k, n: I.length, s: I.reduce((a, i) => a + d[i], 0) }; }).filter((x) => x.n).sort((a, b) => a.s / a.n - b.s / b.n);
      const yeu = theo.filter((x) => x.s / x.n < 0.6), xh = d.reduce((m, x, i) => (x <= 0.99 ? m + 1 : m), 0);
      el.innerHTML = `${het ? `<p class="note">Hết giờ, bài đã được nộp.</p>` : ""}<p class="card-q">Đúng ${dung}/${n} câu, đạt ${vn(sc, 1)}/10 điểm.</p>
        <p>${yeu.length ? `Nên học lại trước: ${yeu.slice(0, 3).map((x) => `<a href="../chuong-${P[x.k][2]}/">${P[x.k][0]}</a> (${P[x.k][3]})`).join(", ")}.` : "Không phần nào dưới 60%. Xem lại vài câu sai bên dưới rồi thử đề khác."}</p>
        <div class="phan-tich">${theo.map((x) => `<span>${P[x.k][0]}</span><i style="--w:${Math.round((x.s / x.n) * 100)}%" class="${x.s / x.n < 0.6 ? "y" : ""}"></i><span class="num">${vn(x.s, x.s % 1 ? 1 : 0)}/${x.n}</span>`).join("")}</div>
        <div class="row"><button class="btn main" type="button" data-moi>Làm đề khác</button><button class="btn" type="button" data-loc aria-pressed="true">Chỉ hiện câu sai (${xh})</button></div><div class="xem"></div>`;
      $("[data-moi]", el).onclick = () => { idle(); el.closest(".lab").scrollIntoView(); };
      const x = $(".xem", el), hien = (loc) => {
        const I = c.de.map((_, i) => i).filter((i) => !loc || d[i] <= 0.99); x.innerHTML = I.length ? "" : "<p>Không có câu sai.</p>";
        I.forEach((i) => { const m = document.createElement("article"), q = c.de[i]; m.innerHTML = `<p class="num">Câu ${i + 1}, ${P[q.d][0]}${trong(q, c.tl[i]) ? ", bỏ trống" : d[i] > 0.01 && d[i] < 0.99 ? `, được ${vn(d[i], 2)} điểm câu` : ""}</p><div class="k"></div><p class="giai">${esc(q.why)}</p>`; ve($(".k", m), q, c.tl[i], true); x.append(m); });
      };
      $("[data-loc]", el).onclick = (e) => { const b = e.currentTarget, l = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", l); hien(l); }; hien(true);
      el.closest(".lab").scrollIntoView();
      Score.done(act, { score: sc, ok: dung, total: n, miss: [...new Set(c.de.filter((_, i) => d[i] <= 0.99).map((q) => q.id))].slice(0, 40) });
    }
    document.addEventListener("dung-de", (e) => { if (e.detail === act) { dang = null; clearInterval(dongHo); idle(); } });
    G.g = game(act, idle);
  }

  /* ---------- Luyện từng câu, biết đúng sai ngay ---------- */
  const mucCau = (q) => ({ ve(k, ra) {
    let t = null; const h = document.createElement("div"), r = document.createElement("div"); r.className = "row"; r.innerHTML = `<button class="btn main" type="button" disabled>Trả lời</button>`; k.append(h, r);
    const b = $(".btn", r), cho = () => { b.disabled = !xong(q, t); };
    ve(h, q, null, false, (v) => { t = v; cho(); });
    b.onclick = () => { const d = cham(q, t); r.remove(); ve(h, q, t, true); so.ket(q, d); ra(d, `<p>${d > 0.99 ? "Đúng." : d > 0 ? `Đúng một phần, được ${Math.round(d * 100)}% điểm câu này.` : "Chưa đúng."} ${esc(q.why)}</p><p class="note">${P[q.d][0]}, xem lại <a href="../chuong-${P[q.d][2]}/">chương ${P[q.d][2]}</a> hoặc ${P[q.d][3]}.</p>`, q.id); };
  } });

  part(() => de($("#g-thi"), "thi", "60 câu một đáp án, 75 phút, chia theo mười phần của các buổi lý thuyết. Mỗi lần rút là một đề khác: câu bạn chưa gặp được ưu tiên, thứ tự câu và thứ tự lựa chọn đều xáo. Nên làm một mạch như đi thi thật."));
  part(() => de($("#g-nhanh"), "nhanh", "20 câu một đáp án, 25 phút, trải đủ mười phần. Hợp khi chỉ có nửa giờ."));
  part(() => de($("#g-dudang"), "dudang", "30 câu, 40 phút: 10 câu một đáp án, 10 câu phải chọn mọi ý đúng, 10 câu điền chỗ trống. Khó hơn đề thi vì không loại trừ được bằng cách đoán."));

  part(() => {
    const L = { d: "", k: "" }, chip = (id, ds, key) => { const e = $(id); e.innerHTML = ds.map(([v, t]) => `<button class="btn" type="button" data-v="${v}" aria-pressed="${v === L[key]}">${t}</button>`).join(""); $$(".btn", e).forEach((b) => (b.onclick = () => { L[key] = b.dataset.v; $$(".btn", e).forEach((x) => x.setAttribute("aria-pressed", x === b)); if (g.body.querySelector(".track")) bat(); })); };
    const g = vong($("#g-luyen"), "luyen", "Mỗi lượt 10 câu theo phần và dạng bạn chọn ở trên, trả lời xong biết ngay đúng sai và vì sao.", () => {
      let ds = [].concat(...(L.k ? [N[L.k]] : [N.mot, N.nhieu, N.dien])).filter((q) => !L.d || q.d === L.d), r;
      if (!L.k) { const n = L.d ? [5, 3, 2] : [5, 3, 2]; r = ["mot", "nhieu", "dien"].flatMap((k, i) => lay(ds.filter((q) => q.kieu === k), n[i])); if (r.length < 10) { const co = new Set(r); r.push(...lay(ds.filter((q) => !co.has(q)), 10 - r.length)); } } else r = lay(ds, 10);
      if (!L.k || L.k === "mot") can(r); nho(r); return shuffle(r).map(xao).map(mucCau);
    });
    const bat = () => g.start();
    chip("#l-phan", [["", "Tất cả"], ...D.map((d) => [d, P[d][0]])], "d"); chip("#l-dang", [["", "Trộn cả ba"], ...Object.entries(TEN)], "k");
  });

  /* Làm lại câu sai: không tính điểm, đúng thì ra khỏi sổ */
  part(() => {
    const el = $("#g-sai");
    const nghi = () => { const s = so.doc().map(tim).filter(Boolean); el.innerHTML = s.length ? `<p>Sổ đang giữ ${s.length} câu bạn từng trả lời sai. Làm đúng thì câu đó ra khỏi sổ. Phần này không tính điểm.</p><button class="btn main" type="button">Làm lại ${Math.min(10, s.length)} câu</button>` : `<p>Chưa có câu nào. Khi bạn trả lời sai ở phần thi thử hoặc luyện tập, câu đó tự vào đây.</p>`; const b = $(".btn", el); if (b) b.onclick = () => lam(shuffle(s).slice(0, 10).map(xao)); };
    let ban = false;
    const lam = (Q) => { ban = true; let i = 0; const buoc = () => { if (i >= Q.length) { ban = false; return nghi(); }
      el.innerHTML = `<p class="num">Câu ${i + 1}/${Q.length}</p><div class="k"></div><div class="say" aria-live="polite" hidden></div><div class="row"><button class="btn main" type="button" data-n hidden>${i + 1 < Q.length ? "Câu tiếp" : "Xong"}</button></div>`;
      mucCau(Q[i]).ve($(".k", el), (d, loi) => { const s = $(":scope > .say", el); s.hidden = false; CNS.say(s, loi, d > 0.99 ? "ok" : "no"); const b = $("[data-n]", el); b.hidden = false; b.onclick = () => { i++; buoc(); }; b.focus({ preventScroll: true }); }); }; buoc(); };
    document.addEventListener("so-sai", () => { if (!ban) nghi(); }); document.addEventListener("player", () => { ban = false; nghi(); }); document.addEventListener("score", () => { if (!ban) nghi(); }); nghi();
  });
  window.OT = { rut, cham, DAI, NGAN, go };
})();
