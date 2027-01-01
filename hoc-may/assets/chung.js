/* Hàm dùng chung cho các chương của web Học máy. Cần nạp ui.js trước. */
(function () {
  "use strict";
  const { $, $$, vn, game, Score, shuffle } = UI;
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = (a) => a[rand(0, a.length - 1)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const say = (e, t, c) => { e.className = "say " + (c || ""); e.innerHTML = t.startsWith("<") ? t : `<p>${t}</p>`; };
  /* Số giả ngẫu nhiên lặp lại được, để mọi máy thấy cùng một bộ số liệu mô phỏng */
  const hat = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const kho = {
    doc(k, d) { try { return JSON.parse(localStorage.getItem("hm-" + k)) || d; } catch (e) { return d; } },
    ghi(k, v) { try { localStorage.setItem("hm-" + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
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
  const MAU = ["#5b4bc4", "#d9701a", "#178a66", "#b23a8e", "#64728f", "#2563c9"];
  /* Biểu đồ đường, điểm bằng SVG, tự vẽ lại khi đổi bề rộng.
     o: {cao, x:[a,b], y:[a,b], lop:[{d:[[x,y]..], mau, ten, net, cham, r}], xl, yl, xv, yv: hàm viết nhãn, xt: các vạch, doc:[{x,mau,ten}], ngang:[{y,mau,ten}], vung:[{a,b,mau}], them(X,Y): svg thêm} */
  const tron = (r, k0) => { if (k0) r = Math.max(1, r); const m = 10 ** Math.floor(Math.log10(r)); return (k0 ? [1, 2, 5, 10] : [1, 2, 2.5, 5, 10]).map((k) => k * m).find((v) => v >= r * 0.999); };
  function duong(el, o) {
    if (!el._ve) { el.classList.add("ve-o"); new ResizeObserver(() => { const w = el.clientWidth; if (w && w !== el._w) ve(el); }).observe(el); }
    el._ve = o; ve(el);
  }
  let dem = 0;
  function ve(el) {
    const o = el._ve, W = Math.max(280, el.clientWidth || 600), H = o.cao || 280, T = 26, B = 40, R = 14; el._w = el.clientWidth;
    const P = o.lop.flatMap((l) => l.d), lo = (k) => P.reduce((a, p) => (p[k] == null ? a : Math.min(a, p[k])), Infinity), hi = (k) => P.reduce((a, p) => (p[k] == null ? a : Math.max(a, p[k])), -Infinity);
    const [x0, x1] = o.x || [lo(0), hi(0)]; let [y0, y1] = o.y || [lo(1), hi(1)]; if (!o.y) { const e = (y1 - y0) * 0.06 || 1; y0 -= e; y1 += e; }
    const sy = tron((y1 - y0) / 5, o.nguyen), le = (s) => Math.max(0, Math.min(4, -Math.floor(Math.log10(s) + 1e-9) + (s / 10 ** Math.floor(Math.log10(s)) === 2.5 ? 1 : 0))), yv = o.yv || ((v) => vn(v, le(sy))), sx = tron((x1 - x0) / (W < 440 ? 4 : 7), o.nguyen), cid = "c" + (++dem), xv = o.xv || ((v) => vn(v, o.xt && o.xt.every(Number.isInteger) ? 0 : le(sx)));
    const ty = [], tx = o.xt || []; for (let v = Math.ceil(y0 / sy - 1e-9) * sy; v <= y1 + 1e-9; v += sy) ty.push(Math.abs(v) < 1e-9 ? 0 : v); if (!o.xt) for (let v = Math.ceil(x0 / sx - 1e-9) * sx; v <= x1 + 1e-9; v += sx) tx.push(Math.abs(v) < 1e-9 ? 0 : v);
    const L = Math.max(...ty.map((v) => yv(v).length)) * 7.2 + 14, X = (v) => L + ((v - x0) / (x1 - x0 || 1)) * (W - L - R), Y = (v) => H - B - ((v - y0) / (y1 - y0 || 1)) * (H - T - B), f = (v) => v.toFixed(1);
    const s = [`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.nhan || o.yl || "Biểu đồ")}"><clipPath id="${cid}"><rect x="${f(L - 1)}" y="${T - 4}" width="${f(W - L - R + 2)}" height="${H - T - B + 5}"/></clipPath>`];
    (o.vung || []).forEach((v) => s.push(`<rect x="${f(X(v.a))}" y="${T}" width="${f(Math.max(0, X(v.b) - X(v.a)))}" height="${H - T - B}" fill="${v.mau}" opacity=".13"/>`));
    ty.forEach((v) => s.push(`<path d="M${f(L)} ${f(Y(v))}H${W - R}" stroke="#d3dbe8"/><text x="${f(L - 6)}" y="${f(Y(v) + 4)}" text-anchor="end">${yv(v)}</text>`));
    tx.forEach((v) => s.push(`<text x="${f(X(v))}" y="${H - B + 17}" text-anchor="middle">${xv(v)}</text>`));
    s.push(`<path d="M${f(L)} ${H - B}H${W - R}" stroke="#8b99b3" stroke-width="1.4"/><text x="8" y="16">${o.yl || ""}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${o.xl || ""}</text>`);
    o.lop.forEach((l, i) => {
      const m = l.mau || MAU[i % 6]; if (!l.cham || l.net) { let d = "", g = 1; l.d.forEach((p) => { if (p[1] == null) return (g = 1); d += (g ? "M" : "L") + f(X(p[0])) + " " + f(Y(Math.max(y0 - (y1 - y0), Math.min(y1 + (y1 - y0), p[1])))); g = 0; }); s.push(`<path clip-path="url(#${cid})" d="${d}" fill="none" stroke="${m}" stroke-width="${l.day || 2.2}" stroke-linejoin="round" ${l.net ? `stroke-dasharray="${l.net}"` : ""}/>`); }
      if (l.cham) l.d.forEach((p) => p[1] != null && s.push(`<circle cx="${f(X(p[0]))}" cy="${f(Y(p[1]))}" r="${l.r || 4}" fill="${p[2] || m}" stroke="#fff"/>`));
    });
    (o.ngang || []).forEach((v) => s.push(`<path d="M${f(L)} ${f(Y(v.y))}H${W - R}" stroke="${v.mau || MAU[1]}" stroke-width="1.8" stroke-dasharray="6 4"/><text x="${W - R - 4}" y="${f(Y(v.y) - 5)}" text-anchor="end" fill="${v.mau || MAU[1]}">${v.ten || ""}</text>`));
    (o.doc || []).forEach((v) => { const e = X(v.x) > W * 0.7; s.push(`<path d="M${f(X(v.x))} ${T}V${H - B}" stroke="${v.mau || MAU[1]}" stroke-width="1.8" stroke-dasharray="6 4"/><text x="${f(X(v.x) + (e ? -5 : 5))}" y="${T + 11}" ${e ? 'text-anchor="end"' : ""} fill="${v.mau || MAU[1]}">${v.ten || ""}</text>`); });
    if (o.them) s.push(o.them(X, Y, W, H)); s.push("</svg>");
    const c = o.lop.filter((l) => l.ten); if (c.length) s.push(`<div class="chu">${o.lop.map((l, i) => (l.ten ? `<span><i style="border-color:${l.mau || MAU[i % 6]};${l.net && l.net !== "1 0" ? "border-top-style:dashed" : ""}"></i>${l.ten}</span>` : "")).join("")}</div>`);
    el.innerHTML = s.join("");
  }
  /* Thanh ngang: ds [[tên, tỉ lệ 0..1, chữ hiện, mờ?]] */
  const thanh = (ds) => `<div class="xs">${ds.map(([t, p, c, m]) => `<span>${t}</span><i class="${m ? "mo" : ""}" style="width:${Math.max(0.5, Math.min(1, p) * 100)}%"></i><span class="num">${c == null ? vn(p * 100, 0) + "%" : c}</span>`).join("")}</div>`;
  const chuan = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  /* Nhóm nút chọn một: nut(el, [[giá trị, chữ]], đang chọn, hàm) */
  function nut(el, ds, v, fn) {
    el.classList.add("row"); el.innerHTML = ds.map(([a, t]) => `<button class="btn" type="button" data-v="${a}">${t}</button>`).join("");
    const b = $$(".btn", el), dat = (x) => { b.forEach((e) => e.setAttribute("aria-pressed", e.dataset.v === String(x))); fn(ds.find((d) => String(d[0]) === String(x))[0]); };
    b.forEach((e) => (e.onclick = () => dat(e.dataset.v))); dat(v); return dat;
  }
  /* Thanh trượt có số hiện bên cạnh: nhãn có <output>, trả hàm đọc */
  function truot(id, viet, fn) { const i = $("#" + id), o = $(`label[for="${id}"] output`), d = () => { if (o) o.textContent = viet(+i.value); }; i.addEventListener("input", () => { d(); fn(); }); d(); const g = () => +i.value; g.dat = (v) => { i.value = v; d(); }; return g; }
  const phieu = (act, make) => UI.sheet($("#g-" + act), act, make), bo = (act, intro, n, opts) => { const B = window.KPDL[UI.Score.ch], L = B[act]; return UI.deck($("#g-" + act), act, intro, () => UI.draw(act, L, n), opts); };
  const ontap = (n, sinh) => UI.deck($("#g-ontap"), "ontap", `${n} câu lấy ngẫu nhiên trong ngân hàng của chương, có câu tính toán với số liệu khác nhau mỗi lượt.`, () => { const s = shuffle(sinh || []).slice(0, 2).map((f) => f()); return shuffle(UI.draw("ontap", window.KPDL[UI.Score.ch].ontap, n - s.length).concat(s)); });
  /* Câu tự sinh có đáp án số: lựa chọn không được trùng nhau */
  const cauSo = (id, q, dung, nhieu, why) => { const o = [dung]; nhieu.forEach((x) => { if (!o.includes(x) && o.length < 4) o.push(x); }); return { id, q, o, a: dung, why }; };
  window.CNS = { MAU, duong, thanh, chuan, nut, truot, phieu, bo, ontap, cauSo,  rand, pick, esc, say, hat, kho, chep, tai, muc, vong, soi, xep };
})();
