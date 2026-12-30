/* Hàm nhỏ dùng chung cho các chương: vẽ hình trong bài, chọn ngẫu nhiên, trò sửa biểu đồ. */
(function () {
  "use strict";
  const { vn, game, Score, shuffle } = UI;
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = (a) => a[rand(0, a.length - 1)];
  const say = (e, t, c) => { e.className = "say " + (c || ""); e.innerHTML = t.startsWith("<") ? t : `<p>${t}</p>`; };
  /* Hình co theo khung chứa, vẽ lại khi khung đổi cỡ */
  const box = new WeakMap(), ro = new ResizeObserver((es) => es.forEach((e) => { const b = box.get(e.target), w = Math.round(e.contentRect.width); if (b && w && Math.abs(w - b.w) > 6) { b.w = w; b.go(); } }));
  function hinh(el, spec, opt) { const go = () => (el.clientWidth ? BieuDo.ve(el, spec, { fit: 0.62, live: true, ...opt }) : 0); if (!box.has(el)) { box.set(el, { w: el.clientWidth }); ro.observe(el); } box.get(el).go = go; return go(); }
  /* Hình tự do bằng Plotly, cùng kiểu chữ với các hình khác */
  function ve(el, data, layout, fit, live) {
    const go = () => { const w = el.clientWidth; if (!w) return; const fs = w < 420 ? 11 : 13; return Plotly.react(el, data, { width: w, height: Math.round(w * (fit || 0.62)), font: { family: '"Be Vietnam Pro",sans-serif', size: fs, color: "#16233f" }, separators: ",.", margin: { l: 52, r: 16, t: 38, b: 46 }, paper_bgcolor: "rgba(0,0,0,0)", plot_bgcolor: "rgba(0,0,0,0)", hovermode: "closest", showlegend: false, ...layout, xaxis: { gridcolor: "#dfe5ef", zeroline: false, automargin: true, ...(layout || {}).xaxis }, yaxis: { gridcolor: "#dfe5ef", zeroline: false, automargin: true, ...(layout || {}).yaxis } }, { staticPlot: live === false, displayModeBar: false }); };
    if (!box.has(el)) { box.set(el, { w: el.clientWidth }); ro.observe(el); } box.get(el).go = go; return go();
  }
  /* Trò dựng, sửa biểu đồ trên xưởng rút gọn. make() trả về {id, de, bo, sua(S), muc: [[mô tả, S => đúng?]], mau?} */
  function dung(el, act, make) {
    return game(act, function start() {
      const m = make();
      el.innerHTML = `<div class="de">${m.de}</div>${m.mau ? '<div class="cap"><div><h4>Hình mẫu</h4><div class="mau"></div></div></div>' : ""}<div class="x"></div><div class="row"><button class="btn main" type="button">Nộp biểu đồ</button><button class="btn" type="button">Đề khác</button></div><div class="say" aria-live="polite" hidden></div>`;
      const x = Xuong.mount(el.querySelector(".x"), { gon: true, bo: m.bo }); x.set(m.bo, m.sua);
      if (m.mau) hinh(el.querySelector(".mau"), m.mau, { live: false });
      const [nop, khac] = el.querySelectorAll(".row > .btn.main, .row > .btn.main + .btn"), s = el.querySelector(":scope > .say"); khac.onclick = start;
      nop.onclick = () => { const S = x.spec(), r = m.muc.map(([t, f]) => [t, !!f(S)]), ok = r.filter((q) => q[1]).length, sc = (ok / r.length) * 10; nop.hidden = true; s.hidden = false; say(s, `<p>Đạt ${ok}/${r.length} yêu cầu, ${vn(sc, 1)}/10 điểm.</p><ul>${r.map(([t, b]) => `<li>${b ? "Đạt" : "Chưa đạt"}: ${t}</li>`).join("")}</ul>`, ok === r.length ? "ok" : "no"); Score.done(act, { score: sc, ok, total: r.length, miss: r.flatMap((q, i) => (q[1] ? [] : [`${m.id}-${i + 1}`])) }); };
    });
  }
  /* Trò nhiều vòng tự vẽ. vong(i) trả về {ve(khung, xong)}; gọi xong(điểm 0..1, lời giải, mã) khi trả lời */
  function vongs(el, act, intro, n, tao) {
    return game(act, function idle() {
      el.innerHTML = `<p>${intro}</p><button class="btn main" type="button">Bắt đầu</button>`;
      el.querySelector(".btn").onclick = () => {
        const L = tao(), d = [], miss = []; Score.save(); let i = 0;
        const show = () => {
          el.innerHTML = `<div class="track" aria-hidden="true">${L.map((_, k) => `<i class="${d[k] == null ? (k === i ? "c" : "") : d[k] >= 0.5 ? "r" : "w"}"></i>`).join("")}</div><p class="num">Câu ${i + 1}/${L.length}</p><div class="k"></div><div class="say" aria-live="polite" hidden></div><div class="row"><button class="btn main" type="button" hidden></button></div>`;
          const s = el.querySelector(":scope > .say"), b = el.querySelector(":scope > .row .btn");
          L[i].ve(el.querySelector(".k"), (diem, loi, ma) => { d[i] = diem; if (diem < 0.5) miss.push(ma); s.hidden = false; say(s, loi, diem >= 0.5 ? "ok" : "no"); b.hidden = false; b.textContent = i + 1 < L.length ? "Câu tiếp" : "Xem kết quả"; b.onclick = () => { if (++i < L.length) return show(); const sc = (d.reduce((a, c) => a + c, 0) / L.length) * 10; el.innerHTML = `<p class="card-q">Bạn đạt ${vn(sc, 1)}/10 điểm.</p><button class="btn main" type="button">Chơi lại với câu khác</button>`; el.querySelector(".btn").onclick = idle; Score.done(act, { score: sc, ok: d.filter((q) => q >= 0.5).length, total: L.length, miss }); }; b.focus({ preventScroll: true }); });
        }; show();
      };
    });
  }
  const cau = (tien, ds) => ds.map((r, i) => ({ id: `${tien}-${i + 1}`, q: r[0], o: r[1], a: r[1][0], why: r[2] }));
  window.Chung = { rand, pick, say, hinh, ve, dung, vongs, cau, shuffle };
})();
