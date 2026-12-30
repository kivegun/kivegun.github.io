/* Ô code Python trên trang. May.cell(el, {code, nho}) và May.bai(el, act, make) là bài tập chấm tự động. */
(function () {
  "use strict";
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const src = document.currentScript.src.replace(/python\.js.*/, "");
  let w = null, n = 0, tep = [["banhang.csv", DuLieu.csv()]], gui = false; const wait = new Map();
  function worker() {
    if (w) return w;
    w = new Worker(src + "may-python.js?v=f9aaa5e5", { type: "module" }); gui = false;
    w.onmessage = (e) => { const j = wait.get(e.data.id); if (!j) return; if (e.data.xong) { wait.delete(e.data.id); j.ok(e.data); } else j.tt(e.data.tt); };
    w.onerror = () => { const all = [...wait.values()]; wait.clear(); w = null; all.forEach((j) => j.ok({ out: "", kq: { hong: "Trình duyệt không mở được Python." } })); };
    return w;
  }
  function run(code, cham, tt) { return new Promise((ok) => { const id = ++n, k = worker(); wait.set(id, { ok, tt: tt || (() => {}) }); k.postMessage({ id, code, cham, tep: gui ? null : tep }); gui = true; }); }
  function stop() { if (w) w.terminate(); w = null; const all = [...wait.values()]; wait.clear(); all.forEach((j) => j.ok({ out: "", kq: { dung: true } })); }

  const KW = /(#[^\n]*)|("""[\s\S]*?"""|f?"(?:\\.|[^"\\\n])*"?|f?'(?:\\.|[^'\\\n])*'?)|\b(import|from|as|for|in|if|else|elif|def|return|lambda|with|while|and|or|not|True|False|None)\b|\b(\d+\.?\d*)\b/g;
  const tomau = (s) => { let o = "", i = 0; s.replace(KW, (m, c, q, k, d, at) => { o += esc(s.slice(i, at)) + `<span class="${c ? "h-c" : q ? "h-s" : k ? "h-k" : "h-n"}">${esc(m)}</span>`; i = at + m.length; return m; }); return o + esc(s.slice(i)) + "\n"; };

  function cell(el, o) {
    el.classList.add("pycell"); let goc = o.code, dirty = false;
    el.innerHTML = `<div class="soan"><div class="lop"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Code Python"></textarea></div></div>
      <div class="row"><button class="btn main" type="button" data-run>${o.nut || "Chạy code"}</button><button class="btn" type="button" data-stop hidden>Dừng</button><button class="btn" type="button" data-copy>Chép code</button><button class="btn" type="button" data-goc hidden>Về code ban đầu</button><span class="note">Ctrl + Enter để chạy</span></div>
      <div class="ra" aria-live="polite" hidden></div>`;
    const $ = (s) => el.querySelector(s), ta = $("textarea"), pre = $("pre"), ra = $(".ra");
    const fit = () => { pre.innerHTML = tomau(ta.value); $(".lop").style.setProperty("--dong", ta.value.split("\n").length); $("[data-goc]").hidden = !dirty; };
    const set = (c) => { goc = c; dirty = false; ta.value = c; fit(); };
    ta.oninput = () => { dirty = ta.value !== goc; fit(); };
    ta.onkeydown = (e) => {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go(); }
      else if (e.key === "Escape") ta.dataset.esc = 1;
      else if (e.key === "Tab" && !e.shiftKey && !ta.dataset.esc) { e.preventDefault(); document.execCommand("insertText", false, "    "); }
      else if (e.key === "Enter") { const l = ta.value.slice(0, ta.selectionStart).split("\n").pop(), t = l.match(/^\s*/)[0] + (/:\s*(#.*)?$/.test(l) ? "    " : ""); if (t) { e.preventDefault(); document.execCommand("insertText", false, "\n" + t); } }
    };
    ta.onblur = () => delete ta.dataset.esc;
    $("[data-goc]").onclick = () => set(goc);
    $("[data-stop]").onclick = stop;
    $("[data-copy]").onclick = async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText(ta.value); b.textContent = "Đã chép"; } catch (x) { ta.select(); b.textContent = "Nhấn Ctrl+C"; } setTimeout(() => (b.textContent = "Chép code"), 1800); };
    async function go(cham) {
      if (el.dataset.dang) return; el.dataset.dang = 1; $("[data-run]").disabled = true; $("[data-stop]").hidden = false; ra.hidden = false; ra.innerHTML = '<p class="tt"></p>'; const p = $(".tt");
      const r = await run(ta.value, cham, (t) => (p.textContent = t)), k = r.kq; delete el.dataset.dang; $("[data-run]").disabled = false; $("[data-stop]").hidden = true; ra.innerHTML = "";
      const add = (t, c, html) => { const e = document.createElement(t); if (c) e.className = c; if (html != null) e.innerHTML = html; ra.append(e); return e; };
      if (k.dung) add("p", "", "Đã dừng. Lần chạy sau Python sẽ được mở lại.");
      if (k.hong) add("div", "say no", `<p>Chưa mở được Python: ${esc(k.hong)}</p><p>Kiểm tra mạng rồi bấm chạy lại. Nếu mạng của trường chặn cdn.jsdelivr.net, hãy chép code sang Anaconda.</p>`);
      if (r.out) add("pre", "in").textContent = r.out;
      if (k.loi) add("div", "say no", `<p><b class="num">${esc(k.loi)}</b>${k.dong ? ` (${k.dong})` : ""}</p>${k.goi ? `<p>${esc(k.goi)}</p>` : ""}`);
      (k.img || []).forEach((b) => { const i = add("img"); i.src = "data:image/png;base64," + b; i.alt = "Biểu đồ do code vẽ ra"; });
      for (const j of k.px || []) { const d = add("div", "px"), f = JSON.parse(j); if (window.Plotly) await Plotly.newPlot(d, { data: f.data, layout: f.layout, frames: f.frames || [], config: { displaylogo: false } }); }
      if (!ra.children.length) add("p", "", "Code chạy xong, không in ra gì và không vẽ hình nào.");
      return k;
    }
    $("[data-run]").onclick = () => go();
    set(o.code);
    return { set(c) { if (!dirty) { if (c !== goc) { set(c); ra.hidden = true; } } }, reset: set, go, value: () => ta.value };
  }

  /* Bài tập chấm tự động. make() trả về {id, de, code, cham, muc}. Chạy thử không giới hạn, nộp thì tính điểm. */
  function bai(el, act, make) {
    const { game, Score, vn } = UI;
    function start() {
      const m = make();
      el.innerHTML = `<div class="de">${m.de}</div><div class="o"></div><div class="row"><button class="btn main" type="button" data-nop>Nộp bài</button><button class="btn" type="button" data-khac>Đề khác</button></div><div class="say" aria-live="polite"><p>Cứ chạy thử đến khi vừa ý rồi hãy nộp. Mỗi đề chỉ nộp một lần.</p></div>`;
      const c = cell(el.querySelector(".o"), { code: m.code, nut: "Chạy thử" }), say = el.querySelector(".say"), nop = el.querySelector("[data-nop]");
      el.querySelector("[data-khac]").onclick = start;
      nop.onclick = async () => {
        nop.disabled = true; const k = await c.go(m.cham); nop.disabled = false;
        if (!k || k.hong || k.dung || !k.cham) { say.className = "say no"; say.innerHTML = "<p>Chưa chấm được, bài chưa bị tính. Hãy thử nộp lại.</p>"; if (k && k.cham_loi) console.error(k.cham_loi); return; }
        const ok = k.cham.filter((x) => x[1]).length, s = (ok / k.cham.length) * 10; nop.hidden = true;
        say.className = "say " + (ok === k.cham.length ? "ok" : "no");
        say.innerHTML = `<p>Đạt ${ok}/${k.cham.length} yêu cầu, ${vn(s, 1)}/10 điểm.</p><ul>${k.cham.map(([t, b]) => `<li>${b ? "Đạt" : "Chưa đạt"}: ${esc(t)}</li>`).join("")}</ul>${ok < k.cham.length && m.giai ? `<details><summary>Xem một cách làm</summary><pre class="giai">${esc(m.giai)}</pre></details>` : ""}`;
        Score.done(act, { score: s, ok, total: k.cham.length, miss: k.cham.flatMap((x, i) => (x[1] ? [] : [`${m.id}-${i + 1}`])) });
      };
    }
    return game(act, start);
  }
  function nap(inp, tb) { inp.onchange = async () => { const f = inp.files[0]; if (!f) return; const t = await f.text(), ten = f.name.replace(/[^\w.\-]/g, "_"); tep = tep.filter((x) => x[0] !== ten).concat([[ten, t]]); gui = false; tb.innerHTML = `Đã nạp. Dùng <code>df = pd.read_csv("${esc(ten)}")</code> để đọc.`; }; }
  window.May = { cell, bai, run, stop, nap, tomau };
  document.addEventListener("DOMContentLoaded", () => document.querySelectorAll(".py").forEach((d) => { const code = d.textContent.replace(/^\n/, "").trimEnd() + "\n"; d.textContent = ""; d.classList.remove("py"); cell(d, { code }); }));
})();
