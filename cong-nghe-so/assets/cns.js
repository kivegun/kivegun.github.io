/* Hàm dùng chung cho các chương của web Nhập môn Công nghệ số. Cần nạp ui.js trước. */
(function () {
  "use strict";
  const { $, $$, vn, game, Score, shuffle } = UI;
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = (a) => a[rand(0, a.length - 1)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const say = (e, t, c) => { e.className = "say " + (c || ""); e.innerHTML = t.startsWith("<") ? t : `<p>${t}</p>`; };
  /* Số giả ngẫu nhiên lặp lại được, để mọi máy thấy cùng một bộ số liệu mô phỏng */
  const hat = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const kho = {
    doc(k, d) { try { return JSON.parse(localStorage.getItem("cns-" + k)) || d; } catch (e) { return d; } },
    ghi(k, v) { try { localStorage.setItem("cns-" + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  };
  /* Nút chép: get() trả về chữ cần chép */
  function chep(b, get) {
    const cu = b.textContent;
    b.onclick = async () => {
      const t = get(); if (!t) return;
      try { await navigator.clipboard.writeText(t); b.textContent = "Đã chép"; }
      catch (e) { const a = document.createElement("textarea"); a.value = t; document.body.append(a); a.select(); b.textContent = document.execCommand("copy") ? "Đã chép" : "Trình duyệt chặn chép"; a.remove(); }
      setTimeout(() => (b.textContent = cu), 1800);
    };
  }
  function tai(ten, chu, kieu) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([chu], { type: (kieu || "text/plain") + ";charset=utf-8" })); a.download = ten; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  const muc = (ds) => `<ul class="kt">${ds.map(([t, ok]) => `<li class="${ok ? "dat" : ""}">${t}</li>`).join("")}</ul>`;

  /* Trò nhiều vòng. tao() trả về [{ve(khung, xong)}], gọi xong(điểm 0..1, lời giải, mã câu) khi trả lời */
  function vong(el, act, intro, tao) {
    return game(act, function idle() {
      el.innerHTML = `<p>${intro}</p><button class="btn main" type="button">Bắt đầu</button>`;
      el.querySelector(".btn").onclick = () => {
        const L = tao(), d = [], miss = []; Score.save(); let i = 0;
        const show = () => {
          el.innerHTML = `<div class="track" aria-hidden="true">${L.map((_, k) => `<i class="${d[k] == null ? (k === i ? "c" : "") : d[k] >= 0.5 ? "r" : "w"}"></i>`).join("")}</div><p class="num">Lượt ${i + 1}/${L.length}</p><div class="k"></div><div class="say" aria-live="polite" hidden></div><div class="row"><button class="btn main" type="button" hidden></button></div>`;
          const s = el.querySelector(":scope > .say"), b = el.querySelector(":scope > .row .btn");
          L[i].ve(el.querySelector(".k"), (diem, loi, ma) => {
            d[i] = diem; if (diem < 0.99) miss.push(ma); s.hidden = false; say(s, loi, diem >= 0.99 ? "ok" : diem >= 0.5 ? "" : "no");
            b.hidden = false; b.textContent = i + 1 < L.length ? "Lượt tiếp" : "Xem kết quả";
            b.onclick = () => {
              if (++i < L.length) return show();
              const sc = (d.reduce((a, c) => a + c, 0) / L.length) * 10;
              el.innerHTML = `<p class="card-q">Bạn đạt ${vn(sc, 1)}/10 điểm.</p><button class="btn main" type="button">Chơi lại với đề khác</button>`;
              el.querySelector(".btn").onclick = idle;
              Score.done(act, { score: sc, ok: d.filter((q) => q >= 0.99).length, total: L.length, miss: miss.slice(0, 40) });
            };
            b.focus({ preventScroll: true });
          });
        }; show();
      };
    });
  }
  /* Soi lỗi trong một đoạn chữ. b: {id, q, nguon?, d: [đoạn]}, mỗi đoạn là mảng gồm chữ thường
     hoặc [cụm bấm được, 0 | lý do sai] */
  function soi(b) {
    return { ve(k, xong) {
      let n = 0; const M = [];
      k.innerHTML = `<p class="card-q">${b.q}</p>${b.nguon ? `<div class="nguon">${b.nguon}</div>` : ""}<div class="soi">${b.d.map((p) => `<p>${p.map((x) => (typeof x === "string" ? x : (M.push(x), `<button type="button" aria-pressed="false" data-i="${n++}">${x[0]}</button>`))).join("")}</p>`).join("")}</div><div class="row"><button class="btn main" type="button">Chấm</button><span class="note"></span></div>`;
      const bs = $$(".soi button", k), dem = () => ($(".note", k).textContent = `Đang chọn ${bs.filter((x) => x.getAttribute("aria-pressed") === "true").length} chỗ`); dem();
      bs.forEach((x) => (x.onclick = () => { x.setAttribute("aria-pressed", x.getAttribute("aria-pressed") !== "true"); dem(); }));
      $(".btn.main", k).onclick = (e) => {
        let dung = 0, nham = 0; const T = M.filter((x) => x[1]).length;
        bs.forEach((x, i) => { const c = x.getAttribute("aria-pressed") === "true", l = !!M[i][1]; x.disabled = true; x.classList.add(l ? (c ? "r" : "m") : c ? "w" : "x"); if (c && l) dung++; if (c && !l) nham++; });
        e.currentTarget.parentElement.hidden = true;
        xong(Math.max(0, (dung - nham * 0.5) / T), `<p>Tìm được ${dung}/${T} chỗ${nham ? `, chọn nhầm ${nham} chỗ (mỗi chỗ nhầm trừ nửa phần)` : ""}.</p><ul>${M.filter((x) => x[1]).map((x) => `<li>${x[0]}: ${x[1]}</li>`).join("")}</ul>`, b.id);
      };
    } };
  }
  /* Xếp thứ tự. b: {id, q, buoc: [đúng thứ tự], why} */
  const LEN = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 10l5-5 5 5" fill="none" stroke="currentColor" stroke-width="2"/></svg>', XUONG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  function xep(b) {
    return { ve(k, xong) {
      const n = b.buoc.length; let o = shuffle([...Array(n).keys()]); while (o.every((v, i) => v === i)) o = shuffle(o);
      k.innerHTML = `<p class="card-q">${b.q}</p><ol class="xep"></ol><div class="row"><button class="btn main" type="button">Chấm</button></div>`;
      const ol = $("ol", k);
      const ve = (f) => {
        ol.innerHTML = o.map((v, i) => `<li><span>${b.buoc[v]}</span><button type="button" data-k="${i},-1" aria-label="Chuyển lên" ${i ? "" : "disabled"}>${LEN}</button><button type="button" data-k="${i},1" aria-label="Chuyển xuống" ${i < n - 1 ? "" : "disabled"}>${XUONG}</button></li>`).join("");
        $$("button", ol).forEach((x) => (x.onclick = () => { const [i, d] = x.dataset.k.split(",").map(Number); [o[i], o[i + d]] = [o[i + d], o[i]]; ve(i + d + "," + d); }));
        if (f) { const x = $(`[data-k="${f}"]`, ol); (x.disabled ? $("button:not(:disabled)", x.closest("li")) : x).focus(); }
      }; ve();
      $(".btn.main", k).onclick = (e) => {
        let c = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) c += o[i] < o[j];
        const p = c / ((n * (n - 1)) / 2), d = Math.max(0, 2 * p - 1); e.currentTarget.parentElement.remove();
        $$("li", ol).forEach((l, i) => l.classList.add(o[i] === i ? "r" : "w")); $$("button", ol).forEach((x) => x.remove());
        xong(d, p === 1 ? `<p>Đúng thứ tự. ${b.why}</p>` : `<p>Thứ tự hợp lý:</p><ol>${b.buoc.map((x) => `<li>${x}</li>`).join("")}</ol><p>${b.why}</p>`, b.id);
      };
    } };
  }
  window.CNS = { rand, pick, esc, say, hat, kho, chep, tai, muc, vong, soi, xep };
})();
